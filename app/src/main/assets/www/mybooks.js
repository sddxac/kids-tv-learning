"use strict";
/* v3.5 My Books: parent-imported PDF/image picture books, in-app book
   maker (image + zh/en text + optional own-voice recording per page),
   and link bookmarks. Everything is the family's own content, stored
   ONLY on this device: native files in app-private storage (served to
   the WebView via the kids-tv.local intercept), web blobs in
   IndexedDB. Nothing is uploaded; bookmarks only open the original
   site, no third-party book content is fetched or scraped. */
var MY_MAX_PAGES=60;
var MY_MAX_FILE_BYTES=50*1024*1024;
var MY_MAX_BOOK_BYTES=80*1024*1024;
var MY_MAX_RECORD_MS=120000;

function myBooks(){
 var v=store.get("ktv-mybooks",[]);
 return Array.isArray(v)?v:[];
}
function saveMyBooks(v){store.set("ktv-mybooks",v);}
function myBookById(id){
 var all=myBooks();
 for(var i=0;i<all.length;i++)if(all[i].id===id)return all[i];
 return null;
}
function myBookKey(id){return "my:"+id;}
/* v3.8 title cleanup: imported filenames often carry hash suffixes
   ("Can_I_Play_Too___58fee3946a...170209af.pdf"). Strip extension,
   underscores, hex/hash tokens and trailing id numbers so the shelf
   and reader show a clean title. Full title stays editable. */
function cleanMyTitle(name){
 var s=String(name||"").trim();
 s=s.replace(/\.[A-Za-z0-9]{2,5}$/,"");
 s=s.replace(/[_]+/g," ").replace(/\s+/g," ");
 var tokens=[];
 var parts=s.split(" ");
 for(var i=0;i<parts.length;i++){
  var tok=parts[i];if(!tok)continue;
  var bare=tok.replace(/^[（(\[【]+|[）)\]】]+$/g,"");
  /* hash/id token: drop it and everything after (download suffix) */
  if(/[0-9a-fA-F]{12,}/.test(bare))break;
  if(/^[A-Za-z0-9]{16,}$/.test(bare)&&/\d/.test(bare)&&
     /[A-Za-z]/.test(bare))break;
  if(/^\d{6,}$/.test(bare))continue;
  tokens.push(tok);
 }
 s=tokens.join(" ").replace(/\s+/g," ")
   .replace(/[\s\-–—·.]+$/,"").trim();
 if(s.length>60)s=s.slice(0,60).trim();
 return s;
}
function myDisplayTitle(title,max){
 /* v4.1: clean at display time too, so books imported before the
    v3.8 title cleanup no longer show their hash suffix. */
 var s=cleanMyTitle(title)||String(title||"");
 max=max||34;
 return s.length>max?s.slice(0,max-1)+"…":s;
}
function myBookHasText(book){
 return !!book&&(book.pages||[]).some(function(pg){
  return (pg.textEn&&pg.textEn.trim())||(pg.textZh&&pg.textZh.trim());
 });
}
/* Friendly note when an imported book has no readable text
   (scanned/image-only PDF): say so + how to get narration. */
/* v4.0: auto-OCR on import (default ON, parent can turn off).
   Imported pages with no text are recognised automatically with
   progress + cancel; manual OCR button stays for old books. */
function myAutoOcrOn(){return store.get("ktv-auto-ocr",true)!==false;}
/* v5.2: native ML Kit OCR only on Android 6.0+ (API 23+). Below
   that (Android 5/6 TVs) all OCR UI is hidden and auto-OCR never
   runs; record/type-text alternatives stay. Web OCR unaffected. */
function myOcrSupported(){
 if(!nativeBridge)return true; /* web: Tesseract.js */
 try{
  if(nativeBridge.appVersion){
   var v=JSON.parse(nativeBridge.appVersion());
   if(typeof v.sdkInt==="number")return v.sdkInt>=23;
   if(typeof v.ocrSupported==="boolean")return v.ocrSupported;
  }
 }catch(e){}
 return true;
}
function setMyAutoOcr(on){store.set("ktv-auto-ocr",!!on);}
function myImportNote(book){
 if(!myOcrSupported()&&!myBookHasText(book))
  return L("这本没有文字层（扫描版 PDF）。这台设备系统较旧，不支持识字（OCR）；可以录音、加整本音频，或在家长区编辑里补文字。",
           "No text layer (scanned PDF). This older device does not support OCR; record narration, add book audio, or type text in the parent editor.");
 if(myBookHasText(book))
  return L("已提取到文字，阅读时应用会朗读。",
           "Text extracted — the app will read it aloud.");
 if(myAutoOcrOn())
  return L("这本没有文字层（扫描版 PDF），将自动 OCR 识字来朗读（本机进行，可取消）。",
           "No text layer (scanned PDF) — OCR will run automatically for read-aloud (on-device, cancellable).");
 return L("这本没有文字层（扫描版 PDF）。可以点「OCR 识字」让应用认出文字来朗读，或录音、加整本音频、在家长区编辑里补文字。",
          "No text layer (scanned PDF). Tap OCR to recognise the words for read-aloud, or record narration, add book audio, or type text in the parent editor.");
}
function myNewId(){
 return "b"+Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);
}
function myLinks(){
 var v=store.get("ktv-mylinks",[]);
 return Array.isArray(v)?v:[];
}
function saveMyLinks(v){store.set("ktv-mylinks",v);}
/* v3.6 copyright/responsibility notice. Shown before the first
   import / book-making / backup restore; the parent's confirmation
   is remembered (ktv-copyright-ack) and a short reminder stays in
   the import dialog. User content is the user's responsibility:
   stored only on this device, never uploaded or distributed. */
function myCopyrightAcked(){return !!store.get("ktv-copyright-ack",false);}
function myCopyrightConfirm(next){
 if(myCopyrightAcked()){next();return;}
 showModal("⚖️ "+L("版权提示","Copyright notice")+"\n"+
  L("请只导入或制作你自己创作、或你有权使用的内容（例如自己做的绘本、自己录的声音），仅供家庭个人使用，不要导入盗版书籍、音频或图片。\n你添加的内容由你负责，只存在这台设备上，开发者不会保存、查看或传播它。",
    "Please only import or make content you created yourself or have the right to use (for example your own books and recordings), for personal family use only. Do not import pirated books, audio or images.\nContent you add is your responsibility and stays only on this device — the developer does not store, access or distribute it."),
  [{label:L("我确认，继续","I confirm, continue"),cls:"green",fn:function(){
     store.set("ktv-copyright-ack",true);next();}},
   {label:L("取消","Cancel"),cls:"ghost",fn:function(){}}]);
}
/* Bookmarks: https only, no credentials in URL, real hostname. */
function validBookmarkUrl(u){
 u=String(u||"").trim();
 if(!/^https:\/\/[^\s]+$/i.test(u))return "";
 try{
  var url=new URL(u);
  if(url.protocol!=="https:"||!url.hostname||
     url.hostname.indexOf(".")<0||url.username||url.password)return "";
  return url.href;
 }catch(e){return "";}
}
function addMyLink(title,url){
 var clean=validBookmarkUrl(url);
 title=String(title||"").trim().slice(0,80);
 if(!clean||!title)return null;
 var links=myLinks();
 var item={id:myNewId(),title:title,url:clean};
 links.push(item);saveMyLinks(links);
 return item;
}
function updateMyLink(id,title,url){
 var clean=validBookmarkUrl(url);
 title=String(title||"").trim().slice(0,80);
 if(!clean||!title)return false;
 var links=myLinks(),found=false;
 links.forEach(function(x){
  if(x.id===id){x.title=title;x.url=clean;found=true;}
 });
 if(found)saveMyLinks(links);
 return found;
}
function deleteMyLink(id){
 saveMyLinks(myLinks().filter(function(x){return x.id!==id;}));
}
function openMyLink(item){
 var url=validBookmarkUrl(item&&item.url);
 if(!url){showToast(L("这个链接不安全，已拦截","This link looks unsafe and was blocked"));return false;}
 if(nativeBridge&&nativeBridge.openExternalLink){
  try{
   if(nativeBridge.openExternalLink(url))return true;
  }catch(e){}
  showToast(L("打不开这个链接，这台设备可能没有浏览器",
              "Could not open this link — this device may have no browser"));
  return false;
 }
 window.open(url,"_blank","noopener");
 return true;
}
function myFmtSize(bytes){
 bytes=+bytes||0;
 if(bytes<1024)return bytes+" B";
 if(bytes<1024*1024)return (bytes/1024).toFixed(0)+" KB";
 return (bytes/1024/1024).toFixed(1)+" MB";
}
function myBookSize(book){
 var total=0;
 ((book&&book.pages)||[]).forEach(function(p){
  total+=(+p.imgSize||0)+(+p.audioSize||0);
 });
 total+=(book&&book.audio&&+book.audio.size)||0;
 total+=(book&&+book.coverSize)||0;
 return Math.max(total,(book&&+book.size)||0);
}
function myBooksTotalSize(){
 return myBooks().reduce(function(s,b){return s+myBookSize(b);},0);
}

/* ---- blob storage (web IndexedDB; native refs are file paths) ---- */
var myIdbPromise=null,myObjectUrls={};
function myIdb(){
 if(myIdbPromise)return myIdbPromise;
 myIdbPromise=new Promise(function(resolve,reject){
  if(!window.indexedDB){reject(new Error("no indexeddb"));return;}
  var req=indexedDB.open("ktv-mybooks",1);
  req.onupgradeneeded=function(){
   req.result.createObjectStore("blobs");
  };
  req.onsuccess=function(){resolve(req.result);};
  req.onerror=function(){reject(req.error);};
 });
 return myIdbPromise;
}
function myIdbTx(mode,fn){
 return myIdb().then(function(db){
  return new Promise(function(resolve,reject){
   var tx=db.transaction("blobs",mode);
   var req=fn(tx.objectStore("blobs"));
   tx.oncomplete=function(){resolve(req?req.result:undefined);};
   tx.onerror=function(){reject(tx.error);};
   tx.onabort=function(){reject(tx.error);};
  });
 });
}
function myPutBlob(blob){
 var key="k"+Date.now().toString(36)+
  Math.floor(Math.random()*1e9).toString(36);
 return myIdbTx("readwrite",function(s){return s.put(blob,key);})
  .then(function(){return "w:"+key;});
}
function myDeleteRef(ref){
 if(!ref)return Promise.resolve();
 if(ref.indexOf("w:")===0){
  var key=ref.slice(2);
  if(myObjectUrls[key]){
   try{URL.revokeObjectURL(myObjectUrls[key]);}catch(e){}
   delete myObjectUrls[key];
  }
  return myIdbTx("readwrite",function(s){return s.delete(key);})
   .catch(function(){});
 }
 if(ref.indexOf("n:")===0&&nativeBridge&&nativeBridge.deleteMyBookFile){
  try{nativeBridge.deleteMyBookFile(ref.slice(2));}catch(e){}
 }
 return Promise.resolve();
}
/* Resolve a stored ref to a playable/displayable URL. */
function myResolveRef(ref){
 if(!ref)return Promise.resolve("");
 if(ref.indexOf("n:")===0)
  return Promise.resolve("https://kids-tv.local/mybook/"+ref.slice(2));
 if(ref.indexOf("w:")===0){
  var key=ref.slice(2);
  if(myObjectUrls[key])return Promise.resolve(myObjectUrls[key]);
  return myIdbTx("readonly",function(s){return s.get(key);})
   .then(function(blob){
    if(!blob)return "";
    var url=URL.createObjectURL(blob);
    myObjectUrls[key]=url;
    return url;
   }).catch(function(){return "";});
 }
 return Promise.resolve("");
}
function deleteMyBook(id){
 var book=myBookById(id);
 saveMyBooks(myBooks().filter(function(b){return b.id!==id;}));
 /* v3.8: also drop favourite / continue / position entries so a
    deleted book never lingers on the shelf or home screen. */
 try{
  var key=myBookKey(id),st=bookState();
  st.favs=st.favs.filter(function(k){return k!==key;});
  delete st.positions[key];delete st.online[key];
  if(st.last&&st.last.key===key)st.last=null;
  saveBookState(st);
 }catch(e){}
 if(myBookAudio&&myBookAudio.bookId===id)stopMyBookAudio();
 stopMyAudio();
 if(!book)return Promise.resolve();
 if(nativeBridge&&nativeBridge.deleteMyBook){
  try{nativeBridge.deleteMyBook(id);}catch(e){}
  return Promise.resolve();
 }
 var jobs=[];
 if(book.cover)jobs.push(myDeleteRef(book.cover));
 if(book.audio)jobs.push(myDeleteRef(book.audio.ref));
 (book.pages||[]).forEach(function(p){
  jobs.push(myDeleteRef(p.img));jobs.push(myDeleteRef(p.audio));
 });
 return Promise.all(jobs);
}

/* v3.8 easy delete: confirm dialog everywhere; from child areas
   (shelf card / reader) a parent gate comes first. Frees storage
   via deleteMyBook (native dir / IndexedDB blobs). */
function confirmDeleteMyBook(book,after,needGate){
 var ask=function(){
  showModal("🗑️ "+L("确定删除《","Delete “")+
   myDisplayTitle(book.title,40)+L("》吗？","”?")+"\n"+
   L("这本书和它的录音/音频会从本机删掉，释放 "+
     myFmtSize(myBookSize(book))+"。删掉不能恢复。",
     "This book and its recordings/audio will be removed from this device, freeing "+
     myFmtSize(myBookSize(book))+". This cannot be undone."),
   [{label:L("取消","Cancel"),cls:"green",fn:function(){}},
    {label:L("确定删除","Delete"),cls:"pink",fn:function(){
      deleteMyBook(book.id).then(function(){
       showToast(L("已删除，空间释放啦","Deleted — storage freed"),3500);
       if(after)after();
      });
    }}]);
 };
 if(needGate)parentGateCheck(ask);else ask();
}
function confirmDeleteMyLink(item,after,needGate){
 var ask=function(){
  showModal("🗑️ "+L("确定删除链接《","Delete link “")+
   myDisplayTitle(item.title,40)+L("》吗？","”?"),
   [{label:L("取消","Cancel"),cls:"green",fn:function(){}},
    {label:L("确定删除","Delete"),cls:"pink",fn:function(){
      deleteMyLink(item.id);
      showToast(L("链接已删除","Link deleted"),3000);
      if(after)after();
    }}]);
 };
 if(needGate)parentGateCheck(ask);else ask();
}
function myDeleteBtn(label,onClick){
 var b=el("button","focusable my-delete-btn",label||"🗑️");
 b.setAttribute("aria-label",L("删除","Delete"));
 b.addEventListener("click",function(ev){
  if(ev&&ev.stopPropagation)ev.stopPropagation();
  sndPop();onClick();
 });
 return b;
}

/* ---- native bridge callback helper ---- */
function myNativeCall(method,args,timeoutMs){
 return new Promise(function(resolve,reject){
  if(!nativeBridge||!nativeBridge[method]){
   reject(new Error("native unavailable"));return;
  }
  var id="cb"+(++cbSeq);
  var timer=setTimeout(function(){
   if(cbMap[id]){delete cbMap[id];reject(new Error("timeout"));}
  },timeoutMs||180000);
  cbMap[id]=function(payload){
   clearTimeout(timer);
   var j=null;
   try{j=JSON.parse(payload);}catch(e){}
   if(!j){reject(new Error("bad reply"));return;}
   if(j.error&&!j.cancelled){reject(new Error(j.error));return;}
   resolve(j);
  };
  try{
   nativeBridge[method].apply(nativeBridge,(args||[]).concat([id]));
  }catch(e){clearTimeout(timer);delete cbMap[id];reject(e);}
 });
}

/* ---- web file handling ---- */
function myPickFiles(accept,multiple){
 return new Promise(function(resolve){
  var input=document.createElement("input");
  input.type="file";input.accept=accept;input.multiple=!!multiple;
  input.style.display="none";
  document.body.appendChild(input);
  var done=false;
  function finish(files){
   if(done)return;done=true;
   setTimeout(function(){input.remove();},0);
   resolve(files||[]);
  }
  input.addEventListener("change",function(){
   finish(Array.prototype.slice.call(input.files||[]));
  });
  input.addEventListener("cancel",function(){finish([]);});
  input.click();
 });
}
/* v3.8: crop near-white borders on a canvas (scanned pages) so
   the picture/text fills the reader instead of sitting tiny in
   white margins. Returns a new canvas, or the original. */
function myTrimCanvas(canvas){
 try{
  var w=canvas.width,h=canvas.height;
  var ctx=canvas.getContext("2d");
  var data=ctx.getImageData(0,0,w,h).data;
  var step=Math.max(1,Math.floor(Math.min(w,h)/400));
  var top=h,bottom=-1,left=w,right=-1;
  for(var y=0;y<h;y+=step)for(var x=0;x<w;x+=step){
   var i=(y*w+x)*4;
   if(data[i]<242||data[i+1]<242||data[i+2]<242){
    if(y<top)top=y;if(y>bottom)bottom=y;
    if(x<left)left=x;if(x>right)right=x;
   }
  }
  if(bottom<0)return canvas;
  var pad=12;
  left=Math.max(0,left-pad);top=Math.max(0,top-pad);
  right=Math.min(w-1,right+pad);bottom=Math.min(h-1,bottom+pad);
  var cw=right-left+1,ch=bottom-top+1;
  if(cw>=w*0.97&&ch>=h*0.97)return canvas;
  if(cw<w*0.25||ch<h*0.25)return canvas;
  var out=document.createElement("canvas");
  out.width=cw;out.height=ch;
  out.getContext("2d").drawImage(canvas,left,top,cw,ch,0,0,cw,ch);
  return out;
 }catch(e){return canvas;}
}
function myImageFileToBlob(file){
 return new Promise(function(resolve,reject){
  var url=URL.createObjectURL(file);
  var img=new Image();
  img.onload=function(){
   try{
    var scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
    var canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
    var ctx=canvas.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(img,0,0,canvas.width,canvas.height);
    canvas=myTrimCanvas(canvas);
    URL.revokeObjectURL(url);
    if(canvas.toBlob)
     canvas.toBlob(function(b){
      if(b)resolve(b);else reject(new Error("image encode failed"));
     },"image/jpeg",0.85);
    else reject(new Error("canvas unsupported"));
   }catch(e){URL.revokeObjectURL(url);reject(e);}
  };
  img.onerror=function(){
   URL.revokeObjectURL(url);reject(new Error("bad image"));
  };
  img.src=url;
 });
}
var myPdfJsPromise=null;
function myLoadPdfJs(){
 if(window.pdfjsLib)return Promise.resolve(window.pdfjsLib);
 if(myPdfJsPromise)return myPdfJsPromise;
 myPdfJsPromise=new Promise(function(resolve,reject){
  var s=document.createElement("script");
  s.src="pdfjs/pdf.min.js";
  s.onload=function(){
   if(!window.pdfjsLib){reject(new Error("pdf.js missing"));return;}
   window.pdfjsLib.GlobalWorkerOptions.workerSrc="pdfjs/pdf.worker.min.js";
   resolve(window.pdfjsLib);
  };
  s.onerror=function(){reject(new Error("pdf.js load failed"));};
  document.head.appendChild(s);
 });
 return myPdfJsPromise;
}
function myWebImportPdf(file){
 return myLoadPdfJs().then(function(pdfjs){
  return file.arrayBuffer().then(function(buf){
   return pdfjs.getDocument({data:buf}).promise;
  });
 }).then(function(pdf){
  if(pdf.numPages>MY_MAX_PAGES)
   throw new Error("too many pages");
  var pages=[],chain=Promise.resolve();
  var renderPage=function(n){
   return pdf.getPage(n).then(function(page){
    var viewport=page.getViewport({scale:1});
    var scale=Math.min(2,1280/viewport.width);
    viewport=page.getViewport({scale:scale});
    var canvas=document.createElement("canvas");
    canvas.width=Math.round(viewport.width);
    canvas.height=Math.round(viewport.height);
    var ctx=canvas.getContext("2d");
    ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
    return page.render({canvasContext:ctx,viewport:viewport}).promise
     .then(function(){return page.getTextContent();})
     .then(function(tc){
      var text=(tc.items||[]).map(function(it){return it.str;})
       .join(" ").replace(/\s+/g," ").trim().slice(0,2000);
      canvas=myTrimCanvas(canvas);
      return new Promise(function(resolve,reject){
       canvas.toBlob(function(blob){
        if(!blob){reject(new Error("pdf render failed"));return;}
        myPutBlob(blob).then(function(ref){
         pages.push({img:ref,imgSize:blob.size,
          textZh:"",textEn:text,audio:"",audioSize:0});
         resolve();
        },reject);
       },"image/jpeg",0.85);
      });
     });
   });
  };
  for(var n=1;n<=pdf.numPages;n++)
   (function(pageNo){
    chain=chain.then(function(){return renderPage(pageNo);});
   })(n);
  return chain.then(function(){return pages;});
 });
}
function myWebImportFiles(files){
 var pdfs=files.filter(function(f){
  return /pdf$/i.test(f.type)||/\.pdf$/i.test(f.name);
 });
 var images=files.filter(function(f){return /^image\//.test(f.type);});
 if(pdfs.length&&files.length>1)
  return Promise.reject(new Error("pdf must be alone"));
 if(!pdfs.length&&!images.length)
  return Promise.reject(new Error("unsupported file"));
 if(images.length>MY_MAX_PAGES)
  return Promise.reject(new Error("too many pages"));
 var total=files.reduce(function(s,f){return s+f.size;},0);
 if(total>MY_MAX_FILE_BYTES)
  return Promise.reject(new Error("file too large"));
 images.sort(function(a,b){
  return a.name.localeCompare(b.name,undefined,{numeric:true});
 });
 var title=cleanMyTitle((pdfs[0]||images[0]).name);
 var pagesPromise;
 if(pdfs.length){
  pagesPromise=myWebImportPdf(pdfs[0]);
 }else{
  var pages=[],chain=Promise.resolve();
  images.forEach(function(file){
   chain=chain.then(function(){
    return myImageFileToBlob(file).then(myPutBlob).then(function(ref){
     pages.push({img:ref,imgSize:0,textZh:"",textEn:"",
      audio:"",audioSize:0});
    });
   });
  });
  pagesPromise=chain.then(function(){return pages;});
 }
 return pagesPromise.then(function(pages){
  var size=pages.reduce(function(s,p){return s+(p.imgSize||0);},0);
  if(size>MY_MAX_BOOK_BYTES)throw new Error("book too large");
  return {id:myNewId(),title:title||L("我的绘本","My Book"),
   kind:"import",pages:pages,size:size,created:Date.now()};
 });
}
function myImportErrorText(err){
 var m=String(err&&err.message||err||"");
 if(m.indexOf("too many pages")>=0)
  return L("页数太多了（最多 "+MY_MAX_PAGES+" 页），请拆小一点再导入。",
           "Too many pages (max "+MY_MAX_PAGES+"). Please split it and try again.");
 if(m.indexOf("too large")>=0)
  return L("文件太大了（单个最多 50MB），请压缩后再导入。",
           "File too large (max 50MB). Please compress it and try again.");
 if(m.indexOf("pdf must be alone")>=0)
  return L("PDF 请单独导入，不要和图片一起选。",
           "Please import a PDF on its own, not mixed with images.");
 if(m.indexOf("unsupported")>=0)
  return L("只支持 PDF 或图片文件哦。",
           "Only PDF or image files are supported.");
 return L("导入失败，文件可能损坏或加密了。换一个试试吧。",
          "Import failed — the file may be damaged or password-protected.");
}
function startMyImport(after){
 myCopyrightConfirm(function(){startMyImportDialog(after);});
}
function startMyImportDialog(after){
 showModal("📥 "+L("导入绘本","Import a book")+"\n"+
  L("请选择你自己做的 PDF 或图片绘本。","Choose your own PDF or picture-book images.")+"\n"+
  L("🎵 音频怎么选：逐页音频最准；整本音频边听边点「标记」同步；不加音频，有文字时应用会朗读。内容只存在本机，更新不丢，家长区可备份。",
    "🎵 Audio: per-page syncs best; whole-book audio syncs by tapping Mark while listening; no audio is fine, the app reads text aloud. Stored on this device only, survives updates, backup in parent area.")+"\n"+
  L("⚖️ 请只导入自己创作或有权使用的内容，仅供家庭个人使用。",
    "⚖️ Only import content you created or have the right to use, for personal family use."),
  [{label:L("选择文件","Choose files"),cls:"green",fn:function(){
     startMyImportPick(after);}},
   {label:L("取消","Cancel"),cls:"ghost",fn:function(){}}]);
}
function startMyImportPick(after){
 var promise;
 if(nativeBridge&&nativeBridge.pickMyBookImport){
  promise=myNativeCall("pickMyBookImport",[]);
 }else{
  promise=myPickFiles(".pdf,application/pdf,image/*",true)
   .then(function(files){
    if(!files.length)return {cancelled:true};
    showToast(L("正在导入…","Importing…"),60000);
    return myWebImportFiles(files);
   });
 }
 promise.then(function(book){
  if(!book||book.cancelled)return;
  if(!book.pages||!book.pages.length)throw new Error("unsupported file");
  book.title=cleanMyTitle(book.title)||L("我的绘本","My Book");
  book.created=book.created||Date.now();
  book.size=myBookSize(book);
  var all=myBooks();all.push(book);saveMyBooks(all);
  if(myOcrSupported()&&myOcrNeededPages(book).length&&myAutoOcrOn()){
   showToast("📚 "+L("导入成功！正在自动识字…","Imported! Recognising text automatically…"),60000);
   runMyOcr(book,after);
   return;
  }
  showModal("📚 "+L("导入成功！","Imported!")+"\n《"+book.title+"》· "+
   book.pages.length+" "+L("页","pages")+" · "+myFmtSize(book.size)+"\n"+
   myImportNote(book)+"\n"+
   L("在绘本页的「我的绘本」里就能读。家长区可以改书名、加文字、录音，或添加整本音频（mp3 等）。",
     "Find it under My Books. In the parent area you can rename it, add text, record narration, or attach a whole-book audio file (mp3 etc.)."),
   (myOcrSupported()&&myOcrNeededPages(book).length?
    [{label:"🔍 "+L("OCR 识字朗读","OCR read-aloud"),cls:"green",
      fn:function(){runMyOcr(book,after);}},
     {label:L("现在就读","Read now"),cls:"blue",fn:function(){
       go("reader-my",function(s){buildMyReader(s,book.id,0);});}},
     {label:L("以后再说","Later"),cls:"ghost",fn:function(){
       if(after)after();}}]
    :[{label:L("现在就读","Read now"),cls:"green",fn:function(){
       go("reader-my",function(s){buildMyReader(s,book.id,0);});}},
      {label:L("好的","OK"),cls:"blue",fn:function(){
        if(after)after();}}]));
 }).catch(function(err){
  showModal(myImportErrorText(err),
   [{label:L("好的","OK"),cls:"green",fn:function(){}}]);
 });
}

/* ---- recorded-voice playback ---- */
var myAudioEl=null,myAudioResolve=null;
var myNarrationGen=0; /* v4.4: segment chain dies on exit/page turn */
function stopMyAudio(){
 myNarrationGen++;
 if(myAudioEl){try{myAudioEl.pause();}catch(e){}myAudioEl=null;}
 if(myAudioResolve){var r=myAudioResolve;myAudioResolve=null;r(false);}
}
window.__stopMyAudio=stopMyAudio;
function playMyAudio(ref){
 stopMyAudio();
 return myResolveRef(ref).then(function(url){
  if(!url)return false;
  return new Promise(function(resolve){
   var a=new Audio();
   myAudioEl=a;myAudioResolve=resolve;
   var settled=false;
   function done(ok){
    if(settled)return;settled=true;
    if(myAudioEl===a)myAudioEl=null;
    if(myAudioResolve===resolve)myAudioResolve=null;
    resolve(ok);
   }
   a.addEventListener("ended",function(){done(true);});
   a.addEventListener("error",function(){done(false);});
   try{a.playbackRate=speechRate();}catch(e){}
   a.src=url;
   var pr=a.play();
   if(pr&&pr.catch)pr.catch(function(){done(false);});
   setTimeout(function(){done(false);},180000);
  });
 });
}
function myPageNarration(page,book,pageIdx,advanceFn){
 if(page.audio)return playMyAudio(page.audio);
 if(book&&book.audio&&book.audio.ref){
  /* whole-book audio: keep it playing across pages; page advance is
     driven by its timer, so resolve false to not arm the TTS timer */
  if(myBookAudio&&myBookAudio.bookId===book.id&&advanceFn){
   /* v4.2: refresh advance callback to current reader screen */
   myBookAudio.advanceFn=advanceFn;myBookAudio.pageIdx=pageIdx;
  }
  if(!myBookAudioPlaying(book.id))
   toggleMyBookAudio(book,pageIdx,advanceFn);
  return Promise.resolve(false);
 }
 var mode=langMode();
 /* v4.2: OCR segments narrated in order, each in its own language
    (filtered by language mode like other text). */
 if(page.ocrSegments&&page.ocrSegments.length){
  var isMathsSeg=function(x){
   return x.lang==="neutral"||(!/[A-Za-z\u4e00-\u9fff]/.test(x.text)&&
    /\d/.test(x.text)&&/[+\-=<>×÷%]/.test(x.text));};
  var segs=page.ocrSegments.filter(function(x){
   /* v4.5: maths-only segments are language-neutral: read in
      Chinese mode too, once in bilingual mode. */
   return mode==="both"||x.lang===mode||isMathsSeg(x);});
  if(segs.length){
   var gen=++myNarrationGen;
   var chain=Promise.resolve(true);
   segs.forEach(function(x){
    chain=chain.then(function(){
     if(gen!==myNarrationGen)return false; /* left reader/page */
     return speak(x.text,isMathsSeg(x)?(mode==="zh"?"zh":"en"):x.lang);});
   });
   return chain;
  }
 }
 if(mode==="zh")
  return page.textZh?speak(page.textZh,"zh"):Promise.resolve(false);
 if(mode==="en")
  return page.textEn?speak(page.textEn,"en"):Promise.resolve(false);
 if(page.textEn&&page.textZh)return speakMode(page.textZh,page.textEn);
 if(page.textEn)return speak(page.textEn,"en");
 if(page.textZh)return speak(page.textZh,"zh");
 return Promise.resolve(false);
}

/* ---- optional audio attachment (v3.5): uploaded mp3/m4a/wav ----
   Per-page audio shares page.audio with recordings (priority: page
   audio, then whole-book audio, then TTS). Whole-book audio is one
   file for the book (e.g. a read-aloud mp3 imported with a PDF):
   play/pause in the reader, manual page turns keep it playing, and
   with auto-turn on pages advance evenly across its duration. */
function myPickAudio(bookId){
 if(nativeBridge&&nativeBridge.pickMyBookAudio){
  return myNativeCall("pickMyBookAudio",[bookId]).then(function(j){
   if(j.cancelled)return null;
   return {audio:"n:"+j.file,audioSize:j.size||0,name:j.name||""};
  });
 }
 return myPickFiles("audio/*,.mp3,.m4a,.wav,.ogg,.aac",false)
  .then(function(files){
   if(!files.length)return null;
   var f=files[0];
   if(f.size>MY_MAX_FILE_BYTES)throw new Error("file too large");
   if(!/\.(mp3|m4a|wav|ogg|aac)$/i.test(f.name)&&
      !/^audio\//.test(f.type))throw new Error("unsupported file");
   return myPutBlob(f).then(function(ref){
    return {audio:ref,audioSize:f.size,name:f.name};
   });
  });
}
var myBookAudio=null; /* {bookId,el,timer,nextAt,intervalMs} */
function stopMyBookAudio(){
 if(!myBookAudio)return;
 if(myBookAudio.timer)clearInterval(myBookAudio.timer);
 try{myBookAudio.el.pause();}catch(e){}
 myBookAudio=null;
}
function myBookAudioPlaying(bookId){
 return !!(myBookAudio&&myBookAudio.bookId===bookId&&
  !myBookAudio.el.paused);
}
function myAudioTimestamps(book){
 var ts=book&&book.audio&&book.audio.timestamps;
 return Array.isArray(ts)?ts:[];
}
function toggleMyBookAudio(book,page,advanceFn){
 if(myBookAudio&&myBookAudio.bookId===book.id){
  if(advanceFn)myBookAudio.advanceFn=advanceFn;
  if(typeof page==="number")myBookAudio.pageIdx=page;
  if(myBookAudio.el.paused){
   myBookAudio.el.play();
   myBookAudio.nextAt=Date.now()+myBookAudio.intervalMs;
  }else myBookAudio.el.pause();
  return Promise.resolve(true);
 }
 stopMyBookAudio();stopMyAudio();
 return myResolveRef(book.audio.ref).then(function(url){
  if(!url)return false;
  var a=new Audio();
  a.src=url;
  var state={bookId:book.id,el:a,timer:null,pageIdx:page||0,advanceFn:advanceFn,
   intervalMs:8000,nextAt:Date.now()+8000};
  var startTs=myAudioTimestamps(book)[page||0];
  if(typeof startTs==="number"&&startTs>0){
   a.addEventListener("loadedmetadata",function(){
    try{a.currentTime=startTs;}catch(e){}
   });
  }
  myBookAudio=state;
  a.addEventListener("loadedmetadata",function(){
   if(isFinite(a.duration)&&a.duration>0&&book.pages.length>1){
    state.intervalMs=Math.max(3000,
     a.duration*1000/book.pages.length);
    state.nextAt=Date.now()+state.intervalMs;
   }
  });
  a.addEventListener("ended",function(){
   if(myBookAudio===state)stopMyBookAudio();
  });
  state.timer=setInterval(function(){
   if(myBookAudio!==state)return;
   if(currentScreen!=="reader-my"){stopMyBookAudio();return;}
   if(a.paused||!autoTurnOn())return;
   var ts=myAudioTimestamps(book);
   var nextTs=ts[state.pageIdx+1];
   if(typeof nextTs==="number"&&nextTs>0){
    if(a.currentTime>=nextTs){
     state.pageIdx++;
     state.nextAt=Date.now()+state.intervalMs;
     if(state.advanceFn)state.advanceFn();
    }
    return;
   }
   if(Date.now()>=state.nextAt){
    state.nextAt=Date.now()+state.intervalMs;
    state.pageIdx++;
    if(state.advanceFn)state.advanceFn();
   }
  },1000);
  var pr=a.play();
  if(pr&&pr.catch)pr.catch(function(){});
  return true;
 });
}

/* ---- reader ---- */
function buildMyReader(scr,bookId,page){
 var book=myBookById(bookId);
 noteCurrentBook(bookEntryMy(bookId));
 if(!book||!book.pages.length){
  topBar(scr,"📚 "+L("我的绘本","My Books"));
  scr.appendChild(el("div","center grow",
   '<div class="question">'+LB("这本书不见了，换一本吧！",
    "This book is gone. Pick another!")+"</div>"));
  return;
 }
 page=Math.max(0,Math.min(page||0,book.pages.length-1));
 rememberBookPosition(myBookKey(bookId),page);
 topBar(scr,"📖 "+myDisplayTitle(book.title,34));
 var p=book.pages[page];
 var hasText=!!(p.textEn||p.textZh);
 var wrap=el("div","reader-wrap"+(p.img?"":" no-media")+
  (hasText?"":" no-text"));
 var left=el("div","reader-media");
 /* v3.8: page image fills the reader (trimmed at import); tap/OK
    toggles zoom, arrows/drag pan while zoomed. */
 var zoomWrap=el("button","focusable my-zoom-wrap");
 zoomWrap.id="my-zoom-wrap";
 zoomWrap.setAttribute("aria-label",
  L("放大/缩小页面","Zoom page in/out"));
 var img=el("img","my-page-img"+(hasText?"":" my-page-img-big"));
 img.id="reader-img";img.alt="";
 img.style.display=p.img?"":"none";
 zoomWrap.appendChild(img);
 zoomWrap.appendChild(el("div","my-zoom-hint",
  "🔍 "+L("点图放大","Tap to zoom")));
 var zoomed=false,panX=0,panY=0;
 function applyZoom(){
  img.style.transform=zoomed?
   "scale(1.9) translate("+panX+"px,"+panY+"px)":"";
  zoomWrap.classList.toggle("zoomed",zoomed);
 }
 zoomWrap.addEventListener("click",function(){
  if(!p.img)return;
  zoomed=!zoomed;panX=0;panY=0;applyZoom();sndPop();
 });
 zoomWrap.addEventListener("keydown",function(ev){
  if(!zoomed)return;
  var k=ev.key,step=36;
  if(k==="ArrowLeft")panX+=step;
  else if(k==="ArrowRight")panX-=step;
  else if(k==="ArrowUp")panY+=step;
  else if(k==="ArrowDown")panY-=step;
  else return;
  panX=Math.max(-260,Math.min(260,panX));
  panY=Math.max(-200,Math.min(200,panY));
  applyZoom();
  ev.preventDefault();ev.stopPropagation();
 },true);
 var dragFrom=null;
 zoomWrap.addEventListener("pointerdown",function(ev){
  if(zoomed)dragFrom={x:ev.clientX,y:ev.clientY,px:panX,py:panY};
 });
 zoomWrap.addEventListener("pointermove",function(ev){
  if(!dragFrom)return;
  panX=Math.max(-260,Math.min(260,
   dragFrom.px+(ev.clientX-dragFrom.x)/1.9));
  panY=Math.max(-200,Math.min(200,
   dragFrom.py+(ev.clientY-dragFrom.y)/1.9));
  applyZoom();
 });
 zoomWrap.addEventListener("pointerup",function(){dragFrom=null;});
 left.appendChild(zoomWrap);
 if(!p.img)left.appendChild(el("div","page-emoji","📕"));
 wrap.appendChild(left);
 var right=readerTextPanel(
  (p.textEn||"")+" "+(p.textZh||""),!!p.img);
 var mode=langMode();
 if(mode!=="zh"&&p.textEn){
  var enLine=el("div","");enLine.id="reader-text";
  renderTapWords(enLine,p.textEn);
  right.appendChild(enLine);
 }
 if(mode!=="en"&&p.textZh)
  right.appendChild(el("div",mode==="both"&&p.textEn?"subtitle":"",
   '<span '+(mode==="zh"?'id="reader-text"':"")+">"+esc(p.textZh)+"</span>"));
 if(!p.textEn&&!p.textZh)
  right.appendChild(el("div","subtitle",LB(
   p.audio?"🔊 听家长讲故事":"看图讲故事吧！",
   p.audio?"🔊 Listen to the story":"Tell the story from the picture!")));
 right.appendChild(el("div","footer-note",
  L("第 ","Page ")+(page+1)+" / "+book.pages.length+L(" 页","")));
 wrap.appendChild(right);
 scr.appendChild(wrap);
 if(p.img)myResolveRef(p.img).then(function(url){
  if(url&&currentScreen==="reader-my")img.src=url;
 });
 function goPage(n){
  sndFlip();
  if(myBookAudio&&myBookAudio.bookId===bookId){
   myBookAudio.pageIdx=n;
   var ts=myAudioTimestamps(book)[n];
   if(typeof ts==="number"){
    try{myBookAudio.el.currentTime=ts;}catch(e){}
   }
   myBookAudio.nextAt=Date.now()+myBookAudio.intervalMs;
  }
  showScreen("reader-my",function(s){buildMyReader(s,bookId,n);});
 }
 var finished=false;
 function finishBook(){
  if(finished)return;finished=true;
  stopMyBookAudio();
  recordBookRead();celebrate(2,"","book-my");
  showBookFinishModal("📖 "+L("读完啦！","The End!")+"\n《"+myDisplayTitle(book.title,40)+"》",[
   {label:L("再读一次","Read again"),cls:"green",fn:function(){
     showScreen("reader-my",function(s){buildMyReader(s,bookId,0);});}},
   {label:L("选别的书","Choose another"),cls:"blue",fn:function(){goBack();}}],
   bookEntryMy(bookId));
 }
 function advance(){
  if(page<book.pages.length-1)goPage(page+1);else finishBook();
 }
 /* v4.2: whole-book timer must advance from THIS screen/page,
    not the stale closure from the first reader build. */
 if(myBookAudio&&myBookAudio.bookId===bookId){
  myBookAudio.advanceFn=advance;myBookAudio.pageIdx=page;
 }
 scr.appendChild(readerControls(scr,{
  favKey:myBookKey(bookId),
  prev:function(){cancelAutoTurn();stopMyAudio();
   if(page>0)goPage(page-1);},
  next:function(){cancelAutoTurn();stopMyAudio();advance();},
  read:function(){
   if(!p.audio&&book.audio){
    toggleMyBookAudio(book,page,advance).then(function(){
     showScreen("reader-my",function(s2){
      buildMyReader(s2,bookId,page);});
    });
    return;
   }
   armAutoTurn(myPageNarration(p,book,page,advance),advance);}
 }));
 {
  var audioRow=el("div","row");audioRow.style.justifyContent="center";
  audioRow.style.marginTop="1vh";
  if(book.audio&&book.audio.ref){
  var audioBtn=makeBtn((myBookAudioPlaying(bookId)?"⏸️ ":"▶️ ")+
   L("整本音频","Book audio")+
   (book.audio.name?" · "+book.audio.name:""),"purple small",
   function(){
    toggleMyBookAudio(book,page,advance).then(function(){
     showScreen("reader-my",function(s2){
      buildMyReader(s2,bookId,page);});
    });
   });
  audioBtn.id="my-book-audio-btn";
  audioRow.appendChild(audioBtn);
  }
  var delBtn=makeBtn("🗑️ "+L("删除这本书","Delete this book"),
   "ghost small",function(){
    cancelAutoTurn();stopMyAudio();stopMyBookAudio();
    confirmDeleteMyBook(book,function(){
     goBack();
     showScreen("books",buildBooksMenu);
    },true);
   });
  delBtn.id="my-reader-delete-btn";
  audioRow.appendChild(delBtn);
  scr.appendChild(audioRow);
 }
 if(book.source==="online"){
  var attr=el("div","footer-note",
   esc(book.attribution||("《"+book.title+"》· "+
    (book.publisher||"")+" · "+(book.license||"CC BY")))+
   " · "+L("已保存到本地，没网也能读","Saved on this device — reads offline"));
  attr.id="saved-attribution";
  scr.appendChild(attr);
 }
 var autoToken=++readerAutoToken;
 var narration=new Promise(function(resolve){
  setTimeout(function(){
   if(autoToken===readerAutoToken&&currentScreen==="reader-my")
    resolve(myPageNarration(p,book,page,advance));
   else resolve(false);
  },500);
 });
 armAutoTurn(narration,advance);
}


/* ---- v3.9 OCR: scanned/image pages -> text for TTS ----
   Native: bundled Tesseract (eng+chi_sim, fully offline).
   Web: Tesseract.js loaded on demand from CDN (needs internet the
   first time; page images never leave the device). OCR fills only
   pages with no text; results are editable in the parent editor. */
function myOcrNeededPages(book){
 var out=[];
 ((book&&book.pages)||[]).forEach(function(pg,i){
  if(pg.img&&!(pg.textEn&&pg.textEn.trim())&&
     !(pg.textZh&&pg.textZh.trim()))out.push(i);
 });
 return out;
}
/* v4.2 OCR cleanup: strip stray symbols (#, degree signs, bars),
   normalise quotes/ligatures, fix only safe well-known confusions
   (whole-word dictionary, case preserved). Anything unsure is left
   for the parent editor — never guess a child's reading text. */
var MY_OCR_FIXES={teh:"the",adn:"and",wiht:"with",taht:"that",
 freind:"friend",freinds:"friends",becasue:"because",becuase:"because",
 thier:"their",recieve:"receive",seperate:"separate",occured:"occurred",
 untill:"until",wich:"which",whith:"with",togehter:"together",
 togther:"together",litte:"little",litle:"little",smal:"small",
 happpy:"happy",playying:"playing",classies:"classics",
 storie:"story",storeis:"stories",pictur:"picture",animlas:"animals",
 elephent:"elephant",girafe:"giraffe",monky:"monkey",rabitt:"rabbit",
 turtel:"turtle",buterfly:"butterfly",rainbo:"rainbow",
 mornig:"morning",nigth:"night",schol:"school",techer:"teacher",
 familiy:"family",childern:"children",chidren:"children"};
function myCleanOcrLine(line){
 /* v4.5: full-width chars (３＋２＝５) -> standard before cleanup */
 var t=String(line||"");
 if(t.normalize)t=t.normalize("NFKC");
 t=t
  .replace(/[‘’`´]/g,"'").replace(/[“”]/g,'"')
  .replace(/ﬁ/g,"fi").replace(/ﬂ/g,"fl").replace(/ﬀ/g,"ff")
  .replace(/[#°~^_\\|@*§©®™•·▪◦†‡]/g," ")
  .replace(/\s+/g," ").trim();
 t=t.replace(/[A-Za-z]+/g,function(w){
  var fix=MY_OCR_FIXES[w.toLowerCase()];
  if(!fix)return w;
  if(w===w.toUpperCase()&&w.length>1)return fix.toUpperCase();
  if(w[0]===w[0].toUpperCase())
   return fix[0].toUpperCase()+fix.slice(1);
  return fix;
 });
 if(/[A-Za-z]/.test(t)&&!/\d/.test(t))
  t=t.replace(/(^|\s)l(?=\s)/g,"$1I");
 t=t.replace(/([A-Za-z])0([A-Za-z])/g,"$1o$2")
    .replace(/\s+([,.!?;:，。！？；：])/g,"$1")
    .replace(/!{2,}/g,"!").replace(/\?{2,}/g,"?")
    .replace(/\s+/g," ").trim();
 return t;
}
function myCleanOcrText(raw){
 /* v4.2: split bilingual OCR into language segments (per line, and
    per script run inside a mixed line) so Chinese is never read by
    the English voice or vice versa. Segments keep original order;
    textZh/textEn hold each language for display/editing. */
 var lines=String(raw||"").split(/\r?\n/).map(myCleanOcrLine).filter(function(x){
  if(!x)return false;
  /* v4.5: page numbers like - 12 - / [12] / (12) are not content */
  if(/^[-–—]\s*\d{1,4}\s*[-–—]$/.test(x)||
     /^[\(\[【{]\s*\d{1,4}\s*[\)\]】}]$/.test(x))return false;
  var letters=(x.match(/[A-Za-z\u4e00-\u9fff]/g)||[]).length;
  if(letters>=2||(letters>=1&&x.length<=3))return true;
  /* v4.4: keep maths/numeric lines (2 + 3 = 5, 50%, 3.5);
     a lone page number is still dropped. */
  return /\d/.test(x)&&/[+\-=<>×÷%]/.test(x);
 });
 var segments=[];
 lines.forEach(function(line){
  var runs=line.match(/[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+/g)||[];
  runs.forEach(function(run){
   var t=run.trim();if(!t)return;
   var isZh=/[\u4e00-\u9fff]/.test(t);
   if(!isZh&&!/[A-Za-z]/.test(t)){
    if(/\d/.test(t)&&/[+\-=<>×÷%]/.test(t)){
     /* v4.5: neutral, so Chinese mode reads the equation too */
     var lastM=segments[segments.length-1];
     if(lastM&&lastM.lang==="neutral")lastM.text+=" "+t;
     else segments.push({lang:"neutral",text:t});
    }else if(segments.length)segments[segments.length-1].text+=t;
    return;
   }
   var lang=isZh?"zh":"en";
   var last=segments[segments.length-1];
   if(last&&last.lang===lang)
    last.text+=(lang==="en"?" ":"")+t;
   else segments.push({lang:lang,text:t});
  });
 });
 /* neutral (maths) text stored in both fields so the page counts
    as filled and shows in the editor either language; segment
    narration reads it once in the current mode. */
 var zh=segments.filter(function(x){
   return x.lang==="zh"||x.lang==="neutral";})
  .map(function(x){return x.text;}).join(" ");
 var en=segments.filter(function(x){
   return x.lang==="en"||x.lang==="neutral";})
  .map(function(x){return x.text;}).join(" ");
 return {textZh:zh.slice(0,2000),textEn:en.slice(0,2000),
  segments:segments.slice(0,40)};
}
var myOcrCancel=false;
var myOcrRunSeq=0; /* v4.4: obsolete progress/results suppressed */
var myOcrCancelCurrent=null;
function myOcrProgressModal(total,seq){
 var cancel=function(){
  if(myOcrCancelCurrent)myOcrCancelCurrent();
 };
 showModal("🔍 "+L("正在识字…","Recognising text…")+"\n"+
  L("第 0 / "+total+" 页。识字在本机进行，图片不会上传。识别可能有错，之后可在家长区编辑里改。",
    "Page 0 of "+total+". OCR runs on this device; images are never uploaded. It can make mistakes — fix them later in the parent editor."),
  [{label:L("取消","Cancel"),cls:"ghost",fn:cancel}],
  {onDismiss:cancel});
}
window.__ocrProgress=function(done,total,seq){
 if(typeof seq==="number"&&seq!==myOcrRunSeq)return; /* stale run */
 if(myOcrCancel)return;
 var t=document.getElementById("modal-text");
 if(t)t.textContent="🔍 "+L("正在识字…","Recognising text…")+"\n"+
  L("第 "+done+" / "+total+" 页。识字在本机进行，图片不会上传。识别可能有错，之后可在家长区编辑里改。",
    "Page "+done+" of "+total+". OCR runs on this device; images are never uploaded. It can make mistakes — fix them later in the parent editor.");
};
/* v4.2 web OCR preprocessing (mirrors native): upscale, grayscale,
   contrast stretch, invert dark pages. Falls back to original URL
   on any canvas failure. */
function myWebOcrPreprocess(url){
 return new Promise(function(resolve){
  var img=new Image();
  img.onload=function(){
   try{
    var scale=img.naturalWidth<2200?
     Math.min(2.5,2200/img.naturalWidth):1;
    if(img.naturalHeight*scale>3200)scale=3200/img.naturalHeight;
    var cv=document.createElement("canvas");
    cv.width=Math.max(1,Math.round(img.naturalWidth*scale));
    cv.height=Math.max(1,Math.round(img.naturalHeight*scale));
    var cx=cv.getContext("2d");
    cx.drawImage(img,0,0,cv.width,cv.height);
    var data=cx.getImageData(0,0,cv.width,cv.height);
    var px=data.data,hist=new Array(256).fill(0),sum=0,n=px.length/4;
    for(var i=0;i<px.length;i+=4){
     var g=Math.round(0.299*px[i]+0.587*px[i+1]+0.114*px[i+2]);
     px[i]=g;hist[g]++;sum+=g;
    }
    var invert=n>0&&(sum/n)<110,lo=0,hi=255,acc=0,cut=Math.max(1,n/50);
    while(lo<255&&acc+hist[lo]<cut){acc+=hist[lo];lo++;}
    acc=0;
    while(hi>lo&&acc+hist[hi]<cut){acc+=hist[hi];hi--;}
    var range=Math.max(1,hi-lo);
    for(var j=0;j<px.length;j+=4){
     var v=Math.max(0,Math.min(255,(px[j]-lo)*255/range));
     if(invert)v=255-v;
     px[j]=px[j+1]=px[j+2]=v;px[j+3]=255;
    }
    cx.putImageData(data,0,0);
    resolve(cv.toDataURL("image/png"));
   }catch(e){resolve(url);}
  };
  img.onerror=function(){resolve(url);};
  img.src=url;
 });
}
function myWebOcrPages(book,indices,seq){
 var loadScript=function(src){
  return new Promise(function(resolve,reject){
   var sc=document.createElement("script");sc.src=src;
   sc.onload=resolve;sc.onerror=function(){
    reject(new Error("ocr load failed"));};
   document.head.appendChild(sc);
  });
 };
 var ready=window.Tesseract?Promise.resolve():
  loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js");
 return ready.then(function(){
  return window.Tesseract.createWorker("eng+chi_sim",1,{
   workerPath:"https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js",
   corePath:"https://cdn.jsdelivr.net/npm/tesseract.js-core@5",
   langPath:"https://tessdata.projectnaptha.com/4.0.0"
  });
 }).then(function(worker){
  var setP=worker.setParameters?
   worker.setParameters({tessedit_pageseg_mode:"11"})
    .catch(function(){}):Promise.resolve();
  return setP.then(function(){return worker;});
 }).then(function(worker){
  var texts=[],failed=[],chain=Promise.resolve();
  indices.forEach(function(pi,order){
   chain=chain.then(function(){
    if(myOcrCancel||seq!==myOcrRunSeq){texts.push("");return;}
    return myResolveRef(book.pages[pi].img).then(function(url){
     if(!url){texts.push("");failed.push(order);return;}
     return myWebOcrPreprocess(url).then(function(src){
     return worker.recognize(src).then(function(r){
      texts.push((r&&r.data&&r.data.text)||"");
      window.__ocrProgress(order+1,indices.length,seq);
     },function(){texts.push("");failed.push(order);});
     });
    },function(){texts.push("");failed.push(order);});
   });
  });
  return chain.then(function(){
   return worker.terminate().then(function(){
    return {texts:texts,failed:failed};});
  },function(err){
   return worker.terminate().then(function(){throw err;});
  });
 });
}
/* v4.4: result distinguishes blank pages (recognised, no words)
   from failed pages (engine/file error). Failures keep successful
   pages and offer retry of just the failed pages; cancel ends the
   user-facing operation at once, late native progress/results are
   ignored by sequence, and an immediate retry supersedes the old
   native run instead of reporting "already running". */
function runMyOcr(book,after,onlyIndices){
 if(!myOcrSupported()){
  showToast(L("这台设备系统较旧，不支持识字（OCR）。可以录音或补文字。",
              "This older device does not support OCR. Record narration or type text instead."),6000);
  return;
 }
 var indices=myOcrNeededPages(book);
 if(onlyIndices&&onlyIndices.length)
  indices=indices.filter(function(pi){
   return onlyIndices.indexOf(pi)>=0;});
 if(!indices.length){
  showToast(L("这本每页都有文字啦，不用识字。",
              "Every page already has text — no OCR needed."),5000);
  return;
 }
 var seq=++myOcrRunSeq;
 myOcrCancel=false;
 var settled=false;
 function laterBtn(){
  return {label:L("以后再说","Later"),cls:"ghost",fn:function(){
   if(after)after();}};
 }
 function readBtn(cls){
  return {label:L("现在就读","Read now"),cls:cls,fn:function(){
   go("reader-my",function(s){buildMyReader(s,book.id,0);});}};
 }
 function retryBtn(failedPages){
  return {label:"🔍 "+L("重试识字","Retry OCR"),cls:"green",
   fn:function(){runMyOcr(book,after,failedPages);}};
 }
 function finishCancelled(){
  if(settled)return;settled=true;
  showModal("🔍 "+L("识字已取消","OCR cancelled")+"\n"+
   L("可以马上重试，或录音/补文字也可以。",
     "You can retry right away, or record narration / type text instead."),
   [retryBtn(indices),readBtn("blue"),laterBtn()]);
 }
 myOcrCancelCurrent=function(){
  if(settled||seq!==myOcrRunSeq)return;
  myOcrCancel=true;myOcrRunSeq++; /* obsolete native callbacks */
  if(nativeBridge&&nativeBridge.cancelOcr)
   try{nativeBridge.cancelOcr();}catch(e){}
  finishCancelled();
 };
 myOcrProgressModal(indices.length,seq);
 var promise;
 if(nativeBridge&&nativeBridge.ocrMyBook){
  var refs=indices.map(function(pi){
   var ref=book.pages[pi].img||"";
   return ref.indexOf("n:")===0?ref.slice(2).split("/").slice(1).join("/"):ref;
  });
  promise=myNativeCall("ocrMyBook",
   [book.id,JSON.stringify(refs),seq],900000);
 }else{
  promise=myWebOcrPages(book,indices,seq);
 }
 promise.then(function(res){
  if(settled||seq!==myOcrRunSeq)return; /* cancelled/superseded */
  settled=true;myOcrCancelCurrent=null;
  var texts=(res&&res.texts)||[];
  var failedOrders=(res&&res.failed)||[];
  var failedPages=failedOrders.map(function(o){return indices[o];})
   .filter(function(x){return typeof x==="number";});
  var filled=0;
  var all=myBooks();
  all.forEach(function(b){
   if(b.id!==book.id)return;
   indices.forEach(function(pi,order){
    if(failedOrders.indexOf(order)>=0)return;
    var cleaned=myCleanOcrText(texts[order]||"");
    if(cleaned.textEn||cleaned.textZh){
     if(!(b.pages[pi].textEn||b.pages[pi].textZh)){
      b.pages[pi].textEn=cleaned.textEn;
      b.pages[pi].textZh=cleaned.textZh;
      b.pages[pi].ocrSegments=cleaned.segments||[];
      filled++;
     }
    }
   });
  });
  saveMyBooks(all);
  book=myBookById(book.id)||book;
  if(res&&res.cancelled){settled=false;finishCancelled();return;}
  if(failedPages.length&&!filled){
   showModal("🔍 "+L("识字失败了。","OCR failed.")+"\n"+
    L("这 "+failedPages.length+" 页没认出来（不是空白页）。再试一次，或录音/补文字也可以。",
      failedPages.length+" page(s) could not be recognised (not blank pages). Try again, or record narration / type text instead."),
    [retryBtn(failedPages),readBtn("blue"),laterBtn()]);
   return;
  }
  if(failedPages.length){
   showModal("🔍 "+L("识字完成了一部分","OCR partly done")+"\n"+
    L("认出了 "+filled+" 页文字，另有 "+failedPages.length+" 页失败（已保留认出的）。识别可能有错，请家长先在「编辑」里检查修改。",
      "Recognised "+filled+" page(s); "+failedPages.length+" page(s) failed (successes kept). OCR can make mistakes — please review/fix in Edit first."),
    [retryBtn(failedPages),readBtn("blue"),laterBtn()]);
   return;
  }
  if(!filled){
   showModal("🔍 "+L("这些页没认出文字","No text found on these pages")+"\n"+
    L("可能本来就是图画页。也可以录音或在家长区编辑里补文字。",
      "They may be picture-only pages. You can record narration or type text in the parent editor."),
    [readBtn("green"),laterBtn()]);
   return;
  }
  showModal("🔍 "+L("识字完成！","OCR done!")+"\n"+
   L("认出了 "+filled+" 页文字，阅读时应用会朗读。识别可能有错，请家长先在「编辑」里检查修改，再给孩子听。",
     "Recognised text on "+filled+" page(s); the app will read it aloud. OCR can make mistakes — please review/fix in Edit (parent area) before your child listens."),
   (myOcrNeededPages(book).length?
    [retryBtn(null),readBtn("blue"),laterBtn()]
    :[readBtn("green"),
      {label:L("好的","OK"),cls:"blue",fn:function(){
        if(after)after();}}]));
 }).catch(function(err){
  if(settled||seq!==myOcrRunSeq)return;
  settled=true;myOcrCancelCurrent=null;
  var m=String(err&&err.message||err||"");
  showModal(L("识字失败了。","OCR failed.")+"\n"+
   (nativeBridge?L("再试一次，或录音/补文字也可以。",
                   "Try again, or record narration / type text instead.")
    :L("网页版识字第一次需要联网下载识字工具，请检查网络再试；图片不会上传。",
       "Web OCR needs internet once to download the OCR tool. Check the connection and retry; images are never uploaded."))+
   (m?"\n("+m+")":""),
   [retryBtn(indices),laterBtn()]);
 });
}

/* ---- shelf sections (called from buildBooksMenu) ---- */
function myBookCard(book,listBooks){
  var wrapCard=el("div","");wrapCard.style.position="relative";
  var btn=el("button","book-card focusable my-book-card");
  btn.innerHTML='<div style="font-size:4.6vw;line-height:1.2">📕</div>'+
   '<div class="bt">'+esc(myDisplayTitle(book.title,40))+'</div>'+
   '<div class="bp">'+book.pages.length+" "+L("页","pages")+" · "+
   myFmtSize(myBookSize(book))+
   (book.source==="online"?" · ⬇️ "+L("已保存","Saved"):"")+"</div>";
  var cover=book.cover||(book.pages[0]&&book.pages[0].img);
  if(cover)myResolveRef(cover).then(function(url){
   if(!url)return;
   var im=btn.querySelector("img");
   if(!im){
    im=document.createElement("img");im.alt="";
    btn.insertBefore(im,btn.firstChild);
    var emoji=btn.querySelector("div");
    if(emoji&&emoji.textContent==="📕")emoji.remove();
   }
   im.src=url;
  });
  var longPressTimer=null,longPressed=false;
  btn.addEventListener("pointerdown",function(){
   longPressed=false;
   longPressTimer=setTimeout(function(){
    longPressed=true;
    confirmDeleteMyBook(book,function(){
     showScreen("books",buildBooksMenu);},true);
   },750);
  });
  ["pointerup","pointerleave","pointercancel"].forEach(function(evName){
   btn.addEventListener(evName,function(){
    if(longPressTimer)clearTimeout(longPressTimer);});
  });
  btn.addEventListener("contextmenu",function(ev){
   ev.preventDefault();
   confirmDeleteMyBook(book,function(){
    showScreen("books",buildBooksMenu);},true);
  });
  btn.addEventListener("click",function(){
   if(longPressed){longPressed=false;return;}
   sndPop();
   if(listBooks)setBookListContext(listBooks.map(function(b){
    return bookEntryMy(b.id);}));
   var start=Math.min(rememberedPage(myBookKey(book.id)),
    book.pages.length-1);
   go("reader-my",function(s){buildMyReader(s,book.id,start);});
  });
  wrapCard.appendChild(btn);
  wrapCard.appendChild(favHeartBtn(myBookKey(book.id)));
  var shelfDel=myDeleteBtn("🗑️",function(){
   confirmDeleteMyBook(book,function(){
    showScreen("books",buildBooksMenu);},true);
  });
  shelfDel.classList.add("my-shelf-delete");
  shelfDel.dataset.bookId=book.id;
  wrapCard.appendChild(shelfDel);
  return wrapCard;
}
function myShelfSection(scr){
 var allBooks=myBooks(),links=myLinks();
 var books=allBooks.filter(function(b){return b.source!=="online";});
 var savedBooks=allBooks.filter(function(b){return b.source==="online";});
 var head=el("div","row");
 head.style.alignItems="center";head.style.margin="0 0 1vh";
 head.appendChild(el("div","badge","📚 "+L("我的绘本","My Books")+
  (books.length?" · "+myFmtSize(books.reduce(function(sum,b){
    return sum+myBookSize(b);},0)):"")));
 head.appendChild(makeBtn("📥 "+L("导入绘本","Import"),"green small",
  function(){parentGateCheck(function(){startMyImport(function(){
   showScreen("books",buildBooksMenu);});});}));
 head.appendChild(makeBtn("✏️ "+L("做绘本","Make a book"),"pink small",
  function(){parentGateCheck(function(){
   startMyMaker(null);});}));
 head.appendChild(makeBtn("🔗 "+L("我的链接","My Links"),"blue small",
  function(){parentGateCheck(function(){
   go("my-manage",buildMyManage);});}));
 scr.appendChild(head);
 if(!books.length&&!links.length&&!savedBooks.length){
  scr.appendChild(el("p","subtitle",LB(
   "家长可以导入自己做的 PDF/图片绘本，或在应用里做一本带录音的绘本。在线绘本点「保存到本地」后也会出现在这里的「已保存」。",
   "Parents can import their own PDF/image books, or make one here with recorded narration. Online books you save appear under Saved here.")));
  return;
 }
 if(savedBooks.length){
  var savedHead=el("div","row");
  savedHead.style.alignItems="center";savedHead.style.margin="0 0 1vh";
  var savedBadge=el("div","badge","⬇️ "+L("已保存","Saved")+" · "+
   savedBooks.length+" "+L("本","book(s)")+" · "+
   myFmtSize(savedBooks.reduce(function(sum,b){
    return sum+myBookSize(b);},0))+" · "+
   L("没网也能读","reads offline"));
  savedBadge.id="saved-books-badge";
  savedHead.appendChild(savedBadge);
  scr.appendChild(savedHead);
  var savedGrid=el("div","grid");savedGrid.id="saved-book-grid";
  savedGrid.style.flex="none";savedGrid.style.overflow="visible";
  savedBooks.forEach(function(book){
   savedGrid.appendChild(myBookCard(book,savedBooks));
  });
  scr.appendChild(savedGrid);
 }
 var grid=el("div","grid");grid.id="my-book-grid";
 grid.style.flex="none";grid.style.overflow="visible";
 books.forEach(function(book){grid.appendChild(myBookCard(book,books));});
 links.forEach(function(item){
  var wrapCard=el("div","");wrapCard.style.position="relative";
  var btn=el("button","book-card focusable my-link-card");
  btn.innerHTML='<div style="font-size:4.6vw;line-height:1.2">🔗</div>'+
   '<div class="bt">'+esc(myDisplayTitle(item.title,40))+'</div>'+
   '<div class="bp">'+L("打开原网站 ↗","Open website ↗")+"</div>";
  btn.addEventListener("click",function(){sndPop();openMyLink(item);});
  wrapCard.appendChild(btn);
  var linkDel=myDeleteBtn("🗑️",function(){
   confirmDeleteMyLink(item,function(){
    showScreen("books",buildBooksMenu);},true);
  });
  linkDel.classList.add("my-shelf-delete");
  linkDel.dataset.linkId=item.id;
  wrapCard.appendChild(linkDel);
  grid.appendChild(wrapCard);
 });
 scr.appendChild(grid);
}

/* ---- recording (native MediaRecorder / web getUserMedia) ---- */
var myRecording=null; /* {bookId,startedAt,timer,stream,recorder,chunks} */
function myRecordErrorText(err){
 var m=String(err&&err.message||err||"");
 if(/denied|NotAllowed|permission/i.test(m))
  return L("没有麦克风权限，录不了音。可以到系统设置里允许本应用使用麦克风，或只打字用朗读。",
           "Microphone permission denied. Allow it in system settings, or type text for narration instead.");
 if(/no-mic|NotFound|no device/i.test(m))
  return L("这台设备没有麦克风，录不了音。可以在手机或网页版上录，电视上播放。",
           "This device has no microphone. Record on a phone or the web version instead.");
 return L("录音失败了，再试一次吧。","Recording failed. Please try again.");
}
function startMyRecording(bookId){
 if(myRecording)return Promise.reject(new Error("already recording"));
 if(nativeBridge&&nativeBridge.startMyRecording){
  return myNativeCall("startMyRecording",[bookId],60000)
   .then(function(){
    myRecording={bookId:bookId,startedAt:Date.now(),native:true};
    return true;
   });
 }
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||
    typeof MediaRecorder==="undefined")
  return Promise.reject(new Error("no-mic"));
 return navigator.mediaDevices.getUserMedia({audio:true})
  .then(function(stream){
   var mime="";
   ["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg"]
    .some(function(m){
     if(MediaRecorder.isTypeSupported&&
        MediaRecorder.isTypeSupported(m)){mime=m;return true;}
     return false;
    });
   var recorder=mime?new MediaRecorder(stream,{mimeType:mime})
                    :new MediaRecorder(stream);
   var rec={bookId:bookId,startedAt:Date.now(),stream:stream,
    recorder:recorder,chunks:[]};
   recorder.addEventListener("dataavailable",function(ev){
    if(ev.data&&ev.data.size)rec.chunks.push(ev.data);
   });
   myRecording=rec;
   recorder.start();
   return true;
  });
}
function stopMyRecording(){
 var rec=myRecording;
 if(!rec)return Promise.reject(new Error("not recording"));
 myRecording=null;
 if(rec.timer)clearTimeout(rec.timer);
 var duration=Date.now()-rec.startedAt;
 if(rec.native){
  return myNativeCall("stopMyRecording",[],60000)
   .then(function(j){
    return {audio:"n:"+j.file,audioSize:j.size||0,
     durationMs:j.durationMs||duration};
   });
 }
 return new Promise(function(resolve,reject){
  rec.recorder.addEventListener("stop",function(){
   rec.stream.getTracks().forEach(function(t){t.stop();});
   var blob=new Blob(rec.chunks,
    {type:rec.recorder.mimeType||"audio/webm"});
   if(!blob.size){reject(new Error("empty recording"));return;}
   myPutBlob(blob).then(function(ref){
    resolve({audio:ref,audioSize:blob.size,durationMs:duration});
   },reject);
  });
  try{rec.recorder.stop();}catch(e){reject(e);}
 });
}
function cancelMyRecording(){
 var rec=myRecording;
 myRecording=null;
 if(!rec)return;
 if(rec.timer)clearTimeout(rec.timer);
 if(rec.native){
  if(nativeBridge&&nativeBridge.cancelMyRecording)
   try{nativeBridge.cancelMyRecording();}catch(e){}
  return;
 }
 try{rec.recorder.stop();}catch(e){}
 if(rec.stream)rec.stream.getTracks().forEach(function(t){t.stop();});
}

/* Plain-language audio guide shown in import/maker (bilingual). */
function myAudioGuideHtml(){
 return LB(
  "🎵 音频怎么选：逐页音频最准，每页放每页的；整本音频是一个文件，边听边在每页开始时点「标记」就能同步翻页；不加音频也没关系，有文字时应用会朗读文字。上传的绘本和音频只存在这台设备上，更新应用不会丢，家长区还能导出备份。",
  "🎵 Choosing audio: per-page audio syncs best (one file per page). Whole-book audio is one file — tap Mark at each page start while listening to sync page turns. No audio is fine too: the app reads the text aloud. Uploads stay on this device only, survive app updates, and can be backed up in the parent area.");
}

/* ---- book maker / editor ---- */
var myDraft=null;
function myBlankPage(){
 return {img:"",imgSize:0,textZh:"",textEn:"",audio:"",audioSize:0};
}
function startMyMaker(bookId){
 var open=function(){myDraft=null;
  go("my-maker",function(s){buildMyMaker(s,bookId||null,0);});};
 if(bookId)open();else myCopyrightConfirm(open);
}
function buildMyMaker(scr,bookId,pageIdx){
 var existing=bookId?myBookById(bookId):null;
 if(!myDraft||myDraft.id!==(bookId||myDraft.id)||
    (bookId&&myDraft.id!==bookId)||(!bookId&&myDraft.saved)){
  myDraft=existing?JSON.parse(JSON.stringify(existing))
   :{id:myNewId(),title:"",kind:"made",pages:[myBlankPage()],
     audio:null,size:0,created:Date.now()};
  myDraft.isNew=!existing;
  myDraft.saved=false;
 }
 var draft=myDraft;
 pageIdx=Math.max(0,Math.min(pageIdx||0,draft.pages.length-1));
 var page=draft.pages[pageIdx];
 topBar(scr,"✏️ "+L(existing?"编辑绘本":"做绘本",
                     existing?"Edit book":"Make a book"));
 var body=el("div","grow");body.style.overflowY="auto";
 body.id="my-maker-body";
 scr.appendChild(body);
 function field(label,value,placeholder,multiline){
  var wrap=el("div","");wrap.style.marginBottom="1.2vh";
  wrap.appendChild(el("div","",LB(label[0],label[1])));
  var input=el(multiline?"textarea":"input","focusable my-input");
  input.value=value||"";
  input.placeholder=placeholder||"";
  if(multiline)input.rows=2;
  wrap.appendChild(input);
  body.appendChild(wrap);
  return input;
 }
 var titleInput=field(["书名","Title"],draft.title,
  L("比如：我的一天","e.g. My Day"),false);
 titleInput.id="my-title-input";
 var guide=el("div","footer-note",myAudioGuideHtml());
 guide.id="my-audio-guide";guide.style.textAlign="left";
 body.appendChild(guide);
 var previewRow=el("div","row");
 previewRow.style.alignItems="center";previewRow.style.gap="2vw";
 var img=el("img","");img.id="my-page-img";img.alt="";
 img.style.cssText="max-height:30vh;max-width:38vw;border-radius:1.2vw;"+
  "background:#fff;"+(page.img?"":"display:none");
 previewRow.appendChild(img);
 var noImg=el("div","page-emoji","🖼️");
 noImg.style.display=page.img?"none":"";
 previewRow.appendChild(noImg);
 if(page.img)myResolveRef(page.img).then(function(url){
  if(url)img.src=url;
 });
 var imgBtns=el("div","");
 var pickBtn=makeBtn("🖼️ "+L("选图片/照片","Pick image"),"green small",
  function(){
   collect();
   var promise;
   if(nativeBridge&&nativeBridge.pickMyBookImage){
    promise=myNativeCall("pickMyBookImage",[draft.id])
     .then(function(j){
      if(j.cancelled)return null;
      return {img:"n:"+j.file,imgSize:j.size||0};
     });
   }else{
    promise=myPickFiles("image/*",false).then(function(files){
     if(!files.length)return null;
     if(files[0].size>MY_MAX_FILE_BYTES)throw new Error("file too large");
     return myImageFileToBlob(files[0]).then(function(blob){
      return myPutBlob(blob).then(function(ref){
       return {img:ref,imgSize:blob.size};
      });
     });
    });
   }
   promise.then(function(picked){
    if(!picked)return;
    var old=page.img;
    page.img=picked.img;page.imgSize=picked.imgSize;
    if(old&&old!==picked.img)myDeleteRef(old);
    rebuild(pageIdx);
   }).catch(function(err){
    showToast(myImportErrorText(err),6000);
   });
  });
 pickBtn.id="my-pick-image-btn";
 imgBtns.appendChild(pickBtn);
 imgBtns.appendChild(el("div","footer-note",LB(
  "第 "+(pageIdx+1)+" / "+draft.pages.length+" 页",
  "Page "+(pageIdx+1)+" of "+draft.pages.length)));
 previewRow.appendChild(imgBtns);
 body.appendChild(previewRow);
 var zhInput=field(["中文文字（可不填）","Chinese text (optional)"],
  page.textZh,L("这一页讲什么？","What happens on this page?"),true);
 zhInput.id="my-text-zh";
 var enInput=field(["英文文字（可不填）","English text (optional)"],
  page.textEn,"What happens on this page?",true);
 enInput.id="my-text-en";
 function collect(){
  draft.title=titleInput.value.trim().slice(0,80);
  var nz=zhInput.value.trim().slice(0,2000);
  var ne=enInput.value.trim().slice(0,2000);
  if(nz!==page.textZh||ne!==page.textEn)page.ocrSegments=[];
  page.textZh=nz;page.textEn=ne;
 }
 var recRow=el("div","row");recRow.style.alignItems="center";
 var recStatus=el("div","badge",page.audio?
  "🎙️ "+L("已有录音","Voice recorded"):
  "🎙️ "+L("还没有录音","No recording yet"));
 recStatus.id="my-rec-status";
 recRow.appendChild(recStatus);
 var recBtn=makeBtn("🔴 "+L("开始录音","Record"),"pink small",
  function(){
   collect();
   if(myRecording){
    recBtn.disabled=true;
    stopMyRecording().then(function(rec){
     var old=page.audio;
     page.audio=rec.audio;page.audioSize=rec.audioSize;
     if(old&&old!==rec.audio)myDeleteRef(old);
     rebuild(pageIdx);
     showToast(L("🎙️ 录好啦！读的时候会放你的声音。",
                 "🎙️ Recorded! Reading will play your voice."));
    }).catch(function(err){
     showToast(myRecordErrorText(err),7000);rebuild(pageIdx);
    });
    return;
   }
   startMyRecording(draft.id).then(function(){
    recStatus.textContent="🔴 "+L("录音中…点「停止」结束（最长2分钟）",
     "Recording… tap Stop (max 2 min)");
    recBtn.textContent="⏹️ "+L("停止录音","Stop");
    if(myRecording)myRecording.timer=setTimeout(function(){
     if(myRecording)recBtn.click();
    },MY_MAX_RECORD_MS);
   }).catch(function(err){
    showToast(myRecordErrorText(err),8000);
   });
  });
 recBtn.id="my-record-btn";
 recRow.appendChild(recBtn);
 if(page.audio){
  recRow.appendChild(makeBtn("▶️ "+L("试听","Play"),"blue small",
   function(){playMyAudio(page.audio);}));
  recRow.appendChild(makeBtn("🗑️ "+L("删录音","Delete voice"),
   "ghost small",function(){
    collect();myDeleteRef(page.audio);
    page.audio="";page.audioSize=0;rebuild(pageIdx);
   }));
 }
 body.appendChild(recRow);
 var uploadRow=el("div","row");uploadRow.style.alignItems="center";
 uploadRow.style.marginTop="1vh";
 var pageAudioBtn=makeBtn("🎵 "+L("上传本页音频","Upload page audio"),
  "blue small",function(){
   collect();
   myPickAudio(draft.id).then(function(picked){
    if(!picked)return;
    var old=page.audio;
    page.audio=picked.audio;page.audioSize=picked.audioSize;
    page.audioName=picked.name||"";
    if(old&&old!==picked.audio)myDeleteRef(old);
    rebuild(pageIdx);
   }).catch(function(err){showToast(myImportErrorText(err),6000);});
  });
 pageAudioBtn.id="my-page-audio-btn";
 uploadRow.appendChild(pageAudioBtn);
 var bookAudioBtn=makeBtn("🎧 "+(draft.audio?
  L("更换整本音频","Replace book audio"):
  L("添加整本音频","Add book audio")),"purple small",function(){
   collect();
   myPickAudio(draft.id).then(function(picked){
    if(!picked)return;
    var old=draft.audio&&draft.audio.ref;
    draft.audio={ref:picked.audio,size:picked.audioSize,
     name:picked.name||""};
    if(old&&old!==picked.audio)myDeleteRef(old);
    rebuild(pageIdx);
   }).catch(function(err){showToast(myImportErrorText(err),6000);});
  });
 bookAudioBtn.id="my-book-audio-attach-btn";
 uploadRow.appendChild(bookAudioBtn);
 if(draft.audio){
  uploadRow.appendChild(el("div","badge","🎧 "+
   esc(draft.audio.name||L("整本音频","Book audio"))+" · "+
   myFmtSize(draft.audio.size)));
  uploadRow.appendChild(makeBtn("🗑️ "+L("删整本音频","Delete book audio"),
   "ghost small",function(){
    collect();myDeleteRef(draft.audio.ref);
    draft.audio=null;rebuild(pageIdx);
   }));
 }
 body.appendChild(uploadRow);
 if(draft.audio){
  var syncBox=el("div","");syncBox.id="my-sync-box";
  syncBox.style.marginTop="1.2vh";
  syncBox.appendChild(el("div","badge","⏱️ "+
   L("整本音频同步：播放时点「标记」记下每页开始时间",
     "Book-audio sync: play, then tap Mark at each page start")));
  var syncAudio=el("audio","");syncAudio.controls=true;
  syncAudio.style.cssText="display:block;width:min(72vw,900px);margin:1vh 0";
  myResolveRef(draft.audio.ref).then(function(url){
   if(url)syncAudio.src=url;
  });
  syncBox.appendChild(syncAudio);
  var ts=draft.audio.timestamps||(draft.audio.timestamps=[]);
  var markRow=el("div","row");
  draft.pages.forEach(function(pg,pi){
   var label="📌 "+L("第"+(pi+1)+"页","Page "+(pi+1))+
    (typeof ts[pi]==="number"?" "+ts[pi].toFixed(1)+"s":"");
   var markBtn=makeBtn(label,"blue small",function(){
    collect();
    ts[pi]=Math.round(syncAudio.currentTime*10)/10;
    rebuild(pageIdx);
   });
   markBtn.className+=" my-sync-mark";
   markRow.appendChild(markBtn);
  });
  if(ts.length)
   markRow.appendChild(makeBtn("🗑️ "+L("清除标记","Clear marks"),
    "ghost small",function(){
     collect();draft.audio.timestamps=[];rebuild(pageIdx);
    }));
  syncBox.appendChild(markRow);
  body.appendChild(syncBox);
 }
 body.appendChild(el("div","footer-note",LB(
  "录音只存在这台设备上，不会上传。没录音的页会用文字朗读。",
  "Recordings stay on this device only. Pages without a recording use text narration.")));
 function rebuild(n){
  showScreen("my-maker",function(s){buildMyMaker(s,bookId,n);});
 }
 var nav=el("div","row");nav.style.justifyContent="center";
 nav.style.marginTop="1.4vh";
 nav.appendChild(makeBtn("⬅ "+L("上一页","Previous"),"blue small",
  function(){collect();if(pageIdx>0)rebuild(pageIdx-1);}));
 nav.appendChild(makeBtn("➕ "+L("加一页","Add page"),"green small",
  function(){
   collect();
   if(draft.pages.length>=MY_MAX_PAGES){
    showToast(L("最多 "+MY_MAX_PAGES+" 页哦","Max "+MY_MAX_PAGES+" pages"));
    return;
   }
   draft.pages.splice(pageIdx+1,0,myBlankPage());
   rebuild(pageIdx+1);
  }));
 if(draft.pages.length>1)
  nav.appendChild(makeBtn("🗑️ "+L("删这一页","Delete page"),
   "ghost small",function(){
    collect();
    var removed=draft.pages.splice(pageIdx,1)[0];
    myDeleteRef(removed.img);myDeleteRef(removed.audio);
    rebuild(Math.max(0,pageIdx-1));
   }));
 nav.appendChild(makeBtn(L("下一页","Next")+" ➡","blue small",
  function(){
   collect();
   if(pageIdx<draft.pages.length-1)rebuild(pageIdx+1);
  }));
 scr.appendChild(nav);
 var foot=el("div","row");foot.style.justifyContent="center";
 foot.style.marginTop="1.2vh";
 var saveBtn=makeBtn("💾 "+L("保存绘本","Save book"),"green",
  function(){
   collect();
   if(myRecording){
    showToast(L("先停止录音再保存哦","Stop recording before saving"));
    return;
   }
   var usable=draft.pages.filter(function(p){
    return p.img||p.textZh||p.textEn||p.audio;
   });
   if(!usable.length){
    showToast(L("至少给一页加图片、文字或录音吧",
                "Add an image, text or recording to at least one page"));
    return;
   }
   draft.pages=usable;
   if(!draft.title)draft.title=L("我的绘本","My Book");
   draft.size=draft.pages.reduce(function(s2,p){
     return s2+(+p.imgSize||0)+(+p.audioSize||0);},0)+
    ((draft.audio&&+draft.audio.size)||0);
   if(draft.size>MY_MAX_BOOK_BYTES){
    showToast(L("这本书太大了（最多 80MB），删几页再保存吧",
                "This book is too big (max 80MB). Remove some pages."));
    return;
   }
   var all=myBooks().filter(function(b){return b.id!==draft.id;});
   var saved=JSON.parse(JSON.stringify(draft));
   delete saved.isNew;delete saved.saved;
   all.push(saved);saveMyBooks(all);
   draft.saved=true;myDraft=null;
   showModal("📚 "+L("保存好啦！","Saved!")+"\n《"+saved.title+"》· "+
    saved.pages.length+" "+L("页","pages"),
    [{label:L("现在就读","Read now"),cls:"green",fn:function(){
       go("reader-my",function(s){buildMyReader(s,saved.id,0);});}},
     {label:L("回书架","Back to shelf"),cls:"blue",fn:function(){
       go("books",buildBooksMenu);}}]);
  });
 saveBtn.id="my-save-btn";
 foot.appendChild(saveBtn);
 foot.appendChild(makeBtn(L("取消","Cancel"),"ghost",function(){
  cancelMyRecording();
  if(draft.isNew&&nativeBridge&&nativeBridge.deleteMyBook){
   try{nativeBridge.deleteMyBook(draft.id);}catch(e){}
  }else if(draft.isNew){
   draft.pages.forEach(function(p){
    myDeleteRef(p.img);myDeleteRef(p.audio);
   });
   if(draft.audio)myDeleteRef(draft.audio.ref);
  }
  myDraft=null;goBack();
 }));
 scr.appendChild(foot);
}

/* ---- backup export/import ----
   One JSON file with My Books (images/audio as base64) + links, so
   the family can safeguard or transfer their own content. Import
   merges with fresh ids, never overwriting existing books. */
function myBlobToDataUrl(blob){
 return new Promise(function(resolve,reject){
  var r=new FileReader();
  r.onload=function(){resolve(r.result);};
  r.onerror=function(){reject(r.error);};
  r.readAsDataURL(blob);
 });
}
function myRefToData(ref){
 if(!ref||ref.indexOf("w:")!==0)return Promise.resolve("");
 return myIdbTx("readonly",function(st){return st.get(ref.slice(2));})
  .then(function(blob){return blob?myBlobToDataUrl(blob):"";})
  .catch(function(){return "";});
}
function myBuildBackup(){
 var books=myBooks(),out=[],chain=Promise.resolve();
 books.forEach(function(book){
  chain=chain.then(function(){
   var copy=JSON.parse(JSON.stringify(book));
   var jobs=[];
   (copy.pages||[]).forEach(function(pg){
    jobs.push(myRefToData(pg.img).then(function(d){pg.imgData=d;}));
    jobs.push(myRefToData(pg.audio).then(function(d){pg.audioData=d;}));
   });
   if(copy.audio)
    jobs.push(myRefToData(copy.audio.ref).then(function(d){
     copy.audio.data=d;
    }));
   jobs.push(myRefToData(copy.cover).then(function(d){
    copy.coverData=d;}));
   return Promise.all(jobs).then(function(){out.push(copy);});
  });
 });
 return chain.then(function(){
  return {format:"ktv-mybooks-backup",version:1,
   exportedAt:new Date().toISOString(),books:out,links:myLinks()};
 });
}
function myDataUrlToBlob(dataUrl){
 var parts=String(dataUrl||"").split(",");
 if(parts.length<2)return null;
 var mime=(parts[0].match(/:(.*?);/)||[])[1]||"application/octet-stream";
 var bin=atob(parts[1]),bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 return new Blob([bytes],{type:mime});
}
function myApplyBackup(backup){
 if(!backup||backup.format!=="ktv-mybooks-backup"||
    !Array.isArray(backup.books))
  return Promise.reject(new Error("bad backup"));
 var imported=0,chain=Promise.resolve();
 backup.books.forEach(function(src){
  chain=chain.then(function(){
   var book={id:myNewId(),title:String(src.title||"My Book").slice(0,80),
    kind:src.kind==="import"?"import":
     src.kind==="saved"?"saved":"made",
    pages:[],audio:null,size:0,created:Date.now()};
   ["source","epubUrl","publisher","license","level","pageUrl",
    "attribution"].forEach(function(k){
     if(src[k])book[k]=String(src[k]).slice(0,300);});
   if(src.coverData){
    var cb=myDataUrlToBlob(src.coverData);
    if(cb)jobs.push(myPutBlob(cb).then(function(ref){
     book.cover=ref;book.coverSize=cb.size;}));
   }
   var jobs=[];
   (src.pages||[]).slice(0,80).forEach(function(pg){
    var page={img:"",imgSize:0,textZh:pg.textZh||"",
     textEn:pg.textEn||"",audio:"",audioSize:0,
     audioName:pg.audioName||""};
    book.pages.push(page);
    if(pg.imgData){
     var ib=myDataUrlToBlob(pg.imgData);
     if(ib)jobs.push(myPutBlob(ib).then(function(ref){
      page.img=ref;page.imgSize=ib.size;
     }));
    }
    if(pg.audioData){
     var ab=myDataUrlToBlob(pg.audioData);
     if(ab)jobs.push(myPutBlob(ab).then(function(ref){
      page.audio=ref;page.audioSize=ab.size;
     }));
    }
   });
   if(src.audio&&src.audio.data){
    var bb=myDataUrlToBlob(src.audio.data);
    if(bb)jobs.push(myPutBlob(bb).then(function(ref){
     book.audio={ref:ref,size:bb.size,name:src.audio.name||"",
      timestamps:Array.isArray(src.audio.timestamps)?
       src.audio.timestamps:[]};
    }));
   }
   return Promise.all(jobs).then(function(){
    if(!book.pages.length)return;
    book.size=myBookSize(book);
    var all=myBooks();all.push(book);saveMyBooks(all);
    imported++;
   });
  });
 });
 return chain.then(function(){
  var existing=myLinks(),seen={};
  existing.forEach(function(x){seen[x.url]=true;});
  (backup.links||[]).forEach(function(x){
   var url=validBookmarkUrl(x&&x.url);
   if(url&&x.title&&!seen[url]){
    existing.push({id:myNewId(),
     title:String(x.title).slice(0,80),url:url});
    seen[url]=true;
   }
  });
  saveMyLinks(existing);
  return imported;
 });
}
function startMyBackupExport(){
 if(nativeBridge&&nativeBridge.exportMyBackup){
  var payload=JSON.stringify({books:myBooks(),links:myLinks()});
  myNativeCall("exportMyBackup",[payload],300000).then(function(j){
   if(j.cancelled)return;
   showToast(L("💾 备份已导出，保存好这个文件就能恢复。",
               "💾 Backup exported. Keep that file to restore."),7000);
  }).catch(function(){
   showToast(L("备份导出失败，再试一次吧。","Backup export failed."),6000);
  });
  return;
 }
 myBuildBackup().then(function(backup){
  var blob=new Blob([JSON.stringify(backup)],
   {type:"application/json"});
  var a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="kids-learning-park-mybooks-backup.json";
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href);},4000);
  showToast(L("💾 备份已导出，保存好这个文件就能恢复。",
              "💾 Backup exported. Keep that file to restore."),7000);
 }).catch(function(){
  showToast(L("备份导出失败，再试一次吧。","Backup export failed."),6000);
 });
}
function startMyBackupImport(after){
 myCopyrightConfirm(function(){startMyBackupImportPick(after);});
}
function startMyBackupImportPick(after){
 var promise;
 if(nativeBridge&&nativeBridge.importMyBackup){
  promise=myNativeCall("importMyBackup",[],300000).then(function(j){
   if(j.cancelled)return -1;
   /* native already wrote files with fresh ids; merge metadata */
   var all=myBooks();
   (j.books||[]).forEach(function(b){all.push(b);});
   saveMyBooks(all);
   var existing=myLinks(),seen={};
   existing.forEach(function(x){seen[x.url]=true;});
   (j.links||[]).forEach(function(x){
    var url=validBookmarkUrl(x&&x.url);
    if(url&&x.title&&!seen[url]){
     existing.push({id:myNewId(),
      title:String(x.title).slice(0,80),url:url});
     seen[url]=true;
    }
   });
   saveMyLinks(existing);
   return (j.books||[]).length;
  });
 }else{
  promise=myPickFiles(".json,application/json",false)
   .then(function(files){
    if(!files.length)return -1;
    if(files[0].size>300*1024*1024)throw new Error("file too large");
    return files[0].text().then(function(text){
     return myApplyBackup(JSON.parse(text));
    });
   });
 }
 promise.then(function(count){
  if(count<0)return;
  showModal("💾 "+L("备份导入成功，恢复了 "+count+" 本绘本。",
                     "Backup imported: "+count+" book(s) restored."),
   [{label:L("好的","OK"),cls:"green",fn:function(){
     if(after)after();}}]);
 }).catch(function(){
  showToast(L("备份导入失败，文件可能不对。",
              "Backup import failed — wrong file?"),6000);
 });
}

/* ---- parent management: books + links ---- */
function buildMyManage(scr){
 topBar(scr,"🗂️ "+L("我的绘本与链接","My Books & Links"));
 var body=el("div","grow");body.style.overflowY="auto";
 body.id="my-manage-body";
 scr.appendChild(body);
 var storageNote=el("div","footer-note","");
 storageNote.id="my-storage-note";
 function refreshStorage(){
  storageNote.textContent=L("我的绘本占用：","My Books storage: ")+
   myFmtSize(myBooksTotalSize())+
   L("（只存在本机，不上传）"," (on this device only, never uploaded)");
 }
 refreshStorage();
 body.appendChild(storageNote);
 var actionRow=el("div","row");actionRow.style.justifyContent="center";
 actionRow.appendChild(makeBtn("📥 "+L("导入绘本","Import book"),
  "green small",function(){
   startMyImport(function(){showScreen("my-manage",buildMyManage);});
  }));
 actionRow.appendChild(makeBtn("✏️ "+L("做绘本","Make a book"),
  "pink small",function(){
   startMyMaker(null);
  }));
 body.appendChild(actionRow);
 var backupRow=el("div","row");backupRow.style.justifyContent="center";
 backupRow.style.marginTop="1vh";
 var exportBtn=makeBtn("💾 "+L("导出备份","Export backup"),"blue small",
  function(){startMyBackupExport();});
 exportBtn.id="my-backup-export-btn";
 backupRow.appendChild(exportBtn);
 var importBtn=makeBtn("📂 "+L("导入备份","Import backup"),"green small",
  function(){
   startMyBackupImport(function(){
    showScreen("my-manage",buildMyManage);});
  });
 importBtn.id="my-backup-import-btn";
 backupRow.appendChild(importBtn);
 body.appendChild(backupRow);
 body.appendChild(el("div","footer-note",LB(
  "更新应用不会删除我的绘本、录音和链接（存在应用私有空间/浏览器数据库，不在缓存里）；只有卸载应用或清除数据才会删掉。导出备份可换设备恢复。",
  "App updates never delete My Books, recordings or links (stored in app-private space / browser database, not cache); only uninstalling or clearing data removes them. Export a backup to move devices.")));
 var books=myBooks();
 if(!books.length)
  body.appendChild(el("p","subtitle",LB(
   "还没有我的绘本。导入自己做的 PDF/图片，或点「做绘本」。",
   "No books yet. Import your own PDF/images, or tap Make a book.")));
 books.forEach(function(book){
  var row=el("div","row");row.style.alignItems="center";
  row.style.marginBottom="1vh";
  row.appendChild(el("div","badge","📕 "+esc(myDisplayTitle(book.title,40))+" · "+
   book.pages.length+" "+L("页","pages")+" · "+
   myFmtSize(myBookSize(book))));
  row.appendChild(makeBtn("📖 "+L("读","Read"),"green small",
   function(){
    go("reader-my",function(s){buildMyReader(s,book.id,0);});
   }));
  row.appendChild(makeBtn("✏️ "+L("编辑","Edit"),"blue small",
   function(){
    startMyMaker(book.id);
   }));
  row.appendChild(makeBtn("🎧 "+(book.audio?
   L("换整本音频","Replace audio"):L("加整本音频","Add audio")),
   "purple small",function(){
    myPickAudio(book.id).then(function(picked){
     if(!picked)return;
     var all=myBooks();
     all.forEach(function(b){
      if(b.id===book.id){
       var old=b.audio&&b.audio.ref;
       b.audio={ref:picked.audio,size:picked.audioSize,
        name:picked.name||""};
       b.size=myBookSize(b);
       if(old&&old!==picked.audio)myDeleteRef(old);
      }
     });
     saveMyBooks(all);
     showScreen("my-manage",buildMyManage);
    }).catch(function(err){
     showToast(myImportErrorText(err),6000);});
   }));
  if(myOcrSupported()){
   var ocrBtn=makeBtn("🔍 "+L("OCR 识字","OCR"),"purple small",
    function(){
     runMyOcr(book,function(){
      showScreen("my-manage",buildMyManage);});
    });
   ocrBtn.classList.add("my-manage-ocr");
   ocrBtn.dataset.bookId=book.id;
   row.appendChild(ocrBtn);
  }
  var manageDel=makeBtn("🗑️ "+L("删除","Delete"),"pink small",
   function(){
    confirmDeleteMyBook(book,function(){
     showScreen("my-manage",buildMyManage);},false);
   });
  manageDel.classList.add("my-manage-delete");
  manageDel.dataset.bookId=book.id;
  row.appendChild(manageDel);
  body.appendChild(row);
 });
 body.appendChild(el("div","badge","🔗 "+L("我的链接","My Links")));
 body.appendChild(el("p","subtitle",LB(
  "收藏绘本网站链接，点开去原网站看（应用不会抓取对方内容）。只支持 https 链接。",
  "Bookmark book websites and open the original site (nothing is scraped). https links only.")));
 var linkTitle=el("input","focusable my-input");
 linkTitle.id="my-link-title";
 linkTitle.placeholder=L("链接名字，比如 Epic 绘本","Link name, e.g. Epic Books");
 body.appendChild(linkTitle);
 var linkUrl=el("input","focusable my-input");
 linkUrl.id="my-link-url";
 linkUrl.placeholder="https://…";
 body.appendChild(linkUrl);
 var editingLinkId=null;
 var addLinkBtn=makeBtn("➕ "+L("添加链接","Add link"),"green small",
  function(){
   var ok=editingLinkId?
    updateMyLink(editingLinkId,linkTitle.value,linkUrl.value):
    !!addMyLink(linkTitle.value,linkUrl.value);
   if(!ok){
    showToast(L("请填名字和 https:// 开头的链接",
                "Please enter a name and an https:// link"),6000);
    return;
   }
   showScreen("my-manage",buildMyManage);
  });
 addLinkBtn.id="my-add-link-btn";
 body.appendChild(addLinkBtn);
 myLinks().forEach(function(item){
  var row=el("div","row");row.style.alignItems="center";
  row.style.marginTop="1vh";
  row.appendChild(el("div","badge","🔗 "+esc(item.title)));
  row.appendChild(makeBtn(L("打开 ↗","Open ↗"),"green small",
   function(){openMyLink(item);}));
  row.appendChild(makeBtn("✏️ "+L("编辑","Edit"),"blue small",
   function(){
    editingLinkId=item.id;
    linkTitle.value=item.title;linkUrl.value=item.url;
    addLinkBtn.textContent="💾 "+L("保存链接","Save link");
    setFocus(linkTitle);
   }));
  var manageLinkDel=makeBtn("🗑️ "+L("删除","Delete"),"pink small",
   function(){
    confirmDeleteMyLink(item,function(){
     showScreen("my-manage",buildMyManage);},false);
   });
  manageLinkDel.classList.add("my-manage-link-delete");
  manageLinkDel.dataset.linkId=item.id;
  row.appendChild(manageLinkDel);
  body.appendChild(row);
 });
}
