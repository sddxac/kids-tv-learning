"use strict";
/* Web-only EPUB reader (GitHub Pages version).
   The APK parses EPUBs natively; in a browser there is no native bridge,
   so this does the same job in JS: fetch the .epub (a zip), read the
   central directory, inflate entries with DecompressionStream, follow
   container.xml -> OPF -> spine, and return pages as {text, img} where
   img is a blob: URL. Text cleaning/language checks stay in books.js
   (validateBookPages), shared with the APK path.
   Note: GDL's epub endpoint currently sends no CORS header, so browser
   fetch is blocked and books.js falls back to H5P page images; if GDL
   enables CORS this starts working with no code change. */
function epubWebParse(url) {
  if (!window.fetch || typeof DecompressionStream === "undefined")
    return Promise.reject(new Error("EPUB reader not supported in this browser"));
  return fetch(url).then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.arrayBuffer();
  }).then(function (buf) {
    if (buf.byteLength > 40 * 1024 * 1024) throw new Error("EPUB too large");
    return unzipEntries(buf);
  }).then(function (files) {
    return epubPagesFromFiles(files);
  });
}
function unzipEntries(buf) {
  var dv = new DataView(buf), bytes = new Uint8Array(buf);
  /* Find End Of Central Directory (scan last 64KB for signature). */
  var eocd = -1;
  for (var i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) return Promise.reject(new Error("not a zip"));
  var count = dv.getUint16(eocd + 10, true);
  var cdOff = dv.getUint32(eocd + 16, true);
  var entries = [], p = cdOff, total = 0;
  for (var n = 0; n < count && p + 46 <= bytes.length; n++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    var method = dv.getUint16(p + 10, true);
    var compSize = dv.getUint32(p + 20, true);
    var rawSize = dv.getUint32(p + 24, true);
    var nameLen = dv.getUint16(p + 28, true);
    var extraLen = dv.getUint16(p + 30, true);
    var commentLen = dv.getUint16(p + 32, true);
    var localOff = dv.getUint32(p + 42, true);
    var name = new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen));
    total += rawSize;
    if (total > 80 * 1024 * 1024) return Promise.reject(new Error("EPUB too large unzipped"));
    entries.push({ name: name, method: method, compSize: compSize, localOff: localOff });
    p += 46 + nameLen + extraLen + commentLen;
  }
  var files = {};
  var chain = Promise.resolve();
  entries.forEach(function (e) {
    chain = chain.then(function () {
      var lp = e.localOff;
      if (dv.getUint32(lp, true) !== 0x04034b50) return;
      var ln = dv.getUint16(lp + 26, true), le = dv.getUint16(lp + 28, true);
      var start = lp + 30 + ln + le;
      var comp = bytes.subarray(start, start + e.compSize);
      if (e.method === 0) { files[e.name] = comp.slice(); return; }
      if (e.method !== 8) return; /* unsupported compression: skip */
      var stream = new Blob([comp]).stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
      return new Response(stream).arrayBuffer().then(function (ab) {
        files[e.name] = new Uint8Array(ab);
      });
    });
  });
  return chain.then(function () { return files; });
}
function epubText(files, name) {
  var b = files[name];
  return b ? new TextDecoder("utf-8").decode(b) : "";
}
function epubDir(path) {
  var i = path.lastIndexOf("/");
  return i >= 0 ? path.slice(0, i + 1) : "";
}
function epubResolve(baseDir, href) {
  href = decodeURIComponent(String(href || "").split("#")[0]);
  var parts = (baseDir + href).split("/"), out = [];
  parts.forEach(function (seg) {
    if (seg === "..") out.pop();
    else if (seg && seg !== ".") out.push(seg);
  });
  return out.join("/");
}
function epubPagesFromFiles(files) {
  var container = epubText(files, "META-INF/container.xml");
  var m = container.match(/full-path="([^"]+)"/);
  if (!m) throw new Error("no OPF in EPUB");
  var opfPath = m[1], opfDir = epubDir(opfPath);
  var opf = epubText(files, opfPath);
  var items = {};
  var itemRe = /<item\b[^>]*>/g, tag;
  while ((tag = itemRe.exec(opf))) {
    var id = (tag[0].match(/\bid="([^"]+)"/) || [])[1];
    var href = (tag[0].match(/\bhref="([^"]+)"/) || [])[1];
    if (id && href) items[id] = epubResolve(opfDir, href);
  }
  var spine = [], refRe = /<itemref\b[^>]*\bidref="([^"]+)"/g, ref;
  while ((ref = refRe.exec(opf))) if (items[ref[1]]) spine.push(items[ref[1]]);
  if (!spine.length) throw new Error("empty EPUB spine");
  var pages = [];
  spine.slice(0, 80).forEach(function (path) {
    var html = epubText(files, path);
    if (!html) return;
    var img = "";
    var im = html.match(/<img\b[^>]*\bsrc="([^"]+)"/i) ||
             html.match(/<image\b[^>]*\bxlink:href="([^"]+)"/i);
    if (im) {
      var imgPath = epubResolve(epubDir(path), im[1]);
      var data = files[imgPath];
      if (data) {
        var ext = (imgPath.split(".").pop() || "").toLowerCase();
        var mime = ext === "png" ? "image/png" : ext === "gif" ? "image/gif" :
                   ext === "svg" ? "image/svg+xml" : "image/jpeg";
        img = URL.createObjectURL(new Blob([data], { type: mime }));
      }
    }
    pages.push({ text: html, img: img }); /* books.js cleans the markup */
  });
  if (!pages.length) throw new Error("no EPUB pages");
  return pages;
}
