package com.kidstv.learning;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;

// v5.2: replaces ML Kit's own MlKitInitProvider in the manifest.
// That provider initialised ML Kit at every app start, including
// Android 5/6 (API 21/22) where OCR is not offered. This guard
// initialises ML Kit only on API 23+; below that it does nothing,
// so startup never touches ML Kit classes. MainActivity.runOcr
// also calls MlKit.initialize() (idempotent) before use, and the
// JS hides all OCR UI below API 23.
public class MlKitGuardProvider extends ContentProvider {
    @Override public boolean onCreate() {
        if (Build.VERSION.SDK_INT >= 23) {
            try {
                com.google.mlkit.common.MlKit.initialize(getContext());
            } catch (Throwable ignored) {
                // OCR will retry init in runOcr; never crash startup.
            }
        }
        return true;
    }

    @Override public Cursor query(Uri uri, String[] p, String s,
                                  String[] a, String o) { return null; }
    @Override public String getType(Uri uri) { return null; }
    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s,
                                String[] a) { return 0; }
}
