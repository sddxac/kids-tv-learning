package com.kidstv.learning;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Matrix;
import android.graphics.pdf.PdfRenderer;
import com.tom_roush.pdfbox.android.PDFBoxResourceLoader;
import com.tom_roush.pdfbox.pdmodel.PDDocument;
import com.tom_roush.pdfbox.text.PDFTextStripper;
import com.google.android.gms.tasks.Tasks;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.Text;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.chinese.ChineseTextRecognizerOptions;
import android.media.ExifInterface;
import android.media.MediaRecorder;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.util.Base64;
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
    // v4.3 OCR (ML Kit bundled Chinese+Latin model, fully on-device,
    // no Google Play services / network needed): generation token +
    // in-flight flag; cancel stops between pages (a page already
    // being recognised finishes, then the loop stops).
    private final AtomicInteger ocrGen = new AtomicInteger(0);
    private final AtomicBoolean ocrInFlight = new AtomicBoolean(false);
    // v4.4: active generation + worker, so cancel can interrupt the
    // page wait and an immediate retry supersedes a cancelled run
    // instead of failing with "already running" for up to 120s.
    private final AtomicInteger ocrActiveGen = new AtomicInteger(-1);
    private volatile Thread ocrThread = null;
    // v4.5: recognitions are serialised on this lock. A retry after
    // cancel waits for the in-flight page to finish (bitmap/recogniser
    // still in use) instead of running two ML Kit tasks at once on a
    // low-memory TV box. The JS cancel itself stays immediate.
    private final Object ocrLock = new Object();
    // v4.6 save-online-book: generation token; cancel bumps it, the
    // download loop checks between chunks and cleans its temp dir.
    private final AtomicInteger saveGen = new AtomicInteger(0);
    private final AtomicBoolean saveInFlight = new AtomicBoolean(false);
    private final AtomicInteger saveActiveGen = new AtomicInteger(-1);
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
    // v3.5 My Books: parent-imported/made books + voice recordings in
    // app-private filesDir/mybooks/<bookId>/, served via the same fake
    // host intercept so WebView file access stays disabled.
    private static final String MY_BOOK_PREFIX = "/mybook/";
    private static final int REQ_PICK_IMPORT = 4101;
    private static final int REQ_PICK_IMAGE = 4102;
    private static final int REQ_RECORD_AUDIO = 4103;
    private static final int REQ_PICK_AUDIO = 4104;
    private static final int REQ_EXPORT_BACKUP = 4105;
    private static final int REQ_IMPORT_BACKUP = 4106;
    private String pendingBackupPayload = null;
    private static final int MY_MAX_PAGES = 60;
    private static final long MY_MAX_FILE_BYTES = 50L * 1024 * 1024;
    private static final long MY_MAX_BOOK_BYTES = 80L * 1024 * 1024;
    private String pendingPickCallback = null;
    private String pendingPickBookId = null;
    private MediaRecorder myRecorder = null;
    private File myRecordingFile = null;
    private long myRecordingStartedAt = 0;
    private String pendingRecordBookId = null;
    private String pendingRecordCallback = null;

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
            "release-assets.githubusercontent.com",
            // v5.1: Gitee China mirror. Verified 2026-12-29:
            // gitee.com/.../raw/... 302 -> raw.giteeusercontent.com;
            // releases/download/... 302 -> gitee.com/attach_files/...
            // 302 -> foruda.gitee.com (subdomain of gitee.com).
            "gitee.com",
            "raw.giteeusercontent.com"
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
                if (BOOK_IMG_HOST.equals(uri.getHost())
                        && uri.getPath() != null
                        && uri.getPath().startsWith(MY_BOOK_PREFIX)) {
                    return serveMyBookFile(uri.getPath());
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

    private WebResourceResponse serveMyBookFile(String path) {
        try {
            String rest = path.substring(MY_BOOK_PREFIX.length());
            int slash = rest.indexOf('/');
            if (slash <= 0) throw new IOException("bad my-book path");
            String bookId = rest.substring(0, slash);
            String fileName = rest.substring(slash + 1);
            if (!bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")
                    || !fileName.matches("[A-Za-z0-9][A-Za-z0-9._-]*")
                    || fileName.contains("..")) {
                throw new IOException("bad my-book path");
            }
            File base = new File(getFilesDir(), "mybooks");
            File f = new File(new File(base, bookId), fileName);
            String basePath = base.getCanonicalPath() + File.separator;
            if (!f.getCanonicalPath().startsWith(basePath) || !f.isFile()) {
                throw new IOException("my-book file not found");
            }
            String lower = fileName.toLowerCase(Locale.US);
            String mime = lower.endsWith(".png") ? "image/png"
                    : lower.endsWith(".webp") ? "image/webp"
                    : lower.endsWith(".m4a") ? "audio/mp4"
                    : lower.endsWith(".mp3") ? "audio/mpeg"
                    : lower.endsWith(".wav") ? "audio/wav"
                    : lower.endsWith(".ogg") ? "audio/ogg"
                    : lower.endsWith(".aac") ? "audio/aac"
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
        cancelMyRecordingInternal();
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
        // v5.2: PlaybackParams is API 23+ but minSdk is 21 (Android
        // 5/6 TVs). Touching it below 23 throws NoClassDefFoundError
        // -- an Error, not an Exception -- which crashed narration.
        // Below 23 play at normal speed; pitch correction (natural
        // voice at 0.8x / 1.25x) only where the class exists.
        if (Build.VERSION.SDK_INT < 23) return;
        try {
            mp.setPlaybackParams(new PlaybackParams()
                    .setSpeed(rate).setPitch(1.0f)
                    .setAudioFallbackMode(PlaybackParams.AUDIO_FALLBACK_MODE_DEFAULT));
        } catch (Throwable ignored) {}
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

        // v3.7 listening player: pause/resume the current bundled clip
        // without losing the sequence position.
        @JavascriptInterface
        public void pauseClips() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (clipPlayer != null) {
                        try {
                            if (clipPlayer.isPlaying()) clipPlayer.pause();
                        } catch (Exception ignored) {}
                    }
                }
            });
        }

        @JavascriptInterface
        public void resumeClips() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (clipPlayer != null && clipSeqId >= 0) {
                        try { clipPlayer.start(); } catch (Exception ignored) {}
                    }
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
                // v5.2: JS hides OCR below API 23 (ML Kit not started).
                o.put("sdkInt", Build.VERSION.SDK_INT);
                o.put("ocrSupported", Build.VERSION.SDK_INT >= 23);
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

        // ---- v3.5 My Books: import / maker image / recording ----
        @JavascriptInterface
        public void pickMyBookImport(final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingPickCallback = callbackId;
                    pendingPickBookId = null;
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("*/*");
                    i.putExtra(Intent.EXTRA_MIME_TYPES,
                            new String[]{"application/pdf", "image/*"});
                    i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    try {
                        startActivityForResult(i, REQ_PICK_IMPORT);
                    } catch (Exception e) {
                        pendingPickCallback = null;
                        sendCallback(callbackId,
                                "{\"error\":\"no file picker\"}");
                    }
                }
            });
        }

        @JavascriptInterface
        public void pickMyBookImage(final String bookId,
                                    final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingPickCallback = callbackId;
                    pendingPickBookId = bookId;
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("image/*");
                    try {
                        startActivityForResult(i, REQ_PICK_IMAGE);
                    } catch (Exception e) {
                        pendingPickCallback = null;
                        sendCallback(callbackId,
                                "{\"error\":\"no file picker\"}");
                    }
                }
            });
        }

        @JavascriptInterface
        public void pickMyBookAudio(final String bookId,
                                    final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingPickCallback = callbackId;
                    pendingPickBookId = bookId;
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("audio/*");
                    try {
                        startActivityForResult(i, REQ_PICK_AUDIO);
                    } catch (Exception e) {
                        pendingPickCallback = null;
                        sendCallback(callbackId,
                                "{\"error\":\"no file picker\"}");
                    }
                }
            });
        }

        @JavascriptInterface
        public void startMyRecording(final String bookId,
                                     final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (!getPackageManager().hasSystemFeature(
                            PackageManager.FEATURE_MICROPHONE)) {
                        sendCallback(callbackId,
                                "{\"error\":\"no-mic\"}");
                        return;
                    }
                    // v5.0 minSdk 21: runtime permissions exist from
                    // API 23; below that RECORD_AUDIO is granted at
                    // install time, and checkSelfPermission would crash.
                    if (Build.VERSION.SDK_INT >= 23 &&
                            checkSelfPermission(Manifest.permission.RECORD_AUDIO)
                            != PackageManager.PERMISSION_GRANTED) {
                        pendingRecordBookId = bookId;
                        pendingRecordCallback = callbackId;
                        requestPermissions(new String[]{
                                Manifest.permission.RECORD_AUDIO},
                                REQ_RECORD_AUDIO);
                        return;
                    }
                    beginMyRecording(bookId, callbackId);
                }
            });
        }

        @JavascriptInterface
        public void stopMyRecording(final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    if (myRecorder == null) {
                        sendCallback(callbackId,
                                "{\"error\":\"not recording\"}");
                        return;
                    }
                    File f = myRecordingFile;
                    long duration = System.currentTimeMillis()
                            - myRecordingStartedAt;
                    try {
                        myRecorder.stop();
                    } catch (Exception e) {
                        releaseMyRecorder();
                        if (f != null) f.delete();
                        sendCallback(callbackId,
                                "{\"error\":\"empty recording\"}");
                        return;
                    }
                    releaseMyRecorder();
                    if (f == null || !f.isFile() || f.length() < 1024) {
                        if (f != null) f.delete();
                        sendCallback(callbackId,
                                "{\"error\":\"empty recording\"}");
                        return;
                    }
                    try {
                        JSONObject o = new JSONObject();
                        o.put("file", f.getParentFile().getName()
                                + "/" + f.getName());
                        o.put("size", f.length());
                        o.put("durationMs", duration);
                        sendCallback(callbackId, o.toString());
                    } catch (Exception e) {
                        sendCallback(callbackId,
                                "{\"error\":\"recording failed\"}");
                    }
                }
            });
        }

        @JavascriptInterface
        public void cancelMyRecording() {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    cancelMyRecordingInternal();
                }
            });
        }

        @JavascriptInterface
        public void deleteMyBook(final String bookId) {
            if (bookId == null
                    || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) return;
            new Thread(new Runnable() {
                @Override public void run() {
                    deleteRecursive(new File(
                            new File(getFilesDir(), "mybooks"), bookId));
                }
            }).start();
        }

        @JavascriptInterface
        public void deleteMyBookFile(final String ref) {
            if (ref == null) return;
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        int slash = ref.indexOf('/');
                        if (slash <= 0) return;
                        String bookId = ref.substring(0, slash);
                        String fileName = ref.substring(slash + 1);
                        if (!bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")
                                || !fileName.matches(
                                        "[A-Za-z0-9][A-Za-z0-9._-]*")
                                || fileName.contains("..")) return;
                        File base = new File(getFilesDir(), "mybooks");
                        File f = new File(new File(base, bookId), fileName);
                        String basePath = base.getCanonicalPath()
                                + File.separator;
                        if (f.getCanonicalPath().startsWith(basePath)) {
                            f.delete();
                        }
                    } catch (Exception ignored) {}
                }
            }).start();
        }

        @JavascriptInterface
        public void myBooksStorage(final String callbackId) {
            new Thread(new Runnable() {
                @Override public void run() {
                    long bytes = dirSize(new File(getFilesDir(), "mybooks"));
                    sendCallback(callbackId,
                            "{\"bytes\":" + bytes + "}");
                }
            }).start();
        }

        // Link bookmarks: open the original https site in the system
        // browser/app. No content is fetched by this app.
        @JavascriptInterface
        public boolean openExternalLink(final String url) {
            try {
                Uri uri = Uri.parse(url == null ? "" : url);
                if (!"https".equalsIgnoreCase(uri.getScheme())
                        || uri.getHost() == null
                        || !uri.getHost().contains(".")) return false;
                Intent i = new Intent(Intent.ACTION_VIEW, uri);
                i.addCategory(Intent.CATEGORY_BROWSABLE);
                startActivity(i);
                return true;
            } catch (Exception e) {
                return false;
            }
        }

        @JavascriptInterface
        public void exportMyBackup(final String metadataJson,
                                   final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingPickCallback = callbackId;
                    pendingBackupPayload = metadataJson;
                    Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_TITLE,
                            "kids-learning-park-mybooks-backup.json");
                    try {
                        startActivityForResult(i, REQ_EXPORT_BACKUP);
                    } catch (Exception e) {
                        pendingPickCallback = null;
                        pendingBackupPayload = null;
                        sendCallback(callbackId,
                                "{\"error\":\"no file picker\"}");
                    }
                }
            });
        }

        @JavascriptInterface
        public void importMyBackup(final String callbackId) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    pendingPickCallback = callbackId;
                    Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    i.addCategory(Intent.CATEGORY_OPENABLE);
                    i.setType("application/json");
                    try {
                        startActivityForResult(i, REQ_IMPORT_BACKUP);
                    } catch (Exception e) {
                        pendingPickCallback = null;
                        sendCallback(callbackId,
                                "{\"error\":\"no file picker\"}");
                    }
                }
            });
        }


        // v3.9: OCR pages of an imported book (scanned PDF / images
        // with no text layer). refsJson: JSON array of page image
        // file names inside mybooks/<bookId>/. Progress via
        // window.__ocrProgress(done,total); result {texts:[...]} in
        // the same order. Fully offline (ML Kit bundled Chinese+Latin model).
        @JavascriptInterface
        public void ocrMyBook(final String bookId, final String refsJson,
                              final int jsSeq,
                              final String callbackId) {
            // v5.2: never start ML Kit below API 23 (Android 5/6);
            // JS hides the OCR UI there, this is the hard guard.
            if (Build.VERSION.SDK_INT < 23) {
                sendCallback(callbackId,
                        "{\"error\":\"ocr unsupported on this Android version\"}");
                return;
            }
            if (bookId == null
                    || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) {
                sendCallback(callbackId, "{\"error\":\"bad book\"}");
                return;
            }
            // A still-running, non-cancelled run blocks overlap; a
            // cancelled run (gen moved on) is superseded at once.
            if (ocrInFlight.get()
                    && ocrActiveGen.get() == ocrGen.get()) {
                sendCallback(callbackId,
                        "{\"error\":\"ocr already running\"}");
                return;
            }
            final int gen = ocrGen.incrementAndGet();
            ocrActiveGen.set(gen);
            ocrInFlight.set(true);
            Thread t = new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        String json;
                        synchronized (ocrLock) {
                            json = runOcr(bookId, refsJson, gen, jsSeq);
                        }
                        // Suppress obsolete results after cancel.
                        if (gen == ocrGen.get())
                            sendCallback(callbackId, json);
                    } catch (Exception e) {
                        if (gen == ocrGen.get())
                            sendCallback(callbackId, "{\"error\":"
                                    + JSONObject.quote(String.valueOf(
                                            e.getMessage())) + "}");
                    } finally {
                        if (ocrActiveGen.get() == gen) {
                            ocrInFlight.set(false);
                            ocrThread = null;
                        }
                    }
                }
            });
            ocrThread = t;
            t.start();
        }

        @JavascriptInterface
        public void cancelOcr() {
            // v4.5: bump generation only (suppress progress/results;
            // JS ends the operation at once and may retry, which
            // queues on ocrLock). Do NOT interrupt the worker:
            // interrupting Tasks.await would let the finally block
            // recycle the bitmap while ML Kit may still be reading
            // it. The current page finishes, then the loop stops.
            ocrGen.incrementAndGet();
        }


        // ---- v4.6: save an online (CC BY) book locally for offline
        // reading. Downloads the EPUB, parses pages (text + images)
        // into filesDir/mybooks/<bookId>/ (same private store as My
        // Books, survives app updates), falls back to H5P page images
        // if the EPUB has no readable pages. Progress via
        // window.__saveProgress(doneBytes,totalBytes,seq); result
        // {pages:[{text,imgFile,imgSize}],coverFile,coverSize,size}.
        @JavascriptInterface
        public void saveOnlineBook(final String bookId,
                                   final String epubUrl,
                                   final String thumbUrl,
                                   final String h5pJson,
                                   final int jsSeq,
                                   final String callbackId) {
            if (bookId == null
                    || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) {
                sendCallback(callbackId, "{\"error\":\"bad book\"}");
                return;
            }
            if (saveInFlight.get()
                    && saveActiveGen.get() == saveGen.get()) {
                sendCallback(callbackId,
                        "{\"error\":\"save already running\"}");
                return;
            }
            final int gen = saveGen.incrementAndGet();
            saveActiveGen.set(gen);
            saveInFlight.set(true);
            new Thread(new Runnable() {
                @Override public void run() {
                    File base = new File(getFilesDir(), "mybooks");
                    File tmp = new File(base, bookId + ".tmp-save");
                    File dest = new File(base, bookId);
                    try {
                        deleteRecursive(tmp);
                        tmp.mkdirs();
                        JSONArray pages = null;
                        String epubErr = null;
                        try {
                            byte[] data = downloadBytes(epubUrl,
                                    40L * 1024 * 1024, gen, jsSeq);
                            if (gen != saveGen.get())
                                throw new IOException("cancelled");
                            pages = parseEpubPages(data, tmp, null);
                        } catch (Exception e) {
                            epubErr = String.valueOf(e.getMessage());
                            if ("cancelled".equals(epubErr)) throw e;
                            pages = null;
                        }
                        if (pages == null || pages.length() == 0) {
                            pages = downloadH5pPages(h5pJson, tmp,
                                    gen, jsSeq);
                        }
                        if (pages == null || pages.length() == 0) {
                            throw new IOException(epubErr == null
                                    ? "no readable pages" : epubErr);
                        }
                        if (pages.length() > 80) {
                            throw new IOException("book too long");
                        }
                        // Cover thumbnail (best effort).
                        String coverFile = "";
                        long coverSize = 0;
                        if (thumbUrl != null && !thumbUrl.isEmpty()
                                && hostAllowed(thumbUrl)) {
                            try {
                                byte[] img = downloadBytes(thumbUrl,
                                        5L * 1024 * 1024, gen, jsSeq);
                                String ext = thumbUrl.toLowerCase(
                                        Locale.US).contains(".png")
                                        ? ".png" : ".jpg";
                                coverFile = "cover" + ext;
                                FileOutputStream fos = new FileOutputStream(
                                        new File(tmp, coverFile));
                                fos.write(img); fos.close();
                                coverSize = img.length;
                            } catch (Exception ignored) {
                                coverFile = ""; coverSize = 0;
                            }
                        }
                        if (gen != saveGen.get())
                            throw new IOException("cancelled");
                        deleteRecursive(dest);
                        if (!tmp.renameTo(dest))
                            throw new IOException("cannot store book");
                        JSONObject out = new JSONObject();
                        out.put("pages", pages);
                        out.put("coverFile", coverFile);
                        out.put("coverSize", coverSize);
                        out.put("size", dirSize(dest));
                        if (gen == saveGen.get())
                            sendCallback(callbackId, out.toString());
                    } catch (Exception e) {
                        deleteRecursive(tmp);
                        if (gen == saveGen.get()) {
                            String msg = String.valueOf(e.getMessage());
                            if ("cancelled".equals(msg)) {
                                sendCallback(callbackId,
                                        "{\"cancelled\":true}");
                            } else {
                                sendCallback(callbackId, "{\"error\":"
                                        + JSONObject.quote(msg) + "}");
                            }
                        }
                    } finally {
                        if (saveActiveGen.get() == gen)
                            saveInFlight.set(false);
                    }
                }
            }).start();
        }

        @JavascriptInterface
        public void cancelSaveOnlineBook() {
            saveGen.incrementAndGet();
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(new Runnable() {
                @Override public void run() { finish(); }
            });
        }
    }


    @Override
    protected void onActivityResult(int requestCode, int resultCode,
                                    Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_EXPORT_BACKUP
                || requestCode == REQ_IMPORT_BACKUP) {
            final String cb = pendingPickCallback;
            final String payload = pendingBackupPayload;
            pendingPickCallback = null;
            pendingBackupPayload = null;
            if (cb == null) return;
            if (resultCode != RESULT_OK || data == null
                    || data.getData() == null) {
                sendCallback(cb, "{\"cancelled\":true}");
                return;
            }
            final Uri uri = data.getData();
            final boolean isExport = requestCode == REQ_EXPORT_BACKUP;
            new Thread(new Runnable() {
                @Override public void run() {
                    try {
                        String json = isExport
                                ? writeMyBackup(uri, payload)
                                : readMyBackup(uri);
                        sendCallback(cb, json);
                    } catch (Exception e) {
                        sendCallback(cb, "{\"error\":"
                                + JSONObject.quote(String.valueOf(
                                        e.getMessage())) + "}");
                    }
                }
            }).start();
            return;
        }
        if (requestCode != REQ_PICK_IMPORT
                && requestCode != REQ_PICK_IMAGE
                && requestCode != REQ_PICK_AUDIO) return;
        final String callbackId = pendingPickCallback;
        final String bookId = pendingPickBookId;
        pendingPickCallback = null;
        pendingPickBookId = null;
        if (callbackId == null) return;
        if (resultCode != RESULT_OK || data == null) {
            sendCallback(callbackId, "{\"cancelled\":true}");
            return;
        }
        final List<Uri> uris = new ArrayList<>();
        ClipData clip = data.getClipData();
        if (clip != null) {
            for (int i = 0; i < clip.getItemCount(); i++) {
                Uri u = clip.getItemAt(i).getUri();
                if (u != null) uris.add(u);
            }
        } else if (data.getData() != null) {
            uris.add(data.getData());
        }
        if (uris.isEmpty()) {
            sendCallback(callbackId, "{\"cancelled\":true}");
            return;
        }
        final boolean isImport = requestCode == REQ_PICK_IMPORT;
        final boolean isAudio = requestCode == REQ_PICK_AUDIO;
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    String json = isImport
                            ? importMyBook(uris)
                            : isAudio
                            ? importMyBookAudio(bookId, uris.get(0))
                            : importMyBookImage(bookId, uris.get(0));
                    sendCallback(callbackId, json);
                } catch (Exception e) {
                    sendCallback(callbackId, "{\"error\":"
                            + JSONObject.quote(String.valueOf(
                                    e.getMessage())) + "}");
                }
            }
        }).start();
    }

    @Override
    public void onRequestPermissionsResult(int requestCode,
            String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions,
                grantResults);
        if (requestCode != REQ_RECORD_AUDIO) return;
        String callbackId = pendingRecordCallback;
        String bookId = pendingRecordBookId;
        pendingRecordCallback = null;
        pendingRecordBookId = null;
        if (callbackId == null) return;
        boolean granted = grantResults.length > 0
                && grantResults[0] == PackageManager.PERMISSION_GRANTED;
        if (granted) beginMyRecording(bookId, callbackId);
        else sendCallback(callbackId,
                "{\"error\":\"mic permission denied\"}");
    }

    private void beginMyRecording(String bookId, String callbackId) {
        try {
            if (myRecorder != null) {
                sendCallback(callbackId,
                        "{\"error\":\"already recording\"}");
                return;
            }
            if (bookId == null
                    || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) {
                sendCallback(callbackId, "{\"error\":\"bad book\"}");
                return;
            }
            File dir = new File(new File(getFilesDir(), "mybooks"), bookId);
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, "rec-" + System.currentTimeMillis()
                    + ".m4a");
            MediaRecorder recorder = new MediaRecorder();
            recorder.setAudioSource(MediaRecorder.AudioSource.MIC);
            recorder.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4);
            recorder.setAudioEncoder(MediaRecorder.AudioEncoder.AAC);
            recorder.setAudioEncodingBitRate(64000);
            recorder.setAudioSamplingRate(44100);
            recorder.setMaxDuration(120000);
            recorder.setOutputFile(out.getAbsolutePath());
            recorder.prepare();
            recorder.start();
            myRecorder = recorder;
            myRecordingFile = out;
            myRecordingStartedAt = System.currentTimeMillis();
            sendCallback(callbackId, "{\"ok\":true}");
        } catch (Exception e) {
            releaseMyRecorder();
            if (myRecordingFile != null) myRecordingFile.delete();
            myRecordingFile = null;
            sendCallback(callbackId, "{\"error\":"
                    + JSONObject.quote("recording failed: "
                            + e.getMessage()) + "}");
        }
    }

    private void releaseMyRecorder() {
        if (myRecorder != null) {
            try { myRecorder.release(); } catch (Exception ignored) {}
            myRecorder = null;
        }
    }

    private void cancelMyRecordingInternal() {
        if (myRecorder != null) {
            try { myRecorder.stop(); } catch (Exception ignored) {}
            releaseMyRecorder();
        }
        if (myRecordingFile != null) {
            myRecordingFile.delete();
            myRecordingFile = null;
        }
    }

    private String queryDisplayName(Uri uri) {
        Cursor c = null;
        try {
            c = getContentResolver().query(uri, null, null, null, null);
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) {
                    String name = c.getString(idx);
                    if (name != null && !name.isEmpty()) return name;
                }
            }
        } catch (Exception ignored) {
        } finally {
            if (c != null) c.close();
        }
        return "My Book";
    }

    private long querySize(Uri uri) {
        Cursor c = null;
        try {
            c = getContentResolver().query(uri, null, null, null, null);
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.SIZE);
                if (idx >= 0 && !c.isNull(idx)) return c.getLong(idx);
            }
        } catch (Exception ignored) {
        } finally {
            if (c != null) c.close();
        }
        return -1;
    }

    private String newMyBookId() {
        return "b" + Long.toString(System.currentTimeMillis(), 36)
                + Integer.toString((int) (Math.random() * 1000000), 36);
    }

    private String importMyBook(List<Uri> uris) throws Exception {
        List<Uri> pdfs = new ArrayList<>();
        List<Uri> images = new ArrayList<>();
        long sourceBytes = 0;
        for (Uri uri : uris) {
            String type = getContentResolver().getType(uri);
            String name = queryDisplayName(uri).toLowerCase(Locale.US);
            long size = querySize(uri);
            if (size > 0) sourceBytes += size;
            if ("application/pdf".equals(type) || name.endsWith(".pdf")) {
                pdfs.add(uri);
            } else if (type != null && type.startsWith("image/")) {
                images.add(uri);
            }
        }
        if (sourceBytes > MY_MAX_FILE_BYTES) {
            throw new IOException("file too large");
        }
        if (!pdfs.isEmpty() && uris.size() > 1) {
            throw new IOException("pdf must be alone");
        }
        if (pdfs.isEmpty() && images.isEmpty()) {
            throw new IOException("unsupported file");
        }
        if (images.size() > MY_MAX_PAGES) {
            throw new IOException("too many pages");
        }
        Collections.sort(images, new Comparator<Uri>() {
            @Override public int compare(Uri a, Uri b) {
                return queryDisplayName(a).compareToIgnoreCase(
                        queryDisplayName(b));
            }
        });
        String bookId = newMyBookId();
        File dir = new File(new File(getFilesDir(), "mybooks"), bookId);
        dir.mkdirs();
        try {
            JSONArray pages = new JSONArray();
            long total = 0;
            String title;
            if (!pdfs.isEmpty()) {
                title = stripExtension(queryDisplayName(pdfs.get(0)));
                total = renderPdfPages(pdfs.get(0), dir, bookId, pages);
            } else {
                title = stripExtension(queryDisplayName(images.get(0)));
                for (int i = 0; i < images.size(); i++) {
                    File out = new File(dir, "page-" + (i + 1) + ".jpg");
                    long size = decodeAndSaveImage(images.get(i), out);
                    total += size;
                    if (total > MY_MAX_BOOK_BYTES) {
                        throw new IOException("book too large");
                    }
                    pages.put(myPageJson(bookId, out, size));
                }
            }
            JSONObject book = new JSONObject();
            book.put("id", bookId);
            book.put("title", title.isEmpty() ? "My Book" : title);
            book.put("kind", "import");
            book.put("pages", pages);
            book.put("size", total);
            book.put("created", System.currentTimeMillis());
            return book.toString();
        } catch (Exception e) {
            deleteRecursive(dir);
            throw e;
        }
    }

    private String importMyBookImage(String bookId, Uri uri)
            throws Exception {
        if (bookId == null
                || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) {
            throw new IOException("bad book");
        }
        long size = querySize(uri);
        if (size > MY_MAX_FILE_BYTES) throw new IOException("file too large");
        File dir = new File(new File(getFilesDir(), "mybooks"), bookId);
        dir.mkdirs();
        File out = new File(dir, "img-" + System.currentTimeMillis()
                + ".jpg");
        long saved = decodeAndSaveImage(uri, out);
        JSONObject o = new JSONObject();
        o.put("file", bookId + "/" + out.getName());
        o.put("size", saved);
        return o.toString();
    }

    private String importMyBookAudio(String bookId, Uri uri)
            throws Exception {
        if (bookId == null
                || !bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")) {
            throw new IOException("bad book");
        }
        String name = queryDisplayName(uri);
        String lower = name.toLowerCase(Locale.US);
        String ext = lower.endsWith(".mp3") ? "mp3"
                : lower.endsWith(".m4a") ? "m4a"
                : lower.endsWith(".wav") ? "wav"
                : lower.endsWith(".ogg") ? "ogg"
                : lower.endsWith(".aac") ? "aac" : "";
        if (ext.isEmpty()) throw new IOException("unsupported file");
        long size = querySize(uri);
        if (size > MY_MAX_FILE_BYTES) throw new IOException("file too large");
        File dir = new File(new File(getFilesDir(), "mybooks"), bookId);
        dir.mkdirs();
        File out = new File(dir, "audio-" + System.currentTimeMillis()
                + "." + ext);
        InputStream in = getContentResolver().openInputStream(uri);
        if (in == null) throw new IOException("unsupported file");
        FileOutputStream fos = new FileOutputStream(out);
        byte[] buf = new byte[65536];
        int n; long total = 0;
        try {
            while ((n = in.read(buf)) > 0) {
                total += n;
                if (total > MY_MAX_FILE_BYTES) {
                    fos.close(); in.close(); out.delete();
                    throw new IOException("file too large");
                }
                fos.write(buf, 0, n);
            }
        } finally {
            try { fos.close(); } catch (Exception ignored) {}
            try { in.close(); } catch (Exception ignored) {}
        }
        JSONObject o = new JSONObject();
        o.put("file", bookId + "/" + out.getName());
        o.put("size", out.length());
        o.put("name", name.length() > 80 ? name.substring(0, 80) : name);
        return o.toString();
    }

    private JSONObject myPageJson(String bookId, File out, long size)
            throws Exception {
        return myPageJson(bookId, out, size, "", "");
    }

    private JSONObject myPageJson(String bookId, File out, long size,
                                  String textZh, String textEn)
            throws Exception {
        JSONObject page = new JSONObject();
        page.put("img", "n:" + bookId + "/" + out.getName());
        page.put("imgSize", size);
        page.put("textZh", textZh == null ? "" : textZh);
        page.put("textEn", textEn == null ? "" : textEn);
        page.put("audio", "");
        page.put("audioSize", 0);
        return page;
    }

    private String stripExtension(String name) {
        String n = name == null ? "" : name.trim();
        int dot = n.lastIndexOf('.');
        if (dot > 0) n = n.substring(0, dot);
        return n.length() > 80 ? n.substring(0, 80) : n;
    }

    // Native PDF import (v3.8): PdfRenderer renders pages (white
    // margins auto-trimmed) and PdfBox-Android extracts the text
    // layer per page for TTS narration. Scanned/image-only PDFs
    // have no text layer: pages import with empty text and the UI
    // explains + suggests recording/adding audio.
    private List<String[]> extractPdfTexts(Uri uri, int count) {
        List<String[]> out = new ArrayList<>();
        for (int i = 0; i < count; i++) out.add(new String[]{"", ""});
        InputStream in = null;
        PDDocument doc = null;
        try {
            PDFBoxResourceLoader.init(getApplicationContext());
            in = getContentResolver().openInputStream(uri);
            if (in == null) return out;
            doc = PDDocument.load(in);
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            for (int i = 0; i < count; i++) {
                stripper.setStartPage(i + 1);
                stripper.setEndPage(i + 1);
                String text = stripper.getText(doc);
                text = text == null ? "" : text
                        .replaceAll("\\s+", " ").trim();
                if (text.length() > 2000) text = text.substring(0, 2000);
                if (text.length() < 2) continue;
                int cjk = 0, letters = 0;
                for (int k = 0; k < text.length(); k++) {
                    char ch = text.charAt(k);
                    if (ch >= 0x4E00 && ch <= 0x9FFF) cjk++;
                    if (Character.isLetter(ch)) letters++;
                }
                if (letters > 0 && cjk * 2 > letters)
                    out.set(i, new String[]{text, ""});
                else
                    out.set(i, new String[]{"", text});
            }
        } catch (Exception ignored) {
            // Encrypted/damaged text layer: image import still works.
        } finally {
            try { if (doc != null) doc.close(); } catch (Exception ignored) {}
            try { if (in != null) in.close(); } catch (Exception ignored) {}
        }
        return out;
    }

    // Crop near-white borders (scanned book pages have big margins
    // that make the text tiny on TV); keep a small pad. Returns the
    // original bitmap when nothing meaningful can be trimmed.
    private Bitmap trimWhiteMargins(Bitmap bitmap) {
        try {
            int w = bitmap.getWidth(), h = bitmap.getHeight();
            int step = Math.max(1, Math.min(w, h) / 400);
            int top = h, bottom = -1, left = w, right = -1;
            for (int y = 0; y < h; y += step) {
                for (int x = 0; x < w; x += step) {
                    int px = bitmap.getPixel(x, y);
                    if (Color.red(px) < 242 || Color.green(px) < 242
                            || Color.blue(px) < 242) {
                        if (y < top) top = y;
                        if (y > bottom) bottom = y;
                        if (x < left) left = x;
                        if (x > right) right = x;
                    }
                }
            }
            if (bottom < 0) return bitmap;
            int pad = 12;
            left = Math.max(0, left - pad);
            top = Math.max(0, top - pad);
            right = Math.min(w - 1, right + pad);
            bottom = Math.min(h - 1, bottom + pad);
            int cw = right - left + 1, ch = bottom - top + 1;
            if (cw >= w * 0.97 && ch >= h * 0.97) return bitmap;
            if (cw < w * 0.25 || ch < h * 0.25) return bitmap;
            Bitmap cropped = Bitmap.createBitmap(bitmap, left, top, cw, ch);
            if (cropped != bitmap) bitmap.recycle();
            return cropped;
        } catch (Exception ignored) {
            return bitmap;
        }
    }
    private long renderPdfPages(Uri uri, File dir, String bookId,
                                JSONArray pages) throws Exception {
        ParcelFileDescriptor fd = getContentResolver()
                .openFileDescriptor(uri, "r");
        if (fd == null) throw new IOException("unsupported file");
        PdfRenderer renderer = null;
        long total = 0;
        try {
            renderer = new PdfRenderer(fd);
            int count = renderer.getPageCount();
            if (count <= 0) throw new IOException("unsupported file");
            if (count > MY_MAX_PAGES) {
                throw new IOException("too many pages");
            }
            List<String[]> texts = extractPdfTexts(uri, count);
            for (int i = 0; i < count; i++) {
                PdfRenderer.Page page = renderer.openPage(i);
                try {
                    int width = 1600;
                    int height = Math.max(1, (int) Math.round(
                            (double) page.getHeight() * width
                                    / Math.max(1, page.getWidth())));
                    if (height > 1920) {
                        width = Math.max(1, (int) Math.round(
                                (double) width * 1920 / height));
                        height = 1920;
                    }
                    Bitmap bitmap = Bitmap.createBitmap(width, height,
                            Bitmap.Config.ARGB_8888);
                    bitmap.eraseColor(Color.WHITE);
                    page.render(bitmap, null, null,
                            PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
                    bitmap = trimWhiteMargins(bitmap);
                    File out = new File(dir, "page-" + (i + 1) + ".jpg");
                    long size = saveJpeg(bitmap, out);
                    bitmap.recycle();
                    total += size;
                    if (total > MY_MAX_BOOK_BYTES) {
                        throw new IOException("book too large");
                    }
                    String[] tx = i < texts.size()
                            ? texts.get(i) : new String[]{"", ""};
                    pages.put(myPageJson(bookId, out, size, tx[0], tx[1]));
                } finally {
                    page.close();
                }
            }
            return total;
        } finally {
            if (renderer != null) renderer.close();
            fd.close();
        }
    }

    private long decodeAndSaveImage(Uri uri, File out) throws Exception {
        BitmapFactory.Options bounds = new BitmapFactory.Options();
        bounds.inJustDecodeBounds = true;
        InputStream in = getContentResolver().openInputStream(uri);
        if (in == null) throw new IOException("unsupported file");
        BitmapFactory.decodeStream(in, null, bounds);
        in.close();
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) {
            throw new IOException("unsupported file");
        }
        int sample = 1;
        while (Math.max(bounds.outWidth, bounds.outHeight) / (sample * 2)
                >= 1600) {
            sample *= 2;
        }
        BitmapFactory.Options opts = new BitmapFactory.Options();
        opts.inSampleSize = sample;
        in = getContentResolver().openInputStream(uri);
        Bitmap bitmap = BitmapFactory.decodeStream(in, null, opts);
        if (in != null) in.close();
        if (bitmap == null) throw new IOException("unsupported file");
        bitmap = applyExifRotation(uri, bitmap);
        int maxSide = Math.max(bitmap.getWidth(), bitmap.getHeight());
        if (maxSide > 1600) {
            float scale = 1600f / maxSide;
            Bitmap scaled = Bitmap.createScaledBitmap(bitmap,
                    Math.max(1, Math.round(bitmap.getWidth() * scale)),
                    Math.max(1, Math.round(bitmap.getHeight() * scale)),
                    true);
            if (scaled != bitmap) bitmap.recycle();
            bitmap = scaled;
        }
        bitmap = trimWhiteMargins(bitmap);
        long size = saveJpeg(bitmap, out);
        bitmap.recycle();
        return size;
    }

    private Bitmap applyExifRotation(Uri uri, Bitmap bitmap) {
        // v5.2: ExifInterface(InputStream) is API 24+; below that
        // skip rotation instead of NoSuchMethodError (an Error).
        if (Build.VERSION.SDK_INT < 24) return bitmap;
        InputStream in = null;
        try {
            in = getContentResolver().openInputStream(uri);
            if (in == null) return bitmap;
            ExifInterface exif = new ExifInterface(in);
            int orientation = exif.getAttributeInt(
                    ExifInterface.TAG_ORIENTATION,
                    ExifInterface.ORIENTATION_NORMAL);
            int degrees = orientation == ExifInterface.ORIENTATION_ROTATE_90
                    ? 90 : orientation == ExifInterface.ORIENTATION_ROTATE_180
                    ? 180 : orientation == ExifInterface.ORIENTATION_ROTATE_270
                    ? 270 : 0;
            if (degrees == 0) return bitmap;
            Matrix matrix = new Matrix();
            matrix.postRotate(degrees);
            Bitmap rotated = Bitmap.createBitmap(bitmap, 0, 0,
                    bitmap.getWidth(), bitmap.getHeight(), matrix, true);
            if (rotated != bitmap) bitmap.recycle();
            return rotated;
        } catch (Throwable ignored) {
            return bitmap;
        } finally {
            if (in != null) try { in.close(); } catch (Exception ignored) {}
        }
    }

    private long saveJpeg(Bitmap bitmap, File out) throws Exception {
        Bitmap flat = bitmap;
        if (bitmap.hasAlpha()) {
            flat = Bitmap.createBitmap(bitmap.getWidth(),
                    bitmap.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas canvas = new Canvas(flat);
            canvas.drawColor(Color.WHITE);
            canvas.drawBitmap(bitmap, 0, 0, null);
        }
        FileOutputStream fos = new FileOutputStream(out);
        try {
            if (!flat.compress(Bitmap.CompressFormat.JPEG, 85, fos)) {
                throw new IOException("image encode failed");
            }
        } finally {
            fos.close();
            if (flat != bitmap) flat.recycle();
        }
        return out.length();
    }


    // ---- v4.3 OCR (ML Kit Text Recognition, bundled model) ----
    // Chinese recogniser also reads Latin script, so one bundled
    // model covers English + Chinese picture books. Runs fully
    // on-device: no Play services, no network, works anywhere.
    private void ocrProgress(int done, int total, int gen, int jsSeq) {
        if (gen != ocrGen.get()) return; /* stale/cancelled run */
        final String js = "window.__ocrProgress && "
                + "window.__ocrProgress(" + done + "," + total + ","
                + jsSeq + ")";
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript(js, null);
            }
        });
    }

    private String runOcr(String bookId, String refsJson, int gen,
                          int jsSeq) throws Exception {
        // v5.2: ML Kit is never initialised or started below API 23.
        if (Build.VERSION.SDK_INT < 23)
            throw new IOException("ocr unsupported on this Android version");
        JSONArray refs = new JSONArray(refsJson == null ? "[]" : refsJson);
        File dir = new File(new File(getFilesDir(), "mybooks"), bookId);
        JSONArray texts = new JSONArray();
        JSONArray failed = new JSONArray(); // v4.4: order indices
        boolean cancelled = false;
        TextRecognizer recognizer = null;
        try {
            // Init here (API 23+ only, guarded above) as well as in
            // MlKitGuardProvider: initialize() is idempotent, and
            // this keeps OCR working even if the provider was
            // skipped. Below 23 neither path runs.
            com.google.mlkit.common.MlKit.initialize(this);
            recognizer = TextRecognition.getClient(
                    new ChineseTextRecognizerOptions.Builder().build());
            for (int i = 0; i < refs.length(); i++) {
                if (gen != ocrGen.get()
                        || Thread.currentThread().isInterrupted()) {
                    cancelled = true; break;
                }
                String name = refs.optString(i, "");
                String text = "";
                boolean pageFailed = false;
                if (!name.matches("[A-Za-z0-9][A-Za-z0-9._-]*")
                        || name.contains("..")) {
                    pageFailed = true;
                } else {
                    File img = new File(dir, name);
                    Bitmap bmp = img.isFile()
                            ? BitmapFactory.decodeFile(img.getAbsolutePath())
                            : null;
                    if (bmp == null) {
                        pageFailed = true; // missing/corrupt, not blank
                    } else {
                        Bitmap scaled = null;
                        boolean abandoned = false;
                        try {
                            Bitmap use = bmp;
                            if (bmp.getWidth() < 1000) {
                                float sc = Math.min(2f,
                                        1600f / bmp.getWidth());
                                scaled = Bitmap.createScaledBitmap(bmp,
                                        Math.round(bmp.getWidth() * sc),
                                        Math.round(bmp.getHeight() * sc),
                                        true);
                                use = scaled;
                            }
                            com.google.android.gms.tasks.Task<Text> task =
                                    recognizer.process(
                                            InputImage.fromBitmap(use, 0));
                            try {
                                Text result = Tasks.await(task, 120,
                                        java.util.concurrent.TimeUnit.SECONDS);
                                text = result == null
                                        || result.getText() == null
                                        ? "" : result.getText().trim();
                            } catch (Exception awaitErr) {
                                Thread.interrupted(); /* clear flag */
                                if (!task.isComplete()) {
                                    // v5.2 recovery: a hung recognition
                                    // must not block every later OCR.
                                    // The old code waited unboundedly
                                    // for the task here, holding
                                    // ocrLock forever. Instead abandon
                                    // this recogniser + bitmaps to the
                                    // task: they are recycled/closed
                                    // only when (if) it ever finishes,
                                    // the page counts as failed, this
                                    // run ends, the lock is released
                                    // and the next OCR starts fresh
                                    // with a new recogniser.
                                    abandoned = true;
                                    final Bitmap fBmp = bmp;
                                    final Bitmap fScaled = scaled;
                                    final TextRecognizer fRec = recognizer;
                                    recognizer = null; /* ownership moved */
                                    task.addOnCompleteListener(
                                        new com.google.android.gms.tasks
                                                .OnCompleteListener<Text>() {
                                            @Override public void onComplete(
                                                    com.google.android.gms
                                                    .tasks.Task<Text> done) {
                                                if (fScaled != null)
                                                    fScaled.recycle();
                                                fBmp.recycle();
                                                try { fRec.close(); }
                                                catch (Exception ignored) {}
                                            }
                                        });
                                }
                                throw awaitErr;
                            }
                        } catch (InterruptedException e) {
                            cancelled = true;
                        } catch (Exception e) {
                            // v4.4: timeout/engine error is a FAILED
                            // page, distinct from a blank page; JS
                            // keeps successes and offers retry.
                            if (gen != ocrGen.get()) cancelled = true;
                            else pageFailed = true;
                            text = "";
                        } finally {
                            // Abandoned (hung) page: bitmaps belong to
                            // the still-running task now; its
                            // completion listener recycles them.
                            if (!abandoned) {
                                if (scaled != null) scaled.recycle();
                                bmp.recycle();
                            }
                        }
                        // A hung page ends this run (remaining pages
                        // stay unfilled and retryable) instead of
                        // queueing more work behind a stuck engine.
                        if (abandoned) {
                            texts.put("");
                            failed.put(i);
                            ocrProgress(i + 1, refs.length(), gen, jsSeq);
                            break;
                        }
                    }
                }
                if (cancelled) break;
                if (text.length() > 2000) text = text.substring(0, 2000);
                texts.put(text);
                if (pageFailed) failed.put(i);
                ocrProgress(i + 1, refs.length(), gen, jsSeq);
            }
        } catch (Exception e) {
            throw new IOException("ocr engine failed");
        } finally {
            if (recognizer != null) {
                try { recognizer.close(); } catch (Exception ignored) {}
            }
        }
        JSONObject o = new JSONObject();
        o.put("texts", texts);
        o.put("failed", failed);
        o.put("cancelled", cancelled);
        return o.toString();
    }

    private void deleteRecursive(File f) {
        if (f == null || !f.exists()) return;
        if (f.isDirectory()) {
            File[] children = f.listFiles();
            if (children != null) {
                for (File child : children) deleteRecursive(child);
            }
        }
        f.delete();
    }

    private long dirSize(File f) {
        if (f == null || !f.exists()) return 0;
        if (f.isFile()) return f.length();
        long total = 0;
        File[] children = f.listFiles();
        if (children != null) {
            for (File child : children) total += dirSize(child);
        }
        return total;
    }

    private String myRefToDataUrl(String ref) {
        try {
            if (ref == null || !ref.startsWith("n:")) return "";
            String rest = ref.substring(2);
            int slash = rest.indexOf('/');
            if (slash <= 0) return "";
            String bookId = rest.substring(0, slash);
            String fileName = rest.substring(slash + 1);
            if (!bookId.matches("[A-Za-z0-9][A-Za-z0-9_-]*")
                    || !fileName.matches("[A-Za-z0-9][A-Za-z0-9._-]*")
                    || fileName.contains("..")) return "";
            File f = new File(new File(new File(getFilesDir(), "mybooks"),
                    bookId), fileName);
            if (!f.isFile()) return "";
            byte[] bytes = new byte[(int) f.length()];
            FileInputStream in = new FileInputStream(f);
            int off = 0, n;
            while ((n = in.read(bytes, off, bytes.length - off)) > 0) {
                off += n;
            }
            in.close();
            String lower = fileName.toLowerCase(Locale.US);
            String mime = lower.endsWith(".png") ? "image/png"
                    : lower.endsWith(".m4a") ? "audio/mp4"
                    : lower.endsWith(".mp3") ? "audio/mpeg"
                    : lower.endsWith(".wav") ? "audio/wav"
                    : lower.endsWith(".ogg") ? "audio/ogg"
                    : lower.endsWith(".aac") ? "audio/aac"
                    : "image/jpeg";
            return "data:" + mime + ";base64,"
                    + Base64.encodeToString(bytes, Base64.NO_WRAP);
        } catch (Exception e) {
            return "";
        }
    }

    private String writeMyBackup(Uri uri, String metadataJson)
            throws Exception {
        JSONObject meta = new JSONObject(metadataJson == null
                ? "{}" : metadataJson);
        JSONArray books = meta.optJSONArray("books");
        if (books == null) books = new JSONArray();
        for (int i = 0; i < books.length(); i++) {
            JSONObject book = books.getJSONObject(i);
            JSONArray pages = book.optJSONArray("pages");
            if (pages != null) {
                for (int j = 0; j < pages.length(); j++) {
                    JSONObject page = pages.getJSONObject(j);
                    page.put("imgData",
                            myRefToDataUrl(page.optString("img", "")));
                    page.put("audioData",
                            myRefToDataUrl(page.optString("audio", "")));
                }
            }
            book.put("coverData",
                    myRefToDataUrl(book.optString("cover", "")));
            JSONObject audio = book.optJSONObject("audio");
            if (audio != null) {
                audio.put("data",
                        myRefToDataUrl(audio.optString("ref", "")));
            }
        }
        JSONObject backup = new JSONObject();
        backup.put("format", "ktv-mybooks-backup");
        backup.put("version", 1);
        backup.put("books", books);
        backup.put("links", meta.optJSONArray("links") == null
                ? new JSONArray() : meta.optJSONArray("links"));
        java.io.OutputStream out = getContentResolver()
                .openOutputStream(uri, "wt");
        if (out == null) throw new IOException("cannot write backup");
        out.write(backup.toString().getBytes(StandardCharsets.UTF_8));
        out.close();
        return "{\"ok\":true}";
    }

    private String writeBackupData(File dir, String prefix,
                                   String dataUrl) throws Exception {
        if (dataUrl == null || dataUrl.isEmpty()) return "";
        int comma = dataUrl.indexOf(',');
        if (comma < 0) return "";
        String header = dataUrl.substring(0, comma);
        String ext = header.contains("image/png") ? "png"
                : header.contains("audio/mp4") ? "m4a"
                : header.contains("audio/mpeg") ? "mp3"
                : header.contains("audio/wav") ? "wav"
                : header.contains("audio/ogg") ? "ogg"
                : header.contains("audio/aac") ? "aac" : "jpg";
        byte[] bytes = Base64.decode(dataUrl.substring(comma + 1),
                Base64.DEFAULT);
        if (bytes.length > MY_MAX_FILE_BYTES) {
            throw new IOException("file too large");
        }
        File out = new File(dir, prefix + "-"
                + System.currentTimeMillis() + "-"
                + (int) (Math.random() * 100000) + "." + ext);
        FileOutputStream fos = new FileOutputStream(out);
        fos.write(bytes);
        fos.close();
        return out.getName();
    }

    private String readMyBackup(Uri uri) throws Exception {
        InputStream in = getContentResolver().openInputStream(uri);
        if (in == null) throw new IOException("bad backup");
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n; long total = 0;
        while ((n = in.read(buf)) > 0) {
            total += n;
            if (total > 300L * 1024 * 1024) {
                in.close();
                throw new IOException("file too large");
            }
            bos.write(buf, 0, n);
        }
        in.close();
        JSONObject backup = new JSONObject(
                new String(bos.toByteArray(), StandardCharsets.UTF_8));
        if (!"ktv-mybooks-backup".equals(backup.optString("format"))) {
            throw new IOException("bad backup");
        }
        JSONArray srcBooks = backup.optJSONArray("books");
        JSONArray outBooks = new JSONArray();
        if (srcBooks != null) {
            for (int i = 0; i < srcBooks.length(); i++) {
                JSONObject src = srcBooks.getJSONObject(i);
                String bookId = newMyBookId();
                File dir = new File(new File(getFilesDir(), "mybooks"),
                        bookId);
                dir.mkdirs();
                JSONObject book = new JSONObject();
                book.put("id", bookId);
                String title = src.optString("title", "My Book");
                book.put("title", title.length() > 80
                        ? title.substring(0, 80) : title);
                String kind = src.optString("kind");
                book.put("kind", "import".equals(kind) ? "import"
                        : "saved".equals(kind) ? "saved" : "made");
                // v4.6: keep online-save attribution through backup.
                String[] keep = {"source", "epubUrl", "publisher",
                        "license", "level", "pageUrl", "attribution"};
                for (String k : keep) {
                    String v = src.optString(k, "");
                    if (!v.isEmpty()) book.put(k, v);
                }
                String coverName = writeBackupData(dir, "cover",
                        src.optString("coverData", ""));
                if (!coverName.isEmpty()) {
                    book.put("cover", "n:" + bookId + "/" + coverName);
                    book.put("coverSize",
                            new File(dir, coverName).length());
                }
                JSONArray pages = new JSONArray();
                long size = 0;
                JSONArray srcPages = src.optJSONArray("pages");
                if (srcPages != null) {
                    for (int j = 0; j < srcPages.length()
                            && j < 80; j++) {
                        JSONObject sp = srcPages.getJSONObject(j);
                        JSONObject page = new JSONObject();
                        String imgName = writeBackupData(dir, "page",
                                sp.optString("imgData", ""));
                        String audioName = writeBackupData(dir, "audio",
                                sp.optString("audioData", ""));
                        page.put("img", imgName.isEmpty() ? ""
                                : "n:" + bookId + "/" + imgName);
                        page.put("imgSize", imgName.isEmpty() ? 0
                                : new File(dir, imgName).length());
                        page.put("textZh", sp.optString("textZh", ""));
                        page.put("textEn", sp.optString("textEn", ""));
                        page.put("audio", audioName.isEmpty() ? ""
                                : "n:" + bookId + "/" + audioName);
                        page.put("audioSize", audioName.isEmpty() ? 0
                                : new File(dir, audioName).length());
                        size += page.optLong("imgSize")
                                + page.optLong("audioSize");
                        pages.put(page);
                    }
                }
                book.put("pages", pages);
                JSONObject srcAudio = src.optJSONObject("audio");
                if (srcAudio != null
                        && !srcAudio.optString("data", "").isEmpty()) {
                    String name = writeBackupData(dir, "book-audio",
                            srcAudio.optString("data", ""));
                    if (!name.isEmpty()) {
                        JSONObject audio = new JSONObject();
                        audio.put("ref", "n:" + bookId + "/" + name);
                        audio.put("size", new File(dir, name).length());
                        audio.put("name", srcAudio.optString("name", ""));
                        JSONArray ts = srcAudio.optJSONArray("timestamps");
                        audio.put("timestamps",
                                ts == null ? new JSONArray() : ts);
                        book.put("audio", audio);
                        size += audio.optLong("size");
                    }
                }
                book.put("size", size);
                book.put("created", System.currentTimeMillis());
                if (pages.length() > 0) outBooks.put(book);
                else deleteRecursive(dir);
            }
        }
        JSONObject result = new JSONObject();
        result.put("books", outBooks);
        result.put("links", backup.optJSONArray("links") == null
                ? new JSONArray() : backup.optJSONArray("links"));
        return result.toString();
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

    // v5.2: pre-Android-7 installers often cannot read the
    // content:// URI from our private cache (no URI-grant support
    // in old/OEM package installers), so on API < 24 copy the APK
    // to the app-specific external cache (readable by the installer
    // process, no permission needed since API 19) and hand over a
    // plain file:// URI -- the standard pre-Nougat route. API 24+
    // keeps content:// + grant (file:// would throw
    // FileUriExposedException there). Each route falls back to the
    // other if startActivity itself fails.
    private File copyApkForLegacyInstaller(File apk) {
        try {
            File dir = getExternalCacheDir();
            if (dir == null) dir = getCacheDir();
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, ApkProvider.FILE_NAME);
            if (!out.getCanonicalPath().equals(apk.getCanonicalPath())) {
                InputStream in = new FileInputStream(apk);
                FileOutputStream fos = new FileOutputStream(out);
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) fos.write(buf, 0, n);
                fos.close();
                in.close();
            }
            // Installer runs as another uid; make sure it can read.
            out.setReadable(true, false);
            return out;
        } catch (Exception e) {
            return apk;
        }
    }

    private void launchInstaller(final File apk) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                boolean legacy = Build.VERSION.SDK_INT < 24;
                for (int attempt = 0; attempt < 2; attempt++) {
                    boolean useFile = legacy == (attempt == 0);
                    try {
                        Intent i = new Intent(Intent.ACTION_VIEW);
                        if (useFile) {
                            File f = copyApkForLegacyInstaller(apk);
                            i.setDataAndType(Uri.fromFile(f),
                                    "application/vnd.android.package-archive");
                        } else {
                            Uri uri = new Uri.Builder()
                                    .scheme("content")
                                    .authority(ApkProvider.AUTHORITY)
                                    .appendPath(ApkProvider.FILE_NAME)
                                    .build();
                            i.setDataAndType(uri,
                                    "application/vnd.android.package-archive");
                            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        }
                        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(i);
                        return;
                    } catch (Throwable ignored) {
                        // try the other route
                    }
                }
            }
        });
    }


    private void sendSaveProgress(final long done, final long total,
                                  final int jsSeq) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (webView != null) webView.evaluateJavascript(
                        "window.__saveProgress && "
                        + "window.__saveProgress(" + done + ","
                        + total + "," + jsSeq + ")", null);
            }
        });
    }

    // Download with allowlist + size cap + cancel checks + progress.
    private byte[] downloadBytes(String url, long cap, int gen,
                                 int jsSeq) throws Exception {
        if (!hostAllowed(url)) throw new IOException("host not allowed");
        HttpURLConnection c = open(url);
        int code = c.getResponseCode();
        if (code < 200 || code >= 300)
            throw new IOException("HTTP " + code);
        long total = c.getContentLengthLong();
        InputStream in = c.getInputStream();
        ByteArrayOutputStream bos = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n; long done = 0, lastSent = 0;
        while ((n = in.read(buf)) > 0) {
            if (gen != saveGen.get()) {
                in.close();
                throw new IOException("cancelled");
            }
            done += n;
            if (done > cap) {
                in.close();
                throw new IOException("book too large");
            }
            bos.write(buf, 0, n);
            if (done - lastSent >= 65536) {
                lastSent = done;
                sendSaveProgress(done, total, jsSeq);
            }
        }
        in.close();
        sendSaveProgress(done, total > 0 ? total : done, jsSeq);
        return bos.toByteArray();
    }

    // H5P page-image fallback for saving (picture-only book).
    private JSONArray downloadH5pPages(String h5pJson, File dir,
                                       int gen, int jsSeq)
            throws Exception {
        JSONArray urls;
        try { urls = new JSONArray(h5pJson == null ? "[]" : h5pJson); }
        catch (Exception e) { return new JSONArray(); }
        JSONArray pages = new JSONArray();
        for (int i = 0; i < urls.length() && i < 80; i++) {
            String url = urls.optString(i, "");
            if (url.isEmpty() || !hostAllowed(url)) continue;
            byte[] img = downloadBytes(url, 10L * 1024 * 1024,
                    gen, jsSeq);
            String ext = url.toLowerCase(Locale.US).contains(".png")
                    ? ".png" : ".jpg";
            String name = "page-" + (i + 1) + ext;
            FileOutputStream fos = new FileOutputStream(
                    new File(dir, name));
            fos.write(img); fos.close();
            JSONObject page = new JSONObject();
            page.put("text", "");
            page.put("img", "");
            page.put("imgFile", name);
            page.put("imgSize", img.length);
            pages.put(page);
            sendSaveProgress(i + 1, urls.length(), jsSeq);
        }
        return pages;
    }

    private String parseEpub(byte[] data, String sourceUrl) throws Exception {
        File dir = new File(getCacheDir(), "books/" + Math.abs(sourceUrl.hashCode()));
        if (!dir.exists()) dir.mkdirs();
        String prefix = "https://" + BOOK_IMG_HOST + BOOK_IMG_PREFIX
                + dir.getName() + "/";
        JSONObject out = new JSONObject();
        out.put("pages", parseEpubPages(data, dir, prefix));
        return out.toString();
    }

    // Parse EPUB pages into dir. imgUrlPrefix non-null: page.img is a
    // served URL (online reading from cache); null: img empty and
    // imgFile/imgSize describe the stored file (v4.6 local save).
    private JSONArray parseEpubPages(byte[] data, File dir,
                                     String imgUrlPrefix) throws Exception {
        if (!dir.exists()) dir.mkdirs();
        Map<String, String> textPages = new HashMap<>();
        Map<String, String> imageFiles = new HashMap<>();
        Map<String, Long> imageSizes = new HashMap<>();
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
                    imageFiles.put(name, safe);
                    String base = name.substring(name.lastIndexOf('/') + 1);
                    imageFiles.put(base, safe);
                    imageSizes.put(safe, (long) bytes.length);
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
            page.put("img", img.isEmpty() || imgUrlPrefix == null
                    ? "" : imgUrlPrefix + img);
            page.put("imgFile", img);
            page.put("imgSize", img.isEmpty() ? 0L
                    : imageSizes.containsKey(img)
                            ? imageSizes.get(img) : 0L);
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
        return pages;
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
