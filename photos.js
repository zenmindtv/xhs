/* xhs 照片：插入正文的照片存在浏览器的 IndexedDB（库 xhs-photos），正文里只留一行 ![说明](img:编号)。
   照片在插入时就缩到长边 1800px 的 JPG，不上传。导出 Markdown 时换成 data: 内嵌，导入时再收回 IndexedDB。
   边框绘制用 photo-frames.js（与 card 照片拼贴、poster 同一份）。普通 <script src>。 */
(function(root){
'use strict';
var DB_NAME='xhs-photos',STORE='p',MAX_SIDE=1800,Q=.88;
var IMG_LINE=/^\s*!\[([^\]\n]*)\]\(\s*((?:img:[\w-]+)|(?:data:image\/[^)\s]+))\s*\)\s*$/;
var cache={}; // id → {img,w,h,data,ok}
var dbP=null;
function db(){
  if(dbP)return dbP;
  dbP=new Promise(function(res,rej){
    if(!root.indexedDB){rej('no indexedDB');return;}
    var r=indexedDB.open(DB_NAME,1);
    r.onupgradeneeded=function(){r.result.createObjectStore(STORE);};
    r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};
  });
  return dbP;
}
function tx(mode,fn){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction(STORE,mode),s=t.objectStore(STORE),out=fn(s);t.oncomplete=function(){res(out&&out.result!==undefined?out.result:out);};t.onerror=function(){rej(t.error);};});});}
function idbPut(id,rec){return tx('readwrite',function(s){s.put(rec,id);}).catch(function(){});}
function idbGet(id){return tx('readonly',function(s){return s.get(id);}).catch(function(){return null;});}

function newId(){return 'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function seedOf(id){var h=2166136261;for(var i=0;i<id.length;i++){h^=id.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0)%1000000007||7;}

function makeImg(rec,id,onload){
  var o={w:rec.w,h:rec.h,data:rec.data,ok:false,img:new Image()};
  o.img.onload=function(){o.ok=true;o.w=o.img.naturalWidth;o.h=o.img.naturalHeight;if(onload)onload(id);};
  o.img.src=rec.data;cache[id]=o;return o;
}
// 取一张照片；还没读出来时先返回 null，读好后调用 onload(id)
var waiting={};
function get(id,onload){
  if(cache[id])return cache[id];
  if(!waiting[id]){
    waiting[id]=idbGet(id).then(function(rec){if(rec&&rec.data)makeImg(rec,id,onload);else cache[id]={missing:true};});
  }
  return null;
}
function ready(ids){
  return Promise.all(ids.map(function(id){
    if(cache[id]&&(cache[id].ok||cache[id].missing))return null;
    return (waiting[id]||(waiting[id]=idbGet(id).then(function(rec){if(rec&&rec.data)makeImg(rec,id);else cache[id]={missing:true};}))).then(function(){
      var o=cache[id];if(!o||o.ok||o.missing)return;
      return new Promise(function(r){if(o.img.complete){o.ok=!!o.img.naturalWidth;r();}else{o.img.addEventListener('load',function(){o.ok=true;r();});o.img.addEventListener('error',r);}});
    });
  }));
}

// 文件 → 缩小 → 存起来；返回 {id,w,h}
function fromBlob(blob){
  return new Promise(function(res,rej){
    var url=URL.createObjectURL(blob),im=new Image();
    im.onload=function(){
      var w=im.naturalWidth,h=im.naturalHeight,k=Math.min(1,MAX_SIDE/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
      var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);
      URL.revokeObjectURL(url);
      var data=c.toDataURL('image/jpeg',Q),id=newId(),rec={data:data,w:w,h:h};
      makeImg(rec,id);idbPut(id,rec).then(function(){res({id:id,w:w,h:h});});
    };
    im.onerror=function(){URL.revokeObjectURL(url);rej('读不出这张图片');};
    im.src=url;
  });
}
function fromDataURL(data){return fetch(data).then(function(r){return r.blob();}).then(fromBlob);}

// 把正文拆成文字段和照片行
function split(text){
  var out=[],buf=[];
  String(text||'').replace(/\r/g,'').split('\n').forEach(function(line){
    var m=IMG_LINE.exec(line);
    if(m){if(buf.length){out.push({k:'text',s:buf.join('\n')});buf=[];}out.push({k:'img',cap:m[1].trim(),ref:m[2]});}
    else buf.push(line);
  });
  if(buf.length)out.push({k:'text',s:buf.join('\n')});
  return out;
}
function ids(text){return split(text).filter(function(s){return s.k==='img'&&/^img:/.test(s.ref);}).map(function(s){return s.ref.slice(4);});}

// 导出 Markdown：img:编号 → data:（文件自带照片）
function inline(text){
  return String(text||'').split('\n').map(function(line){
    var m=IMG_LINE.exec(line);if(!m||!/^img:/.test(m[2]))return line;
    var o=cache[m[2].slice(4)];return o&&o.data?'!['+m[1]+']('+o.data+')':line;
  }).join('\n');
}
// 导入 Markdown：data: → 存进来换成 img:编号
function absorb(text){
  var lines=String(text||'').replace(/\r/g,'').split('\n'),jobs=[];
  lines.forEach(function(line,i){
    var m=IMG_LINE.exec(line);if(!m||!/^data:/.test(m[2]))return;
    jobs.push(fromDataURL(m[2]).then(function(r){lines[i]='!['+m[1]+'](img:'+r.id+')';}).catch(function(){}));
  });
  return Promise.all(jobs).then(function(){return lines.join('\n');});
}

/* 版面：照片（连边框）占 boxW 宽时，照片本身多大、整体多高 */
function measure(frame,iw,ih,boxW,bw){
  var PF=root.PhotoFrames,w=boxW,h=w*ih/iw;
  for(var i=0;i<3;i++){var p=PF.pad(frame,w,h,bw);w=boxW-p.l-p.r;h=w*ih/iw;}
  var b=PF.box(frame,w,h,bw),oh=PF.overhang(frame,w,h);
  return {w:w,h:h,boxH:(b[3]-b[1])+oh,top:-b[1]+oh};
}
// 在 (cx, yTop) 处画一张照片：yTop 是边框外沿（含胶带）
function draw(c,o){
  var PF=root.PhotoFrames,m=measure(o.frame,o.iw,o.ih,o.boxW,o.bw);
  c.save();c.translate(o.cx,o.yTop+m.top);if(o.rot)c.rotate(o.rot*Math.PI/180);
  var B=o.B||1080;
  PF.drawFramed(c,{w:m.w,h:m.h,frame:o.frame,seed:o.seed,bw:o.bw,img:o.img,SC:1,blur:B*.018,dy:B*.006,under:'#fff',tape:true});
  c.restore();
  return m;
}
function placeholder(c,cx,yTop,w,h,color){
  c.save();c.strokeStyle=color;c.globalAlpha=.35;c.setLineDash([w*.02,w*.015]);c.lineWidth=Math.max(2,w*.004);c.strokeRect(cx-w/2,yTop,w,h);c.restore();
}

root.XhsPhotos={IMG_LINE:IMG_LINE,get:get,ready:ready,fromBlob:fromBlob,split:split,ids:ids,inline:inline,absorb:absorb,measure:measure,draw:draw,placeholder:placeholder,seedOf:seedOf};
})(this);
