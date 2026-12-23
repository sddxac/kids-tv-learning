package com.kidstv.learning;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.AssetFileDescriptor;
import android.provider.Settings;
import android.net.Uri;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

public class MainActivity extends Activity {
    private WebView webView;
    private TextToSpeech tts;
    private volatile boolean ttsReady = false;      // init succeeded
    private volatile boolean ttsInitDone = false;   // onInit has fired
    private String pendingText = null;              // latest utterance queued pre-init
    private String pendingLang = null;
    // Native bundled-clip player. WebView HTMLAudioElement cannot reliably
    // play media from file:///android_asset/ (v1.1: pop synth worked, mp3
    // clips were silent on the user's phone), so clips play via MediaPlayer
    // reading the APK asset directly (mp3 entries are stored uncompressed).
    private MediaPlayer clipPlayer = null;
    private float clipRate = 1.0f;   // parent speech-rate setting (v1.5)
    private float onlineRate = 1.0f;
    private final List<String> clipQueue = new ArrayList<>();
    private int clipSeqId = -1;
    // Online TTS streaming (v1.5): dynamic narration (online books, explore)
    // must not depend on device TTS voice packs (user's phone: engine present
    // but silent in-app, no Chinese voice). JS chunks text to <=180 chars;
    // native downloads each chunk mp3 from translate.google.com (unofficial
    // free endpoint, allowlisted host only), caches by content hash, plays
    // sequentially via MediaPlayer, prefetches the next chunk while playing.
    // Any failure reports back to JS, which falls back to device TTS + hint.
    // Sequence token (v2.2): incremented on every speakOnline/stop, so a
    // stale download/playback thread can tell it has been superseded and
    // abort instead of racing the new narration. JS navigation already
    // cancels via showScreen -> stopSpeak -> Bridge.stopSpeak.
    private final AtomicInteger onlineGen = new AtomicInteger(0);
    // v2.7: real cancel for update download. v3.0: cancellation is
    // per-download (generation token): cancel marks only the current
    // generation, a retry starts a fresh generation, and unrelated
    // fetches can no longer reset or inherit the flag. Overlapping
    // downloads are refused.
    private final AtomicInteger updateGen = new AtomicInteger(0);
    private final AtomicInteger updateCancelledGen = new AtomicInteger(-1);
    private final AtomicBoolean updateInFlight = new AtomicBoolean(false);
    private volatile HttpURLConnection updateConn = null;
    private volatile int updateConnGen = -1;
    private volatile MediaPlayer onlinePlayer = null;
    private final Object onlineLock = new Object();
    private static final long TTS_CACHE_CAP = 30L * 1024 * 1024;
    private static final String TTS_UA =
            "Mozilla/5.0 (Linux; Android 13; Android TV) AppleWebKit/537.36 "
            + "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

    // EPUB unzip caps (v2.2): a hostile/corrupt book must not zip-bomb the
    // TV. The compressed download is already capped at 40MB in fetchEpub.
    private static final int EPUB_MAX_ENTRIES = 500;
    private static final long EPUB_MAX_TOTAL_BYTES = 50L * 1024 * 1024;
    private static final long EPUB_MAX_ENTRY_BYTES = 10L * 1024 * 1024;
    // Extracted EPUB images are served to the WebView by intercepting this
    // fake https host (see shouldInterceptRequest), so WebView file access
    // can stay fully disabled instead of exposing file:// cache paths.
    private static final String BOOK_IMG_HOST = "kids-tv.local";
    private static final String BOOK_IMG_PREFIX = "/book-img/";

    private static final String[] ALLOWED_HOSTS = {
            "content.digitallibrary.io",
            "digitallibrary.io",
            "storyweaver.org.in",
            "zh.wikipedia.org",
            "en.wikipedia.org",
            "upload.wikimedia.org",
            "spaceplace.nasa.gov",
            // v2.5 check-update: version.json + APK live in the public
            // GitHub repo. Verified 2026-12-23: github.com/.../raw/...
            // 302-redirects to raw.githubusercontent.com, which serves
            // the file directly (no objects/release-assets host).
            "raw.githubusercontent.com",
            "github.com",
            // v2.9: APKs are GitHub Release assets. Verified 2026-12-23:
            // github.com/.../releases/download/... 302-redirects to
            // release-assets.githubusercontent.com (signed URL).
            "release-assets.githubusercontent.com"
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        hideSystemUi();

        webView = new WebView(this);
        WebSettings s = webView.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // localStorage progress/settings
        s.setDatabaseEnabled(false);  // no WebSQL/IndexedDB use in www
        // Hardening (v2.2): no file/content access from the page at all.
        // file:///android_asset/ (and android_res) stay reachable with
        // AllowFileAccess off -- that exception is documented Android
        // behaviour -- so index.html and its relative JS/CSS/audio still
        // load, while file:// paths elsewhere (e.g. the app cache) do
        // not. Extracted EPUB images therefore no longer use file://
        // URLs; they are served via shouldInterceptRequest below.
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        try { s.setAllowFileAccessFromFileURLs(false); } catch (Exception ignored) {}
        try { s.setAllowUniversalAccessFromFileURLs(false); } catch (Exception ignored) {}
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if (Build.VERSION.SDK_INT >= 26) {
            try { s.setSafeBrowsingEnabled(true); } catch (Exception ignored) {}
        }
        s.setGeolocationEnabled(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100); // v2.8: layout must not drift with system font size
        webView.setWebViewClient(new WebViewClient() {
            // The bridge (AndroidBridge) must only ever be exposed to our
            // own bundled page: block every navigation away from
            // file:///android_asset/ (remote pages, file:// cache paths,
            // intent schemes, ...). SPA screen changes are DOM swaps and
            // never reach here.
            private boolean blockNavigation(String url) {
                return url == null || !url.startsWith("file:///android_asset/");
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return blockNavigation(url);
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,
                                                              WebResourceRequest request) {
                return blockNavigation(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(
                    WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (BOOK_IMG_HOST.equals(uri.getHost())
                        && uri.getPath() != null
                        && uri.getPath().startsWith(BOOK_IMG_PREFIX)) {
                    return serveBookImage(uri.getPath());
                }
                return null;
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        webView.setBackgroundColor(0xFF1B2A6B);
        webView.addJavascriptInterface(new Bridge(), "AndroidBridge");
        setContentView(webView);

        tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override public void onInit(int status) {
                ttsInitDone = true;
                ttsReady = (status == TextToSpeech.SUCCESS);
                if (ttsReady && tts != null) {
                    try {
                        tts.setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build());
                    } catch (Exception ignored) {}
                    // Flush the latest utterance requested before init finished
                    // (v1 silently dropped it -> no voice on first taps).
                    final String text = pendingText, lang = pendingLang;
                    pendingText = null; pendingLang = null;
                    if (text != null) {
                        runOnUiThread(new Runnable() {
                            @Override public void run() { doSpeak(text, lang, 1.0); }
                        });
                    }
                }
            }
        });

        webView.loadUrl("file:///android_asset/www/index.html");
    }

    private void hideSystemUi() {
        View decor = getWindow().getDecorView();
        decor.setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    // Serve one extracted EPUB image for
    // https://kids-tv.local/book-img/<bookHash>/<safeFileName>.
    // Both segments are strictly validated and the canonical path must
    // stay inside cacheDir/books/, so this cannot be turned into a
    // general file reader. Anything else is a plain 404 (never null,
    // which would let the WebView try a real DNS lookup for the host).
    private WebResourceResponse serveBookImage(String path) {
        try {
            String rest = path.substring(BOOK_IMG_PREFIX.length());
            int slash = rest.indexOf('/');
            if (slash <= 0) throw new IOException("bad book image path");
            String bookDir = rest.substring(0, slash);
            String fileName = rest.substring(slash + 1);
            if (!bookDir.matches("[0-9]+")
                    || !fileName.matches("[A-Za-z0-9][A-Za-z0-9._-]*")
                    || fileName.contains("..")) {
                throw new IOException("bad book image path");
            }
            File base = new File(getCacheDir(), "books");
            File f = new File(new File(base, bookDir), fileName);
            String basePath = base.getCanonicalPath() + File.separator;
            if (!f.getCanonicalPath().startsWith(basePath) || !f.isFile()) {
                throw new IOException("book image not found");
            }
            String lower = fileName.toLowerCase(Locale.US);
            String mime = lower.endsWith(".png") ? "image/png"
                    : lower.endsWith(".gif") ? "image/gif"
                    : lower.endsWith(".webp") ? "image/webp"
                    : lower.endsWith(".svg") ? "image/svg+xml"
                    : "image/jpeg";
            HashMap<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            return new WebResourceResponse(mime, null, 200, "OK", headers,
                    new FileInputStream(f));
        } catch (Exception e) {
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                    new HashMap<String, String>(),
                    new java.io.ByteArrayInputStream(new byte[0]));
        }
    }

    @Override public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemUi();
    }

    @Override public void onBackPressed() {
        if (webView != null) {
            webView.evaluateJavascript("window.__handleBack ? window.__handleBack() : false",
                    new ValueCallback<String>() {
                        @Override public void onReceiveValue(String value) {
                            if (!"true".equals(value)) finish();
                        }
                    });
        } else {
            finish();
        }
    }

    @Override protected void onDestroy() {
        stopOnlineTts();
        stopClipPlayer();
        if (tts != null) { try { tts.stop(); tts.shutdown(); } catch (Exception ignored) {} }
        if (webView != null) { webView.destroy(); }
        super.onDestroy();
    }


    private Locale[] localeCandidates(String lang) {
        if ("zh".equals(lang)) {
            return new Locale[]{Locale.SIMPLIFIED_CHINESE, Locale.CHINESE,
                    new Locale("zh", "CN"), Locale.getDefault()};
        }
        return new Locale[]{Locale.UK, Locale.US, Locale.ENGLISH, Locale.getDefault()};
    }

    private boolean langAvailable(String lang) {
        if (tts == null || !ttsReady) return false;
        Locale[] cands = localeCandidates(lang);
        for (int i = 0; i < cands.length - 1; i++) { // exclude default-locale fallback
            try {
                if (tts.isLanguageAvailable(cands[i]) >= TextToSpeech.LANG_AVAILABLE) return true;
            } catch (Exception ignored) {}
        }
        return false;
    }

    private void doSpeak(String text, String lang, double rate) {
        if (tts == null || !ttsReady) return;
        boolean set = false;
        for (Locale loc : localeCandidates(lang)) {
            try {
                if (tts.isLanguageAvailable(loc) >= TextToSpeech.LANG_AVAILABLE
                        && tts.setLanguage(loc) >= TextToSpeech.LANG_AVAILABLE) {
                    set = true; break;
                }
            } catch (Exception ignored) {}
        }
        if (!set) {
            try { tts.setLanguage(Locale.getDefault()); } catch (Exception ignored) {}
        }
        try { tts.setSpeechRate(0.92f * clampRate(rate)); } catch (Exception ignored) {}
        tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "kids-tv");
    }


    private static float clampRate(double r) {
        if (r < 0.5 || r > 2.0 || Double.isNaN(r)) return 1.0f;
        return (float) r;
    }

    private static void applyRate(MediaPlayer mp, float rate) {
        // PlaybackParams: API 23+ (minSdk 24). Pitch correction keeps the
        // voice natural at 0.8x / 1.25x.
        try {
            mp.setPlaybackParams(new PlaybackParams()
                    .setSpeed(rate).setPitch(1.0f)
                    .setAudioFallbackMode(PlaybackParams.AUDIO_FALLBACK_MODE_DEFAULT));
        } catch (Exception ignored) {}
    }

    private void stopClipPlayer() {
        clipQueue.clear();
        clipSeqId = -1;
        if (clipPlayer != null) {
            try { clipPlayer.stop(); } catch (Exception ignored) {}
            try { clipPlayer.release(); } catch (Exception ignored) {}
            clipPlayer = null;
        }
    }

    private void clipSeqDone(final int seqId, final boolean ok) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) {
                    webView.evaluateJavascript(
                            "window.__clipSeqDone && window.__clipSeqDone("
                                    + seqId + "," + ok + ")", null);
                }
            }
        });
    }

    private void playNextClip() {
        if (clipQueue.isEmpty()) {
            int id = clipSeqId;
            clipSeqId = -1;
            if (id >= 0) clipSeqDone(id, true);
            return;
        }
        final String name = clipQueue.remove(0);
        final int seqId = clipSeqId;
        try {
            if (clipPlayer == null) clipPlayer = new MediaPlayer();
            clipPlayer.reset();
            try {
                clipPlayer.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build());
            } catch (Exception ignored) {}
            AssetFileDescriptor afd = getAssets().openFd("www/audio/" + name + ".mp3");
            clipPlayer.setDataSource(afd.getFileDescriptor(),
                    afd.getStartOffset(), afd.getLength());
            afd.close();
            clipPlayer.setOnCompletionListener(new MediaPlayer.OnCompletionListener() {
                @Override public void onCompletion(MediaPlayer mp) {
                    if (seqId == clipSeqId) playNextClip();
                }
            });
            clipPlayer.setOnErrorListener(new MediaPlayer.OnErrorListener() {
                @Override public boolean onError(MediaPlayer mp, int what, int extra) {
                    clipQueue.clear();
                    if (seqId == clipSeqId) { clipSeqId = -1; clipSeqDone(seqId, false); }
                    return true;
                }
            });
            clipPlayer.prepare();
            applyRate(clipPlayer, clipRate);
            clipPlayer.start();
        } catch (Exception e) {
            clipQueue.clear();
            if (seqId == clipSeqId) { clipSeqId = -1; clipSeqDone(seqId, false); }
        }
    }


    // Invalidate any in-flight online narration and stop playback.
    // Returns the new generation; speakOnline uses it as its token, so
    // every speakOnline/stop gets a fresh, unique sequence value.
    private int stopOnlineTts() {
        int gen = onlineGen.incrementAndGet();
        MediaPlayer mp;
        synchronized (onlineLock) {
            mp = onlinePlayer;
            onlinePlayer = null;
        }
        if (mp != null) {
            try { mp.stop(); } catch (Exception ignored) {}
            try { mp.release(); } catch (Exception ignored) {}
        }
        return gen;
    }

    private void onlineTtsDone(final int seqId, final boolean ok, final int gen) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                // Stale callback: a newer speak/stop superseded this
                // sequence after it finished but before this ran.
                if (gen != onlineGen.get()) return;
                if (webView != null) {
                    webView.evaluateJavascript(
                            "window.__onlineTtsDone && window.__onlineTtsDone("
                                    + seqId + "," + ok + ")", null);
                }
            }
        });
    }

    private File ttsCacheFile(String chunk, String lang) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] hash = md.digest((lang + "\n" + chunk).getBytes(StandardCharsets.UTF_8));
        StringBuilder hex = new StringBuilder();
        for (byte b : hash) hex.append(String.format("%02x", b));
        File dir = new File(getCacheDir(), "tts");
        if (!dir.exists()) dir.mkdirs();
        return new File(dir, hex.toString() + ".mp3");
    }

    private void trimTtsCache(File keep) {
        try {
            File dir = new File(getCacheDir(), "tts");
            File[] files = dir.listFiles();
            if (files == null) return;
            long total = 0;
            for (File f : files) total += f.length();
            if (total <= TTS_CACHE_CAP) return;
            List<File> sorted = new ArrayList<>();
            Collections.addAll(sorted, files);
            Collections.sort(sorted, new Comparator<File>() {
                @Override public int compare(File a, File b) {
                    return Long.compare(a.lastModified(), b.lastModified());
                }
            });
            for (File f : sorted) {
                if (total <= TTS_CACHE_CAP * 5 / 6) break;
                if (keep != null && f.getAbsolutePath().equals(keep.getAbsolutePath())) continue;
                long len = f.length();
                if (f.delete()) total -= len;
            }
        } catch (Exception ignored) {}
    }

    // Download (or reuse cached) mp3 for one chunk. Returns null on
    // failure or if this generation was superseded mid-download.
    private File ensureTtsChunk(String chunk, String lang, int gen) {
        try {
            if (gen != onlineGen.get()) return null;
            File f = ttsCacheFile(chunk, lang);
            if (f.exists() && f.length() > 1000) {
                f.setLastModified(System.currentTimeMillis());
                return f;
            }
            String tl = "zh".equals(lang) ? "zh-CN" : "en-GB";
            String url = "https://translate.google.com/translate_tts?ie=UTF-8"
                    + "&client=tw-ob&tl=" + tl
                    + "&q=" + URLEncoder.encode(chunk, "UTF-8");
            // Allowlist: this exact host only, never JS-supplied URLs.
            if (!"translate.google.com".equals(new URL(url).getHost())) return null;
            for (int attempt = 0; attempt < 2; attempt++) {
                if (gen != onlineGen.get()) return null;
                HttpURLConnection c = null;
                // Unique tmp per generation/thread: a prefetch and the
                // main thread (or a cancelled and a fresh sequence for
                // the same chunk) must never write the same tmp file.
                File tmp = new File(f.getAbsolutePath() + ".tmp." + gen
                        + "." + Thread.currentThread().getId());
                try {
                    // Manual redirects, exact-host allowlist only (v2.2).
                    c = openFollowingRedirects(url, TTS_UA, "audio/mpeg, */*",
                            "translate.google.com", 10000, 20000);
                    if (c.getResponseCode() != 200) continue;
                    String ct = c.getContentType();
                    if (ct != null && !ct.contains("audio") && !ct.contains("octet")) continue;
                    InputStream in = c.getInputStream();
                    FileOutputStream fos = new FileOutputStream(tmp);
                    byte[] buf = new byte[16384];
                    int n;
                    long total = 0;
                    boolean stale = false, tooBig = false;
                    while ((n = in.read(buf)) > 0) {
                        if (gen != onlineGen.get()) { stale = true; break; }
                        total += n;
                        if (total > 2L * 1024 * 1024) { tooBig = true; break; }
                        fos.write(buf, 0, n);
                    }
                    fos.close();
                    in.close();
                    if (stale) { tmp.delete(); return null; }
                    if (!tooBig && total > 1000
                            && gen == onlineGen.get() && tmp.renameTo(f)) {
                        trimTtsCache(f);
                        return f;
                    }
                    tmp.delete();
                } catch (Exception e) {
                    tmp.delete();
                    if (gen != onlineGen.get()) return null;
                    // retry once, then give up -> JS device-TTS fallback
                } finally {
                    if (c != null) c.disconnect();
                }
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    private boolean playTtsFile(File f, int gen) {
        MediaPlayer mp = null;
        try {
            if (gen != onlineGen.get()) return false;
            mp = new MediaPlayer();
            // Publish under the same lock stopOnlineTts uses, re-checking
            // the token inside it: a stale thread can neither overwrite
            // the new sequence's player nor slip past a stop.
            synchronized (onlineLock) {
                if (gen != onlineGen.get()) {
                    try { mp.release(); } catch (Exception ignored) {}
                    return false;
                }
                onlinePlayer = mp;
            }
            try {
                mp.setAudioAttributes(new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                        .build());
            } catch (Exception ignored) {}
            mp.setDataSource(f.getAbsolutePath());
            mp.prepare();
            if (gen != onlineGen.get()) return false; // stopped while preparing
            applyRate(mp, onlineRate);
            int duration = mp.getDuration();
            mp.start();
            if (gen != onlineGen.get()) {
                try { mp.stop(); } catch (Exception ignored) {}
                return false;
            }
            long deadline = System.currentTimeMillis()
                    + (duration > 0 ? (long) (duration / Math.max(0.5f, onlineRate)) + 5000 : 60000);
            while (gen == onlineGen.get() && System.currentTimeMillis() < deadline) {
                boolean playing;
                try { playing = mp.isPlaying(); } catch (Exception e) { break; }
                if (!playing) break;
                Thread.sleep(120);
            }
            return gen == onlineGen.get();
        } catch (Exception e) {
            return false;
        } finally {
            if (mp != null) {
                synchronized (onlineLock) {
                    if (onlinePlayer == mp) onlinePlayer = null;
                }
                try { mp.release(); } catch (Exception ignored) {}
            }
        }
    }

    private void runOnlineTts(final List<String> chunks, final String lang,
                              final int seqId, final int gen) {
        int played = 0;
        for (int i = 0; i < chunks.size(); i++) {
            if (gen != onlineGen.get()) return; // cancelled: JS token handles it
            File f = ensureTtsChunk(chunks.get(i), lang, gen);
            if (gen != onlineGen.get()) return;
            if (f == null) break;
            // Prefetch next chunk while this one plays.
            if (i + 1 < chunks.size()) {
                final String next = chunks.get(i + 1);
                new Thread(new Runnable() {
                    @Override public void run() { ensureTtsChunk(next, lang, gen); }
                }).start();
            }
            if (!playTtsFile(f, gen)) break;
            played++;
        }
        if (gen != onlineGen.get()) return;
        // ok if anything was actually heard; JS falls back only on total
        // failure, avoiding double-reading after a mid-sequence error.
        onlineTtsDone(seqId, played > 0, gen);
    }

    private boolean hostAllowed(String urlStr) {
        try {
            URL u = new URL(urlStr);
            if (!"https".equalsIgnoreCase(u.getProtocol())) return false;
            String host = u.getHost().toLowerCase(Locale.US);
            for (String h : ALLOWED_HOSTS) {
                if (host.equals(h) || host.endsWith("." + h)) return true;
            }
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    private void sendCallback(final String callbackId, final String payload) {
        final String js = "window.__nativeCb && window.__nativeCb("
                + JSONObject.quote(callbackId) + "," + JSONObject.quote(payload) + ")";
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript(js, null);
            }
        });
    }

    // Redirect targets are re-checked against the same allowlist as the
    // original URL (v2.2): an allowlisted host must not be able to bounce
    // native fetch/TTS to an arbitrary host (or down to http). exactHost
    // != null means that single https host only (online TTS); otherwise
    // the ALLOWED_HOSTS list applies (catalog/EPUB/Wikipedia).
    private boolean redirectHostAllowed(String urlStr, String exactHost) {
        if (exactHost == null) return hostAllowed(urlStr);
        try {
            URL u = new URL(urlStr);
            return "https".equalsIgnoreCase(u.getProtocol())
                    && exactHost.equalsIgnoreCase(u.getHost());
        } catch (Exception e) {
            return false;
        }
    }

    // GET with manual redirect handling: at most 5 hops, every hop
    // (including the first) must pass the allowlist, relative Location
    // headers are resolved against the current URL. Returns the final
    // connection with its response code already read; throws on a
    // disallowed hop, a missing Location, or too many redirects.
    private HttpURLConnection openFollowingRedirects(String urlStr, String userAgent,
                                                     String accept, String exactHost,
                                                     int connectTimeoutMs,
                                                     int readTimeoutMs) throws Exception {
        String current = urlStr;
        for (int hop = 0; hop <= 5; hop++) {
            if (!redirectHostAllowed(current, exactHost)) {
                throw new IOException(hop == 0 ? "host not allowed"
                        : "redirect host not allowed");
            }
            HttpURLConnection c = (HttpURLConnection) new URL(current).openConnection();
            c.setConnectTimeout(connectTimeoutMs);
            c.setReadTimeout(readTimeoutMs);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent", userAgent);
            c.setRequestProperty("Accept", accept);
            int code = c.getResponseCode();
            if (code == 301 || code == 302 || code == 303
                    || code == 307 || code == 308) {
                String location = c.getHeaderField("Location");
                c.disconnect();
                if (location == null || location.trim().isEmpty()) {
                    throw new IOException("redirect without location");
                }
                if (hop == 5) throw new IOException("too many redirects");
                current = new URL(new URL(current), location.trim()).toString();
                continue;
            }
            return c;
        }
        throw new IOException("too many redirects");
    }

    private HttpURLConnection open(String urlStr) throws Exception {
        return openFollowingRedirects(urlStr,
                "KidsTVLearning/1.2 (family Android TV app)",
                "application/json, text/plain, */*", null, 20000, 60000);
    }

    public class Bridge {
        @JavascriptInterface
        public void speak(final String text, final String lang, final double rate) {
            if (text == null || text.trim().isEmpty()) return;
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    stopOnlineTts();
                    if (!ttsInitDone) {
                        // TTS engine still initialising: queue latest utterance
                        // instead of dropping it (v1 bug: silent first taps).
                        pendingText = text; pendingLang = lang;
                        return;
                    }
                    doSpeak(text, lang, rate);
                }
            });
        }

        @JavascriptInterface
        public String ttsStatus() {
            try {
                JSONObject o = new JSONObject();
                o.put("ready", ttsReady);
                o.put("initDone", ttsInitDone);
                String engine = "";
                if (tts != null && Build.VERSION.SDK_INT >= 26) {
                    try { engine = tts.getDefaultEngine(); } catch (Exception ignored) {}
                }
                o.put("engine", engine == null ? "" : engine);
                o.put("enAvailable", langAvailable("en"));
                o.put("zhAvailable", langAvailable("zh"));
                return o.toString();
            } catch (Exception e) {
                return "{\"ready\":false,\"initDone\":false,\"engine\":\"\","
                        + "\"enAvailable\":false,\"zhAvailable\":false}";
            }
        }

        @JavascriptInterface
        public void stopSpeak() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    stopOnlineTts();
                    pendingText = null; pendingLang = null;
                    if (tts != null) try { tts.stop(); } catch (Exception ignored) {}
                }
            });
        }

        // Online TTS (v1.5): jsonChunks = JSON array of <=180-char strings
        // (chunked in JS), lang = "en"|"zh". Cancels any previous online
        // narration, clips and device TTS. Result via __onlineTtsDone.
        @JavascriptInterface
        public void speakOnline(final String jsonChunks, final String lang, final int seqId, final double rate) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    // Fresh sequence token for this narration; any older
                    // download/playback thread now sees itself as stale.
                    final int gen = stopOnlineTts();
                    onlineRate = clampRate(rate);
                    stopClipPlayer();
                    pendingText = null; pendingLang = null;
                    if (tts != null) { try { tts.stop(); } catch (Exception ignored) {} }
                    final List<String> chunks = new ArrayList<>();
                    try {
                        JSONArray arr = new JSONArray(jsonChunks);
                        for (int i = 0; i < arr.length() && chunks.size() < 200; i++) {
                            String c = arr.optString(i, "").trim();
                            if (!c.isEmpty()) chunks.add(c.length() > 200 ? c.substring(0, 200) : c);
                        }
                    } catch (Exception ignored) {}
                    if (chunks.isEmpty()) { onlineTtsDone(seqId, false, gen); return; }
                    final String l = "zh".equals(lang) ? "zh" : "en";
                    new Thread(new Runnable() {
                        @Override public void run() { runOnlineTts(chunks, l, seqId, gen); }
                    }).start();
                }
            });
        }


        @JavascriptInterface
        public void playClips(final String jsonNames, final int seqId, final double rate) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    // Clips and TTS must not overlap; stopping TTS here does
                    // NOT stop clips (separate stopClips), and vice versa.
                    stopOnlineTts();
                    clipRate = clampRate(rate);
                    pendingText = null; pendingLang = null;
                    if (tts != null) { try { tts.stop(); } catch (Exception ignored) {} }
                    stopClipPlayer();
                    try {
                        JSONArray arr = new JSONArray(jsonNames);
                        for (int i = 0; i < arr.length(); i++) {
                            String n = arr.optString(i, "");
                            if (n.matches("[a-z0-9][a-z0-9-]*")) clipQueue.add(n);
                        }
                    } catch (Exception ignored) {}
                    if (clipQueue.isEmpty()) { clipSeqDone(seqId, false); return; }
                    clipSeqId = seqId;
                    playNextClip();
                }
            });
        }

        @JavascriptInterface
        public void stopClips() {
            runOnUiThread(new Runnable() {
                @Override public void run() { stopClipPlayer(); }
            });
        }

        @JavascriptInterface
        public void fetchText(final String url, final String callbackId) {
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        if (!hostAllowed(url)) { sendCallback(callbackId, "{\"error\":\"host not allowed\"}"); return; }
                        HttpURLConnection c = open(url);
                        int code = c.getResponseCode();
                        InputStream in = (code >= 200 && code < 300) ? c.getInputStream() : c.getErrorStream();
                        if (in == null) { sendCallback(callbackId, "{\"error\":\"HTTP " + code + "\"}"); return; }
                        BufferedReader br = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8));
                        StringBuilder sb = new StringBuilder();
                        char[] buf = new char[16384];
                        int n;
                        while ((n = br.read(buf)) > 0) sb.append(buf, 0, n);
                        br.close();
                        if (code < 200 || code >= 300) {
                            sendCallback(callbackId, "{\"error\":\"HTTP " + code + "\"}");
                        } else {
                            sendCallback(callbackId, sb.toString());
                        }
                    } catch (Exception e) {
                        sendCallback(callbackId, "{\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}");
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void fetchEpub(final String url, final String callbackId) {
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        if (!hostAllowed(url)) { sendCallback(callbackId, "{\"error\":\"host not allowed\"}"); return; }
                        HttpURLConnection c = open(url);
                        int code = c.getResponseCode();
                        if (code < 200 || code >= 300) { sendCallback(callbackId, "{\"error\":\"HTTP " + code + "\"}"); return; }
                        InputStream in = c.getInputStream();
                        ByteArrayOutputStream bos = new ByteArrayOutputStream();
                        byte[] buf = new byte[16384];
                        int n;
                        long total = 0;
                        while ((n = in.read(buf)) > 0) {
                            total += n;
                            if (total > 40L * 1024 * 1024) { sendCallback(callbackId, "{\"error\":\"book too large\"}"); return; }
                            bos.write(buf, 0, n);
                        }
                        in.close();
                        String json = parseEpub(bos.toByteArray(), url);
                        sendCallback(callbackId, json);
                    } catch (Exception e) {
                        sendCallback(callbackId, "{\"error\":" + JSONObject.quote(String.valueOf(e.getMessage())) + "}");
                    }
                }
            }).start();
        }


        // ---- Check for updates (v2.5, button only, no auto-check) ----
        @JavascriptInterface
        public String appVersion() {
            try {
                PackageInfo pi = getPackageManager()
                        .getPackageInfo(getPackageName(), 0);
                JSONObject o = new JSONObject();
                o.put("versionCode", pi.versionCode);
                o.put("versionName", pi.versionName == null ? "" : pi.versionName);
                return o.toString();
            } catch (Exception e) {
                return "{\"versionCode\":0,\"versionName\":\"\"}";
            }
        }

        @JavascriptInterface
        public boolean canInstallUpdates() {
            if (Build.VERSION.SDK_INT >= 26) {
                try {
                    return getPackageManager().canRequestPackageInstalls();
                } catch (Exception ignored) { return false; }
            }
            return true;
        }

        @JavascriptInterface
        public void openInstallSettings() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        Intent i = new Intent(
                                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:" + getPackageName()));
                        startActivity(i);
                    } catch (Exception ignored) {
                        try {
                            startActivity(new Intent(
                                    Settings.ACTION_SECURITY_SETTINGS));
                        } catch (Exception ignored2) {}
                    }
                }
            });
        }

        // Download the update APK (allowlisted hosts + redirect checks,
        // same as fetchText), report progress via window.__updateProgress,
        // verify size, then hand it to the system installer. Android
        // always asks the user to confirm the install itself.
        @JavascriptInterface
        public void cancelUpdateDownload() {
            int gen = updateGen.get();
            updateCancelledGen.set(gen);
            if (updateConnGen == gen) {
                HttpURLConnection c = updateConn;
                if (c != null) try { c.disconnect(); } catch (Exception ignored) {}
            }
        }
        private boolean updateCancelled(int gen) {
            return updateCancelledGen.get() == gen;
        }

        @JavascriptInterface
        public void downloadUpdate(final String url, final long expectedSize,
                                   final String callbackId) {
            if (!updateInFlight.compareAndSet(false, true)) {
                sendCallback(callbackId, "{\"error\":\"download already running\"}");
                return;
            }
            final int gen = updateGen.incrementAndGet();
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        if (!hostAllowed(url)) {
                            sendCallback(callbackId, "{\"error\":\"host not allowed\"}");
                            return;
                        }
                        HttpURLConnection c = openFollowingRedirects(url,
                                "KidsTVLearning update check",
                                "application/vnd.android.package-archive, */*",
                                null, 20000, 120000);
                        updateConn = c; updateConnGen = gen;
                        if (updateCancelled(gen)) {
                            c.disconnect();
                            sendCallback(callbackId, "{\"cancelled\":true}");
                            return;
                        }
                        int code = c.getResponseCode();
                        if (code < 200 || code >= 300) {
                            sendCallback(callbackId, "{\"error\":\"HTTP " + code + "\"}");
                            return;
                        }
                        long total = c.getContentLengthLong();
                        if (total <= 0) total = expectedSize;
                        File out = new File(getCacheDir(), ApkProvider.FILE_NAME);
                        InputStream in = c.getInputStream();
                        FileOutputStream fos = new FileOutputStream(out);
                        byte[] buf = new byte[65536];
                        int n; long done = 0; int lastPct = -1;
                        while ((n = in.read(buf)) > 0) {
                            if (updateCancelled(gen)) {
                                fos.close(); in.close(); out.delete();
                                sendCallback(callbackId, "{\"cancelled\":true}");
                                return;
                            }
                            done += n;
                            if (done > 200L * 1024 * 1024) {
                                fos.close(); in.close(); out.delete();
                                sendCallback(callbackId, "{\"error\":\"update too large\"}");
                                return;
                            }
                            fos.write(buf, 0, n);
                            if (total > 0) {
                                int pct = (int) Math.min(100, done * 100 / total);
                                if (pct != lastPct) {
                                    lastPct = pct;
                                    sendUpdateProgress(pct);
                                }
                            }
                        }
                        fos.close(); in.close();
                        if (updateCancelled(gen)) {
                            out.delete();
                            sendCallback(callbackId, "{\"cancelled\":true}");
                            return;
                        }
                        if (expectedSize > 0 && out.length() != expectedSize) {
                            out.delete();
                            sendCallback(callbackId, "{\"error\":\"size mismatch\"}");
                            return;
                        }
                        sendUpdateProgress(100);
                        launchInstaller(out);
                        sendCallback(callbackId, "{\"ok\":true}");
                    } catch (Exception e) {
                        if (updateCancelled(gen)) {
                            try { new File(getCacheDir(), ApkProvider.FILE_NAME).delete(); }
                            catch (Exception ignored) {}
                            sendCallback(callbackId, "{\"cancelled\":true}");
                        } else {
                            sendCallback(callbackId, "{\"error\":"
                                    + JSONObject.quote(String.valueOf(e.getMessage())) + "}");
                        }
                    } finally {
                        if (updateConnGen == gen) {
                            updateConn = null; updateConnGen = -1;
                        }
                        updateInFlight.set(false);
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(new Runnable() {
                @Override public void run() { finish(); }
            });
        }
    }


    private void sendUpdateProgress(final int pct) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript(
                        "window.__updateProgress&&window.__updateProgress("
                                + pct + ")", null);
            }
        });
    }

    private void launchInstaller(final File apk) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                Uri uri = new Uri.Builder()
                        .scheme("content")
                        .authority(ApkProvider.AUTHORITY)
                        .appendPath(ApkProvider.FILE_NAME)
                        .build();
                Intent i = new Intent(Intent.ACTION_VIEW);
                i.setDataAndType(uri,
                        "application/vnd.android.package-archive");
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION
                        | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            }
        });
    }

    private String parseEpub(byte[] data, String sourceUrl) throws Exception {
        File dir = new File(getCacheDir(), "books/" + Math.abs(sourceUrl.hashCode()));
        if (!dir.exists()) dir.mkdirs();
        Map<String, String> textPages = new HashMap<>();
        Map<String, String> imageFiles = new HashMap<>();
        String opfXml = "";
        String dirCanonical = dir.getCanonicalPath() + File.separator;
        ZipInputStream zis = new ZipInputStream(new java.io.ByteArrayInputStream(data));
        try {
            ZipEntry entry;
            int entryCount = 0;
            long totalBytes = 0;
            while ((entry = zis.getNextEntry()) != null) {
                // Unzip caps (v2.2): entry count, per-entry and total
                // uncompressed size, enforced while streaming so a zip
                // bomb is rejected before it is fully expanded in memory.
                if (++entryCount > EPUB_MAX_ENTRIES) {
                    throw new IOException("book too large (too many files)");
                }
                String name = entry.getName();
                String lower = name.toLowerCase(Locale.US);
                ByteArrayOutputStream bos = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                long entryBytes = 0;
                while ((n = zis.read(buf)) > 0) {
                    entryBytes += n;
                    totalBytes += n;
                    if (entryBytes > EPUB_MAX_ENTRY_BYTES
                            || totalBytes > EPUB_MAX_TOTAL_BYTES) {
                        throw new IOException("book too large (uncompressed)");
                    }
                    bos.write(buf, 0, n);
                }
                byte[] bytes = bos.toByteArray();
                if (entry.isDirectory()) {
                    // counted above, nothing to keep
                } else if (lower.endsWith(".opf")) {
                    opfXml = new String(bytes, StandardCharsets.UTF_8);
                } else if (lower.endsWith(".xhtml") || lower.endsWith(".html") || lower.endsWith(".htm")) {
                    textPages.put(name, new String(bytes, StandardCharsets.UTF_8));
                } else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png")
                        || lower.endsWith(".gif") || lower.endsWith(".webp") || lower.endsWith(".svg")) {
                    String safe = name.replaceAll("[^A-Za-z0-9._-]", "_");
                    File f = new File(dir, safe);
                    // Zip-slip guard: even after sanitising, the target
                    // must canonically stay inside this book's cache dir.
                    if (!f.getCanonicalPath().startsWith(dirCanonical)) {
                        throw new IOException("bad book file path");
                    }
                    FileOutputStream fos = new FileOutputStream(f);
                    fos.write(bytes);
                    fos.close();
                    // Served via shouldInterceptRequest; WebView file
                    // access is disabled, so file:// would not load.
                    String imgUrl = "https://" + BOOK_IMG_HOST + BOOK_IMG_PREFIX
                            + dir.getName() + "/" + safe;
                    imageFiles.put(name, imgUrl);
                    String base = name.substring(name.lastIndexOf('/') + 1);
                    imageFiles.put(base, imgUrl);
                }
                zis.closeEntry();
            }
        } finally {
            try { zis.close(); } catch (Exception ignored) {}
        }

        List<String> pageNames = new ArrayList<>();
        for (String name : textPages.keySet()) {
            String base = name.substring(name.lastIndexOf('/') + 1).toLowerCase(Locale.US);
            if (base.equals("nav.xhtml") || base.equals("toc.xhtml") || base.equals("cover.xhtml")) continue;
            pageNames.add(name);
        }
        Collections.sort(pageNames, new Comparator<String>() {
            @Override public int compare(String a, String b) {
                int na = leadingNumber(a), nb = leadingNumber(b);
                if (na != nb) return na - nb;
                return a.compareTo(b);
            }
        });

        // Book metadata: GDL catalog says English, but verify against the
        // EPUB itself (v1.6: "The Observant Little Snake" is an English
        // story whose title page carries Lao author names and whose last
        // pages are publisher credits -- those must not reach the child).
        String bookTitle = opfField(opfXml, "title");
        String bookLang = opfField(opfXml, "language").toLowerCase(Locale.US);
        List<JSONObject> kept = new ArrayList<>();
        List<String> keptAlt = new ArrayList<>();
        for (String name : pageNames) {
            String html = textPages.get(name);
            String img = "";
            String alt = "";
            java.util.regex.Matcher m = java.util.regex.Pattern
                    .compile("(?is)<img\\b[^>]*>")
                    .matcher(html);
            if (m.find()) {
                String tag = m.group(0);
                java.util.regex.Matcher sm = java.util.regex.Pattern
                        .compile("(?i)src\\s*=\\s*[\'\"]([^\'\"]+)[\'\"]").matcher(tag);
                java.util.regex.Matcher am = java.util.regex.Pattern
                        .compile("(?i)alt\\s*=\\s*[\'\"]([^\'\"]*)[\'\"]").matcher(tag);
                if (am.find()) alt = decodeEntities(am.group(1));
                if (sm.find()) {
                    String src = sm.group(1);
                    String decoded = java.net.URLDecoder.decode(src, "UTF-8");
                    String pageDir = name.contains("/") ? name.substring(0, name.lastIndexOf('/') + 1) : "";
                    String[] candidates = {decoded, pageDir + decoded,
                            decoded.substring(decoded.lastIndexOf('/') + 1)};
                    for (String cand : candidates) {
                        String norm = cand.replace("../", "").replace("./", "");
                        if (imageFiles.containsKey(norm)) { img = imageFiles.get(norm); break; }
                        if (imageFiles.containsKey(cand)) { img = imageFiles.get(cand); break; }
                    }
                }
            }
            String text = cleanPageText(htmlToText(html));
            int textKept = 0;
            for (JSONObject pg : kept) if (!pg.optString("text").isEmpty()) textKept++;
            if (isCreditsPage(text, textKept)) continue;
            if (text.isEmpty() && img.isEmpty()) continue;
            JSONObject page = new JSONObject();
            page.put("text", text);
            page.put("img", img);
            kept.add(page);
            keptAlt.add(alt.toLowerCase(Locale.US));
        }
        // Drop a leading title/cover page (title only, or image only) and
        // trailing image-only/logo pages; story image-only pages in the
        // middle are kept (some books put the words inside the picture).
        while (kept.size() > 1) {
            String t = kept.get(0).optString("text").trim();
            boolean titleOnly = !bookTitle.isEmpty()
                    && normalizeTitle(t).equals(normalizeTitle(bookTitle));
            if (titleOnly || t.isEmpty()) { kept.remove(0); keptAlt.remove(0); }
            else break;
        }
        while (kept.size() > 1) {
            int last = kept.size() - 1;
            String t = kept.get(last).optString("text").trim();
            if (t.isEmpty() || keptAlt.get(last).contains("logo")) {
                kept.remove(last); keptAlt.remove(last);
            } else break;
        }
        // Language guard: an English shelf book must actually read as
        // English. If the EPUB declares another language, or the kept text
        // is mostly non-Latin script, return no pages so the UI can ask
        // the child to pick another book instead of showing garbage.
        int latin = 0, other = 0;
        for (JSONObject pg : kept) {
            int[] c = letterCounts(pg.optString("text"));
            latin += c[0]; other += c[1];
        }
        boolean langOk = bookLang.isEmpty() || bookLang.startsWith("en");
        boolean textOk = latin >= 20 && latin >= other;
        JSONArray pages = new JSONArray();
        if (langOk && textOk) {
            for (JSONObject pg : kept) pages.put(pg);
        }
        JSONObject out = new JSONObject();
        out.put("pages", pages);
        return out.toString();
    }

    private int leadingNumber(String path) {
        String base = path.substring(path.lastIndexOf('/') + 1);
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("(\\d+)").matcher(base);
        if (m.find()) {
            try { return Integer.parseInt(m.group(1)); } catch (Exception ignored) {}
        }
        return Integer.MAX_VALUE;
    }

    private String opfField(String opf, String field) {
        if (opf == null || opf.isEmpty()) return "";
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("(?is)<dc:" + field + "[^>]*>(.*?)</dc:" + field + ">")
                .matcher(opf);
        return m.find() ? decodeEntities(m.group(1)).trim() : "";
    }

    private String normalizeTitle(String t) {
        return t.toLowerCase(Locale.US).replaceAll("[^a-z0-9]", "");
    }

    // [latinLetters, otherLetters] -- Lao/Thai/CJK/etc count as other.
    private int[] letterCounts(String t) {
        int latin = 0, other = 0;
        for (int i = 0; i < t.length(); i++) {
            char c = t.charAt(i);
            if (!Character.isLetter(c)) continue;
            if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')
                    || (c >= 0xC0 && c <= 0x24F)) latin++;
            else other++;
        }
        return new int[]{latin, other};
    }

    // Drop lines that are mostly non-Latin script (e.g. Lao author names
    // on an English book's title page) and leftover markup fragments.
    private String cleanPageText(String text) {
        StringBuilder sb = new StringBuilder();
        for (String line : text.split("\n")) {
            String ln = line.trim();
            if (ln.isEmpty()) continue;
            if (ln.matches("(?i)page\\s+\\d+")) continue;
            int[] c = letterCounts(ln);
            if (c[0] + c[1] >= 4 && c[0] < c[1]) continue;
            if (sb.length() > 0) sb.append("\n");
            sb.append(ln);
        }
        return sb.toString().trim();
    }

    // Title/credits/back-matter detection. keptSoFar==0 means front matter.
    private boolean isCreditsPage(String text, int keptSoFar) {
        if (text.isEmpty()) return false;
        String low = text.toLowerCase(Locale.US);
        String[] backMatter = {"brought to you by", "original story",
            "released under", "creative commons", "all children reading",
            "does not necessarily reflect", "letsreadasia", "booksforasia",
            "for full terms", "contributing translators", "nonprofit",
            "global book alliance", "some rights reserved"};
        for (String marker : backMatter) if (low.contains(marker)) return true;
        if (text.length() > 400 && (low.contains("\u00a9") || low.contains("copyright")
                || low.contains("license") || low.contains("licence"))) return true;
        // Front-matter credits: "Title Author: X Illustrator: Y ..."
        if (keptSoFar == 0 && text.length() < 300
                && (low.contains("author:") || low.contains("illustrator:")
                    || low.contains("translator:"))) return true;
        return false;
    }

    private String decodeEntities(String t) {
        // Numeric entities first (&#160; &#x2019;), then named ones.
        java.util.regex.Matcher m = java.util.regex.Pattern
                .compile("&#(x[0-9a-fA-F]+|\\d+);").matcher(t);
        StringBuffer sb = new StringBuffer();
        while (m.find()) {
            String code = m.group(1);
            int cp;
            try {
                cp = code.startsWith("x") ? Integer.parseInt(code.substring(1), 16)
                                          : Integer.parseInt(code);
            } catch (Exception e) { cp = 32; }
            m.appendReplacement(sb, java.util.regex.Matcher.quoteReplacement(
                    cp == 160 ? " " : String.valueOf((char) cp)));
        }
        m.appendTail(sb);
        t = sb.toString();
        String[][] named = {{"&nbsp;", " "}, {"&amp;", "&"}, {"&lt;", "<"},
            {"&gt;", ">"}, {"&quot;", "\""}, {"&apos;", "'"},
            {"&rsquo;", "\u2019"}, {"&lsquo;", "\u2018"},
            {"&rdquo;", "\u201d"}, {"&ldquo;", "\u201c"},
            {"&hellip;", "\u2026"}, {"&mdash;", "\u2014"},
            {"&ndash;", "\u2013"}, {"&copy;", "\u00a9"}};
        for (String[] pair : named) t = t.replace(pair[0], pair[1]);
        // Unknown entities are markup noise, not story text.
        t = t.replaceAll("&[a-zA-Z][a-zA-Z0-9]{1,10};", " ");
        return t;
    }

    private String htmlToText(String html) {
        String t = html;
        // v1.6 root-cause fix: GDL-generated EPUB pages start with
        // <!DOCTYPE html[<!ENTITY nbsp "&#160;">]> -- the old tag regex
        // <[^>]+> stopped at the entity's ">", leaving "]>" at the top of
        // every page (the "greater than" the user kept seeing). Strip the
        // DOCTYPE including its internal subset, comments, CDATA markers
        // and processing instructions before touching real tags.
        t = t.replaceAll("(?is)<!DOCTYPE(?:[^>\\[]|\\[.*?\\])*>", " ");
        t = t.replaceAll("(?is)<!--.*?-->", " ");
        t = t.replaceAll("(?is)<!\\[CDATA\\[(.*?)\\]\\]>", "$1");
        t = t.replaceAll("(?s)<\\?.*?\\?>", " ");
        t = t.replaceAll("(?is)<script\\b.*?</script>", " ");
        t = t.replaceAll("(?is)<style\\b.*?</style>", " ");
        t = t.replaceAll("(?is)<head\\b.*?</head>", " ");
        t = t.replaceAll("(?is)<nav\\b.*?</nav>", " ");
        t = t.replaceAll("(?i)<br\\s*/?>", "\n");
        t = t.replaceAll("(?i)</(p|div|h[1-6]|li|tr|section|article)>", "\n");
        // Tag strip that respects quoted attribute values containing ">".
        t = t.replaceAll("<(?:[^>\'\"]|\"[^\"]*\"|'[^']*')*>", " ");
        t = decodeEntities(t);
        // Residual fragments if a source was malformed.
        t = t.replace("]]>", " ").replace("]>", " ");
        t = t.replaceAll("(?m)^[\\s>]+", "");
        t = t.replaceAll("[ \\t]+", " ");
        t = t.replaceAll("\\n\\s*\\n+", "\n");
        return t.trim();
    }
}
