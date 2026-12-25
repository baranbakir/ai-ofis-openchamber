"use strict";(()=>{var Ft="openchamber.sdk";var ko="data-oc-scrolling",A0=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${ko}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${ko}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${ko}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${ko}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function R0(i){let t=i.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let e=new WeakMap;i.addEventListener("scroll",n=>{let s=n.target===i?t:n.target;if(!(s instanceof Element))return;s.hasAttribute("data-oc-scrolling")||s.setAttribute("data-oc-scrolling","");let r=e.get(s);r!==void 0&&clearTimeout(r),e.set(s,setTimeout(()=>{e.delete(s),s.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var w0=`(${R0.toString()})(document);`;var Tt=class extends Error{code;constructor(t,e){super(e),this.name="HostRequestError",this.code=t}},Me=(i,t=1024)=>{if(!i.trim()||i.length>t)throw new Tt("HOST_REJECTED",`Identity must contain 1 to ${t} characters.`)};var gd=8e3,_d=192e3,xd=12e4;var C0=i=>{let t=[],e=0,n=0;return{push:s=>{for(t.push(s),n+=s.length;n-e>i&&t.length>1;){let r=t.shift();n-=r?.length??0,e=0}},pull:s=>{let r=0;for(;r<s.length&&t.length>0;){let o=t[0],a=Math.min(s.length-r,o.length-e);s.set(o.subarray(e,e+a),r),r+=a,e+=a,e>=o.length&&(t.shift(),n-=o.length,e=0)}s.fill(0,r)},clear:()=>{t.length=0,e=0,n=0},get size(){return n-e}}},Sd=({isEnabled:i,envelope:t,nextId:e,send:n,postClose:s})=>{let r=null;return{open:async()=>{if(r)throw new Tt("HOST_REJECTED","The microphone is already open in this frame.");if(!i())throw new Tt("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let c=globalThis.AudioContext;if(!(c instanceof Function))throw new Tt("UNSUPPORTED","This frame has no Web Audio.");let h=new c;if(h.sampleRate<gd||h.sampleRate>_d)throw h.close().catch(()=>{}),new Tt("UNSUPPORTED",`Audio at ${h.sampleRate} Hz is not supported.`);let u=h.state==="suspended"?h.resume().catch(()=>{}):void 0,d=C0(Math.round(h.sampleRate/4)),f=h.createScriptProcessor(1024,1,1);f.onaudioprocess=p=>d.pull(p.outputBuffer.getChannelData(0));let _=h.createMediaStreamDestination();f.connect(_);let y=new Set,m={queue:d,endedListeners:y,release:()=>{f.onaudioprocess=null,f.disconnect(),d.clear();for(let p of _.stream.getTracks())p.stop();h.close().catch(()=>{})}};r=m;try{let p=await n({...t,type:"microphone-open",id:e(),payload:{sampleRate:h.sampleRate}},xd);if(!p||!("opened"in p)||p.opened!==!0)throw new Tt("HOST_REJECTED","Host did not open the microphone.");if(await u,r!==m)throw new Tt("DISCONNECTED","The microphone closed while it was opening.")}catch(p){throw r===m&&(r=null),m.release(),s(),p}return{stream:_.stream,close:()=>{r===m&&(r=null,m.release(),s())},onEnded:p=>(y.add(p),()=>{y.delete(p)})}},handleMessage:c=>{if(c.type==="microphone-audio"){r?.queue.push(c.payload.samples);return}let h=r;if(h){r=null,h.release();for(let u of h.endedListeners)try{u(c.payload.reason)}catch(d){console.error(d)}}},release:()=>{r&&(s(),r.release(),r=null)}}};var Td=/^[a-z][a-z0-9-]{0,39}$/;var Ed=i=>Object(i)===i&&!Array.isArray(i),Gc=(i,t)=>Object.keys(i).every(e=>t.includes(e)),yd=i=>String(i)===i&&i.length>=1&&i.length<=60,vd=i=>String(i)===i&&i.length>=1&&i.length<=80,Md=i=>{if(!Array.isArray(i)||i.length>4)return!1;let t=new Set;for(let e of i){if(!Ed(e)||!Td.test(e.id)||!yd(e.label)||e.disabled!==void 0&&e.disabled!==!0&&e.disabled!==!1||t.has(e.id))return!1;if(t.add(e.id),e.kind==="button"){if(!Gc(e,["kind","id","label","disabled"]))return!1;continue}if(e.kind!=="select"||!Gc(e,["kind","id","label","value","options","disabled"])||!vd(e.value)||!Array.isArray(e.options)||e.options.length<1||e.options.length>16)return!1;let n=new Set;for(let s of e.options){if(!Ed(s)||!Gc(s,["value","label"])||!vd(s.value)||!yd(s.label)||n.has(s.value))return!1;n.add(s.value)}if(!n.has(e.value))return!1}return!0};var G0=1024*1024;var bd=["{id}","{segment}","{segments+}"];var JT=new Set(bd);var Ad=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var iM=new Set(Ad);var Hc=i=>"bytes"in i?i.bytes.byteLength:i.content.length,Rd=(i,t)=>{if(i.path!==t.path||i.readOnly!==t.readOnly)return!1;if(i.encoding==="text"||t.encoding==="text")return i.encoding==="text"&&t.encoding==="text"&&i.content===t.content;if(i.bytes.byteLength!==t.bytes.byteLength)return!1;for(let e=0;e<i.bytes.byteLength;e+=1)if(i.bytes[e]!==t.bytes[e])return!1;return!0};var Cd=128,Id=256,Od=864e5,wd=(i,t)=>String(i)===i&&i.length>0&&i.length<=t,zc=i=>i!=null&&Object(i)===i&&wd(i.providerID,Cd)&&wd(i.modelID,Id),z0=i=>!!(i&&"model"in i&&(i.model===null||zc(i.model))),Pd=(i,t,e,n)=>({pickModel:async(s={})=>{if(!n())return e("UNSUPPORTED","This OpenChamber cannot show its model picker to extensions.");let r=s.current;if(r!==void 0&&!zc(r))return e("HOST_REJECTED","current needs a providerID and a modelID.");let o=await i({channel:Ft,v:1,type:"pick-model",id:t(),payload:r?{current:{providerID:r.providerID,modelID:r.modelID}}:{}},Od);return z0(o)?o.model:e("HOST_REJECTED","Host did not return a model choice.")}});var Vc=120,Wc=500,Xc=128,Nd=i=>!!(i&&"delivered"in i&&(i.delivered===!0||i.delivered===!1&&"reason"in i&&i.reason==="extension-disabled")),Ld=(i,t,e,n)=>({notify:async s=>{if(!n())return e("UNSUPPORTED","This host does not support extension notifications.");let r=s.title.trim();if(!r||r.length>Vc)return e("HOST_REJECTED",`Notification title must contain 1 to ${Vc} characters.`);let o={title:r};if(s.body!==void 0){let l=s.body.trim();if(!l||l.length>Wc)return e("HOST_REJECTED",`Notification body must contain 1 to ${Wc} characters.`);o.body=l}if(s.tag!==void 0){let l=s.tag.trim();if(!l||l.length>Xc)return e("HOST_REJECTED",`Notification tag must contain 1 to ${Xc} characters.`);o.tag=l}s.showWhenFocused!==void 0&&(o.showWhenFocused=s.showWhenFocused);let a=await i({channel:Ft,v:1,type:"notify",id:t(),payload:o});return Nd(a)?a:e("HOST_REJECTED","Host did not return a notification result.")}});var Ud=/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;var V0=new Set(["prototype","constructor"]),Bo=i=>i!=null&&Object(i)!==i&&String(i)===i,Kc=i=>i===!0||i===!1,W0=i=>Bo(i)||Number.isFinite(i)||Kc(i);var ys=i=>Bo(i)&&Ud.test(i)&&!V0.has(i);var Dd=i=>{if(i==null||Array.isArray(i)||Object(i)!==i)return!1;let t=Object.getPrototypeOf(i);return t===null||t===Object.prototype},vs=i=>{if(!Dd(i))return!1;let t=Object.entries(Object.getOwnPropertyDescriptors(i)).filter(([,e])=>e.enumerable);return t.length>32||!t.every(([e,n])=>"value"in n&&ys(e)&&W0(n.value))?!1:new TextEncoder().encode(JSON.stringify(i)).byteLength<=65536},qc=i=>{if(!Dd(i))return!1;let t=Object.entries(Object.getOwnPropertyDescriptors(i)).filter(([,e])=>e.enumerable);for(let[e,n]of t){if(!("value"in n))return!1;if(e==="options"){if(n.value!==void 0&&!vs(n.value))return!1}else if(e==="unset"){if(n.value!==void 0&&(!Array.isArray(n.value)||n.value.length>32||!n.value.every(s=>Bo(s)&&ys(s))))return!1}else if(e==="replace"){if(n.value!==void 0&&!Kc(n.value))return!1}else return!1}return!0},X0=i=>Array.isArray(i)&&i.length<=32&&i.every(t=>Bo(t)&&ys(t)),Go=i=>!!(i&&"kind"in i&&i.kind==="opencode-plugin-options"&&vs(i.options)&&X0(i.secretsSet)&&(i.applied===void 0||Kc(i.applied)));var Fd={channel:Ft,v:1},kd=i=>i.applied===void 0?{options:i.options,secretsSet:i.secretsSet}:{options:i.options,secretsSet:i.secretsSet,applied:i.applied},K0=i=>{if(Array.isArray(i))return!1;let t=Object.getPrototypeOf(i);return t===null||t===Object.prototype},q0=i=>Object(i)!==i&&String(i)===i,Bd=({send:i,nextId:t,refuse:e,hostSupportsOptions:n,emit:s})=>{let r=new Set,o=null;return{calls:{getOpenCodePluginOptions:async()=>{if(!n())return e("UNSUPPORTED","This OpenChamber does not support OpenCode plugin options.");let l=await i({...Fd,type:"opencode-plugin-options-get",id:t()});return Go(l)?kd(l):e("HOST_REJECTED","Host did not return OpenCode plugin options.")},setOpenCodePluginOptions:async(l,c)=>{if(!n())return e("UNSUPPORTED","This OpenChamber does not support OpenCode plugin options.");if(!vs(l))return e("HOST_REJECTED","Plugin options must be a bounded JSON object with safe keys.");let h={options:l};if(c!==void 0){if(c===null||Object(c)!==c||!K0(c))return e("HOST_REJECTED","Plugin options update settings must be a plain object.");let d=Object.entries(Object.getOwnPropertyDescriptors(c)).filter(([,f])=>f.enumerable);for(let[f,_]of d)if(!("value"in _)||f!=="unset"&&f!=="replace")return e("HOST_REJECTED","Plugin options update only supports unset and replace.");c.unset!==void 0&&(h.unset=c.unset),c.replace!==void 0&&(h.replace=c.replace)}if(!qc(h))return e("HOST_REJECTED","Plugin options update is invalid.");let u=await i({...Fd,type:"opencode-plugin-options-set",id:t(),payload:h});return Go(u)?kd(u):e("HOST_REJECTED","Host did not return updated OpenCode plugin options.")},onOpenCodePluginOptions:l=>(r.add(l),o&&l(o),()=>{r.delete(l)})},push:({payload:l})=>{if(!vs(l.options)||!Array.isArray(l.secretsSet)||!l.secretsSet.every(h=>q0(h)&&ys(h)))return;let c=l.applied===void 0?{options:l.options,secretsSet:l.secretsSet}:{options:l.options,secretsSet:l.secretsSet,applied:l.applied};o=c,s(r,c)},dispose:()=>{r.clear(),o=null}}};var Gd=(i,t)=>{let e=s=>{i.add(s);let r=t();return r&&s(r),()=>{i.delete(s)}};return{onReady:e,onLocale:s=>{let r=null;return e(o=>{o.locale!==r&&(r=o.locale,s(o.locale))})}}};var Hd=/^[A-Za-z0-9_-]{1,80}$/;var zd=["left","right","top","bottom"];var Vd=(i,t=0,e={remaining:16e3})=>{if(--e.remaining<0||t>=32)return!1;if(i===null)return!0;let n=Array.isArray(i)?i:Object(i)===i?Object.values(i):[];for(let s of n)if(!Vd(s,t+1,e))return!1;return!0},Yc=i=>{if(i===null||i===!0||i===!1)return!0;if(Array.isArray(i))return Object.keys(i).every(t=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<i.length)&&i.every(Yc);if(Object(i)===i){let t=Object.getPrototypeOf(i);return(t===null||t===Object.prototype)&&Object.values(i).every(Yc)}return String(i)===i||Number.isFinite(i)},$c=i=>{try{return String(i.id)!==i.id||!Hd.test(i.id)||!Number.isFinite(i.anchor.x)||Math.abs(i.anchor.x)>1e5||!Number.isFinite(i.anchor.y)||Math.abs(i.anchor.y)>1e5||!Number.isFinite(i.anchor.width)||!Number.isFinite(i.anchor.height)||i.anchor.width<=0||i.anchor.height<=0||i.anchor.width>1e5||i.anchor.height>1e5||!Number.isInteger(i.width)||i.width<160||i.width>640||!Number.isInteger(i.height)||i.height<48||i.height>480||i.side!==void 0&&!zd.includes(i.side)||i.focus!==void 0&&i.focus!==!0&&i.focus!==!1||!Vd(i.data)||!Yc(i.data)?!1:JSON.stringify(i.data).length<=16e3}catch{return!1}};var Wd=/^[0-9a-f]{7,64}$/i,Xd=i=>Wd.test(i),Zc=255,Kd=(i,t,e)=>({openSurface:(n,s)=>i({channel:Ft,v:1,type:"open-surface",id:t(),payload:s===void 0?{surfaceId:n}:{surfaceId:n,options:s}}),openCommit:n=>Xd(n)?i({channel:Ft,v:1,type:"open-commit",id:t(),payload:{sha:n}}):e("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:n})=>{let s=n.trim();return!s||s.length>Zc?e(`Base must contain 1 to ${Zc} characters.`):i({channel:Ft,v:1,type:"open-walkthrough",id:t(),payload:{base:s}})}});var Y0=i=>i<=31||i>=127&&i<=159||i===1564||i===8206||i===8207||i>=8234&&i<=8238||i>=8294&&i<=8297,qd=i=>{if(i===void 0||String(i)!==i)return;let t="";for(let n=0;n<i.length;n+=1){let s=i.charCodeAt(n);t+=Y0(s)?" ":i[n]}let e=t.replace(/\s+/g," ").trim().slice(0,200).trim();return e.length>0?e:void 0},Yd=i=>{if(!i.dirty)return{dirty:!1};let t=qd(i.reason);return t?{dirty:!0,reason:t}:{dirty:!0}},$d=i=>{let t=null,e=null,n=s=>{!i.canPost()||!i.isSupported()||e&&e.dirty===s.dirty&&e.reason===s.reason||(e={dirty:s.dirty,reason:s.reason},i.post({...i.envelope,type:"page-dirty",payload:s}))};return{report:s=>{if(!i.canPost()||!s||s.dirty!==!0&&s.dirty!==!1)return;let r=Yd(s);if(!i.hasReady()){t=r;return}n(r)},onReady:s=>{if(!s){t=null,e=null;return}if(t!==null){let r=t;t=null,n(r)}},dispose:()=>{t=null,e=null}}};var jc=2e3;var Jd=["file","directory","other","missing"],Qc=i=>!!(i&&"sessionId"in i),th=i=>!!(i&&"sent"in i&&!("sessionId"in i));var Ho=500,zo=32e3,jd=16e3,Qd=128,tf=200,Vo=2e3,ef=16e3,nf=80,sf=200,rf=16e3;var of=2e3;var eh=2e4,Wo=1024,Xo=2e6;var Ko=64e3,qo=8e3,nh=4e3;var ih=96e4,$0=60*6e4;var af=999,lf=1e4,vr=500,Yo=1024,sh=512,$o=2048,Tr=32,rh=12e4,cf=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","TOO_MANY_NOTIFICATIONS","UNSUPPORTED"],hf=["stopped","starting","ready","failed"],Z0=new Set(cf),uf=i=>Z0.has(i),df=i=>i&&uf(i)?i:"HOST_REJECTED",Ts=i=>i===void 0?!1:i===null||i===!0||i===!1||String(i)===i?!0:Number(i)===i?Number.isFinite(i):Array.isArray(i)?i.every(Ts):Object(i)===i?Object.values(i).every(Ts):!1,ff=i=>Ts(i)&&JSON.stringify(i).length<=rf,Zd=i=>i?.trim().slice(0,sf)??"",Qi=i=>{let t=i.id.trim().slice(0,Qd),e=i.title.trim().slice(0,tf),n=i.url.trim().slice(0,Vo),s=i.text?.trim().slice(0,ef),r=i.author?.trim().slice(0,nf),o=i.kind==="pull"?"pull":"issue",a={providerId:i.providerId.trim(),id:t,title:e||t,url:n,kind:o};if(s&&(a.text=s),r&&(a.author=r),o==="pull"){let l=Zd(i.branches?.head),c=Zd(i.branches?.base);l&&c&&(a.branches={head:l,base:c})}return ff(i.data)&&(a.data=i.data),a},oh=i=>{let t=Qi(i);return i.projectId&&(t.projectId=i.projectId),i.navigation&&(t.navigation=i.navigation),i.worktree&&(t.worktree=i.worktree),t},ah=i=>{let t={text:i.text.trim().slice(0,jd)};return i.send&&(t.send=!0),t},lh=i=>i===null||!Number.isFinite(i)?null:Math.min(af,Math.max(0,Math.round(i))),ch=i=>Number.isFinite(i)?Math.min(lf,Math.max(0,Math.ceil(i))):0;var Ms=i=>i.length>0&&i.length<=Wo&&!i.includes("\0")&&!i.includes("\\");var Mr=i=>!i.startsWith("/")||i.includes("\0")||i.includes("\\")||i.includes("://")||i.length>of?!1:!i.split("/").some(e=>e==="."||e===".."),J0=new Set(hf),hh=i=>!!(i&&"status"in i&&J0.has(String(i.status))&&!("body"in i)),uh=i=>!!(i&&"content"in i&&String(i.content)===i.content),dh=i=>!!(i&&"written"in i&&i.written===!0),fh=i=>!!(i&&"entries"in i&&Array.isArray(i.entries)),j0=new Set(Jd),ph=i=>!!(i&&"kind"in i&&"size"in i&&j0.has(String(i.kind))&&Number.isFinite(i.size)),mh=i=>!!(i&&"text"in i&&String(i.text)===i.text&&!("status"in i)),Q0=new Set(["workspace","shells","knowledge","workflow-runs","ready","directory","session","connection","settings","opencode-plugin-options","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),tg=i=>Object(i)===i?i:null,Jc=i=>String(i)===i&&i.length>0,eg=i=>{if(!Jc(i.id))return null;if(i.ok===!0){let t={channel:Ft,v:1,type:"result",id:i.id,ok:!0};return Object(i.payload)===i.payload&&(t.payload=i.payload),t}return i.ok===!1&&Jc(i.error)?{channel:Ft,v:1,type:"result",id:i.id,ok:!1,error:i.error,code:df(Jc(i.code)?i.code:void 0)}:null},gh=i=>{let t=tg(i);return!t||t.channel!==Ft||t.v!==1?null:t.type==="result"?eg(t):!Q0.has(String(t.type))||Object(t.payload)!==t.payload?null:t};var pf=(i,t,e,n)=>{let s={channel:Ft,v:1},r=a=>a!==void 0&&(!a.trim()||a.length>1024),o=()=>e("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:a=>r(a.sessionId)?e("HOST_REJECTED","Identity must contain 1 to 1024 characters."):a.sessionId!==void 0&&!n()?o():i({...s,type:"session-link",id:t(),payload:{...Qi(a),sessionId:a.sessionId}}),sessionUnlink:({url:a,sessionId:l})=>{if(r(l))return e("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!n())return o();let c=a.trim().slice(0,Vo);return c?i({...s,type:"session-unlink",id:t(),payload:{url:c,sessionId:l}}):e("BAD_PATH","A link URL is required.")}}};var _h=67108864,mf=3e5,Zo=i=>!!(i&&"status"in i&&"body"in i&&Number.isInteger(i.status)),gf=i=>!!(i&&"status"in i&&"bytes"in i&&Number.isInteger(i.status)&&i.bytes instanceof Uint8Array),_f=(i,t,e,n,s)=>{async function r(o){if(!Mr(o.path))return n();let a=o.responseType==="bytes",l=o.bytes!==void 0||a;if(l&&!s())return e("UNSUPPORTED","This OpenChamber cannot move bytes between a panel and its service.");if(o.bytes!==void 0){if(!(o.bytes instanceof Uint8Array)||o.body!==void 0||o.method==="GET")return e("HOST_REJECTED","Send bytes as a Uint8Array, without a body, on a method other than GET.");if(o.bytes.byteLength>_h)return e("FILE_TOO_LARGE",`Bytes are over ${_h}.`)}let c={channel:Ft,v:1,type:"service-request",id:t(),payload:o},h=await(l?i(c,mf):i(c));if(a){if(gf(h))return h}else if(Zo(h))return h;return e("HOST_REJECTED","Host service request result was empty.")}return r};var xf=i=>{if(!i||Object(i)!==i)return!1;let t=i;if(t.kind==="image"){let e=String(t.mime),n=String(t.dataUrl),s=t.background===null?null:String(t.background);return e===t.mime&&e.length>0&&n===t.dataUrl&&n.startsWith("data:")&&(s===null||s===t.background)}if(t.kind==="symbol"){let e=String(t.symbol),n=t.color===null?null:String(t.color);return e===t.symbol&&e.length>0&&(n===null||n===t.color)}return!1};var Sf=(i,t,e,n)=>{let s={channel:Ft,v:1},r=async o=>{o.kind!=="projects"&&e(o.projectId);let a=await i({...s,type:"workspace-read",id:t(),payload:o});return!a||!("kind"in a)||!("state"in a)||a.kind!==o.kind?n("Host did not return workspace data."):a};return{listProjects:async()=>{let o=await r({kind:"projects"});return o.kind!=="projects"?n("Expected projects."):o},getProjectIcon:async o=>{e(o);let a=await i({...s,type:"project-icon",id:t(),payload:{projectId:o}});return xf(a)?a:n("Host did not return a project icon.")},listWorktrees:async o=>{let a=await r({kind:"worktrees",projectId:o});return a.kind!=="worktrees"?n("Expected worktrees."):a},listSessions:async o=>{let a=await r({kind:"sessions",projectId:o});return a.kind!=="sessions"?n("Expected sessions."):a}}};var bs={channel:Ft,v:1},xh=i=>Number.isSafeInteger(i)&&i>=0,Ef=i=>Array.isArray(i.plans)&&Array.isArray(i.todos)&&xh(i.plansTotal)&&xh(i.todosTotal)&&(i.complete===!0||i.complete===!1)&&["ready","loading","error"].includes(i.state),yf=({send:i,post:t,nextId:e,isDisposed:n,emit:s})=>{let r=new Map;return{calls:{listKnowledge:async(a,l)=>{Me(a,1024);let{plansOffset:c,todosOffset:h}=l??{};if([c,h].some(d=>d!==void 0&&!xh(d)))throw new Tt("HOST_REJECTED","Knowledge offsets must be non-negative safe integers.");let u=await i({...bs,type:"knowledge-list",id:e(),payload:{projectId:a,plansOffset:c,todosOffset:h}});if(!u||!("kind"in u)||u.kind!=="knowledge"||u.projectId!==a||!Ef(u))throw new Tt("HOST_REJECTED","Host did not return project knowledge.");return u},onKnowledge:async(a,l)=>{Me(a,1024);let c=e(),h=()=>{!r.delete(c)||n()||t({...bs,type:"knowledge-unsubscribe",id:e(),payload:{subscriptionId:c}})};r.set(c,u=>{u?.kind==="knowledge"&&u.projectId===a&&Ef(u)&&l(u)});try{await i({...bs,type:"knowledge-subscribe",id:e(),payload:{subscriptionId:c,projectId:a}})}catch(u){throw h(),u}return h},readKnowledgePlan:async(a,l)=>{Me(a,1024),Me(l,1024);let c=await i({...bs,type:"knowledge-read-plan",id:e(),payload:{projectId:a,planId:l}});if(!c||!("id"in c)||c.id!==l||!("title"in c)||String(c.title)!==c.title||!("body"in c)||String(c.body)!==c.body)throw new Tt("HOST_REJECTED","Host did not return a project plan.");return{id:c.id,title:c.title,body:c.body}},openKnowledgePlan:async(a,l)=>{Me(a,1024),Me(l,1024),await i({...bs,type:"knowledge-open-plan",id:e(),payload:{projectId:a,planId:l}})}},push:({payload:a})=>{let l=r.get(a.subscriptionId);l&&s([l],a.snapshot)},dispose:()=>{for(let a of r.keys())t({...bs,type:"knowledge-unsubscribe",id:e(),payload:{subscriptionId:a}});r.clear()}}};var jo={channel:Ft,v:1},vf=(i,t)=>!!(i&&"kind"in i&&i.kind==="workflow-runs"&&i.sessionId===t&&Array.isArray(i.runs)&&Number.isSafeInteger(i.runsTotal)&&i.runsTotal>=0&&(i.complete===!0||i.complete===!1)&&["loading","ready","error","unavailable"].includes(i.state)),Tf=({send:i,post:t,nextId:e,isDisposed:n,emit:s})=>{let r=new Map,o=l=>t({...jo,type:"workflow-runs-unsubscribe",id:e(),payload:{subscriptionId:l}});return{calls:{listWorkflowRuns:async(l,c)=>{Me(l,1024);let{runsOffset:h}=c??{};if(h!==void 0&&(!Number.isSafeInteger(h)||h<0))throw new Tt("HOST_REJECTED","Workflow run offset must be a non-negative safe integer.");let u=await i({...jo,type:"workflow-runs-list",id:e(),payload:{sessionId:l,runsOffset:h}});if(!vf(u,l))throw new Tt("HOST_REJECTED","Host did not return workflow runs for that session.");return u},onWorkflowRuns:async(l,c)=>{Me(l,1024);let h=e(),u=()=>{r.delete(h)&&!n()&&o(h)};r.set(h,{sessionId:l,listener:c});try{await i({...jo,type:"workflow-runs-subscribe",id:e(),payload:{subscriptionId:h,sessionId:l}})}catch(d){throw u(),d}return u},openWorkflowRun:async(l,c)=>{Me(l,1024),Me(c,1024),await i({...jo,type:"workflow-run-open",id:e(),payload:{sessionId:l,runId:c}})}},push:({payload:l})=>{let c=r.get(l.subscriptionId);!c||!vf(l.snapshot,c.sessionId)||(l.terminal===!0&&r.delete(l.subscriptionId),s([c.listener],l.snapshot))},dispose:()=>{for(let l of r.keys())o(l);r.clear()}}};var Mf=i=>{let t=yf(i),e=Tf(i);return{calls:{...t.calls,...e.calls},push:n=>{n.type==="knowledge"?t.push(n):e.push(n)},dispose:()=>{t.dispose(),e.dispose()}}};var rg=i=>i==="any"||i==="me"||i==="created",og=i=>i==="all"||i==="none"||i==="urgent"||i==="high"||i==="medium"||i==="low",Eh=(i,t,e)=>{let n=i.trim();if(!n||n.length>t)throw new Tt("HOST_REJECTED",`${e} must contain 1 to ${t} characters.`);return n},Sh=(i,t,e)=>i===void 0?void 0:Eh(i,t,e),ag=i=>{let t={},e=Sh(i.query,sh,"Query");e!==void 0&&(t.query=e);let n=Sh(i.cursor,$o,"Cursor");n!==void 0&&(t.cursor=n);let s=Sh(i.state,Tr,"State filter");if(s!==void 0&&(t.state=s),i.people!==void 0){if(!rg(i.people))throw new Tt("HOST_REJECTED",`Unknown people filter: ${String(i.people)}`);t.people=i.people}if(i.priority!==void 0){if(!og(i.priority))throw new Tt("HOST_REJECTED",`Unknown priority filter: ${String(i.priority)}`);t.priority=i.priority}return i.containerId===null?t.containerId=null:i.containerId!==void 0&&(t.containerId=Eh(i.containerId,Yo,"Container id")),t},lg=i=>i==="triage"||i==="backlog"||i==="todo"||i==="in-progress"||i==="done"||i==="canceled",cg=i=>i==="none"||i==="urgent"||i==="high"||i==="medium"||i==="low",hg=i=>i==="project"||i==="board"||i==="sprint",je=(i,t)=>String(i)===i&&i.length>=1&&i.length<=t,br=(i,t)=>String(i)===i&&i.length<=t,ci=(i,t)=>i==null||br(i,t),ug=i=>je(i,2048)&&/^https?:\/\//i.test(i)&&URL.canParse(i),bf=i=>Object(i)===i&&!Array.isArray(i)&&ci(i.name,256)&&ci(i.avatarUrl,2048),dg=i=>Object(i)===i&&!Array.isArray(i)&&(i.id===null||je(i.id,1024))&&br(i.name,256)&&(i.category===null||lg(i.category)),fg=i=>Object(i)===i&&!Array.isArray(i)&&je(i.id,1024)&&je(i.name,256)&&ci(i.color,32),pg=i=>Object(i)===i&&!Array.isArray(i)&&je(i.id,1024)&&je(i.label,128)&&br(i.value,1024),mg=i=>Object(i)===i&&!Array.isArray(i)&&Number.isInteger(i.total)&&i.total>=0&&Number.isInteger(i.done)&&i.done>=0&&(i.more===!0||i.more===!1),gg=i=>Object(i)===i&&!Array.isArray(i)&&je(i.id,1024)&&ci(i.key,64)&&je(i.name,256),_g=i=>Object(i)===i&&!Array.isArray(i)&&je(i.id,1024)&&ci(i.key,64)&&je(i.name,256)&&(i.kind===void 0||hg(i.kind))&&(i.parent===void 0||i.parent===null||gg(i.parent)),Qo=i=>Object(i)===i&&!Array.isArray(i)&&je(i.provider,256)&&je(i.id,1024)&&je(i.identifier,128)&&br(i.title,4096)&&ug(i.url)&&(i.state===null||dg(i.state))&&(i.priority===void 0||i.priority===null||cg(i.priority))&&(i.labels===void 0||Array.isArray(i.labels)&&i.labels.length<=100&&i.labels.every(fg))&&(i.fields===void 0||Array.isArray(i.fields)&&i.fields.length<=20&&i.fields.every(pg))&&(i.assignee===void 0||i.assignee===null||bf(i.assignee))&&(i.container===void 0||i.container===null||_g(i.container))&&(i.progress===void 0||i.progress===null||mg(i.progress))&&ci(i.updatedAt,64)&&(i.parent===void 0||i.parent===null||Qo(i.parent)),xg=i=>Object(i)===i&&!Array.isArray(i)&&je(i.id,1024)&&br(i.body,65536)&&ci(i.createdAt,64)&&(i.author===null||bf(i.author)),Sg=i=>Qo(i)&&ci(i.description,262144)&&(i.comments===void 0||Array.isArray(i.comments)&&i.comments.length<=100&&i.comments.every(xg))&&(i.children===void 0||Array.isArray(i.children)&&i.children.length<=100&&i.children.every(Qo))&&(i.childrenMore===void 0||i.childrenMore===!0||i.childrenMore===!1),Eg=i=>Object(i)!==i||Array.isArray(i)?!1:i.connected===!1?!0:i.connected===!0&&Array.isArray(i.items)&&i.items.length<=100&&i.items.every(Qo)&&ci(i.cursor,$o)&&(i.hasMore===!0||i.hasMore===!1),yg=i=>Object(i)!==i||Array.isArray(i)?!1:i.connected===!1?!0:i.connected===!0&&(i.item===null||Sg(i.item)),vg=i=>Object(i)===i&&!Array.isArray(i)&&je(i.name,256)&&Array.isArray(i.stateFilters)&&i.stateFilters.length<=Tr&&i.stateFilters.every(t=>je(t,Tr))&&(i.people===!0||i.people===!1)&&(i.priority===!0||i.priority===!1),Af=(i,t)=>!i||!("op"in i)||!("result"in i)||t!==void 0&&i.op!==t?!1:i.op==="list"?Eg(i.result):i.op==="get"?yg(i.result):i.op==="filters"?vg(i.result):!1,yh=({envelope:i,nextId:t,send:e})=>{let n=async s=>{let r=await e({...i,type:"tracker",id:t(),payload:s});if(!Af(r,s.op))throw new Tt("HOST_REJECTED","Host did not return tracker data.");return r};return{list:async(s={})=>{let r=await n({op:"list",options:ag(s)});if(r.op!=="list")throw new Tt("HOST_REJECTED","Host did not return tracker items.");return r.result},get:async s=>{let r=await n({op:"get",id:Eh(s,Yo,"Item id")});if(r.op!=="get")throw new Tt("HOST_REJECTED","Host did not return the tracker item.");return r.result},filters:async()=>{let s=await n({op:"filters"});if(s.op!=="filters")throw new Tt("HOST_REJECTED","Host did not return tracker filters.");return s.result}}};var Rf=i=>"key"in i&&"metaKey"in i&&"ctrlKey"in i,Tg=i=>(i.metaKey||i.ctrlKey)&&!i.altKey&&!i.shiftKey&&i.key.toLowerCase()==="s",wf=()=>Promise.reject(new Tt("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),ta=()=>Promise.reject(new Tt("BAD_PATH",`File path must be 1 to ${Wo} characters without NUL or backslash.`)),ea=i=>{if(i!==void 0){if(Object(i)!==i||Array.isArray(i)||i.scope!==void 0&&i.scope!=="instance"&&i.scope!=="device")throw new Tt("HOST_REJECTED",'Storage scope must be "instance" or "device".');return i.scope==="device"?"device":void 0}},zt=i=>(i.value+=1,`oc-${i.value}`),Mh=(i={})=>{let t=i.target??("window"in globalThis?window:null);if(!t)throw new Tt("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let e=i.acceptSource??(I=>I===t.parent),n=i.requestTimeoutMs??eh,s=i.trackerTimeoutMs??rh,r=new Set,o=new Set,a=new Set,l=new Set,c=new Set,h=new Set,u=new Set,d=new Set,f=new Set,_=new Set,y=new Set,m=new Set,p=[],E=null,A=null,M=new Set,R=new Set,T=null,g=null,v=!1,L=new Map,w=new Map,k=new Map,B=!1,C={value:0},N=null,W=null,J=!1,V=!1,et=null,Y=I=>I?{sessionId:I.id,phase:I.busy?"started":"completed"}:null,Q=I=>{t.parent.postMessage(I,"*")},Et=()=>{B||t.parent===t||m.size===0||N?.features?.lateGenerateResults!==!0||Q({channel:Ft,v:1,type:"generate-late-listen"})},ot=(I,D)=>{for(let ut of I)try{ut(D)}catch(q){console.error(q)}},Zt=I=>{if(!(I instanceof MessageEvent)||!e(I.source))return;let D=gh(I.data);if(!D)return;if(D.type==="workspace"){let q=w.get(D.payload.subscriptionId);q&&ot([q],D.payload.snapshot);return}if(D.type==="shells"){let q=k.get(D.payload.subscriptionId);q&&ot([q],D.payload.snapshot);return}if(D.type==="knowledge"||D.type==="workflow-runs")return $e.push(D);if(D.type==="opencode-plugin-options")return F.push(D);if(D.type==="microphone-audio"||D.type==="microphone-ended"){Te.handleMessage(D);return}if(D.type==="ready"){N=D.payload,W=Y(D.payload.session),_t.onReady(D.payload.features?.pageDirtyGuard===!0),ot(r,D.payload),ot(o,D.payload.directory),ot(a,D.payload.session),W&&ot(l,W),ot(c,D.payload.connection),ot(h,D.payload.settings),ot(u,D.payload.item),D.payload.block&&ot(d,D.payload.block),Et();return}if(D.type==="service-event"){ot(f,D.payload);return}if(D.type==="generate-late"){m.size===0?p.push(D.payload):ot(m,D.payload);return}if(D.type==="directory"){N&&(N={...N,directory:D.payload.directory}),ot(o,D.payload.directory);return}if(D.type==="session"){N&&(N={...N,session:D.payload.session}),D.payload.session?W?.sessionId!==D.payload.session.id&&(W=Y(D.payload.session)):W=null,ot(a,D.payload.session);return}if(D.type==="session-lifecycle"){W=D.payload,ot(l,D.payload);return}if(D.type==="connection"){N&&(N={...N,connection:D.payload.connection}),ot(c,D.payload.connection);return}if(D.type==="settings"){N&&(N={...N,settings:D.payload.settings}),ot(h,D.payload.settings);return}if(D.type==="item"){N&&(N={...N,item:D.payload.item}),ot(u,D.payload.item);let q=I.ports[0];q?.postMessage(null),q?.close();return}if(D.type==="status-control-event"){ot(_,D.payload);return}if(D.type==="popover-closed"){ot(y,D.payload);return}if(D.type==="action"){let q=yt=>{B||Q({channel:Ft,v:1,type:"action-result",id:D.id,payload:yt})},Kt=A;if(!Kt){q({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>Kt(D.payload)).then(()=>q({ok:!0}),yt=>{let At=(yt instanceof Error?yt.message:String(yt)).trim();q({ok:!1,error:(At||"Action failed.").slice(0,vr)})});return}if(D.type==="file-open"){let q=D.payload;if(g&&Rd(g,q))return;g=q,ot(M,D.payload);return}if(D.type==="file-saved"){ot(R,D.payload.version);return}if(D.type==="file-snapshot"){let q=At=>{B||Q({channel:Ft,v:1,type:"file-snapshot-result",id:D.id,payload:At})},Kt=At=>q({error:(At.trim()||"Could not read the edited file.").slice(0,vr)}),yt=T;if(!yt){Kt("This extension does not edit files.");return}Promise.resolve().then(()=>yt(D.payload.purpose)).then(At=>{if(Hc(At)>2e7){Kt(`The file is over ${2e7} ${"bytes"in At?"bytes":"characters"}.`);return}if(At.version.length>256){Kt(`The snapshot version is over ${256} characters.`);return}q({snapshot:"bytes"in At?{bytes:At.bytes,version:At.version}:{content:At.content,version:At.version}})},At=>Kt(At instanceof Error?At.message:String(At)));return}if(D.type==="resolve"){let q=yt=>{Q({channel:Ft,v:1,type:"resolve-result",id:D.id,payload:yt})},Kt=E;if(!Kt){q({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>Kt(D.payload)).then(yt=>q({item:yt?Qi(yt):null}),yt=>{let At=(yt instanceof Error?yt.message:String(yt)).trim();q({error:(At||"Command failed.").slice(0,vr)})});return}let ut=L.get(D.id);if(ut){if(clearTimeout(ut.timer),L.delete(D.id),D.ok){ut.resolve(D.payload);return}ut.reject(new Tt(D.code,D.error))}},K=(I,D=n)=>B||t.parent===t?Promise.reject(new Tt("HOST_UNAVAILABLE","No host frame. This page is not in an iframe.")):new Promise((ut,q)=>{let Kt=setTimeout(()=>{L.delete(I.id),q(new Tt("HOST_TIMEOUT","Host did not answer in time."))},D);L.set(I.id,{resolve:ut,reject:q,timer:Kt}),Q(I)}),rt=I=>K(I).then(()=>{}),lt={channel:Ft,v:1},Pt=I=>{!B&&t.parent!==t&&Q(I)},_t=$d({envelope:lt,canPost:()=>!B&&t.parent!==t,hasReady:()=>N!==null,isSupported:()=>N?.features?.pageDirtyGuard===!0,post:Pt}),Wt=()=>Pt({...lt,type:"file-save"}),Te=Sd({isEnabled:()=>N?.features?.microphone===!0,envelope:lt,nextId:()=>zt(C),send:K,postClose:()=>{!B&&t.parent!==t&&Q({...lt,type:"microphone-close",id:zt(C)})}}),Dt=I=>{!Rf(I)||!Tg(I)||(I.preventDefault(),Wt())},re=I=>{!Rf(I)||I.key!=="Escape"||N?.surface!=="popover"||!N.popover||(I.preventDefault(),Ye(N.popover.id,"escape").catch(()=>{}))},fe=()=>{let I=N?.surface==="popover"?N.popover:void 0;if(!I)return;let D=J||V;et!==D&&(et=D,an(I.id,D).catch(()=>{}))},qt=()=>{N?.surface!=="popover"||J||(J=!0,fe())},Pe=I=>{N?.surface!=="popover"||I.relatedTarget!==null||!J||(J=!1,fe())},Se=()=>{N?.surface!=="popover"||V||(V=!0,fe())},on=()=>{N?.surface!=="popover"||!V||(V=!1,fe())},me=async(I,D)=>{I.kind!=="projects"&&Me(I.projectId);let ut=zt(C);w.set(ut,D);try{await rt({...lt,type:"workspace-subscribe",id:zt(C),payload:{subscriptionId:ut,query:I}})}catch(q){throw w.delete(ut),B||Q({...lt,type:"workspace-unsubscribe",id:zt(C),payload:{subscriptionId:ut}}),q}return()=>{!w.delete(ut)||B||Q({...lt,type:"workspace-unsubscribe",id:zt(C),payload:{subscriptionId:ut}})}},En=async(I,D)=>{I.kind==="session"&&Me(I.sessionId),I.kind==="project"&&Me(I.projectId);let ut=zt(C);k.set(ut,D);try{await rt({...lt,type:"shells-subscribe",id:zt(C),payload:{subscriptionId:ut,scope:I}})}catch(q){throw k.delete(ut),B||Q({...lt,type:"shells-unsubscribe",id:zt(C),payload:{subscriptionId:ut}}),q}return()=>{!k.delete(ut)||B||Q({...lt,type:"shells-unsubscribe",id:zt(C),payload:{subscriptionId:ut}})}},Re=async I=>{if("key"in I&&(I.key.length===0||I.key.length>128))throw new Tt("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(I.op==="set"&&!Ts(I.value))throw new Tt("HOST_REJECTED","Storage values must be JSON.");if(I.op==="set"&&new TextEncoder().encode(JSON.stringify(I.value)).length>65536)throw new Tt("HOST_REJECTED","Storage value exceeds 64 KiB.");if(I.scope==="device"&&N?.features?.deviceStorage!==!0)throw new Tt("UNSUPPORTED","This host does not support device storage.");let D=await K({...lt,type:"storage",id:zt(C),payload:I});if(!D||!("storage"in D)||D.op!==I.op)throw new Tt("HOST_REJECTED","Host did not return storage data.");return D},Ye=(I,D)=>N?.features?.popovers!==!0&&!(N?.surface==="popover"&&N.popover?.id===I)?Promise.reject(new Tt("UNSUPPORTED","This host does not support popovers.")):rt({...lt,type:"popover-close",id:zt(C),payload:D?{id:I,reason:D}:{id:I}}),an=(I,D)=>N?.features?.popovers!==!0&&!(N?.surface==="popover"&&N.popover?.id===I)?Promise.reject(new Tt("UNSUPPORTED","This host does not support popovers.")):rt({...lt,type:"popover-anchor",id:zt(C),payload:{id:I,active:D}}),$e=Mf({send:K,post:Q,emit:ot,nextId:()=>zt(C),isDisposed:()=>B}),F=Bd({send:K,emit:ot,nextId:()=>zt(C),refuse:(I,D)=>Promise.reject(new Tt(I,D)),hostSupportsOptions:()=>N?.features?.opencodePluginOptions===!0});return t.addEventListener("message",Zt),Q({...lt,type:"hello"}),t.addEventListener("keydown",re,!0),t.addEventListener("pointerover",qt),t.addEventListener("pointermove",qt),t.addEventListener("pointerout",Pe),t.addEventListener("focus",Se),t.addEventListener("blur",on),{onAction:I=>(A=I,()=>{A===I&&(A=null)}),...Sf(K,()=>zt(C),Me,I=>Promise.reject(new Tt("HOST_REJECTED",I))),onProjects:I=>me({kind:"projects"},D=>{D.kind==="projects"&&I(D)}),onWorktrees:(I,D)=>me({kind:"worktrees",projectId:I},ut=>{ut.kind==="worktrees"&&D(ut)}),onSessions:(I,D)=>me({kind:"sessions",projectId:I},ut=>{ut.kind==="sessions"&&D(ut)}),onRunningShells:(I,D)=>En(I,D),...$e.calls,readShellOutput:async(I,D)=>{Me(I,128);let ut=D?.cursor;if(ut!==void 0&&(!Number.isInteger(ut)||ut<0))throw new Tt("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let q=D?.tailBytes;if(q!==void 0&&(!Number.isInteger(q)||q<1||q>65536))throw new Tt("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${65536}.`);let yt=await K({...lt,type:"shell-output",id:zt(C),payload:{shellId:I,cursor:ut,tailBytes:q}});if(!yt||typeof yt.output!="string"||!Number.isFinite(yt.cursor))throw new Tt("HOST_REJECTED","Host did not return shell output.");return yt},stopShell:async I=>{if(Me(I,128),(await K({...lt,type:"shell-stop",id:zt(C),payload:{shellId:I}}))?.stopped!==!0)throw new Tt("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(I,D)=>{Me(I),await rt({...lt,type:"open-session",id:zt(C),payload:{sessionId:I,messageId:D?.messageId}})},storage:{get:async(I,D)=>{let ut=ea(D),q={op:"get",key:I};ut&&(q.scope=ut);let Kt=await Re(q);return Kt.op==="get"&&Kt.found?Kt.value:void 0},set:async(I,D,ut)=>{let q=ea(ut),Kt={op:"set",key:I,value:D};q&&(Kt.scope=q),await Re(Kt)},delete:async(I,D)=>{let ut=ea(D),q={op:"delete",key:I};ut&&(q.scope=ut),await Re(q)},keys:async I=>{let D=ea(I),ut={op:"keys"};D&&(ut.scope=D);let q=await Re(ut);if(q.op!=="keys")throw new Tt("HOST_REJECTED","Expected storage keys.");return q.keys}},...Gd(r,()=>N),onDirectory:I=>(o.add(I),N&&I(N.directory),()=>{o.delete(I)}),onSession:I=>(a.add(I),N&&I(N.session),()=>{a.delete(I)}),onSessionLifecycle:I=>(l.add(I),W&&I(W),()=>{l.delete(I)}),onConnection:I=>(c.add(I),N&&I(N.connection),()=>{c.delete(I)}),onSettings:I=>(h.add(I),N&&I(N.settings),()=>{h.delete(I)}),onItem:I=>(u.add(I),N&&I(N.item),()=>{u.delete(I)}),onBlock:I=>(d.add(I),N?.block&&I(N.block),()=>{d.delete(I)}),onServiceEvent:I=>(f.add(I),()=>{f.delete(I)}),onStatusControl:I=>(_.add(I),()=>{_.delete(I)}),onPopoverClosed:I=>(y.add(I),()=>{y.delete(I)}),setStatusControls:I=>N?.features?.statusControls!==!0?Promise.reject(new Tt("UNSUPPORTED","This host does not support status controls.")):Md(I)?rt({...lt,type:"status-controls",id:zt(C),payload:{controls:I}}):Promise.reject(new Tt("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options.")),openPopover:I=>N?.features?.popovers!==!0?Promise.reject(new Tt("UNSUPPORTED","This host does not support popovers.")):$c(I)?rt({...lt,type:"popover-open",id:zt(C),payload:I}):Promise.reject(new Tt("HOST_REJECTED","Popover requests need bounded geometry and JSON data.")),closePopover:Ye,setPopoverAnchorActive:an,onResolve:I=>(E=I,()=>{E===I&&(E=null)}),toast:I=>{let D=I.message.trim();return!D||D.length>Ho?Promise.reject(new Tt("HOST_REJECTED",`Toast message must contain 1 to ${Ho} characters.`)):I.copy&&I.copy!==!0&&(!I.copy.text.length||I.copy.text.length>zo)?Promise.reject(new Tt("HOST_REJECTED",`Toast copy text must contain 1 to ${zo} characters.`)):rt({channel:Ft,v:1,type:"toast",id:zt(C),payload:{...I,message:D}})},openUrl:I=>rt({channel:Ft,v:1,type:"open-url",id:zt(C),payload:{url:I}}),...Kd(rt,()=>zt(C),I=>Promise.reject(new Tt("HOST_REJECTED",I))),answerBlock:I=>rt({channel:Ft,v:1,type:"block-answer",id:zt(C),payload:{text:I.trim().slice(0,jc)}}),writeClipboard:I=>rt({channel:Ft,v:1,type:"clipboard-write",id:zt(C),payload:{text:I}}),compose:I=>rt({channel:Ft,v:1,type:"compose",id:zt(C),payload:I}),attach:I=>rt({channel:Ft,v:1,type:"attach",id:zt(C),payload:Qi(I)}),startSession:async I=>{I.projectId!==void 0&&Me(I.projectId);let D=I.worktree;D&&D!==!0&&(D.kind==="existing"?Me(D.directory):(D.name!==void 0&&Me(D.name,200),D.baseBranch!==void 0&&Me(D.baseBranch,200)));let ut=await K({channel:Ft,v:1,type:"start-session",id:zt(C),payload:oh(I)},i.requestTimeoutMs??18e4);if(!Qc(ut))throw new Tt("HOST_REJECTED","Host did not return a session.");return ut},prompt:I=>K({channel:Ft,v:1,type:"prompt",id:zt(C),payload:ah(I)}).then(D=>{if(!th(D))throw new Tt("HOST_REJECTED","Host did not return a prompt result.");return D}),...pf(rt,()=>zt(C),(I,D)=>Promise.reject(new Tt(I,D)),()=>N?.features?.sessionLinks===!0),...Pd(K,()=>zt(C),(I,D)=>Promise.reject(new Tt(I,D)),()=>N?.features?.modelPicker===!0),...Ld(K,()=>zt(C),(I,D)=>Promise.reject(new Tt(I,D)),()=>N?.features?.notify===!0),...F.calls,close:()=>rt({channel:Ft,v:1,type:"close",id:zt(C)}),oauthStart:()=>rt({channel:Ft,v:1,type:"oauth-start",id:zt(C)}),oauthDisconnect:()=>rt({channel:Ft,v:1,type:"oauth-disconnect",id:zt(C)}),request:I=>(Mr(I.path)?K({channel:Ft,v:1,type:"request",id:zt(C),payload:I}):wf()).then(D=>{if(!Zo(D))throw new Tt("HOST_REJECTED","Host request result was empty.");return D}),serviceRequest:_f(K,()=>zt(C),(I,D)=>Promise.reject(new Tt(I,D)),wf,()=>N?.features?.serviceBytes===!0),serviceStatus:()=>K({channel:Ft,v:1,type:"service-status",id:zt(C)}).then(I=>{if(!hh(I))throw new Tt("HOST_REJECTED","Host did not return service status.");return I}),tracker:yh({envelope:lt,nextId:()=>zt(C),send:I=>K(I,s)}),readFile:I=>(Ms(I)?K({channel:Ft,v:1,type:"file-read",id:zt(C),payload:{path:I}}):ta()).then(D=>{if(!uh(D))throw new Tt("HOST_REJECTED","Host did not return file content.");return D}),writeFile:(I,D)=>Ms(I)?D.length>Xo?Promise.reject(new Tt("FILE_TOO_LARGE",`Content is over ${Xo} characters.`)):K({channel:Ft,v:1,type:"file-write",id:zt(C),payload:{path:I,content:D}}).then(ut=>{if(!dh(ut))throw new Tt("HOST_REJECTED","Host did not confirm the write.");return ut}):ta(),listDir:I=>(Ms(I)?K({channel:Ft,v:1,type:"file-list",id:zt(C),payload:{path:I}}):ta()).then(D=>{if(!fh(D))throw new Tt("HOST_REJECTED","Host did not return directory entries.");return D}),stat:I=>(Ms(I)?K({channel:Ft,v:1,type:"file-stat",id:zt(C),payload:{path:I}}):ta()).then(D=>{if(!ph(D))throw new Tt("HOST_REJECTED","Host did not return file status.");return D}),generate:I=>{let D=I.prompt.trim(),ut=I.system?.trim();if(D.length===0||D.length>Ko)return Promise.reject(new Tt("HOST_REJECTED",`Prompt must be 1 to ${Ko} characters.`));if(ut!==void 0&&(ut.length===0||ut.length>qo))return Promise.reject(new Tt("HOST_REJECTED",`System prompt must be 1 to ${qo} characters.`));let q=I.maxOutputTokens===void 0?void 0:Math.min(nh,Math.max(1,Math.floor(I.maxOutputTokens)));if(q!==void 0&&!Number.isFinite(q))return Promise.reject(new Tt("HOST_REJECTED","maxOutputTokens must be a number."));let Kt={prompt:D};return ut!==void 0&&(Kt.system=ut),q!==void 0&&(Kt.maxOutputTokens=q),K({channel:Ft,v:1,type:"generate",id:zt(C),payload:Kt},i.requestTimeoutMs??ih).then(yt=>{if(!mh(yt))throw new Tt("HOST_REJECTED","Host did not return generated text.");return yt})},onLateGenerateResult:I=>{m.add(I);for(let D of p.splice(0))ot([I],D);return Et(),()=>{m.delete(I)}},openMicrophone:Te.open,setBadge:I=>rt({channel:Ft,v:1,type:"badge",id:zt(C),payload:{count:lh(I)}}),setHeight:I=>rt({channel:Ft,v:1,type:"resize",id:zt(C),payload:{height:ch(I)}}),onFileOpen:I=>(M.add(I),v||(v=!0,t.addEventListener("keydown",Dt,!0)),g&&I(g),()=>{M.delete(I)}),onFileSnapshot:I=>(T=I,()=>{T===I&&(T=null)}),onFileSaved:I=>(R.add(I),()=>{R.delete(I)}),reportFileChange:I=>Pt({...lt,type:"file-change",payload:{dirty:I.dirty,edited:I.edited}}),requestFileSave:Wt,reportFileUnsupported:()=>Pt({...lt,type:"file-unsupported"}),reportPageDirty:_t.report,dispose:()=>{_t.dispose();for(let I of w.keys())Q({...lt,type:"workspace-unsubscribe",id:zt(C),payload:{subscriptionId:I}});w.clear();for(let I of k.keys())Q({...lt,type:"shells-unsubscribe",id:zt(C),payload:{subscriptionId:I}});k.clear(),$e.dispose(),F.dispose(),Te.release(),B=!0,E=null,A=null,T=null,M.clear(),R.clear(),v&&t.removeEventListener("keydown",Dt,!0),t.removeEventListener("message",Zt),t.removeEventListener("keydown",re,!0),t.removeEventListener("pointerover",qt),t.removeEventListener("pointermove",qt),t.removeEventListener("pointerout",Pe),t.removeEventListener("focus",Se),t.removeEventListener("blur",on);for(let I of L.values())clearTimeout(I.timer),I.reject(new Tt("HOST_UNAVAILABLE","Host client was disposed."));L.clear(),r.clear(),o.clear(),a.clear(),l.clear(),c.clear(),h.clear(),u.clear(),d.clear(),f.clear(),_.clear(),y.clear(),m.clear(),p.length=0}}};var Of=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Mg=10*6e4,Tb=new Set(Of);var bg=10*6e4;var Ag=10*6e4;var Rg=10*6e4;var wg=10*6e4;var Pf=["none","agent","user"];var Rb=new Set(Pf);var Fi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},ki={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},fp=0,su=1,pp=2;var hs=1,mp=2,cr=3,Bi=0,qe=1,Cn=2,yi=0,hr=1,us=2,ru=3,ou=4,gp=5;var ds=100,_p=101,xp=102,Sp=103,Ep=104,yp=200,vp=201,Tp=202,Mp=203,au=204,lu=205,bp=206,Ap=207,Rp=208,wp=209,Cp=210,Ip=211,Op=212,Pp=213,Np=214,Na=0,La=1,Ua=2,Ks=3,Da=4,Fa=5,ka=6,Ba=7,al=0,Lp=1,Up=2,ii=0,so=1,ro=2,oo=3,fs=4,ao=5,lo=6,co=7;var cu=300,vi=301,Gi=302,ho=303,uo=304,qs=1e3,Zn=1001,Ga=1002,be=1003,ll=1004;var hu=1005;var un=1006,Dp=1007;var ps=1008;var pn=1009,uu=1010,du=1011,ur=1012,cl=1013,Bn=1014,fn=1015,Fe=1016,hl=1017,ul=1018,ms=1020,fu=35902,pu=35899,mu=1021,gu=1022,Gn=1023,jn=1026,si=1027,dl=1028,fl=1029,Hi=1030,pl=1031;var ml=1033,fo=33776,po=33777,mo=33778,go=33779,gl=35840,_l=35841,xl=35842,Sl=35843,El=36196,yl=37492,vl=37496,Tl=37488,Ml=37489,_o=37490,bl=37491,Al=37808,Rl=37809,wl=37810,Cl=37811,Il=37812,Ol=37813,Pl=37814,Nl=37815,Ll=37816,Ul=37817,Dl=37818,Fl=37819,kl=37820,Bl=37821,Gl=36492,Hl=36494,zl=36495,Vl=36283,Wl=36284,xo=36285,Xl=36286;var Fr=2300,Ha=2301,Oa=2302,$h=2303,Zh=2400,Jh=2401,jh=2402;var Fp=3200;var So=0,kp=1,Hn="",hn="srgb",kr="srgb-linear",Br="linear",oe="srgb";var Pa=7680;var Bp=519,Gp=512,Hp=513,zp=514,_u=515,Vp=516,Wp=517,xu=518,Su=519,Eu=35044;var yu="300 es",wn=2e3,Ys=2001;function Cg(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var Ig={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Ig.Float16Array=Float16Array);function Og(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function Gr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Xp(){let i=Gr("canvas");return i.style.display="block",i}var Nf={},$s=null;function Hr(...i){let t="THREE."+i.shift();$s?$s("log",t,...i):console.log(t,...i)}function Kp(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Gt(...i){i=Kp(i);let t="THREE."+i.shift();if($s)$s("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function kt(...i){i=Kp(i);let t="THREE."+i.shift();if($s)$s("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Jn(...i){let t=i.join(" ");t in Nf||(Nf[t]=!0,Gt(...i))}function qp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Yp={[Na]:Na,[Ua]:ka,[Da]:Da,[Ks]:Fa,[La]:La,[ka]:Ua,[Ba]:Ba,[Fa]:Ks},kn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Qe=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Lf=1234567,Ur=Math.PI/180,Zs=180/Math.PI;function zi(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Qe[i&255]+Qe[i>>8&255]+Qe[i>>16&255]+Qe[i>>24&255]+"-"+Qe[t&255]+Qe[t>>8&255]+"-"+Qe[t>>16&15|64]+Qe[t>>24&255]+"-"+Qe[e&63|128]+Qe[e>>8&255]+"-"+Qe[e>>16&255]+Qe[e>>24&255]+Qe[n&255]+Qe[n>>8&255]+Qe[n>>16&255]+Qe[n>>24&255]).toLowerCase()}function $t(i,t,e){return Math.max(t,Math.min(e,i))}function vu(i,t){return(i%t+t)%t}function Pg(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function Ng(i,t,e){return i!==t?(e-i)/(t-i):0}function Dr(i,t,e){return(1-e)*i+e*t}function Lg(i,t,e,n){return Dr(i,t,1-Math.exp(-e*n))}function Ug(i,t=1){return t-Math.abs(vu(i,t*2)-t)}function Dg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Fg(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function kg(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Bg(i,t){return i+Math.random()*(t-i)}function Gg(i){return i*(.5-Math.random())}function Hg(i){i!==void 0&&(Lf=i);let t=Lf+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function zg(i){return i*Ur}function Vg(i){return i*Zs}function Wg(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Xg(i){return Math.pow(2,Math.ceil(Math.log2(i)))}function Eo(i){return Math.pow(2,Math.floor(Math.log2(i)))}function Kg(i,t,e,n,s){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+n)/2),h=o((t+n)/2),u=r((t-n)/2),d=o((t-n)/2),f=r((n-t)/2),_=o((n-t)/2);switch(s){case"XYX":i.set(a*h,l*u,l*d,a*c);break;case"YZY":i.set(l*d,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*d,a*h,a*c);break;case"XZX":i.set(a*h,l*_,l*f,a*c);break;case"YXY":i.set(l*f,a*h,l*_,a*c);break;case"ZYZ":i.set(l*_,l*f,a*h,a*c);break;default:Gt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Kl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Tu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Kl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function Mu(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=Kl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var Xe={DEG2RAD:Ur,RAD2DEG:Zs,generateUUID:zi,clamp:$t,euclideanModulo:vu,mapLinear:Pg,inverseLerp:Ng,lerp:Dr,damp:Lg,pingpong:Ug,smoothstep:Dg,smootherstep:Fg,randInt:kg,randFloat:Bg,randFloatSpread:Gg,seededRandom:Hg,degToRad:zg,radToDeg:Vg,isPowerOfTwo:Wg,ceilPowerOfTwo:Xg,floorPowerOfTwo:Eo,setQuaternionFromProperEuler:Kg,normalize:Mu,denormalize:Tu},mt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Mn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[o+0],f=r[o+1],_=r[o+2],y=r[o+3];if(u!==y||l!==d||c!==f||h!==_){let m=l*d+c*f+h*_+u*y;m<0&&(d=-d,f=-f,_=-_,y=-y,m=-m);let p=1-a;if(m<.9995){let E=Math.acos(m),A=Math.sin(E);p=Math.sin(p*E)/A,a=Math.sin(a*E)/A,l=l*p+d*a,c=c*p+f*a,h=h*p+_*a,u=u*p+y*a}else{l=l*p+d*a,c=c*p+f*a,h=h*p+_*a,u=u*p+y*a;let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],d=r[o+1],f=r[o+2],_=r[o+3];return t[e]=a*_+h*u+l*f-c*d,t[e+1]=l*_+h*d+c*u-a*f,t[e+2]=c*_+h*f+a*d-l*u,t[e+3]=h*_-a*u-l*d-c*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),d=l(n/2),f=l(s/2),_=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u-d*f*_;break;case"YXZ":this._x=d*h*u+c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u+d*f*_;break;case"ZXY":this._x=d*h*u-c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u-d*f*_;break;case"ZYX":this._x=d*h*u-c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u+d*f*_;break;case"YZX":this._x=d*h*u+c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u-d*f*_;break;case"XZY":this._x=d*h*u-c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u+d*f*_;break;default:Gt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs($t(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Uf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Uf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return bh.copy(this).projectOnVector(t),this.sub(bh)}reflect(t){return this.sub(bh.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos($t(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},bh=new P,Uf=new Mn,Xt=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],_=n[8],y=s[0],m=s[3],p=s[6],E=s[1],A=s[4],M=s[7],R=s[2],T=s[5],g=s[8];return r[0]=o*y+a*E+l*R,r[3]=o*m+a*A+l*T,r[6]=o*p+a*M+l*g,r[1]=c*y+h*E+u*R,r[4]=c*m+h*A+u*T,r[7]=c*p+h*M+u*g,r[2]=d*y+f*E+_*R,r[5]=d*m+f*A+_*T,r[8]=d*p+f*M+_*g,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,_=e*u+n*d+s*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/_;return t[0]=u*y,t[1]=(s*c-h*n)*y,t[2]=(a*n-s*o)*y,t[3]=d*y,t[4]=(h*e-s*l)*y,t[5]=(s*r-a*e)*y,t[6]=f*y,t[7]=(n*l-c*e)*y,t[8]=(o*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ah.makeScale(t,e)),this}rotate(t){return Jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ah.makeRotation(-t)),this}translate(t,e){return Jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ah.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ah=new Xt,Df=new Xt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ff=new Xt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function qg(){let i={enabled:!0,workingColorSpace:kr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===oe&&(s.r=mi(s.r),s.g=mi(s.g),s.b=mi(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===oe&&(s.r=Xs(s.r),s.g=Xs(s.g),s.b=Xs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Hn?Br:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[kr]:{primaries:t,whitePoint:n,transfer:Br,toXYZ:Df,fromXYZ:Ff,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:t,whitePoint:n,transfer:oe,toXYZ:Df,fromXYZ:Ff,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),i}var te=qg();function mi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Xs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Rs,za=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{Rs===void 0&&(Rs=Gr("canvas")),Rs.width=t.width,Rs.height=t.height;let s=Rs.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=Rs}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Gr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=mi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(mi(e[n]/255)*255):e[n]=mi(e[n]);return{data:e,width:t.width,height:t.height}}else return Gt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Yg=0,Js=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Yg++}),this.uuid=zi(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Rh(s[o].image)):r.push(Rh(s[o]))}else r=Rh(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Rh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?za.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Gt("Texture: Unable to serialize Texture."),{})}var $g=0,wh=new P,dn=class i extends kn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Zn,s=Zn,r=un,o=ps,a=Gn,l=pn,c=i.DEFAULT_ANISOTROPY,h=Hn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:$g++}),this.uuid=zi(),this.name="",this.source=new Js(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(wh).x}get height(){return this.source.getSize(wh).y}get depth(){return this.source.getSize(wh).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Gt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Gt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==cu)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case qs:t.x=t.x-Math.floor(t.x);break;case Zn:t.x=t.x<0?0:1;break;case Ga:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case qs:t.y=t.y-Math.floor(t.y);break;case Zn:t.y=t.y<0?0:1;break;case Ga:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};dn.DEFAULT_IMAGE=null;dn.DEFAULT_MAPPING=cu;dn.DEFAULT_ANISOTROPY=1;var _e=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=$t(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],_=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(_+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let A=(c+1)/2,M=(f+1)/2,R=(p+1)/2,T=(h+d)/4,g=(u+y)/4,v=(_+m)/4;return A>M&&A>R?A<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(A),s=T/n,r=g/n):M>R?M<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),n=T/s,r=v/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=g/r,s=v/r),this.set(n,s,r,e),this}let E=Math.sqrt((m-_)*(m-_)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(E)<.001&&(E=1),this.x=(m-_)/E,this.y=(u-y)/E,this.z=(d-h)/E,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=$t(this.x,t.x,e.x),this.y=$t(this.y,t.y,e.y),this.z=$t(this.z,t.z,e.z),this.w=$t(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=$t(this.x,t,e),this.y=$t(this.y,t,e),this.z=$t(this.z,t,e),this.w=$t(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar($t(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Va=class extends kn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new _e(0,0,t,e),this.scissorTest=!1,this.viewport=new _e(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new dn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:un,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=n,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Js(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Oe=class extends Va{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},zr=class extends dn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=be,this.minFilter=be,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Wa=class extends dn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=be,this.minFilter=be,this.wrapR=Zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var ee=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,o,a,l,c,h,u,d,f,_,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,u,d,f,_,y,m)}set(t,e,n,s,r,o,a,l,c,h,u,d,f,_,y,m){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=_,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/ws.setFromMatrixColumn(t,0).length(),r=1/ws.setFromMatrixColumn(t,1).length(),o=1/ws.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=o*h,f=o*u,_=a*h,y=a*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=f+_*c,e[5]=d-y*c,e[9]=-a*l,e[2]=y-d*c,e[6]=_+f*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,f=l*u,_=c*h,y=c*u;e[0]=d+y*a,e[4]=_*a-f,e[8]=o*c,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=f*a-_,e[6]=y+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,f=l*u,_=c*h,y=c*u;e[0]=d-y*a,e[4]=-o*u,e[8]=_+f*a,e[1]=f+_*a,e[5]=o*h,e[9]=y-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,f=o*u,_=a*h,y=a*u;e[0]=l*h,e[4]=_*c-f,e[8]=d*c+y,e[1]=l*u,e[5]=y*c+d,e[9]=f*c-_,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,f=o*c,_=a*l,y=a*c;e[0]=l*h,e[4]=y-d*u,e[8]=_*u+f,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=f*u+_,e[10]=d-y*u}else if(t.order==="XZY"){let d=o*l,f=o*c,_=a*l,y=a*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+y,e[5]=o*h,e[9]=f*u-_,e[2]=_*u-f,e[6]=a*h,e[10]=y*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Zg,t,Jg)}lookAt(t,e,n){let s=this.elements;return yn.subVectors(t,e),yn.lengthSq()===0&&(yn.z=1),yn.normalize(),bi.crossVectors(n,yn),bi.lengthSq()===0&&(Math.abs(n.z)===1?yn.x+=1e-4:yn.z+=1e-4,yn.normalize(),bi.crossVectors(n,yn)),bi.normalize(),na.crossVectors(yn,bi),s[0]=bi.x,s[4]=na.x,s[8]=yn.x,s[1]=bi.y,s[5]=na.y,s[9]=yn.y,s[2]=bi.z,s[6]=na.z,s[10]=yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],_=n[2],y=n[6],m=n[10],p=n[14],E=n[3],A=n[7],M=n[11],R=n[15],T=s[0],g=s[4],v=s[8],L=s[12],w=s[1],k=s[5],B=s[9],C=s[13],N=s[2],W=s[6],J=s[10],V=s[14],et=s[3],Y=s[7],Q=s[11],Et=s[15];return r[0]=o*T+a*w+l*N+c*et,r[4]=o*g+a*k+l*W+c*Y,r[8]=o*v+a*B+l*J+c*Q,r[12]=o*L+a*C+l*V+c*Et,r[1]=h*T+u*w+d*N+f*et,r[5]=h*g+u*k+d*W+f*Y,r[9]=h*v+u*B+d*J+f*Q,r[13]=h*L+u*C+d*V+f*Et,r[2]=_*T+y*w+m*N+p*et,r[6]=_*g+y*k+m*W+p*Y,r[10]=_*v+y*B+m*J+p*Q,r[14]=_*L+y*C+m*V+p*Et,r[3]=E*T+A*w+M*N+R*et,r[7]=E*g+A*k+M*W+R*Y,r[11]=E*v+A*B+M*J+R*Q,r[15]=E*L+A*C+M*V+R*Et,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],f=t[14],_=t[3],y=t[7],m=t[11],p=t[15],E=l*f-c*d,A=a*f-c*u,M=a*d-l*u,R=o*f-c*h,T=o*d-l*h,g=o*u-a*h;return e*(y*E-m*A+p*M)-n*(_*E-m*R+p*T)+s*(_*A-y*R+p*g)-r*(_*M-y*T+m*g)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-n*(r*h-a*l)+s*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],f=t[11],_=t[12],y=t[13],m=t[14],p=t[15],E=e*a-n*o,A=e*l-s*o,M=e*c-r*o,R=n*l-s*a,T=n*c-r*a,g=s*c-r*l,v=h*y-u*_,L=h*m-d*_,w=h*p-f*_,k=u*m-d*y,B=u*p-f*y,C=d*p-f*m,N=E*C-A*B+M*k+R*w-T*L+g*v;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/N;return t[0]=(a*C-l*B+c*k)*W,t[1]=(s*B-n*C-r*k)*W,t[2]=(y*g-m*T+p*R)*W,t[3]=(d*T-u*g-f*R)*W,t[4]=(l*w-o*C-c*L)*W,t[5]=(e*C-s*w+r*L)*W,t[6]=(m*M-_*g-p*A)*W,t[7]=(h*g-d*M+f*A)*W,t[8]=(o*B-a*w+c*v)*W,t[9]=(n*w-e*B-r*v)*W,t[10]=(_*T-y*M+p*E)*W,t[11]=(u*M-h*T-f*E)*W,t[12]=(a*L-o*k-l*v)*W,t[13]=(e*k-n*L+s*v)*W,t[14]=(y*A-_*R-m*E)*W,t[15]=(h*R-u*A+d*E)*W,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,_=r*u,y=o*h,m=o*u,p=a*u,E=l*c,A=l*h,M=l*u,R=n.x,T=n.y,g=n.z;return s[0]=(1-(y+p))*R,s[1]=(f+M)*R,s[2]=(_-A)*R,s[3]=0,s[4]=(f-M)*T,s[5]=(1-(d+p))*T,s[6]=(m+E)*T,s[7]=0,s[8]=(_+A)*g,s[9]=(m-E)*g,s[10]=(1-(d+y))*g,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let o=ws.set(s[0],s[1],s[2]).length(),a=ws.set(s[4],s[5],s[6]).length(),l=ws.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Ln.copy(this);let c=1/o,h=1/a,u=1/l;return Ln.elements[0]*=c,Ln.elements[1]*=c,Ln.elements[2]*=c,Ln.elements[4]*=h,Ln.elements[5]*=h,Ln.elements[6]*=h,Ln.elements[8]*=u,Ln.elements[9]*=u,Ln.elements[10]*=u,e.setFromRotationMatrix(Ln),n.x=o,n.y=a,n.z=l,this}makePerspective(t,e,n,s,r,o,a=wn,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s),_,y;if(l)_=r/(o-r),y=o*r/(o-r);else if(a===wn)_=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===Ys)_=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=wn,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),f=-(n+s)/(n-s),_,y;if(l)_=1/(o-r),y=o/(o-r);else if(a===wn)_=-2/(o-r),y=-(o+r)/(o-r);else if(a===Ys)_=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},ws=new P,Ln=new ee,Zg=new P(0,0,0),Jg=new P(1,1,1),bi=new P,na=new P,yn=new P,kf=new ee,Bf=new Mn,Qn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(e){case"XYZ":this._y=Math.asin($t(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$t(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin($t(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$t(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin($t(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-$t(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Gt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return kf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(kf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Bf.setFromEuler(this),this.setFromQuaternion(Bf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Qn.DEFAULT_ORDER="XYZ";var js=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},jg=0,Gf=new P,Cs=new Mn,hi=new ee,ia=new P,Ar=new P,Qg=new P,t_=new Mn,Hf=new P(1,0,0),zf=new P(0,1,0),Vf=new P(0,0,1),Wf={type:"added"},e_={type:"removed"},Is={type:"childadded",child:null},Ch={type:"childremoved",child:null},Ih=!0,Oh=!0,Ke=class i extends kn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:jg++}),this.uuid=zi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new P,e=new Qn,n=new Mn,s=new P(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ee},normalMatrix:{value:new Xt}}),this.matrix=new ee,this.matrixWorld=new ee,this.matrixAutoUpdate=Ih,this.matrixWorldAutoUpdate=Oh,this.matrixWorldNeedsUpdate=!1,this.layers=new js,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.multiply(Cs),this}rotateOnWorldAxis(t,e){return Cs.setFromAxisAngle(t,e),this.quaternion.premultiply(Cs),this}rotateX(t){return this.rotateOnAxis(Hf,t)}rotateY(t){return this.rotateOnAxis(zf,t)}rotateZ(t){return this.rotateOnAxis(Vf,t)}translateOnAxis(t,e){return Gf.copy(t).applyQuaternion(this.quaternion),this.position.add(Gf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Hf,t)}translateY(t){return this.translateOnAxis(zf,t)}translateZ(t){return this.translateOnAxis(Vf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(hi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ia.copy(t):ia.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ar.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?hi.lookAt(Ar,ia,this.up):hi.lookAt(ia,Ar,this.up),this.quaternion.setFromRotationMatrix(hi),s&&(hi.extractRotation(s.matrixWorld),Cs.setFromRotationMatrix(hi),this.quaternion.premultiply(Cs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(kt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Wf),Is.child=t,this.dispatchEvent(Is),Is.child=null):kt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(e_),Ch.child=t,this.dispatchEvent(Ch),Ch.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),hi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),hi.multiply(t.parent.matrixWorld)),t.applyMatrix4(hi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Wf),Is.child=t,this.dispatchEvent(Is),Is.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ar,t,Qg),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ar,t_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),u=o(t.shapes),d=o(t.skeletons),f=o(t.animations),_=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ih=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Oh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),Oh=t}};Ke.DEFAULT_UP=new P(0,1,0);var ue=class extends Ke{constructor(){super(),this.isGroup=!0,this.type="Group"}},n_={type:"move"},Qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ue,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ue,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ue,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,_=.005;c.inputState.pinching&&d>f+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=f-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(n_)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ue;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},$p={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Un={h:0,s:0,l:0},ts={h:0,s:0,l:0};function Ph(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var bt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=hn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,te.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=te.workingColorSpace){return this.r=t,this.g=e,this.b=n,te.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=te.workingColorSpace){if(t=vu(t,1),e=$t(e,0,1),n=$t(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Ph(o,r,t+1/3),this.g=Ph(o,r,t),this.b=Ph(o,r,t-1/3)}return te.colorSpaceToWorking(this,s),this}setStyle(t,e=hn){function n(r){r!==void 0&&parseFloat(r)<1&&Gt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Gt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Gt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=hn){let n=$p[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Gt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=mi(t.r),this.g=mi(t.g),this.b=mi(t.b),this}copyLinearToSRGB(t){return this.r=Xs(t.r),this.g=Xs(t.g),this.b=Xs(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=hn){return te.workingToColorSpace(tn.copy(this),t),Math.round($t(tn.r*255,0,255))*65536+Math.round($t(tn.g*255,0,255))*256+Math.round($t(tn.b*255,0,255))}getHexString(t=hn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=te.workingColorSpace){te.workingToColorSpace(tn.copy(this),e);let n=tn.r,s=tn.g,r=tn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=te.workingColorSpace){return te.workingToColorSpace(tn.copy(this),e),t.r=tn.r,t.g=tn.g,t.b=tn.b,t}getStyle(t=hn){te.workingToColorSpace(tn.copy(this),t);let e=tn.r,n=tn.g,s=tn.b;return t!==hn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Un),this.setHSL(Un.h+t,Un.s+e,Un.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Un),t.getHSL(ts),Un.s===0&&(Un.h=ts.h),ts.s===0&&(ts.h=Un.h);let n=Dr(Un.h,ts.h,e),s=Dr(Un.s,ts.s,e),r=Dr(Un.l,ts.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},tn=new bt;bt.NAMES=$p;var rs=class extends Ke{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Qn,this.environmentIntensity=1,this.environmentRotation=new Qn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Dn=new P,ui=new P,Nh=new P,di=new P,Os=new P,Ps=new P,Xf=new P,Lh=new P,Uh=new P,Dh=new P,Fh=new _e,kh=new _e,Bh=new _e,tr=class i{constructor(t=new P,e=new P,n=new P){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Dn.subVectors(t,e),s.cross(Dn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Dn.subVectors(s,e),ui.subVectors(n,e),Nh.subVectors(t,e);let o=Dn.dot(Dn),a=Dn.dot(ui),l=Dn.dot(Nh),c=ui.dot(ui),h=ui.dot(Nh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,_=(o*h-a*l)*d;return r.set(1-f-_,_,f)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,di)===null?!1:di.x>=0&&di.y>=0&&di.x+di.y<=1}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,di)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,di.x),l.addScaledVector(o,di.y),l.addScaledVector(a,di.z),l)}static getInterpolatedAttribute(t,e,n,s,r,o){return Fh.setScalar(0),kh.setScalar(0),Bh.setScalar(0),Fh.fromBufferAttribute(t,e),kh.fromBufferAttribute(t,n),Bh.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(Fh,r.x),o.addScaledVector(kh,r.y),o.addScaledVector(Bh,r.z),o}static isFrontFacing(t,e,n,s){return Dn.subVectors(n,e),ui.subVectors(t,e),Dn.cross(ui).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Dn.subVectors(this.c,this.b),ui.subVectors(this.a,this.b),Dn.cross(ui).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Os.subVectors(s,n),Ps.subVectors(r,n),Lh.subVectors(t,n);let l=Os.dot(Lh),c=Ps.dot(Lh);if(l<=0&&c<=0)return e.copy(n);Uh.subVectors(t,s);let h=Os.dot(Uh),u=Ps.dot(Uh);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(n).addScaledVector(Os,o);Dh.subVectors(t,r);let f=Os.dot(Dh),_=Ps.dot(Dh);if(_>=0&&f<=_)return e.copy(r);let y=f*c-l*_;if(y<=0&&c>=0&&_<=0)return a=c/(c-_),e.copy(n).addScaledVector(Ps,a);let m=h*_-f*u;if(m<=0&&u-h>=0&&f-_>=0)return Xf.subVectors(r,s),a=(u-h)/(u-h+(f-_)),e.copy(s).addScaledVector(Xf,a);let p=1/(m+y+d);return o=y*p,a=d*p,e.copy(n).addScaledVector(Os,o).addScaledVector(Ps,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},ti=class{constructor(t=new P(1/0,1/0,1/0),e=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Fn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Fn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Fn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Fn):Fn.fromBufferAttribute(r,o),Fn.applyMatrix4(t.matrixWorld),this.expandByPoint(Fn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),sa.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),sa.copy(n.boundingBox)),sa.applyMatrix4(t.matrixWorld),this.union(sa)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,Fn),Fn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Rr),ra.subVectors(this.max,Rr),Ns.subVectors(t.a,Rr),Ls.subVectors(t.b,Rr),Us.subVectors(t.c,Rr),!Gh(i_,Ns,Ls,Us,ra)))return!1;Ai.subVectors(Ls,Ns),Ri.subVectors(Us,Ls),es.subVectors(Ns,Us);let e=[0,-Ai.z,Ai.y,0,-Ri.z,Ri.y,0,-es.z,es.y,Ai.z,0,-Ai.x,Ri.z,0,-Ri.x,es.z,0,-es.x,-Ai.y,Ai.x,0,-Ri.y,Ri.x,0,-es.y,es.x,0];return Gh(e,Ns,Ls,Us,ra)?(oa.crossVectors(Ai,Ri),e=[oa.x,oa.y,oa.z],Gh(e,Ns,Ls,Us,ra)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Fn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Fn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(fi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),fi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),fi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),fi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),fi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),fi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),fi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),fi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(fi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},fi=[new P,new P,new P,new P,new P,new P,new P,new P],Fn=new P,sa=new ti,Ns=new P,Ls=new P,Us=new P,Ai=new P,Ri=new P,es=new P,Rr=new P,ra=new P,oa=new P,ns=new P,i_=[1,0,0,0,1,0,0,0,1];function Gh(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ns.fromArray(i,r);let a=s.x*Math.abs(ns.x)+s.y*Math.abs(ns.y)+s.z*Math.abs(ns.z),l=t.dot(ns),c=e.dot(ns),h=n.dot(ns);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Le=new P,aa=new mt,s_=0,nn=class extends kn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:s_++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Eu,this.updateRanges=[],this.gpuType=fn,this.version=0,this._normalizationScale=t!==void 0?Kl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)aa.fromBufferAttribute(this,e),aa.applyMatrix3(t),this.setXY(e,aa.x,aa.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix3(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyMatrix4(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.applyNormalMatrix(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Le.fromBufferAttribute(this,e),Le.transformDirection(t),this.setXYZ(e,Le.x,Le.y,Le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Tu(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Mu(t,this.array)}};var er=class extends nn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var nr=class extends nn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var le=class extends nn{constructor(t,e,n){super(new Float32Array(t),e,n)}},r_=new ti,wr=new P,Hh=new P,Ci=class{constructor(t=new P,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):r_.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;wr.subVectors(t,this.center);let e=wr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(wr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Hh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(wr.copy(t.center).add(Hh)),this.expandByPoint(wr.copy(t.center).sub(Hh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},o_=0,Rn=new ee,zh=new Ke,Ds=new P,vn=new ti,Cr=new ti,Yn=new P,la=new P,ca=new P,Ve=class i extends kn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:o_++}),this.uuid=zi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Cg(t)?nr:er)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Rn.makeRotationFromQuaternion(t),this.applyMatrix4(Rn),this}rotateX(t){return Rn.makeRotationX(t),this.applyMatrix4(Rn),this}rotateY(t){return Rn.makeRotationY(t),this.applyMatrix4(Rn),this}rotateZ(t){return Rn.makeRotationZ(t),this.applyMatrix4(Rn),this}translate(t,e,n){return Rn.makeTranslation(t,e,n),this.applyMatrix4(Rn),this}scale(t,e,n){return Rn.makeScale(t,e,n),this.applyMatrix4(Rn),this}lookAt(t){return zh.lookAt(t),zh.updateMatrix(),this.applyMatrix4(zh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ds).negate(),this.translate(Ds.x,Ds.y,Ds.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new le(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Gt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];vn.setFromBufferAttribute(r),this.morphTargetsRelative?(la.addVectors(this.boundingBox.min,vn.min),ca.addVectors(this.boundingBox.max,vn.max),this.boundingBox.expandByPoint(la),this.boundingBox.expandByPoint(ca)):(this.boundingBox.expandByPoint(vn.min),this.boundingBox.expandByPoint(vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&kt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ci);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){kt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(t){let n=this.boundingSphere.center;if(vn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Cr.setFromBufferAttribute(a),this.morphTargetsRelative?(la.addVectors(vn.min,Cr.min),ca.addVectors(vn.max,Cr.max),vn.expandByPoint(la),vn.expandByPoint(ca)):(vn.expandByPoint(Cr.min),vn.expandByPoint(Cr.max))}vn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Yn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Yn));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Yn.fromBufferAttribute(a,c),l&&(Ds.fromBufferAttribute(t,c),Yn.add(Ds)),s=Math.max(s,n.distanceToSquared(Yn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&kt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){kt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new nn(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let L=0;L<n.count;L++)a[L]=new P,l[L]=new P;let h=new P,u=new P,d=new P,f=new mt,_=new mt,y=new mt,m=new P,p=new P;function E(L,w,k){c[L]=c[w]=c[k]=1,h.fromBufferAttribute(n,L),u.fromBufferAttribute(n,w),d.fromBufferAttribute(n,k),f.fromBufferAttribute(r,L),_.fromBufferAttribute(r,w),y.fromBufferAttribute(r,k),u.sub(h),d.sub(h),_.sub(f),y.sub(f);let B=1/(_.x*y.y-y.x*_.y);isFinite(B)&&(m.copy(u).multiplyScalar(y.y).addScaledVector(d,-_.y).multiplyScalar(B),p.copy(d).multiplyScalar(_.x).addScaledVector(u,-y.x).multiplyScalar(B),a[L].add(m),a[w].add(m),a[k].add(m),l[L].add(p),l[w].add(p),l[k].add(p))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let L=0,w=A.length;L<w;++L){let k=A[L],B=k.start,C=k.count;for(let N=B,W=Math.min(t.count,B+C);N<W;N+=3)E(t.getX(N+0),t.getX(N+1),t.getX(N+2))}let M=new P,R=new P,T=new P,g=new P;function v(L){T.fromBufferAttribute(s,L),g.copy(T);let w=a[L];M.copy(w),M.sub(T.multiplyScalar(T.dot(w))).normalize(),M.lengthSq()===0&&(Math.abs(g.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(g,M).normalize()),R.crossVectors(g,w);let B=R.dot(l[L])<0?-1:1;o.setXYZW(L,M.x,M.y,M.z,B)}for(let L=0,w=n.count;L<w;++L)c[L]&&v(L);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new nn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,h=new P,u=new P;if(t)for(let d=0,f=t.count;d<f;d+=3){let _=t.getX(d+0),y=t.getX(d+1),m=t.getX(d+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,y),o.fromBufferAttribute(e,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,_),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),a.add(h),l.add(h),c.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=e.count;d<f;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Yn.fromBufferAttribute(t,e),Yn.normalize(),t.setXYZ(e,Yn.x,Yn.y,Yn.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,_=0;for(let y=0,m=l.length;y<m;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*h;for(let p=0;p<h;p++)d[_++]=c[f++]}return new nn(d,h,u)}if(this.index===null)return Gt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=t(l,n);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=t(d,n);l.push(f)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Vr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Eu,this.updateRanges=[],this.version=0,this.uuid=zi()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Kf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Kf(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Kf(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=zi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var cn=new P,ir=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s,this._normalizationScale=t!==void 0?Kl(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.applyMatrix4(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.applyNormalMatrix(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)cn.fromBufferAttribute(this,e),cn.transformDirection(t),this.setXYZ(e,cn.x,cn.y,cn.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){Hr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new nn(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){Hr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Tu(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Mu(t,this.data.array)}},Vh=new P,a_=new P,l_=new Xt,Tn=class{constructor(t=new P(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Vh.subVectors(n,e).cross(a_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Vh),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(s,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||l_.getNormalMatrix(t),s=this.coplanarPoint(Vh).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},c_=0,ei=class extends kn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:c_++}),this.uuid=zi(),this.name="",this.type="Material",this.blending=hr,this.side=Bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=au,this.blendDst=lu,this.blendEquation=ds,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new bt(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Pa,this.stencilZFail=Pa,this.stencilZPass=Pa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Gt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Gt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new bt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Tn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new mt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new mt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},gi=class extends ei{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new bt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Fs,Ir=new P,ks=new P,Bs=new P,Gs=new mt,Or=new mt,Zp=new ee,ha=new P,Pr=new P,ua=new P,qf=new mt,Wh=new mt,Yf=new mt,Ii=class extends Ke{constructor(t=new gi){if(super(),this.isSprite=!0,this.type="Sprite",Fs===void 0){Fs=new Ve;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new Vr(e,5);Fs.setIndex([0,1,2,0,2,3]),Fs.setAttribute("position",new ir(n,3,0,!1)),Fs.setAttribute("uv",new ir(n,2,3,!1))}this.geometry=Fs,this.material=t,this.center=new mt(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&kt('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ks.setFromMatrixScale(this.matrixWorld),Zp.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Bs.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ks.multiplyScalar(-Bs.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;da(ha.set(-.5,-.5,0),Bs,o,ks,s,r),da(Pr.set(.5,-.5,0),Bs,o,ks,s,r),da(ua.set(.5,.5,0),Bs,o,ks,s,r),qf.set(0,0),Wh.set(1,0),Yf.set(1,1);let a=t.ray.intersectTriangle(ha,Pr,ua,!1,Ir);if(a===null&&(da(Pr.set(-.5,.5,0),Bs,o,ks,s,r),Wh.set(0,1),a=t.ray.intersectTriangle(ha,ua,Pr,!1,Ir),a===null))return;let l=t.ray.origin.distanceTo(Ir);l<t.near||l>t.far||e.push({distance:l,point:Ir.clone(),uv:tr.getInterpolation(Ir,ha,Pr,ua,qf,Wh,Yf,new mt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function da(i,t,e,n,s,r){Gs.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(Or.x=r*Gs.x-s*Gs.y,Or.y=s*Gs.x+r*Gs.y):Or.copy(Gs),i.copy(t),i.x+=Or.x,i.y+=Or.y,i.applyMatrix4(Zp)}var pi=new P,Xh=new P,fa=new P,pa=new P,os=class{constructor(t=new P,e=new P(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,pi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=pi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(pi.copy(this.origin).addScaledVector(this.direction,e),pi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Xh.copy(t).add(e).multiplyScalar(.5),fa.copy(e).sub(t).normalize(),pa.copy(this.origin).sub(Xh);let r=t.distanceTo(e)*.5,o=-this.direction.dot(fa),a=pa.dot(this.direction),l=-pa.dot(fa),c=pa.lengthSq(),h=Math.abs(1-o*o),u,d,f,_;if(h>0)if(u=o*l-a,d=o*a-l,_=r*h,u>=0)if(d>=-_)if(d<=_){let y=1/h;u*=y,d*=y,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-_?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=_?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Xh).addScaledVector(fa,d),f}intersectSphere(t,e){if(t.radius<0)return null;pi.subVectors(t.center,this.origin);let n=pi.dot(this.direction),s=pi.dot(pi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(a=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,pi)!==null}intersectTriangle(t,e,n,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=t.x-o.x,d=t.y-o.y,f=t.z-o.z,_=e.x-o.x,y=e.y-o.y,m=e.z-o.z,p=n.x-o.x,E=n.y-o.y,A=n.z-o.z,M=Math.abs(l),R=Math.abs(c),T=Math.abs(h),g,v,L,w,k,B,C,N,W,J,V,et;if(M>=R&&M>=T?(L=l,B=u,W=_,et=p,l>=0?(g=c,v=h,w=d,k=f,C=y,N=m,J=E,V=A):(g=h,v=c,w=f,k=d,C=m,N=y,J=A,V=E)):R>=T?(L=c,B=d,W=y,et=E,c>=0?(g=h,v=l,w=f,k=u,C=m,N=_,J=A,V=p):(g=l,v=h,w=u,k=f,C=_,N=m,J=p,V=A)):(L=h,B=f,W=m,et=A,h>=0?(g=l,v=c,w=u,k=d,C=_,N=y,J=p,V=E):(g=c,v=l,w=d,k=u,C=y,N=_,J=E,V=p)),L===0)return null;let Y=g/L,Q=v/L,Et=1/L,ot=w-Y*B,Zt=k-Q*B,K=C-Y*W,rt=N-Q*W,lt=J-Y*et,Pt=V-Q*et,_t=lt*rt-Pt*K,Wt=ot*Pt-Zt*lt,Te=K*Zt-rt*ot;if(s){if(_t<0||Wt<0||Te<0)return null}else if((_t<0||Wt<0||Te<0)&&(_t>0||Wt>0||Te>0))return null;let Dt=_t+Wt+Te;if(Dt===0)return null;let re=Et*(_t*B+Wt*W+Te*et);return(Dt>0?re<0:re>0)?null:this.at(re/Dt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ce=class extends ei{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=al,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},$f=new ee,is=new os,ma=new Ci,Zf=new P,ga=new P,_a=new P,xa=new P,Jf=new P,jf=new P,Qf=new P,Sa=new mt,Ea=new mt,ya=new mt,Kh=new _e,va=new _e,tp=new P,Ta=new P,Nt=class extends Ke{constructor(t=new Ve,e=new ce){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],o=s.morphAttributes[t],a=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){va.setScalar(0);for(let c=0,h=o.length;c<h;c++){let u=l[c];u!==0&&(Kh.fromBufferAttribute(o[c],e),a?va.addScaledVector(Kh,u):va.addScaledVector(Kh.sub(n),u))}n.add(va)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ma.copy(n.boundingSphere),ma.applyMatrix4(r),is.copy(t.ray).recast(t.near),!(ma.containsPoint(is.origin)===!1&&(is.intersectSphere(ma,Zf)===null||is.origin.distanceToSquared(Zf)>(t.far-t.near)**2))&&($f.copy(r).invert(),is.copy(t.ray).applyMatrix4($f),!(n.boundingBox!==null&&is.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,is)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,y=d.length;_<y;_++){let m=d[_],p=o[m.materialIndex],E=Math.max(m.start,f.start),A=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=A;M<R;M+=3){let T=a.getX(M),g=a.getX(M+1),v=a.getX(M+2);s=Ma(this,p,t,n,c,h,u,T,g,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let m=_,p=y;m<p;m+=3){let E=a.getX(m),A=a.getX(m+1),M=a.getX(m+2);s=Ma(this,o,t,n,c,h,u,E,A,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let _=0,y=d.length;_<y;_++){let m=d[_],p=o[m.materialIndex],E=Math.max(m.start,f.start),A=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=A;M<R;M+=3){let T=M,g=M+1,v=M+2;s=Ma(this,p,t,n,c,h,u,T,g,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=_,p=y;m<p;m+=3){let E=m,A=m+1,M=m+2;s=Ma(this,o,t,n,c,h,u,E,A,M),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function h_(i,t,e,n,s,r,o,a){let l;if(t.side===qe?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Bi,a),l===null)return null;Ta.copy(a),Ta.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Ta);return c<e.near||c>e.far?null:{distance:c,point:Ta.clone(),object:i}}function Ma(i,t,e,n,s,r,o,a,l,c){i.getVertexAttribute("position",a,ga),i.getVertexAttribute("position",l,_a),i.getVertexAttribute("position",c,xa);let h=h_(i,t,e,n,ga,_a,xa,tp);if(h){let u=new P;tr.getBarycoord(tp,ga,_a,xa,u),s&&(i.getVertexAttribute("uv",a,Sa),i.getVertexAttribute("uv",l,Ea),i.getVertexAttribute("uv",c,ya),h.uv=new mt().addScaledVector(Sa,u.x).addScaledVector(Ea,u.y).addScaledVector(ya,u.z)),r&&(i.getVertexAttribute("uv1",a,Sa),i.getVertexAttribute("uv1",l,Ea),i.getVertexAttribute("uv1",c,ya),h.uv1=new mt().addScaledVector(Sa,u.x).addScaledVector(Ea,u.y).addScaledVector(ya,u.z)),o&&(i.getVertexAttribute("normal",a,Jf),i.getVertexAttribute("normal",l,jf),i.getVertexAttribute("normal",c,Qf),h.normal=new P().addScaledVector(Jf,u.x).addScaledVector(jf,u.y).addScaledVector(Qf,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new P,materialIndex:0};tr.getNormal(ga,_a,xa,d.normal),h.face=d,h.barycoord=u}return h}var Wr=class extends dn{constructor(t=null,e=1,n=1,s,r,o,a,l,c=be,h=be,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var sr=class extends nn{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Hs=new ee,ep=new ee,ba=[],np=new ti,u_=new ee,Nr=new Nt,Lr=new Ci,ni=class extends Nt{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new sr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,u_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new ti),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Hs),np.copy(t.boundingBox).applyMatrix4(Hs),this.boundingBox.union(np)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ci),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Hs),Lr.copy(t.boundingSphere).applyMatrix4(Hs),this.boundingSphere.union(Lr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Nr.geometry=this.geometry,Nr.material=this.material,Nr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lr.copy(this.boundingSphere),Lr.applyMatrix4(n),t.ray.intersectsSphere(Lr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Hs),ep.multiplyMatrices(n,Hs),Nr.matrixWorld=ep,Nr.raycast(t,ba);for(let o=0,a=ba.length;o<a;o++){let l=ba[o];l.instanceId=r,l.object=this,e.push(l)}ba.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new sr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Wr(new Float32Array(s*this.count),s,this.count,dl,fn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*t;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ss=new Ci,d_=new mt(.5,.5),Aa=new P,Oi=class{constructor(t=new Tn,e=new Tn,n=new Tn,s=new Tn,r=new Tn,o=new Tn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=wn,n=!1){let s=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],_=r[8],y=r[9],m=r[10],p=r[11],E=r[12],A=r[13],M=r[14],R=r[15];if(s[0].setComponents(c-o,f-h,p-_,R-E).normalize(),s[1].setComponents(c+o,f+h,p+_,R+E).normalize(),s[2].setComponents(c+a,f+u,p+y,R+A).normalize(),s[3].setComponents(c-a,f-u,p-y,R-A).normalize(),n)s[4].setComponents(l,d,m,M).normalize(),s[5].setComponents(c-l,f-d,p-m,R-M).normalize();else if(s[4].setComponents(c-l,f-d,p-m,R-M).normalize(),e===wn)s[5].setComponents(c+l,f+d,p+m,R+M).normalize();else if(e===Ys)s[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ss.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ss.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ss)}intersectsSprite(t){ss.center.set(0,0,0);let e=d_.distanceTo(t.center);return ss.radius=.7071067811865476+e,ss.applyMatrix4(t.matrixWorld),this.intersectsSphere(ss)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Aa.x=s.normal.x>0?t.max.x:t.min.x,Aa.y=s.normal.y>0?t.max.y:t.min.y,Aa.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Aa)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},ip=new ee,Xa=class i{constructor(){this.coordinateSystem=wn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];ip.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Oi),n[s].setFromProjectionMatrix(ip,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Oi),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Xr=class extends dn{constructor(t=[],e=vi,n,s,r,o,a,l,c,h){super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Kr=class extends dn{constructor(t,e,n,s,r,o,a,l,c){super(t,e,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var _i=class extends dn{constructor(t,e,n=Bn,s,r,o,a=be,l=be,c,h=jn,u=1){if(h!==jn&&h!==si)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Js(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},qr=class extends _i{constructor(t,e=Bn,n=vi,s,r,o=be,a=be,l,c=jn){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Yr=class extends dn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ue=class i extends Ve{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;_("z","y","x",-1,-1,n,e,t,o,r,0),_("z","y","x",1,-1,n,e,-t,o,r,1),_("x","z","y",1,1,t,n,e,s,o,2),_("x","z","y",1,-1,t,n,-e,s,o,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new le(c,3)),this.setAttribute("normal",new le(h,3)),this.setAttribute("uv",new le(u,2));function _(y,m,p,E,A,M,R,T,g,v,L){let w=M/g,k=R/v,B=M/2,C=R/2,N=T/2,W=g+1,J=v+1,V=0,et=0,Y=new P;for(let Q=0;Q<J;Q++){let Et=Q*k-C;for(let ot=0;ot<W;ot++){let Zt=ot*w-B;Y[y]=Zt*E,Y[m]=Et*A,Y[p]=N,c.push(Y.x,Y.y,Y.z),Y[y]=0,Y[m]=0,Y[p]=T>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(ot/g),u.push(1-Q/v),V+=1}}for(let Q=0;Q<v;Q++)for(let Et=0;Et<g;Et++){let ot=d+Et+W*Q,Zt=d+Et+W*(Q+1),K=d+(Et+1)+W*(Q+1),rt=d+(Et+1)+W*Q;l.push(ot,Zt,rt),l.push(Zt,K,rt),et+=6}a.addGroup(f,et,L),f+=et,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var as=class i extends Ve{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],_=0,y=[],m=n/2,p=0;E(),o===!1&&(t>0&&A(!0),e>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new le(u,3)),this.setAttribute("normal",new le(d,3)),this.setAttribute("uv",new le(f,2));function E(){let M=new P,R=new P,T=0,g=(e-t)/n;for(let v=0;v<=r;v++){let L=[],w=v/r,k=w*(e-t)+t;for(let B=0;B<=s;B++){let C=B/s,N=C*l+a,W=Math.sin(N),J=Math.cos(N);R.x=k*W,R.y=-w*n+m,R.z=k*J,u.push(R.x,R.y,R.z),M.set(W,g,J).normalize(),d.push(M.x,M.y,M.z),f.push(C,1-w),L.push(_++)}y.push(L)}for(let v=0;v<s;v++)for(let L=0;L<r;L++){let w=y[L][v],k=y[L+1][v],B=y[L+1][v+1],C=y[L][v+1];(t>0||L!==0)&&(h.push(w,k,C),T+=3),(e>0||L!==r-1)&&(h.push(k,B,C),T+=3)}c.addGroup(p,T,0),p+=T}function A(M){let R=_,T=new mt,g=new P,v=0,L=M===!0?t:e,w=M===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,m*w,0),d.push(0,w,0),f.push(.5,.5),_++;let k=_;for(let B=0;B<=s;B++){let N=B/s*l+a,W=Math.cos(N),J=Math.sin(N);g.x=L*J,g.y=m*w,g.z=L*W,u.push(g.x,g.y,g.z),d.push(0,w,0),T.x=W*.5+.5,T.y=J*.5*w+.5,f.push(T.x,T.y),_++}for(let B=0;B<s;B++){let C=R+B,N=k+B;M===!0?h.push(N,N+1,C):h.push(N+1,N,C),v+=3}c.addGroup(p,v,M===!0?1:2),p+=v}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Ka=class i extends Ve{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new le(r,3)),this.setAttribute("normal",new le(r.slice(),3)),this.setAttribute("uv",new le(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(E){let A=new P,M=new P,R=new P;for(let T=0;T<e.length;T+=3)f(e[T+0],A),f(e[T+1],M),f(e[T+2],R),l(A,M,R,E)}function l(E,A,M,R){let T=R+1,g=[];for(let v=0;v<=T;v++){g[v]=[];let L=E.clone().lerp(M,v/T),w=A.clone().lerp(M,v/T),k=T-v;for(let B=0;B<=k;B++)B===0&&v===T?g[v][B]=L:g[v][B]=L.clone().lerp(w,B/k)}for(let v=0;v<T;v++)for(let L=0;L<2*(T-v)-1;L++){let w=Math.floor(L/2);L%2===0?(d(g[v][w+1]),d(g[v+1][w]),d(g[v][w])):(d(g[v][w+1]),d(g[v+1][w+1]),d(g[v+1][w]))}}function c(E){let A=new P;for(let M=0;M<r.length;M+=3)A.x=r[M+0],A.y=r[M+1],A.z=r[M+2],A.normalize().multiplyScalar(E),r[M+0]=A.x,r[M+1]=A.y,r[M+2]=A.z}function h(){let E=new P;for(let A=0;A<r.length;A+=3){E.x=r[A+0],E.y=r[A+1],E.z=r[A+2];let M=m(E)/2/Math.PI+.5,R=p(E)/Math.PI+.5;o.push(M,1-R)}_(),u()}function u(){for(let E=0;E<o.length;E+=6){let A=o[E+0],M=o[E+2],R=o[E+4],T=Math.max(A,M,R),g=Math.min(A,M,R);T>.9&&g<.1&&(A<.2&&(o[E+0]+=1),M<.2&&(o[E+2]+=1),R<.2&&(o[E+4]+=1))}}function d(E){r.push(E.x,E.y,E.z)}function f(E,A){let M=E*3;A.x=t[M+0],A.y=t[M+1],A.z=t[M+2]}function _(){let E=new P,A=new P,M=new P,R=new P,T=new mt,g=new mt,v=new mt;for(let L=0,w=0;L<r.length;L+=9,w+=6){E.set(r[L+0],r[L+1],r[L+2]),A.set(r[L+3],r[L+4],r[L+5]),M.set(r[L+6],r[L+7],r[L+8]),T.set(o[w+0],o[w+1]),g.set(o[w+2],o[w+3]),v.set(o[w+4],o[w+5]),R.copy(E).add(A).add(M).divideScalar(3);let k=m(R);y(T,w+0,E,k),y(g,w+2,A,k),y(v,w+4,M,k)}}function y(E,A,M,R){R<0&&E.x===1&&(o[A]=E.x-1),M.x===0&&M.z===0&&(o[A]=R/2/Math.PI+.5)}function m(E){return Math.atan2(E.z,-E.x)}function p(E){return Math.atan2(-E.y,Math.sqrt(E.x*E.x+E.z*E.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.detail)}};var qa=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Gt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],d=n[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new mt:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new P,s=[],r=[],o=[],a=new P,l=new ee;for(let f=0;f<=t;f++){let _=f/t;s[f]=this.getTangentAt(_,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let _=Math.acos($t(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,_))}o[f].crossVectors(s[f],r[f])}if(e===!0){let f=Math.acos($t(r[0].dot(r[t]),-1,1));f/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(f=-f);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],f*_)),o[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function f_(i,t){let e=1-i;return e*e*t}function p_(i,t){return 2*(1-i)*i*t}function m_(i,t){return i*i*t}function qh(i,t,e,n){return f_(i,t)+p_(i,e)+m_(i,n)}var $r=class extends qa{constructor(t=new P,e=new P,n=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new P){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(qh(t,s.x,r.x,o.x),qh(t,s.y,r.y,o.y),qh(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}};var ls=class i extends Ka{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var sn=class i extends Ve{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=t/a,d=e/l,f=[],_=[],y=[],m=[];for(let p=0;p<h;p++){let E=p*d-o;for(let A=0;A<c;A++){let M=A*u-r;_.push(M,-E,0),y.push(0,0,1),m.push(A/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let E=0;E<a;E++){let A=E+c*p,M=E+c*(p+1),R=E+1+c*(p+1),T=E+1+c*p;f.push(A,M,T),f.push(M,R,T)}this.setIndex(f),this.setAttribute("position",new le(_,3)),this.setAttribute("normal",new le(y,3)),this.setAttribute("uv",new le(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},xi=class i extends Ve{constructor(t=.5,e=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],l=[],c=[],h=[],u=t,d=(e-t)/s,f=new P,_=new mt;for(let y=0;y<=s;y++){for(let m=0;m<=n;m++){let p=r+m/n*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),_.x=(f.x/e+1)/2,_.y=(f.y/e+1)/2,h.push(_.x,_.y)}u+=d}for(let y=0;y<s;y++){let m=y*(n+1);for(let p=0;p<n;p++){let E=p+m,A=E,M=E+n+1,R=E+n+2,T=E+1;a.push(A,M,T),a.push(M,R,T)}}this.setIndex(a),this.setAttribute("position",new le(l,3)),this.setAttribute("normal",new le(c,3)),this.setAttribute("uv",new le(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Si=class i extends Ve{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new P,d=new P,f=[],_=[],y=[],m=[];for(let p=0;p<=n;p++){let E=[],A=p/n,M=o+A*a,R=t*Math.cos(M),T=Math.sqrt(t*t-R*R),g=0;p===0&&o===0?g=.5/e:p===n&&l===Math.PI&&(g=-.5/e);for(let v=0;v<=e;v++){let L=v/e,w=s+L*r;u.x=-T*Math.cos(w),u.y=R,u.z=T*Math.sin(w),_.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),m.push(L+g,1-A),E.push(c++)}h.push(E)}for(let p=0;p<n;p++)for(let E=0;E<e;E++){let A=h[p][E+1],M=h[p][E],R=h[p+1][E],T=h[p+1][E+1];(p!==0||o>0)&&f.push(A,M,T),(p!==n-1||l<Math.PI)&&f.push(M,R,T)}this.setIndex(f),this.setAttribute("position",new le(_,3)),this.setAttribute("normal",new le(y,3)),this.setAttribute("uv",new le(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var rr=class i extends Ve{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new P,f=new P,_=new P;for(let y=0;y<=n;y++){let m=o+y/n*a;for(let p=0;p<=s;p++){let E=p/s*r;f.x=(t+e*Math.cos(m))*Math.cos(E),f.y=(t+e*Math.cos(m))*Math.sin(E),f.z=e*Math.sin(m),c.push(f.x,f.y,f.z),d.x=t*Math.cos(E),d.y=t*Math.sin(E),_.subVectors(f,d).normalize(),h.push(_.x,_.y,_.z),u.push(p/s),u.push(y/n)}}for(let y=1;y<=n;y++)for(let m=1;m<=s;m++){let p=(s+1)*y+m-1,E=(s+1)*(y-1)+m-1,A=(s+1)*(y-1)+m,M=(s+1)*y+m;l.push(p,E,M),l.push(E,A,M)}this.setIndex(l),this.setAttribute("position",new le(c,3)),this.setAttribute("normal",new le(h,3)),this.setAttribute("uv",new le(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function gs(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(sp(s))s.isRenderTargetTexture?(Gt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(sp(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function rn(i){let t={};for(let e=0;e<i.length;e++){let n=gs(i[e]);for(let s in n)t[s]=n[s]}return t}function sp(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function g_(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function bu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:te.workingColorSpace}var Ti={clone:gs,merge:rn},__=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,x_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,We=class extends ei{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=__,this.fragmentShader=x_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=gs(t.uniforms),this.uniformsGroups=g_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new bt().setHex(s.value);break;case"v2":this.uniforms[n].value=new mt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new P().fromArray(s.value);break;case"v4":this.uniforms[n].value=new _e().fromArray(s.value);break;case"m3":this.uniforms[n].value=new Xt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new ee().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},or=class extends We{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ce=class extends ei{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=So,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Zr=class extends ei{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=So,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Qn,this.combine=al,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ya=class extends ei{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},$a=class extends ei{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function zs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ra(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Pi=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Za=class extends Pi{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Zh,endingEnd:Zh}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Jh:r=t,a=2*e-n;break;case jh:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Jh:o=t,l=2*n-e;break;case jh:o=1,l=n+s[1]-s[0];break;default:o=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,_=(n-e)/(s-e),y=_*_,m=y*_,p=-d*m+2*d*y-d*_,E=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*_+1,A=(-1-f)*m+(1.5+f)*y+.5*_,M=f*m-f*y;for(let R=0;R!==a;++R)r[R]=p*o[h+R]+E*o[c+R]+A*o[l+R]+M*o[u+R];return r}},Ja=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},ja=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Qa=class extends Pi{interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let _=(n-e)/(s-e),y=1-_;for(let m=0;m!==a;++m)r[m]=o[c+m]*y+o[l+m]*_;return r}let d=a*2,f=t-1;for(let _=0;_!==a;++_){let y=o[c+_],m=o[l+_],p=f*d+_*2,E=u[p],A=u[p+1],M=t*d+_*2,R=h[M],T=h[M+1],g=E_(n,e,E,R,s);r[_]=Jp(g,y,A,T,m)}return r}};function Jp(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function S_(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function E_(i,t,e,n,s){let r=(i-t)/(s-t);for(let o=0;o<8;o++){let a=Jp(r,t,e,n,s)-i;if(Math.abs(a)<1e-10)break;let l=S_(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var bn=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=zs(e,this.TimeBufferType),this.values=zs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:zs(t.times,Array),values:zs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Ra(t.settings)&&(n.settings={inTangents:zs(t.settings.inTangents,Array),outTangents:zs(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ja(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ja(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Za(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Qa(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Fr:e=this.InterpolantFactoryMethodDiscrete;break;case Ha:e=this.InterpolantFactoryMethodLinear;break;case Oa:e=this.InterpolantFactoryMethodSmooth;break;case $h:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Gt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fr;case this.InterpolantFactoryMethodLinear:return Ha;case this.InterpolantFactoryMethodSmooth:return Oa;case this.InterpolantFactoryMethodBezier:return $h}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Ra(this.settings)&&(rp(this.settings.inTangents,t),rp(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Ra(this.settings)&&(op(this.settings.inTangents,t),op(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(kt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(kt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){kt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){kt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(s!==void 0&&Og(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){kt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Oa,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(s)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let _=0;_!==n;++_){let y=e[u+_];if(y!==e[d+_]||y!==e[f+_]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)e[d+f]=e[u+f]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Ra(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function rp(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function op(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}bn.prototype.ValueTypeName="";bn.prototype.TimeBufferType=Float32Array;bn.prototype.ValueBufferType=Float32Array;bn.prototype.DefaultInterpolation=Ha;var Ni=class extends bn{constructor(t,e,n){super(t,e,n)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Fr;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var tl=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};tl.prototype.ValueTypeName="color";var el=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};el.prototype.ValueTypeName="number";var nl=class extends Pi{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-e)/(s-e),c=t*a;for(let h=c+a;c!==h;c+=4)Mn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Jr=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new nl(this.times,this.values,this.getValueSize(),t)}};Jr.prototype.ValueTypeName="quaternion";Jr.prototype.InterpolantFactoryMethodSmooth=void 0;var Li=class extends bn{constructor(t,e,n){super(t,e,n)}};Li.prototype.ValueTypeName="string";Li.prototype.ValueBufferType=Array;Li.prototype.DefaultInterpolation=Fr;Li.prototype.InterpolantFactoryMethodLinear=void 0;Li.prototype.InterpolantFactoryMethodSmooth=void 0;var il=class extends bn{constructor(t,e,n,s){super(t,e,n,s)}};il.prototype.ValueTypeName="vector";var sl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],_=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},jp=new sl,rl=class{constructor(t){this.manager=t!==void 0?t:jp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};rl.DEFAULT_MATERIAL_NAME="__DEFAULT";var ar=class extends Ke{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new bt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},jr=class extends ar{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.groundColor=new bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Yh=new ee,ap=new P,lp=new P,Qr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mt(512,512),this.mapType=pn,this.map=null,this.mapPass=null,this.matrix=new ee,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Oi,this._frameExtents=new mt(1,1),this._viewportCount=1,this._viewports=[new _e(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;ap.setFromMatrixPosition(t.matrixWorld),e.position.copy(ap),lp.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(lp),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Yh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Yh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ys||t.reversedDepth?e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):e.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),e.multiply(Yh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},wa=new P,Ca=new Mn,$n=new P,to=class extends Ke{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ee,this.projectionMatrix=new ee,this.projectionMatrixInverse=new ee,this.coordinateSystem=wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(wa,Ca,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Ca,$n.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(wa,Ca,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(wa,Ca,$n.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},wi=new P,cp=new mt,hp=new mt,en=class extends to{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Zs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Ur*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Zs*2*Math.atan(Math.tan(Ur*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){wi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(wi.x,wi.y).multiplyScalar(-t/wi.z),wi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(wi.x,wi.y).multiplyScalar(-t/wi.z)}getViewSize(t,e){return this.getViewBounds(t,cp,hp),e.subVectors(hp,cp)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Ur*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Qh=class extends Qr{constructor(){super(new en(90,1,.5,500)),this.isPointLightShadow=!0}},Ui=class extends ar{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Qh}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Ei=class extends to{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},tu=class extends Qr{constructor(){super(new Ei(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},eo=class extends ar{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ke.DEFAULT_UP),this.updateMatrix(),this.target=new Ke,this.shadow=new tu}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Vs=-90,Ws=1,lr=class extends Ke{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new en(Vs,Ws,t,e);s.layers=this.layers,this.add(s);let r=new en(Vs,Ws,t,e);r.layers=this.layers,this.add(r);let o=new en(Vs,Ws,t,e);o.layers=this.layers,this.add(o);let a=new en(Vs,Ws,t,e);a.layers=this.layers,this.add(a);let l=new en(Vs,Ws,t,e);l.layers=this.layers,this.add(l);let c=new en(Vs,Ws,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===wn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ys)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,f),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},ol=class extends en{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},cs=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=y_.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function y_(){this._document.hidden===!1&&this.reset()}var Au="\\[\\]\\.:\\/",v_=new RegExp("["+Au+"]","g"),Ru="[^"+Au+"]",T_="[^"+Au.replace("\\.","")+"]",M_=/((?:WC+[\/:])*)/.source.replace("WC",Ru),b_=/(WCOD+)?/.source.replace("WCOD",T_),A_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ru),R_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ru),w_=new RegExp("^"+M_+b_+A_+R_+"$"),C_=["material","materials","bones","map"],Ia=["__proto__","constructor","prototype"],eu=class{constructor(t,e,n){let s=n||ye.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ye=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(v_,"")}static parseTrackName(t){let e=w_.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);C_.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=n(a.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Gt("PropertyBinding: No target node found for track: "+this.path+".");return}if(Ia.includes(n)||Ia.includes(e.objectIndex)||Ia.includes(s)||Ia.includes(r)){kt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){kt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){kt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){kt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){kt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){kt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){kt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[s];if(o===void 0){let c=e.nodeName;kt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){kt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){kt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ye.Composite=eu;ye.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ye.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ye.prototype.GetterByBindingType=[ye.prototype._getValue_direct,ye.prototype._getValue_array,ye.prototype._getValue_arrayElement,ye.prototype._getValue_toArray];ye.prototype.SetterByBindingTypeAndVersioning=[[ye.prototype._setValue_direct,ye.prototype._setValue_direct_setNeedsUpdate,ye.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_array,ye.prototype._setValue_array_setNeedsUpdate,ye.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_arrayElement,ye.prototype._setValue_arrayElement_setNeedsUpdate,ye.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ye.prototype._setValue_fromArray,ye.prototype._setValue_fromArray_setNeedsUpdate,ye.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var DO=new Float32Array(1);var up=new ee,no=class{constructor(t,e,n=0,s=1/0){this.ray=new os(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new js,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):kt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return up.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(up),this}intersectObject(t,e=!0,n=[]){return nu(t,this,n,e),n.sort(dp),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)nu(t[s],this,n,e);return n.sort(dp),n}};function dp(i,t){return i.distance-t.distance}function nu(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)nu(r[o],t,e,!0)}}var Di=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=$t(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos($t(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var iu=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};var io=class extends kn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function wu(i,t,e,n){let s=I_(n);switch(e){case mu:return i*t;case dl:return i*t/s.components*s.byteLength;case fl:return i*t/s.components*s.byteLength;case Hi:return i*t*2/s.components*s.byteLength;case pl:return i*t*2/s.components*s.byteLength;case gu:return i*t*3/s.components*s.byteLength;case Gn:return i*t*4/s.components*s.byteLength;case ml:return i*t*4/s.components*s.byteLength;case fo:case po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case mo:case go:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case _l:case Sl:return Math.max(i,16)*Math.max(t,8)/4;case gl:case xl:return Math.max(i,8)*Math.max(t,8)/2;case El:case yl:case Tl:case Ml:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case vl:case _o:case bl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Al:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Rl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case wl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Cl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Il:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ol:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Pl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Nl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ll:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Ul:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Dl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Fl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case kl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Bl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Gl:case Hl:case zl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Vl:case Wl:return Math.ceil(i/4)*Math.ceil(t/4)*8;case xo:case Xl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function I_(i){switch(i){case pn:case uu:return{byteLength:1,components:1};case ur:case du:case Fe:return{byteLength:2,components:1};case hl:case ul:return{byteLength:2,components:4};case Bn:case cl:case fn:return{byteLength:4,components:1};case fu:case pu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Gt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Em(){let i=null,t=!1,e=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),e(r,o)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function U_(i){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=i.HALF_FLOAT;else if(h instanceof Uint16Array)_=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=i.SHORT;else if(h instanceof Uint32Array)_=i.UNSIGNED_INT;else if(h instanceof Int32Array)_=i.INT;else if(h instanceof Int8Array)_=i.BYTE;else if(h instanceof Uint8Array)_=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let _=1;_<d.length;_++){let y=d[f],m=d[_];m.start<=y.start+y.count+1?y.count=Math.max(y.count,m.start+m.count-y.start):(++f,d[f]=m)}d.length=f+1;for(let _=0,y=d.length;_<y;_++){let m=d[_];i.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var D_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,F_=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,k_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,B_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,G_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,H_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,z_=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,V_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,W_=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,X_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,K_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,q_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Y_=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,$_=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Z_=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,J_=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,j_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Q_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,tx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ex=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,nx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,ix=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,sx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,rx=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ox=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,ax=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,lx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,cx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,hx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ux="gl_FragColor = linearToOutputTexel( gl_FragColor );",dx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,px=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,mx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,gx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_x=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,xx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Sx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ex=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,vx=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Tx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Mx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,bx=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ax=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Rx=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,wx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Cx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ix=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ox=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Px=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Nx=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,Lx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ux=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Dx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fx=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,kx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Bx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Hx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,zx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Xx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,qx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,$x=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Zx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Jx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,jx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Qx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,tS=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,eS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iS=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,sS=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,rS=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,oS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,aS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,lS=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,cS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,hS=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,uS=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,dS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fS=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,pS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,mS=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,gS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_S=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xS=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,SS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ES=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,yS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vS=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,TS=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,MS=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,bS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,AS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,RS=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,wS=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,CS=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,IS=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,OS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,PS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,NS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,LS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,US=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,DS=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,FS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,kS=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,BS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,GS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,HS=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,zS=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,VS=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,WS=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,XS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,KS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qS=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,YS=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$S=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ZS=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,JS=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,jS=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,QS=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,tE=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,eE=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,nE=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,iE=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,sE=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,rE=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,oE=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,aE=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,lE=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cE=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,hE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,uE=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,dE=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,fE=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,pE=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,jt={alphahash_fragment:D_,alphahash_pars_fragment:F_,alphamap_fragment:k_,alphamap_pars_fragment:B_,alphatest_fragment:G_,alphatest_pars_fragment:H_,aomap_fragment:z_,aomap_pars_fragment:V_,batching_pars_vertex:W_,batching_vertex:X_,begin_vertex:K_,beginnormal_vertex:q_,bsdfs:Y_,iridescence_fragment:$_,bumpmap_pars_fragment:Z_,clipping_planes_fragment:J_,clipping_planes_pars_fragment:j_,clipping_planes_pars_vertex:Q_,clipping_planes_vertex:tx,color_fragment:ex,color_pars_fragment:nx,color_pars_vertex:ix,color_vertex:sx,common:rx,defaultnormal_vertex:ox,displacementmap_pars_vertex:ax,displacementmap_vertex:lx,emissivemap_fragment:cx,emissivemap_pars_fragment:hx,colorspace_fragment:ux,colorspace_pars_fragment:dx,envmap_fragment:fx,envmap_common_pars_fragment:px,envmap_pars_fragment:mx,envmap_pars_vertex:gx,envmap_physical_pars_fragment:Rx,envmap_vertex:_x,fog_vertex:xx,fog_pars_vertex:Sx,fog_fragment:Ex,fog_pars_fragment:yx,gradientmap_pars_fragment:vx,lightmap_pars_fragment:Tx,lights_lambert_fragment:Mx,lights_lambert_pars_fragment:bx,lights_pars_begin:Ax,lights_toon_fragment:wx,lights_toon_pars_fragment:Cx,lights_phong_fragment:Ix,lights_phong_pars_fragment:Ox,lights_physical_fragment:Px,lights_physical_pars_fragment:Nx,lights_fragment_begin:Lx,lights_fragment_maps:Ux,lights_fragment_end:Dx,lightprobes_pars_fragment:Fx,logdepthbuf_fragment:kx,logdepthbuf_pars_fragment:Bx,logdepthbuf_pars_vertex:Gx,logdepthbuf_vertex:Hx,map_fragment:zx,map_pars_fragment:Vx,map_particle_fragment:Wx,map_particle_pars_fragment:Xx,metalnessmap_fragment:Kx,metalnessmap_pars_fragment:qx,morphinstance_vertex:Yx,morphcolor_vertex:$x,morphnormal_vertex:Zx,morphtarget_pars_vertex:Jx,morphtarget_vertex:jx,normal_fragment_begin:Qx,normal_fragment_maps:tS,normal_pars_fragment:eS,normal_pars_vertex:nS,normal_vertex:iS,normalmap_pars_fragment:sS,clearcoat_normal_fragment_begin:rS,clearcoat_normal_fragment_maps:oS,clearcoat_pars_fragment:aS,iridescence_pars_fragment:lS,opaque_fragment:cS,packing:hS,premultiplied_alpha_fragment:uS,project_vertex:dS,dithering_fragment:fS,dithering_pars_fragment:pS,roughnessmap_fragment:mS,roughnessmap_pars_fragment:gS,shadowmap_pars_fragment:_S,shadowmap_pars_vertex:xS,shadowmap_vertex:SS,shadowmask_pars_fragment:ES,skinbase_vertex:yS,skinning_pars_vertex:vS,skinning_vertex:TS,skinnormal_vertex:MS,specularmap_fragment:bS,specularmap_pars_fragment:AS,tonemapping_fragment:RS,tonemapping_pars_fragment:wS,transmission_fragment:CS,transmission_pars_fragment:IS,uv_pars_fragment:OS,uv_pars_vertex:PS,uv_vertex:NS,worldpos_vertex:LS,background_vert:US,background_frag:DS,backgroundCube_vert:FS,backgroundCube_frag:kS,cube_vert:BS,cube_frag:GS,depth_vert:HS,depth_frag:zS,distance_vert:VS,distance_frag:WS,equirect_vert:XS,equirect_frag:KS,linedashed_vert:qS,linedashed_frag:YS,meshbasic_vert:$S,meshbasic_frag:ZS,meshlambert_vert:JS,meshlambert_frag:jS,meshmatcap_vert:QS,meshmatcap_frag:tE,meshnormal_vert:eE,meshnormal_frag:nE,meshphong_vert:iE,meshphong_frag:sE,meshphysical_vert:rE,meshphysical_frag:oE,meshtoon_vert:aE,meshtoon_frag:lE,points_vert:cE,points_frag:hE,shadow_vert:uE,shadow_frag:dE,sprite_vert:fE,sprite_frag:pE},To=class extends Oe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Xr(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ue(5,5,5),r=new We({name:"CubemapFromEquirect",uniforms:gs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:qe,blending:yi});r.uniforms.tEquirect.value=e;let o=new Nt(s,r),a=e.minFilter;return e.minFilter===ps&&(e.minFilter=un),new lr(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},$l=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new lr(1,10,null),this._boxMesh=new Nt(new Ue(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===vi||t.mapping===Gi?(this._cubemapMaterial===null&&(this._cubemapMaterial=tm(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Qp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=tm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Qp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Zl(i,t,e){return new To(i,{minFilter:ps,generateMipmaps:t,type:Fe,colorSpace:kr,depthBuffer:e})}function pr(i,t,e){return new We({name:i,uniforms:t,vertexShader:jt.cube_vert,fragmentShader:e,side:qe,blending:yi,depthTest:!1,depthWrite:!1})}function Qp(i){return pr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function tm(i){return pr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var mE=256,em=256,gE=512,Ou=class{constructor(t){this._cubeMapGenerator=new $l(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(Eo(6/r),16),mE),a=Math.min(2*o,em),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==o&&(n.dispose(),n=null),n===null&&(n=Zl(o,!1,!1),n.texture.minFilter=un);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=_E());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===vi||t.mapping===Gi?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(Eo(s),em),gE);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Zl(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function _E(){return pr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var vt={common:{diffuse:{value:new bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},envMapRotation:{value:new Xt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new bt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new bt(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},oi={basic:{uniforms:rn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:jt.meshbasic_vert,fragmentShader:jt.meshbasic_frag},lambert:{uniforms:rn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new bt(0)},envMapIntensity:{value:1}}]),vertexShader:jt.meshlambert_vert,fragmentShader:jt.meshlambert_frag},phong:{uniforms:rn([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new bt(0)},specular:{value:new bt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:jt.meshphong_vert,fragmentShader:jt.meshphong_frag},standard:{uniforms:rn([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag},toon:{uniforms:rn([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new bt(0)}}]),vertexShader:jt.meshtoon_vert,fragmentShader:jt.meshtoon_frag},matcap:{uniforms:rn([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:jt.meshmatcap_vert,fragmentShader:jt.meshmatcap_frag},points:{uniforms:rn([vt.points,vt.fog]),vertexShader:jt.points_vert,fragmentShader:jt.points_frag},dashed:{uniforms:rn([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:jt.linedashed_vert,fragmentShader:jt.linedashed_frag},depth:{uniforms:rn([vt.common,vt.displacementmap]),vertexShader:jt.depth_vert,fragmentShader:jt.depth_frag},normal:{uniforms:rn([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:jt.meshnormal_vert,fragmentShader:jt.meshnormal_frag},sprite:{uniforms:rn([vt.sprite,vt.fog]),vertexShader:jt.sprite_vert,fragmentShader:jt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:jt.background_vert,fragmentShader:jt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Xt}},vertexShader:jt.backgroundCube_vert,fragmentShader:jt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:jt.cube_vert,fragmentShader:jt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:jt.equirect_vert,fragmentShader:jt.equirect_frag},distance:{uniforms:rn([vt.common,vt.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:jt.distance_vert,fragmentShader:jt.distance_frag},shadow:{uniforms:rn([vt.lights,vt.fog,{color:{value:new bt(0)},opacity:{value:1}}]),vertexShader:jt.shadow_vert,fragmentShader:jt.shadow_frag}};oi.physical={uniforms:rn([oi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Xt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new bt(0)},specularColor:{value:new bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:jt.meshphysical_vert,fragmentShader:jt.meshphysical_frag};var ql={r:0,b:0,g:0},xE=new ee,ym=new Xt;ym.set(-1,0,0,0,1,0,0,0,1);function SE(i,t,e,n,s,r){let o=new bt(0),a=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,_=null;function y(R){let T=R.isScene===!0?R.background:null;if(T&&T.isTexture){let g=T.mapping;(g===vi||g===Gi||g===ho||g===uo)&&R.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=m(R):T=t.get(T)}return T}function m(R){let T=R.background,g=f.get(R);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},f.set(R,g));let v=R.backgroundBlurriness;if(g.texture!==T||g.version!==T.pmremVersion||g.blurriness!==v){let L=T.image;if(!(L&&(T.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;_===null&&(_=new Ou(i)),g.renderTarget=_.fromTexture(T,v,g.renderTarget),g.texture!==T&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),T.addEventListener("dispose",g.onTextureDispose),g.texture=T),g.version=T.pmremVersion,g.blurriness=v}return g.renderTarget.texture}function p(R){let T=!1,g=y(R);g===null?A(o,a):g&&g.isColor&&(A(g,1),T=!0);let v=i.xr.getEnvironmentBlendMode();v==="additive"?e.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||T)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function E(R,T){let g=y(T);g&&g.isCubeTexture?(c===void 0&&(c=new Nt(new Ue(1,1,1),new We({name:"BackgroundCubeMaterial",uniforms:gs(oi.backgroundCube.uniforms),vertexShader:oi.backgroundCube.vertexShader,fragmentShader:oi.backgroundCube.fragmentShader,side:qe,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,L,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(xE.makeRotationFromEuler(T.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(ym),c.material.toneMapped=te.getTransfer(g.colorSpace)!==oe,(h!==g||u!==g.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=g,u=g.version,d=i.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new Nt(new sn(2,2),new We({name:"BackgroundMaterial",uniforms:gs(oi.background.uniforms),vertexShader:oi.background.vertexShader,fragmentShader:oi.background.fragmentShader,side:Bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=te.getTransfer(g.colorSpace)!==oe,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||u!==g.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=g,u=g.version,d=i.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null))}function A(R,T){R.getRGB(ql,bu(i)),e.buffers.color.setClear(ql.r,ql.g,ql.b,T,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return o},setClearColor:function(R,T=1){o.set(R),a=T,A(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(R){a=R,A(o,a)},render:p,addToRenderList:E,dispose:M}}function EE(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function a(k,B,C,N,W){let J=!1,V=u(k,N,C,B);r!==V&&(r=V,c(r.object)),J=f(k,N,C,W),J&&_(k,N,C,W),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,M(k,B,C,N),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function l(){return i.createVertexArray()}function c(k){return i.bindVertexArray(k)}function h(k){return i.deleteVertexArray(k)}function u(k,B,C,N){let W=N.wireframe===!0,J=n[B.id];J===void 0&&(J={},n[B.id]=J);let V=k.isInstancedMesh===!0?k.id:0,et=J[V];et===void 0&&(et={},J[V]=et);let Y=et[C.id];Y===void 0&&(Y={},et[C.id]=Y);let Q=Y[W];return Q===void 0&&(Q=d(l()),Y[W]=Q),Q}function d(k){let B=[],C=[],N=[];for(let W=0;W<e;W++)B[W]=0,C[W]=0,N[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:C,attributeDivisors:N,object:k,attributes:{},index:null}}function f(k,B,C,N){let W=r.attributes,J=B.attributes,V=0,et=C.getAttributes();for(let Y in et)if(et[Y].location>=0){let Et=W[Y],ot=J[Y];if(ot===void 0&&(Y==="instanceMatrix"&&k.instanceMatrix&&(ot=k.instanceMatrix),Y==="instanceColor"&&k.instanceColor&&(ot=k.instanceColor)),Et===void 0||Et.attribute!==ot||ot&&Et.data!==ot.data)return!0;V++}return r.attributesNum!==V||r.index!==N}function _(k,B,C,N){let W={},J=B.attributes,V=0,et=C.getAttributes();for(let Y in et)if(et[Y].location>=0){let Et=J[Y];Et===void 0&&(Y==="instanceMatrix"&&k.instanceMatrix&&(Et=k.instanceMatrix),Y==="instanceColor"&&k.instanceColor&&(Et=k.instanceColor));let ot={};ot.attribute=Et,Et&&Et.data&&(ot.data=Et.data),W[Y]=ot,V++}r.attributes=W,r.attributesNum=V,r.index=N}function y(){let k=r.newAttributes;for(let B=0,C=k.length;B<C;B++)k[B]=0}function m(k){p(k,0)}function p(k,B){let C=r.newAttributes,N=r.enabledAttributes,W=r.attributeDivisors;C[k]=1,N[k]===0&&(i.enableVertexAttribArray(k),N[k]=1),W[k]!==B&&(i.vertexAttribDivisor(k,B),W[k]=B)}function E(){let k=r.newAttributes,B=r.enabledAttributes;for(let C=0,N=B.length;C<N;C++)B[C]!==k[C]&&(i.disableVertexAttribArray(C),B[C]=0)}function A(k,B,C,N,W,J,V){V===!0?i.vertexAttribIPointer(k,B,C,W,J):i.vertexAttribPointer(k,B,C,N,W,J)}function M(k,B,C,N){y();let W=N.attributes,J=C.getAttributes(),V=B.defaultAttributeValues;for(let et in J){let Y=J[et];if(Y.location>=0){let Q=W[et];if(Q===void 0&&(et==="instanceMatrix"&&k.instanceMatrix&&(Q=k.instanceMatrix),et==="instanceColor"&&k.instanceColor&&(Q=k.instanceColor)),Q!==void 0){let Et=Q.normalized,ot=Q.itemSize,Zt=t.get(Q);if(Zt===void 0)continue;let K=Zt.buffer,rt=Zt.type,lt=Zt.bytesPerElement,Pt=rt===i.INT||rt===i.UNSIGNED_INT||Q.gpuType===cl;if(Q.isInterleavedBufferAttribute){let _t=Q.data,Wt=_t.isInterleavedBuffer===!0?_t.stride:_t.itemSize,Te=Q.offset;if(_t.isInstancedInterleavedBuffer||_t.isInstancedBufferAttribute){for(let Dt=0;Dt<Y.locationSize;Dt++)p(Y.location+Dt,_t.meshPerAttribute);k.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=_t.meshPerAttribute*_t.count)}else for(let Dt=0;Dt<Y.locationSize;Dt++)m(Y.location+Dt);i.bindBuffer(i.ARRAY_BUFFER,K);for(let Dt=0;Dt<Y.locationSize;Dt++)A(Y.location+Dt,ot/Y.locationSize,rt,Et,Wt*lt,(Te+ot/Y.locationSize*Dt)*lt,Pt)}else{if(Q.isInstancedBufferAttribute){for(let _t=0;_t<Y.locationSize;_t++)p(Y.location+_t,Q.meshPerAttribute);k.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let _t=0;_t<Y.locationSize;_t++)m(Y.location+_t);i.bindBuffer(i.ARRAY_BUFFER,K);for(let _t=0;_t<Y.locationSize;_t++)A(Y.location+_t,ot/Y.locationSize,rt,Et,ot*lt,ot/Y.locationSize*_t*lt,Pt)}}else if(V!==void 0){let Et=V[et];if(Et!==void 0)switch(Et.length){case 2:i.vertexAttrib2fv(Y.location,Et);break;case 3:i.vertexAttrib3fv(Y.location,Et);break;case 4:i.vertexAttrib4fv(Y.location,Et);break;default:i.vertexAttrib1fv(Y.location,Et)}}}}E()}function R(){L();for(let k in n){let B=n[k];for(let C in B){let N=B[C];for(let W in N){let J=N[W];for(let V in J)h(J[V].object),delete J[V];delete N[W]}}delete n[k]}}function T(k){if(n[k.id]===void 0)return;let B=n[k.id];for(let C in B){let N=B[C];for(let W in N){let J=N[W];for(let V in J)h(J[V].object),delete J[V];delete N[W]}}delete n[k.id]}function g(k){for(let B in n){let C=n[B];for(let N in C){let W=C[N];if(W[k.id]===void 0)continue;let J=W[k.id];for(let V in J)h(J[V].object),delete J[V];delete W[k.id]}}}function v(k){for(let B in n){let C=n[B],N=k.isInstancedMesh===!0?k.id:0,W=C[N];if(W!==void 0){for(let J in W){let V=W[J];for(let et in V)h(V[et].object),delete V[et];delete W[J]}delete C[N],Object.keys(C).length===0&&delete n[B]}}}function L(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:w,dispose:R,releaseStatesOfGeometry:T,releaseStatesOfObject:v,releaseStatesOfProgram:g,initAttributes:y,enableAttribute:m,disableUnusedAttributes:E}}function yE(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function o(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function vE(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let g=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(g){return!(g!==Gn&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(g){let v=g===Fe&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(g!==pn&&g!==fn&&!v&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Gt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&Gt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&Gt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),E=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),A=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),T=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:E,maxVaryings:A,maxFragmentUniforms:M,maxSamples:R,samples:T}}function TE(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Tn,a=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||s;return s=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,f){let _=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,p=i.get(u);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{let E=r?0:n,A=E*4,M=p.clippingState||null;l.value=M,M=h(_,d,A,f);for(let R=0;R!==A;++R)M[R]=e[R];p.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=E}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,f,_){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,_!==!0||m===null){let p=f+y*4,E=d.matrixWorldInverse;a.getNormalMatrix(E),(m===null||m.length<p)&&(m=new Float32Array(p));for(let A=0,M=f;A!==y;++A,M+=4)o.copy(u[A]).applyMatrix4(E,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}var nm=256,ME=3,bE=20,vm=256,Tm=16,AE=3,RE=new P,wE=new bt,fr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new $l(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:o=256,position:a=RE}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,_=l.autoClearStencil,y=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(t.background=l.getClearColor(wE));let m=new lr(n,s,h);return m.position.copy(a),m.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=_,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(nm,Eo(t))}_fromTexture(t,e){t.mapping===vi||t.mapping===Gi?this._setSize(t.image.length===0?nm:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Zl(t,!1,!1),n=Math.log2(t)-ME;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Zl(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=CE(),this._integrationMaterial=IE());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Tm);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-AE)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(vm*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=OE());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function CE(){return pr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${vm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function IE(){return pr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Tm}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function OE(){return pr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${bE}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function PE(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===ho||f===uo)if(t.has(d)){let _=t.get(d).texture;return a(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let y=new To(_.height);return y.fromEquirectangularTexture(i,d),t.set(d,y),d.addEventListener("dispose",c),a(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,_=f===ho||f===uo,y=f===vi||f===Gi;if(_||y){let m=e.get(d),p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new fr(i)),m=_?n.fromEquirectangular(d,m):n.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),m.texture;if(m!==void 0)return m.texture;{let E=d.image;return _&&E&&E.height>0||y&&E&&l(E)?(n===null&&(n=new fr(i)),m=_?n.fromEquirectangular(d):n.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,e.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===ho?d.mapping=vi:f===uo&&(d.mapping=Gi),d}function l(d){let f=0,_=6;for(let y=0;y<_;y++)d[y]!==void 0&&f++;return f===_}function c(d){let f=d.target;f.removeEventListener("dispose",c);let _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function NE(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Jn("WebGLRenderer: "+n+" extension not supported."),s}}}function LE(i,t,e,n){let s={},r=new WeakMap,o=new FinalizationRegistry(_=>delete s[_]);function a(_){l(_.target)}function l(_){_.index!==null&&t.remove(_.index);for(let m in _.attributes)t.remove(_.attributes[m]);_.removeEventListener("dispose",a),delete s[_.id],o.unregister(_);let y=r.get(_);y&&(t.remove(y),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,e.memory.geometries--}function c(_,y){return s[y.id]!==void 0||(y.addEventListener("dispose",a),s[y.id]=new WeakRef(y),o.register(y,y.id,y),e.memory.geometries++),y}function h(_){let y=_.attributes;for(let m in y)t.update(y[m],i.ARRAY_BUFFER)}function u(_){let y=_.index,m=_.attributes.position,p=0;if(m===void 0)return;let E=y!==null?y.count:m.count-1,A=m.count>=65535?nr:er,M=new A(Math.ceil(E/3)*6,1),R=M.array;if(y!==null){let g=y.array;p=y.version;for(let v=0,L=0;v<E;v+=3){let w=g[v+0],k=g[v+1],B=g[v+2];R[L++]=w,R[L++]=k,R[L++]=k,R[L++]=B,R[L++]=B,R[L++]=w}}else{p=m.version;for(let g=0,v=0;g<E;g+=3){let L=g+0,w=g+1,k=g+2;R[v++]=L,R[v++]=w,R[v++]=w,R[v++]=k,R[v++]=k,R[v++]=L}}M.version=p;let T=r.get(_);T&&t.remove(T),r.set(_,M)}function d(_){let y=r.get(_);if(y){let m=_.index;m!==null&&y.version<m.version&&u(_)}else u(_);return r.get(_)}function f(){for(let _ in s){let y=s[_].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function UE(i,t,e){let n;function s(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*o),e.update(d,n,1)}function c(u,d,f){f!==0&&(i.drawElementsInstanced(n,d,r,u*o,f),e.update(d,n,f))}function h(u,d,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let y=0;for(let m=0;m<f;m++)y+=d[m];e.update(y,n,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function DE(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:kt("WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function FE(i,t,e){let n=new WeakMap,s=new _e;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let L=function(){g.dispose(),n.delete(a),a.removeEventListener("dispose",L)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],E=a.morphAttributes.color||[],A=0;f===!0&&(A=1),_===!0&&(A=2),y===!0&&(A=3);let M=a.attributes.position.count*A,R=1;M>t.maxTextureSize&&(R=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);let T=new Float32Array(M*R*4*u),g=new zr(T,M,R,u);g.type=fn,g.needsUpdate=!0;let v=A*4;for(let w=0;w<u;w++){let k=m[w],B=p[w],C=E[w],N=M*R*4*w;for(let W=0;W<k.count;W++){let J=W*v;f===!0&&(s.fromBufferAttribute(k,W),T[N+J+0]=s.x,T[N+J+1]=s.y,T[N+J+2]=s.z,T[N+J+3]=0),_===!0&&(s.fromBufferAttribute(B,W),T[N+J+4]=s.x,T[N+J+5]=s.y,T[N+J+6]=s.z,T[N+J+7]=0),y===!0&&(s.fromBufferAttribute(C,W),T[N+J+8]=s.x,T[N+J+9]=s.y,T[N+J+10]=s.z,T[N+J+11]=C.itemSize===4?s.w:1)}}d={count:u,texture:g,size:new mt(M,R)},n.set(a,d),a.addEventListener("dispose",L)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let _=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function kE(i,t,e,n,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var BE={[so]:"LINEAR_TONE_MAPPING",[ro]:"REINHARD_TONE_MAPPING",[oo]:"CINEON_TONE_MAPPING",[fs]:"ACES_FILMIC_TONE_MAPPING",[lo]:"AGX_TONE_MAPPING",[co]:"NEUTRAL_TONE_MAPPING",[ao]:"CUSTOM_TONE_MAPPING"};function GE(i,t,e,n,s,r){let o=new Oe(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Ve;h.setAttribute("position",new le([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new le([0,2,0,0,2,0],2));let u=new or({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Nt(h,u),f=new Ei(-1,1,1,-1,0,1),_=null,y=null,m=!1,p,E=null,A=[],M=!1,R=performance.now();this.setSize=function(T,g){o.setSize(T,g),a!==null&&a.setSize(T,g),l!==null&&l.setSize(T,g);for(let v=0;v<A.length;v++){let L=A[v];L.setSize&&L.setSize(T,g)}},this.setEffects=function(T){A=T,M=A.length>0&&A[0].isRenderPass===!0;let g=o.width,v=o.height;A.length>0&&a===null&&(a=new Oe(g,v,{type:Fe,depthBuffer:!1,stencilBuffer:!1}),l=new Oe(g,v,{type:Fe,depthBuffer:!1,stencilBuffer:!1}));let L=s===!0&&A.some(w=>w.needsDepthTexture===!0);L!==(o.depthTexture!==null)&&(L===!0&&c===null&&(c=new _i(g,v),r===!0&&(c.format=si,c.type=ms)),o.dispose(),o.depthTexture=L?c:null,o.resolveDepthBuffer=L,o.storeMultisampledDepthBuffer=L);for(let w=0;w<A.length;w++){let k=A[w];k.setSize&&k.setSize(g,v),L&&k.needsDepthTexture===!0&&k.setDepthTexture&&k.setDepthTexture(c)}},this.begin=function(T,g){if(m||T.toneMapping===ii&&A.length===0)return!1;if(E=g,g!==null){let v=g.width,L=g.height;(o.width!==v||o.height!==L)&&this.setSize(v,L)}return M===!1&&T.setRenderTarget(o),p=T.toneMapping,T.toneMapping=ii,!0},this.hasRenderPass=function(){return M},this.end=function(T){T.toneMapping=p,m=!0;let g=performance.now(),v=(g-R)/1e3;R=g;let L=o,w=a;for(let k=0;k<A.length;k++){let B=A[k];B.enabled!==!1&&(B.render(T,w,L,v),B.needsSwap!==!1&&(L=w,w=w===a?l:a))}if(_!==T.outputColorSpace||y!==T.toneMapping){_=T.outputColorSpace,y=T.toneMapping,u.defines={},te.getTransfer(_)===oe&&(u.defines.SRGB_TRANSFER="");let k=BE[y];k&&(u.defines[k]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=L.texture,T.setRenderTarget(E),T.render(d,f),E=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Mm=new dn,bm=new _i(1,1),Am=new qr(1),Rm=new zr,wm=new Wa,Cm=new Xr,im=[],sm=[],rm=new Float32Array(16),om=new Float32Array(9),am=new Float32Array(4);function mr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=im[s];if(r===void 0&&(r=new Float32Array(s),im[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function ke(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Be(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function jl(i,t){let e=sm[t];e===void 0&&(e=new Int32Array(t),sm[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function HE(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function zE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2fv(this.addr,t),Be(e,t)}}function VE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ke(e,t))return;i.uniform3fv(this.addr,t),Be(e,t)}}function WE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4fv(this.addr,t),Be(e,t)}}function XE(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Be(e,t)}else{if(ke(e,n))return;am.set(n),i.uniformMatrix2fv(this.addr,!1,am),Be(e,n)}}function KE(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Be(e,t)}else{if(ke(e,n))return;om.set(n),i.uniformMatrix3fv(this.addr,!1,om),Be(e,n)}}function qE(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ke(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Be(e,t)}else{if(ke(e,n))return;rm.set(n),i.uniformMatrix4fv(this.addr,!1,rm),Be(e,n)}}function YE(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function $E(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2iv(this.addr,t),Be(e,t)}}function ZE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3iv(this.addr,t),Be(e,t)}}function JE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4iv(this.addr,t),Be(e,t)}}function jE(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function QE(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ke(e,t))return;i.uniform2uiv(this.addr,t),Be(e,t)}}function ty(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ke(e,t))return;i.uniform3uiv(this.addr,t),Be(e,t)}}function ey(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ke(e,t))return;i.uniform4uiv(this.addr,t),Be(e,t)}}function Ql(i){return i.version===0&&(i.compareFunction=Su,i.needsUpdate=!0),i}function ny(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Ql(bm):r=Mm,e.setTexture2D(t||r,s)}function iy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||wm,s)}function sy(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Ql(Am):r=Cm,e.setTextureCube(t||r,s)}function ry(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Rm,s)}function oy(i){switch(i){case 5126:return HE;case 35664:return zE;case 35665:return VE;case 35666:return WE;case 35674:return XE;case 35675:return KE;case 35676:return qE;case 5124:case 35670:return YE;case 35667:case 35671:return $E;case 35668:case 35672:return ZE;case 35669:case 35673:return JE;case 5125:return jE;case 36294:return QE;case 36295:return ty;case 36296:return ey;case 35678:case 36198:case 36298:case 36306:case 35682:return ny;case 35679:case 36299:case 36307:return iy;case 35680:case 36300:case 36308:case 36293:return sy;case 36289:case 36303:case 36311:case 36292:return ry}}function ay(i,t){i.uniform1fv(this.addr,t)}function ly(i,t){let e=mr(t,this.size,2);i.uniform2fv(this.addr,e)}function cy(i,t){let e=mr(t,this.size,3);i.uniform3fv(this.addr,e)}function hy(i,t){let e=mr(t,this.size,4);i.uniform4fv(this.addr,e)}function uy(i,t){let e=mr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function dy(i,t){let e=mr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function fy(i,t){let e=mr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function py(i,t){i.uniform1iv(this.addr,t)}function my(i,t){i.uniform2iv(this.addr,t)}function gy(i,t){i.uniform3iv(this.addr,t)}function _y(i,t){i.uniform4iv(this.addr,t)}function xy(i,t){i.uniform1uiv(this.addr,t)}function Sy(i,t){i.uniform2uiv(this.addr,t)}function Ey(i,t){i.uniform3uiv(this.addr,t)}function yy(i,t){i.uniform4uiv(this.addr,t)}function vy(i,t,e){let n=this.cache,s=t.length,r=jl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=Ql(bm):o=Mm;for(let a=0;a!==s;++a)e.setTexture2D(t[a]||o,r[a])}function Ty(i,t,e){let n=this.cache,s=t.length,r=jl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||wm,r[o])}function My(i,t,e){let n=this.cache,s=t.length,r=jl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=Ql(Am):o=Cm;for(let a=0;a!==s;++a)e.setTextureCube(t[a]||o,r[a])}function by(i,t,e){let n=this.cache,s=t.length,r=jl(e,s);ke(n,r)||(i.uniform1iv(this.addr,r),Be(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Rm,r[o])}function Ay(i){switch(i){case 5126:return ay;case 35664:return ly;case 35665:return cy;case 35666:return hy;case 35674:return uy;case 35675:return dy;case 35676:return fy;case 5124:case 35670:return py;case 35667:case 35671:return my;case 35668:case 35672:return gy;case 35669:case 35673:return _y;case 5125:return xy;case 36294:return Sy;case 36295:return Ey;case 36296:return yy;case 35678:case 36198:case 36298:case 36306:case 35682:return vy;case 35679:case 36299:case 36307:return Ty;case 35680:case 36300:case 36308:case 36293:return My;case 36289:case 36303:case 36311:case 36292:return by}}var Pu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=oy(e.type)}},Nu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ay(e.type)}},Lu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Cu=/(\w+)(\])?(\[|\.)?/g;function lm(i,t){i.seq.push(t),i.map[t.id]=t}function Ry(i,t,e){let n=i.name,s=n.length;for(Cu.lastIndex=0;;){let r=Cu.exec(n),o=Cu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){lm(e,c===void 0?new Pu(a,i,t):new Nu(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Lu(a),lm(e,u)),e=u}}}var dr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);Ry(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function cm(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var wy=37297,Cy=0;function Iy(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var hm=new Xt;function Oy(i){te._getMatrix(hm,te.workingColorSpace,i);let t=`mat3( ${hm.elements.map(e=>e.toFixed(4))} )`;switch(te.getTransfer(i)){case Br:return[t,"LinearTransferOETF"];case oe:return[t,"sRGBTransferOETF"];default:return Gt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function um(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Iy(i.getShaderSource(t),a)}else return r}function Py(i,t){let e=Oy(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Ny={[so]:"Linear",[ro]:"Reinhard",[oo]:"Cineon",[fs]:"ACESFilmic",[lo]:"AgX",[co]:"Neutral",[ao]:"Custom"};function Ly(i,t){let e=Ny[t];return e===void 0?(Gt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Yl=new P;function Uy(){te.getLuminanceCoefficients(Yl);let i=Yl.x.toFixed(4),t=Yl.y.toFixed(4),e=Yl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Dy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(vo).join(`
`)}function Fy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ky(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function vo(i){return i!==""}function dm(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function fm(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var By=/^[ \t]*#include +<([\w\d./]+)>/gm;function Uu(i){return i.replace(By,Gy)}function Gy(i,t){let e=jt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Uu(e)}var Hy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function pm(i){return i.replace(Hy,zy)}function zy(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function mm(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Vy={[hs]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function Wy(i){return Vy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Xy={[Gi]:"ENVMAP_MODE_REFRACTION"};function Ky(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Xy[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var qy={[al]:"ENVMAP_BLENDING_MULTIPLY",[Lp]:"ENVMAP_BLENDING_MIX",[Up]:"ENVMAP_BLENDING_ADD"};function Yy(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":qy[i.combine]||"ENVMAP_BLENDING_NONE"}function $y(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=Wy(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Ky(e),u=Yy(e),d=Dy(e),f=Fy(r),_=s.createProgram(),y,m,p=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vo).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f].filter(vo).join(`
`),m.length>0&&(m+=`
`)):(y=[mm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(vo).join(`
`),m=[mm(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,f,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ii?"#define TONE_MAPPING":"",e.toneMapping!==ii?jt.tonemapping_pars_fragment:"",e.toneMapping!==ii?Ly("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",jt.colorspace_pars_fragment,Py("linearToOutputTexel",e.outputColorSpace),Uy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(vo).join(`
`)),o=Uu(o),o=dm(o,e),o=fm(o,e),a=Uu(a),a=dm(a,e),a=fm(a,e),o=pm(o),a=pm(a),e.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",e.glslVersion===yu?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let E=p+y+o,A=p+m+a,M=cm(s,s.VERTEX_SHADER,E),R=cm(s,s.FRAGMENT_SHADER,A);s.attachShader(_,M),s.attachShader(_,R),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function T(w){if(i.debug.checkShaderErrors){let k=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(M)||"",C=s.getShaderInfoLog(R)||"",N=k.trim(),W=B.trim(),J=C.trim(),V=!0,et=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,M,R);else{let Y=um(s,M,"vertex"),Q=um(s,R,"fragment");kt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+N+`
`+Y+`
`+Q)}else N!==""?Gt("WebGLProgram: Program Info Log:",N):(W===""||J==="")&&(et=!1);et&&(w.diagnostics={runnable:V,programLog:N,vertexShader:{log:W,prefix:y},fragmentShader:{log:J,prefix:m}})}s.deleteShader(M),s.deleteShader(R),g=new dr(s,_),v=ky(s,_)}let g;this.getUniforms=function(){return g===void 0&&T(this),g};let v;this.getAttributes=function(){return v===void 0&&T(this),v};let L=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(_,wy)),L},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Cy++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=R,this}var Zy=0,Du=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Fu(t),e.set(t,n)),n}},Fu=class{constructor(t){this.id=Zy++,this.code=t,this.usedTimes=0}};function Jy(i){return i===Hi||i===_o||i===xo}function jy(i,t,e,n,s,r){let o=new js,a=new Du,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(g){return l.add(g),g===0?"uv":`uv${g}`}function _(g,v,L,w,k,B){let C=w.fog,N=k.geometry,W=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?w.environment:null,J=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,V=t.get(g.envMap||W,J),et=d[g.type],Y=n.precision;g.precision!==null&&(Y=n.getMaxPrecision(g.precision),Y!==g.precision&&Gt("WebGLProgram.getParameters:",g.precision,"not supported, using",Y,"instead."));let Q=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Et=Q!==void 0?Q.length:0,ot=0;N.morphAttributes.position!==void 0&&(ot=1),N.morphAttributes.normal!==void 0&&(ot=2),N.morphAttributes.color!==void 0&&(ot=3);let Zt,K,rt,lt;if(et){let St=oi[et];Zt=St.vertexShader,K=St.fragmentShader}else{Zt=g.vertexShader,K=g.fragmentShader;let St=a.getVertexShaderStage(g),Jt=a.getFragmentShaderStage(g);a.update(g,St,Jt),rt=St.id,lt=Jt.id}let Pt=i.getRenderTarget(),_t=i.state.buffers.depth.getReversed(),Wt=k.isInstancedMesh===!0,Te=k.isBatchedMesh===!0,Dt=!!g.map,re=!!g.matcap,fe=!!V,qt=fe&&V.isPMREMTexture===!0,Pe=!!g.aoMap,Se=!!g.lightMap,on=!!g.bumpMap&&g.wireframe===!1,me=!!g.normalMap,En=!!g.displacementMap,Re=!!g.emissiveMap,Ye=!!g.metalnessMap,an=!!g.roughnessMap,$e=g.anisotropy>0,F=g.clearcoat>0,I=g.diffuseRoughness>0,D=g.dispersion>0,ut=g.retroreflectivity>0,q=g.iridescence>0,Kt=g.sheen>0,yt=g.transmission>0,At=$e&&!!g.anisotropyMap,b=F&&!!g.clearcoatMap,x=F&&!!g.clearcoatNormalMap,G=F&&!!g.clearcoatRoughnessMap,nt=I&&!!g.diffuseRoughnessMap,tt=q&&!!g.iridescenceMap,ct=q&&!!g.iridescenceThicknessMap,dt=Kt&&!!g.sheenColorMap,Z=Kt&&!!g.sheenRoughnessMap,j=!!g.specularMap,ht=!!g.specularColorMap,Rt=!!g.specularIntensityMap,O=yt&&!!g.transmissionMap,$=yt&&!!g.thicknessMap,it=!!g.gradientMap,at=!!g.alphaMap,gt=g.alphaTest>0,xt=!!g.alphaHash,Ht=!!g.extensions,st=ii;g.toneMapped&&(Pt===null||Pt.isXRRenderTarget===!0)&&(st=i.toneMapping);let Yt=qt?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Ot={shaderID:et,shaderType:g.type,shaderName:g.name,vertexShader:Zt,fragmentShader:K,defines:g.defines,customVertexShaderID:rt,customFragmentShaderID:lt,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:Y,batching:Te,batchingColor:Te&&k._colorsTexture!==null,instancing:Wt,instancingColor:Wt&&k.instanceColor!==null,instancingMorph:Wt&&k.morphTexture!==null,outputColorSpace:Pt===null?i.outputColorSpace:Pt.isXRRenderTarget===!0?Pt.texture.colorSpace:te.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Dt,matcap:re,envMap:fe,envMapMode:fe&&V.mapping,envMapPMREM:qt,envMapMaxLod:qt?Yt.length-1:null,envMapSize:qt?Yt[0].width:null,aoMap:Pe,lightMap:Se,bumpMap:on,normalMap:me,displacementMap:En,emissiveMap:Re,normalMapObjectSpace:me&&g.normalMapType===kp,normalMapTangentSpace:me&&g.normalMapType===So,packedNormalMap:me&&g.normalMapType===So&&Jy(g.normalMap.format),metalnessMap:Ye,roughnessMap:an,anisotropy:$e,anisotropyMap:At,clearcoat:F,clearcoatMap:b,clearcoatNormalMap:x,clearcoatRoughnessMap:G,diffuseRoughness:I,diffuseRoughnessMap:nt,dispersion:D,retroreflection:ut,iridescence:q,iridescenceMap:tt,iridescenceThicknessMap:ct,sheen:Kt,sheenColorMap:dt,sheenRoughnessMap:Z,specularMap:j,specularColorMap:ht,specularIntensityMap:Rt,transmission:yt,transmissionMap:O,thicknessMap:$,gradientMap:it,opaque:g.transparent===!1&&g.blending===hr&&g.alphaToCoverage===!1,alphaMap:at,alphaTest:gt,alphaHash:xt,combine:g.combine,mapUv:Dt&&f(g.map.channel),aoMapUv:Pe&&f(g.aoMap.channel),lightMapUv:Se&&f(g.lightMap.channel),bumpMapUv:on&&f(g.bumpMap.channel),normalMapUv:me&&f(g.normalMap.channel),displacementMapUv:En&&f(g.displacementMap.channel),emissiveMapUv:Re&&f(g.emissiveMap.channel),metalnessMapUv:Ye&&f(g.metalnessMap.channel),roughnessMapUv:an&&f(g.roughnessMap.channel),anisotropyMapUv:At&&f(g.anisotropyMap.channel),clearcoatMapUv:b&&f(g.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:nt&&f(g.diffuseRoughnessMap.channel),iridescenceMapUv:tt&&f(g.iridescenceMap.channel),iridescenceThicknessMapUv:ct&&f(g.iridescenceThicknessMap.channel),sheenColorMapUv:dt&&f(g.sheenColorMap.channel),sheenRoughnessMapUv:Z&&f(g.sheenRoughnessMap.channel),specularMapUv:j&&f(g.specularMap.channel),specularColorMapUv:ht&&f(g.specularColorMap.channel),specularIntensityMapUv:Rt&&f(g.specularIntensityMap.channel),transmissionMapUv:O&&f(g.transmissionMap.channel),thicknessMapUv:$&&f(g.thicknessMap.channel),alphaMapUv:at&&f(g.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(me||$e),vertexNormals:!!N.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!N.attributes.uv&&(Dt||at),fog:!!C,useFog:g.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||N.attributes.normal===void 0&&me===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:_t,skinning:k.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:Et,morphTextureStride:ot,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(St=>St.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&L.length>0,shadowMapType:i.shadowMap.type,toneMapping:st,decodeVideoTexture:Dt&&g.map.isVideoTexture===!0&&te.getTransfer(g.map.colorSpace)===oe,decodeVideoTextureEmissive:Re&&g.emissiveMap.isVideoTexture===!0&&te.getTransfer(g.emissiveMap.colorSpace)===oe,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===Cn,flipSided:g.side===qe,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Ht&&g.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&g.extensions.multiDraw===!0||Te)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ot.vertexUv1s=l.has(1),Ot.vertexUv2s=l.has(2),Ot.vertexUv3s=l.has(3),l.clear(),Ot}function y(g){let v=[];if(g.shaderID?v.push(g.shaderID):(v.push(g.customVertexShaderID),v.push(g.customFragmentShaderID)),g.defines!==void 0)for(let L in g.defines)v.push(L),v.push(g.defines[L]);return g.isRawShaderMaterial===!1&&(m(v,g),p(v,g)),v.push(g.customProgramCacheKey),v.join()}function m(g,v){g.push(v.precision),g.push(v.outputColorSpace),g.push(v.envMapMode),g.push(v.envMapPMREM),g.push(v.envMapMaxLod),g.push(v.envMapSize),g.push(v.mapUv),g.push(v.alphaMapUv),g.push(v.lightMapUv),g.push(v.aoMapUv),g.push(v.bumpMapUv),g.push(v.normalMapUv),g.push(v.displacementMapUv),g.push(v.emissiveMapUv),g.push(v.metalnessMapUv),g.push(v.roughnessMapUv),g.push(v.anisotropyMapUv),g.push(v.clearcoatMapUv),g.push(v.clearcoatNormalMapUv),g.push(v.clearcoatRoughnessMapUv),g.push(v.diffuseRoughnessMapUv),g.push(v.iridescenceMapUv),g.push(v.iridescenceThicknessMapUv),g.push(v.sheenColorMapUv),g.push(v.sheenRoughnessMapUv),g.push(v.specularMapUv),g.push(v.specularColorMapUv),g.push(v.specularIntensityMapUv),g.push(v.transmissionMapUv),g.push(v.thicknessMapUv),g.push(v.combine),g.push(v.fogExp2),g.push(v.sizeAttenuation),g.push(v.morphTargetsCount),g.push(v.numSunLights),g.push(v.numDirLights),g.push(v.numPointLights),g.push(v.numSpotLights),g.push(v.numSpotLightMaps),g.push(v.numHemiLights),g.push(v.numRectAreaLights),g.push(v.numSunLightShadows),g.push(v.numDirLightShadows),g.push(v.numPointLightShadows),g.push(v.numSpotLightShadows),g.push(v.numSpotLightShadowsWithMaps),g.push(v.numLightProbeGrids),g.push(v.shadowMapType),g.push(v.toneMapping),g.push(v.numClippingPlanes),g.push(v.numClipIntersection),g.push(v.depthPacking)}function p(g,v){o.disableAll(),v.instancing&&o.enable(0),v.instancingColor&&o.enable(1),v.instancingMorph&&o.enable(2),v.matcap&&o.enable(3),v.envMap&&o.enable(4),v.normalMapObjectSpace&&o.enable(5),v.normalMapTangentSpace&&o.enable(6),v.clearcoat&&o.enable(7),v.iridescence&&o.enable(8),v.alphaTest&&o.enable(9),v.vertexColors&&o.enable(10),v.vertexAlphas&&o.enable(11),v.vertexUv1s&&o.enable(12),v.vertexUv2s&&o.enable(13),v.vertexUv3s&&o.enable(14),v.vertexTangents&&o.enable(15),v.anisotropy&&o.enable(16),v.alphaHash&&o.enable(17),v.batching&&o.enable(18),v.dispersion&&o.enable(19),v.retroreflection&&o.enable(24),v.diffuseRoughness&&o.enable(25),v.batchingColor&&o.enable(20),v.gradientMap&&o.enable(21),v.packedNormalMap&&o.enable(22),v.vertexNormals&&o.enable(23),g.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),v.numLightProbeGrids>0&&o.enable(22),v.hasPositionAttribute&&o.enable(23),g.push(o.mask)}function E(g){let v=d[g.type],L;if(v){let w=oi[v];L=Ti.clone(w.uniforms)}else L=g.uniforms;return L}function A(g,v){let L=h.get(v);return L!==void 0?++L.usedTimes:(L=new $y(i,v,g,s),c.push(L),h.set(v,L)),L}function M(g){if(--g.usedTimes===0){let v=c.indexOf(g);c[v]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function R(g){a.remove(g)}function T(){a.dispose()}return{getParameters:_,getProgramCacheKey:y,getUniforms:E,acquireProgram:A,releaseProgram:M,releaseShaderCache:R,programs:c,dispose:T}}function Qy(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function tv(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function gm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function _m(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,_,y,m,p){let E=i[t];return E===void 0?(E={id:d.id,object:d,geometry:f,material:_,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:m,group:p},i[t]=E):(E.id=d.id,E.object=d,E.geometry=f,E.material=_,E.materialVariant=o(d),E.groupOrder=y,E.renderOrder=d.renderOrder,E.z=m,E.group=p),t++,E}function l(d,f,_,y,m,p,E){E.reversedDepth===!0&&(m=-m);let A=a(d,f,_,y,m,p);_.transmission>0?n.push(A):_.transparent===!0?s.push(A):e.push(A)}function c(d,f,_,y,m,p){let E=a(d,f,_,y,m,p);_.transmission>0?n.unshift(E):_.transparent===!0?s.unshift(E):e.unshift(E)}function h(d,f){e.length>1&&e.sort(d||tv),n.length>1&&n.sort(f||gm),s.length>1&&s.sort(f||gm)}function u(){for(let d=t,f=i.length;d<f;d++){let _=i[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function ev(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new _m,i.set(n,[o])):s>=r.length?(o=new _m,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function nv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new P,color:new bt};break;case"SpotLight":e={position:new P,direction:new P,color:new bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new P,color:new bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new P,skyColor:new bt,groundColor:new bt};break;case"RectAreaLight":e={color:new bt,position:new P,halfWidth:new P,halfHeight:new P};break}return i[t.id]=e,e}}}function iv(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var sv=0;function rv(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function ov(i){let t=new nv,e=iv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new P,r=new ee,o=new ee;function a(c){let h=0,u=0,d=0,f=0,_=0,y=0,m=0,p=0,E=0,A=0,M=0,R=0,T=0,g=0,v=0,L=0;c.sort(rv);for(let k=0,B=c.length;k<B;k++){let C=c[k],N=C.color,W=C.intensity,J=C.distance,V=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Hi?V=C.shadow.map.texture:V=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=N.r*W,u+=N.g*W,d+=N.b*W;else if(C.isSunLight){let et=t.get(C);if(et.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Y=C.shadow,Q=e.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),n.sunShadow[_]=Q,n.sunShadowMap[_]=V;let Et=Y.getViewportCount();for(let ot=0;ot<Et;ot++)n.sunShadowMatrix[y+ot]=Y.getMatrix(ot),n.sunShadowCascade[y+ot]=Y._cascadeData[ot];y+=Et,_++}n.sun[f]=et,f++}else if(C.isDirectionalLight){let et=t.get(C);if(et.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Y=C.shadow,Q=e.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,n.directionalShadow[m]=Q,n.directionalShadowMap[m]=V,n.directionalShadowMatrix[m]=C.shadow.matrix,R++}n.directional[m]=et,m++}else if(C.isSpotLight){let et=t.get(C);et.position.setFromMatrixPosition(C.matrixWorld),et.color.copy(N).multiplyScalar(W),et.distance=J,et.coneCos=Math.cos(C.angle),et.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),et.decay=C.decay,n.spot[E]=et;let Y=C.shadow;if(C.map&&(n.spotLightMap[v]=C.map,v++,Y.updateMatrices(C),C.castShadow&&L++),n.spotLightMatrix[E]=Y.matrix,C.castShadow){let Q=e.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,n.spotShadow[E]=Q,n.spotShadowMap[E]=V,g++}E++}else if(C.isRectAreaLight){let et=t.get(C);et.color.copy(N).multiplyScalar(W),et.halfWidth.set(C.width*.5,0,0),et.halfHeight.set(0,C.height*.5,0),n.rectArea[A]=et,A++}else if(C.isPointLight){let et=t.get(C);if(et.color.copy(C.color).multiplyScalar(C.intensity),et.distance=C.distance,et.decay=C.decay,C.castShadow){let Y=C.shadow,Q=e.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,Q.shadowCameraNear=Y.camera.near,Q.shadowCameraFar=Y.camera.far,n.pointShadow[p]=Q,n.pointShadowMap[p]=V,n.pointShadowMatrix[p]=C.shadow.matrix,T++}n.point[p]=et,p++}else if(C.isHemisphereLight){let et=t.get(C);et.skyColor.copy(C.color).multiplyScalar(W),et.groundColor.copy(C.groundColor).multiplyScalar(W),n.hemi[M]=et,M++}}A>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=vt.LTC_FLOAT_1,n.rectAreaLTC2=vt.LTC_FLOAT_2):(n.rectAreaLTC1=vt.LTC_HALF_1,n.rectAreaLTC2=vt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let w=n.hash;(w.sunLength!==f||w.directionalLength!==m||w.pointLength!==p||w.spotLength!==E||w.rectAreaLength!==A||w.hemiLength!==M||w.numSunShadows!==_||w.numDirectionalShadows!==R||w.numPointShadows!==T||w.numSpotShadows!==g||w.numSpotMaps!==v)&&(n.sun.length=f,n.directional.length=m,n.spot.length=E,n.rectArea.length=A,n.point.length=p,n.hemi.length=M,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.directionalShadowMatrix.length=R,n.pointShadow.length=T,n.pointShadowMap.length=T,n.pointShadowMatrix.length=T,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+v-L,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=L,w.sunLength=f,w.directionalLength=m,w.pointLength=p,w.spotLength=E,w.rectAreaLength=A,w.hemiLength=M,w.numSunShadows=_,w.numDirectionalShadows=R,w.numPointShadows=T,w.numSpotShadows=g,w.numSpotMaps=v,n.version=sv++)}function l(c,h){let u=0,d=0,f=0,_=0,y=0,m=0,p=h.matrixWorldInverse;for(let E=0,A=c.length;E<A;E++){let M=c[E];if(M.isSunLight){let R=n.sun[u];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(p),u++}else if(M.isDirectionalLight){let R=n.directional[d];R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),d++}else if(M.isSpotLight){let R=n.spot[_];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),_++}else if(M.isRectAreaLight){let R=n.rectArea[y];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),R.halfWidth.set(M.width*.5,0,0),R.halfHeight.set(0,M.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),y++}else if(M.isPointLight){let R=n.point[f];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let R=n.hemi[m];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(p),m++}}}return{setup:a,setupView:l,state:n}}function xm(i){let t=new ov(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):e.push(u)}function a(u){n.push(u)}function l(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function av(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new xm(i),t.set(s,[a])):r>=o.length?(a=new xm(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var lv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,cv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,hv=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],uv=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Sm=new ee,yo=new P,Iu=new P;function dv(i,t,e){let n=new Oi,s=new mt,r=new mt,o=new _e,a=new Ya,l=new $a,c={},h=e.maxTextureSize,u={[Bi]:qe,[qe]:Bi,[Cn]:Cn},d=new We({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:lv,fragmentShader:cv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let _=new Ve;_.setAttribute("position",new nn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Nt(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=hs;let p=this.type;this.render=function(T,g,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===mp&&(Gt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=hs);let L=i.getRenderTarget(),w=i.getActiveCubeFace(),k=i.getActiveMipmapLevel(),B=i.state;B.setBlending(yi),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let C=p!==this.type;C&&g.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(W=>W.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,W=T.length;N<W;N++){let J=T[N],V=J.shadow;if(V===void 0){Gt("WebGLShadowMap:",J,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let et=V.getFrameExtents();s.multiply(et),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/et.x),s.x=r.x*et.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/et.y),s.y=r.y*et.y,V.mapSize.y=r.y));let Y=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=Y,V.map===null||C===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===cr){if(J.isPointLight){Gt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Oe(s.x,s.y,{format:Hi,type:Fe,minFilter:un,magFilter:un,generateMipmaps:!1}),V.map.texture.name=J.name+".shadowMap",V.map.depthTexture=new _i(s.x,s.y,fn),V.map.depthTexture.name=J.name+".shadowMapDepth",V.map.depthTexture.format=jn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=be,V.map.depthTexture.magFilter=be}else J.isPointLight?(V.map=new To(s.x),V.map.depthTexture=new qr(s.x,Bn)):(V.map=new Oe(s.x,s.y),V.map.depthTexture=new _i(s.x,s.y,Bn)),V.map.depthTexture.name=J.name+".shadowMap",V.map.depthTexture.format=jn,this.type===hs?(V.map.depthTexture.compareFunction=Y?xu:_u,V.map.depthTexture.minFilter=un,V.map.depthTexture.magFilter=un):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=be,V.map.depthTexture.magFilter=be);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let Q=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();J.isPointLight!==!0&&V.updateMatrices(J,v);let Et=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:v.layers;for(let ot=0;ot<Q;ot++){let Zt=V.getCamera(ot);if(J.isPointLight){let K=V.camera,rt=V.matrix,lt=J.distance||K.far;lt!==K.far&&(K.far=lt,K.updateProjectionMatrix()),yo.setFromMatrixPosition(J.matrixWorld),K.position.copy(yo),Iu.copy(K.position),Iu.add(hv[ot]),K.up.copy(uv[ot]),K.lookAt(Iu),K.updateMatrixWorld(),rt.makeTranslation(-yo.x,-yo.y,-yo.z),Sm.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Sm,K.coordinateSystem,K.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,ot),i.clear();else{ot===0&&(i.setRenderTarget(V.map),i.clear());let K=V.getViewport(ot);o.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),B.viewport(o)}n=V.getFrustum(ot),M(g,v,Zt,J,Et,this.type)}V.isPointLightShadow!==!0&&this.type===cr&&E(V,v),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,i.setRenderTarget(L,w,k)};function E(T,g){let v=t.update(y);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new Oe(s.x,s.y,{format:Hi,type:Fe}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(g,null,v,d,y,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(g,null,v,f,y,null)}function A(T,g,v,L){let w=null,k=v.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(k!==void 0)w=k;else if(w=v.isPointLight===!0?l:a,i.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let B=w.uuid,C=g.uuid,N=c[B];N===void 0&&(N={},c[B]=N);let W=N[C];W===void 0&&(W=w.clone(),N[C]=W,g.addEventListener("dispose",R)),w=W}if(w.visible=g.visible,w.wireframe=g.wireframe,L===cr?w.side=g.shadowSide!==null?g.shadowSide:g.side:w.side=g.shadowSide!==null?g.shadowSide:u[g.side],w.alphaMap=g.alphaMap,w.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,w.map=g.map,w.clipShadows=g.clipShadows,w.clippingPlanes=g.clippingPlanes,w.clipIntersection=g.clipIntersection,w.displacementMap=g.displacementMap,w.displacementScale=g.displacementScale,w.displacementBias=g.displacementBias,w.wireframeLinewidth=g.wireframeLinewidth,w.linewidth=g.linewidth,v.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let B=i.properties.get(w);B.light=v}return w}function M(T,g,v,L,w,k){if(T.visible===!1)return;if(T.layers.test(w)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&k===cr)&&(!T.frustumCulled||T.intersectsFrustum(n))){T.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,T.matrixWorld);let N=t.update(T),W=T.material;if(Array.isArray(W)){let J=N.groups;for(let V=0,et=J.length;V<et;V++){let Y=J[V],Q=W[Y.materialIndex];if(Q&&Q.visible){let Et=A(T,Q,L,k);T.onBeforeShadow(i,T,g,v,N,Et,Y),i.renderBufferDirect(v,null,N,Et,T,Y),T.onAfterShadow(i,T,g,v,N,Et,Y)}}}else if(W.visible){let J=A(T,W,L,k);T.onBeforeShadow(i,T,g,v,N,J,null),i.renderBufferDirect(v,null,N,J,T,null),T.onAfterShadow(i,T,g,v,N,J,null)}}let C=T.children;for(let N=0,W=C.length;N<W;N++)M(C[N],g,v,L,w,k)}function R(T){T.target.removeEventListener("dispose",R);for(let v in c){let L=c[v],w=T.target.uuid;w in L&&(L[w].dispose(),delete L[w])}}}function fv(i,t){function e(){let O=!1,$=new _e,it=null,at=new _e(0,0,0,0);return{setMask:function(gt){it!==gt&&!O&&(i.colorMask(gt,gt,gt,gt),it=gt)},setLocked:function(gt){O=gt},setClear:function(gt,xt,Ht,st,Yt){Yt===!0&&(gt*=st,xt*=st,Ht*=st),$.set(gt,xt,Ht,st),at.equals($)===!1&&(i.clearColor(gt,xt,Ht,st),at.copy($))},reset:function(){O=!1,it=null,at.set(-1,0,0,0)}}}function n(){let O=!1,$=!1,it=null,at=null,gt=null;return{setReversed:function(xt){if($!==xt){let Ht=t.get("EXT_clip_control");xt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT),$=xt;let st=gt;gt=null,this.setClear(st)}},getReversed:function(){return $},setTest:function(xt){xt?_t(i.DEPTH_TEST):Wt(i.DEPTH_TEST)},setMask:function(xt){it!==xt&&!O&&(i.depthMask(xt),it=xt)},setFunc:function(xt){if($&&(xt=Yp[xt]),at!==xt){switch(xt){case Na:i.depthFunc(i.NEVER);break;case La:i.depthFunc(i.ALWAYS);break;case Ua:i.depthFunc(i.LESS);break;case Ks:i.depthFunc(i.LEQUAL);break;case Da:i.depthFunc(i.EQUAL);break;case Fa:i.depthFunc(i.GEQUAL);break;case ka:i.depthFunc(i.GREATER);break;case Ba:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}at=xt}},setLocked:function(xt){O=xt},setClear:function(xt){gt!==xt&&(gt=xt,$&&(xt=1-xt),i.clearDepth(xt))},reset:function(){O=!1,it=null,at=null,gt=null,$=!1}}}function s(){let O=!1,$=null,it=null,at=null,gt=null,xt=null,Ht=null,st=null,Yt=null;return{setTest:function(Ot){O||(Ot?_t(i.STENCIL_TEST):Wt(i.STENCIL_TEST))},setMask:function(Ot){$!==Ot&&!O&&(i.stencilMask(Ot),$=Ot)},setFunc:function(Ot,St,Jt){(it!==Ot||at!==St||gt!==Jt)&&(i.stencilFunc(Ot,St,Jt),it=Ot,at=St,gt=Jt)},setOp:function(Ot,St,Jt){(xt!==Ot||Ht!==St||st!==Jt)&&(i.stencilOp(Ot,St,Jt),xt=Ot,Ht=St,st=Jt)},setLocked:function(Ot){O=Ot},setClear:function(Ot){Yt!==Ot&&(i.clearStencil(Ot),Yt=Ot)},reset:function(){O=!1,$=null,it=null,at=null,gt=null,xt=null,Ht=null,st=null,Yt=null}}}let r=new e,o=new n,a=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,_=[],y=null,m=!1,p=null,E=null,A=null,M=null,R=null,T=null,g=null,v=new bt(0,0,0),L=0,w=!1,k=null,B=null,C=null,N=null,W=null,J=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,et=0,Y=i.getParameter(i.VERSION);Y.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(Y)[1]),V=et>=1):Y.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),V=et>=2);let Q=null,Et={},ot=i.getParameter(i.SCISSOR_BOX),Zt=i.getParameter(i.VIEWPORT),K=new _e().fromArray(ot),rt=new _e().fromArray(Zt);function lt(O,$,it,at){let gt=new Uint8Array(4),xt=i.createTexture();i.bindTexture(O,xt),i.texParameteri(O,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(O,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ht=0;Ht<it;Ht++)O===i.TEXTURE_3D||O===i.TEXTURE_2D_ARRAY?i.texImage3D($,0,i.RGBA,1,1,at,0,i.RGBA,i.UNSIGNED_BYTE,gt):i.texImage2D($+Ht,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,gt);return xt}let Pt={};Pt[i.TEXTURE_2D]=lt(i.TEXTURE_2D,i.TEXTURE_2D,1),Pt[i.TEXTURE_CUBE_MAP]=lt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Pt[i.TEXTURE_2D_ARRAY]=lt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Pt[i.TEXTURE_3D]=lt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),_t(i.DEPTH_TEST),o.setFunc(Ks),me(!1),En(su),_t(i.CULL_FACE),Se(yi);function _t(O){h[O]!==!0&&(i.enable(O),h[O]=!0)}function Wt(O){h[O]!==!1&&(i.disable(O),h[O]=!1)}function Te(O,$){return O===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===$&&d[i.READ_FRAMEBUFFER]===$?!1:(i.bindFramebuffer(i.FRAMEBUFFER,$),d[i.DRAW_FRAMEBUFFER]=$,d[i.READ_FRAMEBUFFER]=$,!0):d[O]===$?!1:(i.bindFramebuffer(O,$),d[O]=$,!0)}function Dt(O){return O===i.FRAMEBUFFER&&(O=i.DRAW_FRAMEBUFFER),d[O]||null}function re(O,$){let it=_,at=!1;if(O){it=f.get($),it===void 0&&(it=[],f.set($,it));let gt=O.textures;if(it.length!==gt.length||it[0]!==i.COLOR_ATTACHMENT0){for(let xt=0,Ht=gt.length;xt<Ht;xt++)it[xt]=i.COLOR_ATTACHMENT0+xt;it.length=gt.length,at=!0}}else it[0]!==i.BACK&&(it[0]=i.BACK,at=!0);at&&i.drawBuffers(it)}function fe(O){return y!==O?(i.useProgram(O),y=O,!0):!1}let qt={[ds]:i.FUNC_ADD,[_p]:i.FUNC_SUBTRACT,[xp]:i.FUNC_REVERSE_SUBTRACT};qt[Sp]=i.MIN,qt[Ep]=i.MAX;let Pe={[yp]:i.ZERO,[vp]:i.ONE,[Tp]:i.SRC_COLOR,[au]:i.SRC_ALPHA,[Cp]:i.SRC_ALPHA_SATURATE,[Rp]:i.DST_COLOR,[bp]:i.DST_ALPHA,[Mp]:i.ONE_MINUS_SRC_COLOR,[lu]:i.ONE_MINUS_SRC_ALPHA,[wp]:i.ONE_MINUS_DST_COLOR,[Ap]:i.ONE_MINUS_DST_ALPHA,[Ip]:i.CONSTANT_COLOR,[Op]:i.ONE_MINUS_CONSTANT_COLOR,[Pp]:i.CONSTANT_ALPHA,[Np]:i.ONE_MINUS_CONSTANT_ALPHA};function Se(O,$,it,at,gt,xt,Ht,st,Yt,Ot){if(O===yi){m===!0&&(Wt(i.BLEND),m=!1);return}if(m===!1&&(_t(i.BLEND),m=!0),O!==gp){if(O!==p||Ot!==w){if((E!==ds||R!==ds)&&(i.blendEquation(i.FUNC_ADD),E=ds,R=ds),Ot)switch(O){case hr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case us:i.blendFunc(i.ONE,i.ONE);break;case ru:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ou:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:kt("WebGLState: Invalid blending: ",O);break}else switch(O){case hr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case us:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ru:kt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ou:kt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:kt("WebGLState: Invalid blending: ",O);break}A=null,M=null,T=null,g=null,v.set(0,0,0),L=0,p=O,w=Ot}return}gt=gt||$,xt=xt||it,Ht=Ht||at,($!==E||gt!==R)&&(i.blendEquationSeparate(qt[$],qt[gt]),E=$,R=gt),(it!==A||at!==M||xt!==T||Ht!==g)&&(i.blendFuncSeparate(Pe[it],Pe[at],Pe[xt],Pe[Ht]),A=it,M=at,T=xt,g=Ht),(st.equals(v)===!1||Yt!==L)&&(i.blendColor(st.r,st.g,st.b,Yt),v.copy(st),L=Yt),p=O,w=!1}function on(O,$){O.side===Cn?Wt(i.CULL_FACE):_t(i.CULL_FACE);let it=O.side===qe;$&&(it=!it),me(it),O.blending===hr&&O.transparent===!1?Se(yi):Se(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);let at=O.stencilWrite;a.setTest(at),at&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Ye(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?_t(i.SAMPLE_ALPHA_TO_COVERAGE):Wt(i.SAMPLE_ALPHA_TO_COVERAGE)}function me(O){k!==O&&(O?i.frontFace(i.CW):i.frontFace(i.CCW),k=O)}function En(O){O!==fp?(_t(i.CULL_FACE),O!==B&&(O===su?i.cullFace(i.BACK):O===pp?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Wt(i.CULL_FACE),B=O}function Re(O){O!==C&&(V&&i.lineWidth(O),C=O)}function Ye(O,$,it){O?(_t(i.POLYGON_OFFSET_FILL),(N!==$||W!==it)&&(N=$,W=it,o.getReversed()&&($=-$,it=-it),i.polygonOffset($,it))):Wt(i.POLYGON_OFFSET_FILL)}function an(O){O?_t(i.SCISSOR_TEST):Wt(i.SCISSOR_TEST)}function $e(O){O===void 0&&(O=i.TEXTURE0+J-1),Q!==O&&(i.activeTexture(O),Q=O)}function F(O,$,it){it===void 0&&(Q===null?it=i.TEXTURE0+J-1:it=Q);let at=Et[it];at===void 0&&(at={type:void 0,texture:void 0},Et[it]=at),(at.type!==O||at.texture!==$)&&(Q!==it&&(i.activeTexture(it),Q=it),i.bindTexture(O,$||Pt[O]),at.type=O,at.texture=$)}function I(){let O=Et[Q];O!==void 0&&O.type!==void 0&&(i.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function D(){try{i.compressedTexImage2D(...arguments)}catch(O){kt("WebGLState:",O)}}function ut(){try{i.compressedTexImage3D(...arguments)}catch(O){kt("WebGLState:",O)}}function q(){try{i.texSubImage2D(...arguments)}catch(O){kt("WebGLState:",O)}}function Kt(){try{i.texSubImage3D(...arguments)}catch(O){kt("WebGLState:",O)}}function yt(){try{i.compressedTexSubImage2D(...arguments)}catch(O){kt("WebGLState:",O)}}function At(){try{i.compressedTexSubImage3D(...arguments)}catch(O){kt("WebGLState:",O)}}function b(){try{i.texStorage2D(...arguments)}catch(O){kt("WebGLState:",O)}}function x(){try{i.texStorage3D(...arguments)}catch(O){kt("WebGLState:",O)}}function G(){try{i.texImage2D(...arguments)}catch(O){kt("WebGLState:",O)}}function nt(){try{i.texImage3D(...arguments)}catch(O){kt("WebGLState:",O)}}function tt(O){return u[O]!==void 0?u[O]:i.getParameter(O)}function ct(O,$){u[O]!==$&&(i.pixelStorei(O,$),u[O]=$)}function dt(O){K.equals(O)===!1&&(i.scissor(O.x,O.y,O.z,O.w),K.copy(O))}function Z(O){rt.equals(O)===!1&&(i.viewport(O.x,O.y,O.z,O.w),rt.copy(O))}function j(O,$){let it=c.get($);it===void 0&&(it=new WeakMap,c.set($,it));let at=it.get(O);at===void 0&&(at=i.getUniformBlockIndex($,O.name),i.uniformBlockBinding($,at,at),it.set(O,at))}function ht(O,$,it){let gt=c.get($).get(O);l[gt]!==it&&(i.bindBufferBase(i.UNIFORM_BUFFER,gt,it),l[gt]=it)}function Rt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,Et={},d={},l={},f=new WeakMap,_=[],y=null,m=!1,p=null,E=null,A=null,M=null,R=null,T=null,g=null,v=new bt(0,0,0),L=0,w=!1,k=null,B=null,C=null,N=null,W=null,K.set(0,0,i.canvas.width,i.canvas.height),rt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:_t,disable:Wt,bindFramebuffer:Te,getBoundFramebuffer:Dt,drawBuffers:re,useProgram:fe,setBlending:Se,setMaterial:on,setFlipSided:me,setCullFace:En,setLineWidth:Re,setPolygonOffset:Ye,setScissorTest:an,activeTexture:$e,bindTexture:F,unbindTexture:I,compressedTexImage2D:D,compressedTexImage3D:ut,texImage2D:G,texImage3D:nt,pixelStorei:ct,getParameter:tt,updateUBOMapping:j,uniformBlockBinding:ht,texStorage2D:b,texStorage3D:x,texSubImage2D:q,texSubImage3D:Kt,compressedTexSubImage2D:yt,compressedTexSubImage3D:At,scissor:dt,viewport:Z,reset:Rt}}function pv(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new mt,h=new WeakMap,u=new Set,d,f=new WeakMap,_=new Set,y=new FinalizationRegistry(b=>_.delete(b)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(b,x){return m?new OffscreenCanvas(b,x):Gr("canvas")}function E(b,x,G){let nt=1,tt=At(b);if((tt.width>G||tt.height>G)&&(nt=G/Math.max(tt.width,tt.height)),nt<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){let ct=Math.floor(nt*tt.width),dt=Math.floor(nt*tt.height);d===void 0&&(d=p(ct,dt));let Z=x?p(ct,dt):d;return Z.width=ct,Z.height=dt,Z.getContext("2d").drawImage(b,0,0,ct,dt),Gt("WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+ct+"x"+dt+")."),Z}else return"data"in b&&Gt("WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),b;return b}function A(b){return b.type===fn&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:b.generateMipmaps}function M(b){i.generateMipmap(b)}function R(b){return b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?i.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(b,x,G,nt,tt,ct=!1){if(b!==null){if(i[b]!==void 0)return i[b];Gt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let dt;nt&&(dt=t.get("EXT_texture_norm16"),dt||Gt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=x;if(x===i.RED&&(G===i.FLOAT&&(Z=i.R32F),G===i.HALF_FLOAT&&(Z=i.R16F),G===i.UNSIGNED_BYTE&&(Z=i.R8),G===i.UNSIGNED_SHORT&&dt&&(Z=dt.R16_EXT),G===i.SHORT&&dt&&(Z=dt.R16_SNORM_EXT)),x===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(Z=i.R8UI),G===i.UNSIGNED_SHORT&&(Z=i.R16UI),G===i.UNSIGNED_INT&&(Z=i.R32UI),G===i.BYTE&&(Z=i.R8I),G===i.SHORT&&(Z=i.R16I),G===i.INT&&(Z=i.R32I)),x===i.RG&&(G===i.FLOAT&&(Z=i.RG32F),G===i.HALF_FLOAT&&(Z=i.RG16F),G===i.UNSIGNED_BYTE&&(Z=i.RG8),G===i.UNSIGNED_SHORT&&dt&&(Z=dt.RG16_EXT),G===i.SHORT&&dt&&(Z=dt.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(Z=i.RG8UI),G===i.UNSIGNED_SHORT&&(Z=i.RG16UI),G===i.UNSIGNED_INT&&(Z=i.RG32UI),G===i.BYTE&&(Z=i.RG8I),G===i.SHORT&&(Z=i.RG16I),G===i.INT&&(Z=i.RG32I)),x===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),G===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),G===i.UNSIGNED_INT&&(Z=i.RGB32UI),G===i.BYTE&&(Z=i.RGB8I),G===i.SHORT&&(Z=i.RGB16I),G===i.INT&&(Z=i.RGB32I)),x===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),G===i.UNSIGNED_INT&&(Z=i.RGBA32UI),G===i.BYTE&&(Z=i.RGBA8I),G===i.SHORT&&(Z=i.RGBA16I),G===i.INT&&(Z=i.RGBA32I)),x===i.RGB&&(G===i.UNSIGNED_SHORT&&dt&&(Z=dt.RGB16_EXT),G===i.SHORT&&dt&&(Z=dt.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),x===i.RGBA){let j=ct?Br:te.getTransfer(tt);G===i.FLOAT&&(Z=i.RGBA32F),G===i.HALF_FLOAT&&(Z=i.RGBA16F),G===i.UNSIGNED_BYTE&&(Z=j===oe?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&dt&&(Z=dt.RGBA16_EXT),G===i.SHORT&&dt&&(Z=dt.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function g(b,x){let G;return b?x===null||x===Bn||x===ms?G=i.DEPTH24_STENCIL8:x===fn?G=i.DEPTH32F_STENCIL8:x===ur&&(G=i.DEPTH24_STENCIL8,Gt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Bn||x===ms?G=i.DEPTH_COMPONENT24:x===fn?G=i.DEPTH_COMPONENT32F:x===ur&&(G=i.DEPTH_COMPONENT16),G}function v(b,x){return A(b)===!0||b.isFramebufferTexture&&b.minFilter!==be&&b.minFilter!==un?Math.log2(Math.max(x.width,x.height))+1:b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?x.mipmaps.length:1}function L(b){let x=new WeakRef(b);n.get(b).__ref=x,_.add(x),y.register(b,x,x)}function w(b){let x=n.get(b).__ref;x!==void 0&&(_.delete(x),y.unregister(x))}function k(b){C(b.target)}function B(b){N(b.target)}function C(b){b.removeEventListener("dispose",k),w(b),J(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&u.delete(b)}function N(b){b.removeEventListener("dispose",B),w(b),et(b)}function W(){for(let b of _){let x=b.deref();x!==void 0&&(x.isRenderTarget===!0?N(x):C(x))}_.clear(),u.clear()}function J(b){let x=n.get(b);if(x.__webglInit===void 0)return;let G=b.source,nt=f.get(G);if(nt){let tt=nt[x.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&V(b),Object.keys(nt).length===0&&f.delete(G)}n.remove(b)}function V(b){let x=n.get(b);i.deleteTexture(x.__webglTexture);let G=b.source,nt=f.get(G);delete nt[x.__cacheKey],o.memory.textures--}function et(b){let x=n.get(b);x.__depthDisposeCallback&&x.__depthDisposeCallback();let G=b.depthTexture;if(G&&G.renderTarget===b&&C(G),b.isWebGLCubeRenderTarget)for(let tt=0;tt<6;tt++){if(Array.isArray(x.__webglFramebuffer[tt]))for(let ct=0;ct<x.__webglFramebuffer[tt].length;ct++)i.deleteFramebuffer(x.__webglFramebuffer[tt][ct]);else i.deleteFramebuffer(x.__webglFramebuffer[tt]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[tt])}else{if(Array.isArray(x.__webglFramebuffer))for(let tt=0;tt<x.__webglFramebuffer.length;tt++)i.deleteFramebuffer(x.__webglFramebuffer[tt]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let tt=0;tt<x.__webglColorRenderbuffer.length;tt++)x.__webglColorRenderbuffer[tt]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[tt]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let nt=b.textures;for(let tt=0,ct=nt.length;tt<ct;tt++){let dt=n.get(nt[tt]);dt.__webglTexture&&(i.deleteTexture(dt.__webglTexture),o.memory.textures--),n.remove(nt[tt])}n.remove(b)}let Y=0;function Q(){Y=0}function Et(){return Y}function ot(b){Y=b}function Zt(){let b=Y;return b>=s.maxTextures&&Gt("WebGLTextures: Trying to use "+(b+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,b}function K(b){let x=[];return x.push(b.wrapS),x.push(b.wrapT),x.push(b.wrapR||0),x.push(b.magFilter),x.push(b.minFilter),x.push(b.anisotropy),x.push(b.internalFormat),x.push(b.format),x.push(b.type),x.push(b.generateMipmaps),x.push(b.mipmapsAutoUpdate),x.push(b.premultiplyAlpha),x.push(b.flipY),x.push(b.unpackAlignment),x.push(b.colorSpace),x.join()}function rt(b,x){let G=n.get(b);if(b.isVideoTexture&&Kt(b),b.isRenderTargetTexture===!1&&b.isExternalTexture!==!0&&b.version>0&&G.__version!==b.version){let nt=b.image;if(nt===null)Gt("WebGLRenderer: Texture marked for update but no image data found.");else if(nt.complete===!1)Gt("WebGLRenderer: Texture marked for update but image is incomplete");else{Se(G,b,x);return}}else b.isExternalTexture&&(G.__webglTexture=b.sourceTexture?b.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+x)}function lt(b,x){let G=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&G.__version!==b.version){Se(G,b,x);return}else b.isExternalTexture&&(G.__webglTexture=b.sourceTexture?b.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+x)}function Pt(b,x){let G=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&G.__version!==b.version){Se(G,b,x);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+x)}function _t(b,x){let G=n.get(b);if(b.version>0&&G.__version!==b.version){on(G,b,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+x)}let Wt={[qs]:i.REPEAT,[Zn]:i.CLAMP_TO_EDGE,[Ga]:i.MIRRORED_REPEAT},Te={[be]:i.NEAREST,[ll]:i.NEAREST_MIPMAP_NEAREST,[hu]:i.NEAREST_MIPMAP_LINEAR,[un]:i.LINEAR,[Dp]:i.LINEAR_MIPMAP_NEAREST,[ps]:i.LINEAR_MIPMAP_LINEAR},Dt={[Gp]:i.NEVER,[Su]:i.ALWAYS,[Hp]:i.LESS,[_u]:i.LEQUAL,[zp]:i.EQUAL,[xu]:i.GEQUAL,[Vp]:i.GREATER,[Wp]:i.NOTEQUAL};function re(b,x){let G=x.magFilter,nt=x.minFilter;if(x.type===fn&&x.format!==jn&&x.format!==si&&t.has("OES_texture_float_linear")===!1&&((G!==be||nt!==be&&nt!==ll)&&Jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=be,nt=nt!==be&&nt!==un&&x.mipmaps.length>0?ll:be),i.texParameteri(b,i.TEXTURE_WRAP_S,Wt[x.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,Wt[x.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,Wt[x.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,Te[G]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,Te[nt]),x.compareFunction&&(i.texParameteri(b,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(b,i.TEXTURE_COMPARE_FUNC,Dt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===be||x.minFilter!==hu&&x.minFilter!==ps||x.type===fn&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let tt=t.get("EXT_texture_filter_anisotropic");i.texParameterf(b,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function fe(b,x){let G=!1;b.__webglInit===void 0&&(b.__webglInit=!0,x.addEventListener("dispose",k),L(x));let nt=x.source,tt=f.get(nt);tt===void 0&&(tt={},f.set(nt,tt));let ct=K(x);if(ct!==b.__cacheKey){tt[ct]===void 0&&(tt[ct]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),tt[ct].usedTimes++;let dt=tt[b.__cacheKey];dt!==void 0&&(tt[b.__cacheKey].usedTimes--,dt.usedTimes===0&&V(x)),b.__cacheKey=ct,b.__webglTexture=tt[ct].texture}return G}function qt(b,x,G){return Math.floor(Math.floor(b/G)/x)}function Pe(b,x,G,nt){let ct=b.updateRanges;if(ct.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,G,nt,x.data);else{ct.sort((Rt,O)=>Rt.start-O.start);let dt=0;for(let Rt=1;Rt<ct.length;Rt++){let O=ct[dt],$=ct[Rt],it=O.start+O.count,at=qt($.start,x.width,4),gt=qt(O.start,x.width,4);$.start<=it+1&&at===gt&&qt($.start+$.count-1,x.width,4)===at?O.count=Math.max(O.count,$.start+$.count-O.start):(++dt,ct[dt]=$)}ct.length=dt+1;let Z=e.getParameter(i.UNPACK_ROW_LENGTH),j=e.getParameter(i.UNPACK_SKIP_PIXELS),ht=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let Rt=0,O=ct.length;Rt<O;Rt++){let $=ct[Rt],it=Math.floor($.start/4),at=Math.ceil($.count/4),gt=it%x.width,xt=Math.floor(it/x.width),Ht=at,st=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,gt),e.pixelStorei(i.UNPACK_SKIP_ROWS,xt),e.texSubImage2D(i.TEXTURE_2D,0,gt,xt,Ht,st,G,nt,x.data)}b.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,Z),e.pixelStorei(i.UNPACK_SKIP_PIXELS,j),e.pixelStorei(i.UNPACK_SKIP_ROWS,ht)}}function Se(b,x,G){let nt=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(nt=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(nt=i.TEXTURE_3D);let tt=fe(b,x),ct=x.source;e.bindTexture(nt,b.__webglTexture,i.TEXTURE0+G);let dt=n.get(ct);if(ct.version!==dt.__version||tt===!0){if(e.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let st=te.getPrimaries(te.workingColorSpace),Yt=x.colorSpace===Hn?null:te.getPrimaries(x.colorSpace),Ot=x.colorSpace===Hn||st===Yt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ot)}e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let j=E(x.image,!1,s.maxTextureSize);j=yt(x,j);let ht=r.convert(x.format,x.colorSpace),Rt=r.convert(x.type),O=T(x.internalFormat,ht,Rt,x.normalized,x.colorSpace,x.isVideoTexture);re(nt,x);let $,it=x.mipmaps,at=x.isVideoTexture!==!0,gt=dt.__version===void 0||tt===!0,xt=ct.dataReady,Ht=v(x,j);if(x.isDepthTexture)O=g(x.format===si,x.type),gt&&(at?e.texStorage2D(i.TEXTURE_2D,1,O,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,O,j.width,j.height,0,ht,Rt,null));else if(x.isDataTexture)if(it.length>0){at&&gt&&e.texStorage2D(i.TEXTURE_2D,Ht,O,it[0].width,it[0].height);for(let st=0,Yt=it.length;st<Yt;st++)$=it[st],at?xt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,$.width,$.height,ht,Rt,$.data):e.texImage2D(i.TEXTURE_2D,st,O,$.width,$.height,0,ht,Rt,$.data);x.generateMipmaps=!1}else at?(gt&&e.texStorage2D(i.TEXTURE_2D,Ht,O,j.width,j.height),xt&&Pe(x,j,ht,Rt)):e.texImage2D(i.TEXTURE_2D,0,O,j.width,j.height,0,ht,Rt,j.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){at&&gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,O,it[0].width,it[0].height,j.depth);for(let st=0,Yt=it.length;st<Yt;st++)if($=it[st],x.format!==Gn)if(ht!==null)if(at){if(xt)if(x.layerUpdates.size>0){let Ot=wu($.width,$.height,x.format,x.type);for(let St of x.layerUpdates){let Jt=$.data.subarray(St*Ot/$.data.BYTES_PER_ELEMENT,(St+1)*Ot/$.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,St,$.width,$.height,1,ht,Jt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,$.width,$.height,j.depth,ht,$.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,st,O,$.width,$.height,j.depth,0,$.data,0,0);else Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?xt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,st,0,0,0,$.width,$.height,j.depth,ht,Rt,$.data):e.texImage3D(i.TEXTURE_2D_ARRAY,st,O,$.width,$.height,j.depth,0,ht,Rt,$.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{at&&gt&&e.texStorage2D(i.TEXTURE_2D,Ht,O,it[0].width,it[0].height);for(let st=0,Yt=it.length;st<Yt;st++)$=it[st],x.format!==Gn?ht!==null?at?xt&&e.compressedTexSubImage2D(i.TEXTURE_2D,st,0,0,$.width,$.height,ht,$.data):e.compressedTexImage2D(i.TEXTURE_2D,st,O,$.width,$.height,0,$.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?xt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,$.width,$.height,ht,Rt,$.data):e.texImage2D(i.TEXTURE_2D,st,O,$.width,$.height,0,ht,Rt,$.data)}else if(x.isDataArrayTexture)if(at){if(gt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ht,O,j.width,j.height,j.depth),xt)if(x.layerUpdates.size>0){let st=wu(j.width,j.height,x.format,x.type);for(let Yt of x.layerUpdates){let Ot=j.data.subarray(Yt*st/j.data.BYTES_PER_ELEMENT,(Yt+1)*st/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Yt,j.width,j.height,1,ht,Rt,Ot)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ht,Rt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,O,j.width,j.height,j.depth,0,ht,Rt,j.data);else if(x.isData3DTexture)at?(gt&&e.texStorage3D(i.TEXTURE_3D,Ht,O,j.width,j.height,j.depth),xt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ht,Rt,j.data)):e.texImage3D(i.TEXTURE_3D,0,O,j.width,j.height,j.depth,0,ht,Rt,j.data);else if(x.isFramebufferTexture){if(gt)if(at)e.texStorage2D(i.TEXTURE_2D,Ht,O,j.width,j.height);else{let st=j.width,Yt=j.height;for(let Ot=0;Ot<Ht;Ot++)e.texImage2D(i.TEXTURE_2D,Ot,O,st,Yt,0,ht,Rt,null),st>>=1,Yt>>=1}}else if(x.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let st=i.canvas;if(st.getAttribute("content")!=="drawable"&&st.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==st){st.appendChild(j),u.add(x),st.onpaint=Jt=>{let Ne=Jt.changedElements;for(let Pn of u)Ne.includes(Pn.image)&&(Pn.needsUpdate=!0)},st.requestPaint();return}let Yt;try{Yt=st.getElementImageDefaultSize(j)}catch(Jt){if(Jt.name!=="InvalidStateError")throw Jt;st.requestPaint();return}let Ot=Math.ceil(Yt.width),St=Math.ceil(Yt.height);if(Ot===0||St===0)return;(gt||b.__width!==Ot||b.__height!==St)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ot,St,0,i.RGBA,i.UNSIGNED_BYTE,null),b.__width=Ot,b.__height=St),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,j,{width:Ot,height:St}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(it.length>0){if(at&&gt){let st=At(it[0]);e.texStorage2D(i.TEXTURE_2D,Ht,O,st.width,st.height)}for(let st=0,Yt=it.length;st<Yt;st++)$=it[st],at?xt&&e.texSubImage2D(i.TEXTURE_2D,st,0,0,ht,Rt,$):e.texImage2D(i.TEXTURE_2D,st,O,ht,Rt,$);x.generateMipmaps=!1}else if(at){if(gt){let st=At(j);e.texStorage2D(i.TEXTURE_2D,Ht,O,st.width,st.height)}xt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ht,Rt,j)}else e.texImage2D(i.TEXTURE_2D,0,O,ht,Rt,j);A(x)&&x.mipmapsAutoUpdate===!0&&M(nt),dt.__version=ct.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function on(b,x,G){if(x.image.length!==6)return;let nt=fe(b,x),tt=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture,i.TEXTURE0+G);let ct=n.get(tt);if(tt.version!==ct.__version||nt===!0){e.activeTexture(i.TEXTURE0+G);let dt=te.getPrimaries(te.workingColorSpace),Z=x.colorSpace===Hn?null:te.getPrimaries(x.colorSpace),j=x.colorSpace===Hn||dt===Z?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let ht=x.isCompressedTexture||x.image[0].isCompressedTexture,Rt=x.image[0]&&x.image[0].isDataTexture,O=[];for(let St=0;St<6;St++)!ht&&!Rt?O[St]=E(x.image[St],!0,s.maxCubemapSize):O[St]=Rt?x.image[St].image:x.image[St],O[St]=yt(x,O[St]);let $=O[0],it=r.convert(x.format,x.colorSpace),at=r.convert(x.type),gt=T(x.internalFormat,it,at,x.normalized,x.colorSpace),xt=x.isVideoTexture!==!0,Ht=ct.__version===void 0||nt===!0,st=tt.dataReady,Yt=v(x,$);re(i.TEXTURE_CUBE_MAP,x);let Ot;if(x.isDepthTexture){if(gt=g(x.format===si,x.type),Ht)if(xt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,gt,$.width,$.height);else for(let St=0;St<6;St++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,gt,$.width,$.height,0,it,at,null)}else if(ht){xt&&Ht&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,gt,$.width,$.height);for(let St=0;St<6;St++){Ot=O[St].mipmaps;for(let Jt=0;Jt<Ot.length;Jt++){let Ne=Ot[Jt];x.format!==Gn?it!==null?xt?st&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt,0,0,Ne.width,Ne.height,it,Ne.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt,gt,Ne.width,Ne.height,0,Ne.data):Gt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):xt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt,0,0,Ne.width,Ne.height,it,at,Ne.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt,gt,Ne.width,Ne.height,0,it,at,Ne.data)}}}else{if(Ot=x.mipmaps,xt&&Ht){Ot.length>0&&Yt++;let St=At(O[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Yt,gt,St.width,St.height)}for(let St=0;St<6;St++)if(Rt){xt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,O[St].width,O[St].height,it,at,O[St].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,gt,O[St].width,O[St].height,0,it,at,O[St].data);for(let Jt=0;Jt<Ot.length;Jt++){let Pn=Ot[Jt].image[St].image;xt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt+1,0,0,Pn.width,Pn.height,it,at,Pn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt+1,gt,Pn.width,Pn.height,0,it,at,Pn.data)}}else{xt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,0,0,it,at,O[St]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,0,gt,it,at,O[St]);for(let Jt=0;Jt<Ot.length;Jt++){let Ne=Ot[Jt];xt?st&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt+1,0,0,it,at,Ne.image[St]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+St,Jt+1,gt,it,at,Ne.image[St])}}}A(x)&&x.mipmapsAutoUpdate===!0&&M(i.TEXTURE_CUBE_MAP),ct.__version=tt.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function me(b,x,G,nt,tt,ct){let dt=r.convert(G.format,G.colorSpace),Z=r.convert(G.type),j=T(G.internalFormat,dt,Z,G.normalized,G.colorSpace),ht=n.get(x),Rt=n.get(G);if(Rt.__renderTarget=x,!ht.__hasExternalTextures){let O=Math.max(1,x.width>>ct),$=Math.max(1,x.height>>ct);tt===i.TEXTURE_3D||tt===i.TEXTURE_2D_ARRAY?e.texImage3D(tt,ct,j,O,$,x.depth,0,dt,Z,null):e.texImage2D(tt,ct,j,O,$,0,dt,Z,null)}e.bindFramebuffer(i.FRAMEBUFFER,b),q(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,nt,tt,Rt.__webglTexture,0,ut(x)):(tt===i.TEXTURE_2D||tt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,nt,tt,Rt.__webglTexture,ct),e.bindFramebuffer(i.FRAMEBUFFER,null)}function En(b,x,G){if(i.bindRenderbuffer(i.RENDERBUFFER,b),x.depthBuffer){let nt=x.depthTexture,tt=nt&&nt.isDepthTexture?nt.type:null,ct=g(x.stencilBuffer,tt),dt=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;q(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ut(x),ct,x.width,x.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,ut(x),ct,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,ct,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,dt,i.RENDERBUFFER,b)}else{let nt=x.textures;for(let tt=0;tt<nt.length;tt++){let ct=nt[tt],dt=r.convert(ct.format,ct.colorSpace),Z=r.convert(ct.type),j=T(ct.internalFormat,dt,Z,ct.normalized,ct.colorSpace);q(x)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ut(x),j,x.width,x.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,ut(x),j,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,j,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Re(b,x,G){let nt=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,b),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let tt=n.get(x.depthTexture);tt.__renderTarget=x;let ct=nt?x.depthTexture.image[0]:x.depthTexture.image;(!tt.__webglTexture||ct.width!==x.width||ct.height!==x.height)&&(ct.width=x.width,ct.height=x.height,x.depthTexture.needsUpdate=!0),nt?_t(x.depthTexture,0):rt(x.depthTexture,0);let dt=tt.__webglTexture,Z=ut(x),j=nt?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,ht=x.depthTexture.format===si?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===jn)q(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ht,j,dt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,ht,j,dt,0);else if(x.depthTexture.format===si)q(x)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,ht,j,dt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,ht,j,dt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ye(b){let x=n.get(b),G=b.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==b.depthTexture){let nt=b.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),nt){let tt=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,nt.removeEventListener("dispose",tt)};nt.addEventListener("dispose",tt),x.__depthDisposeCallback=tt}x.__boundDepthTexture=nt}if(b.depthTexture&&!x.__autoAllocateDepthBuffer)if(G)for(let nt=0;nt<6;nt++)Re(x.__webglFramebuffer[nt],b,nt);else b.texture.mipmaps.length>0?Re(x.__webglFramebuffer[0],b,0):Re(x.__webglFramebuffer,b,0);else if(G){x.__webglDepthbuffer=[];for(let nt=0;nt<6;nt++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[nt]),x.__webglDepthbuffer[nt]===void 0)x.__webglDepthbuffer[nt]=i.createRenderbuffer(),En(x.__webglDepthbuffer[nt],b,!1);else{let tt=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=x.__webglDepthbuffer[nt];i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,ct)}}else if(b.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),En(x.__webglDepthbuffer,b,!1);else{let tt=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ct),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,ct)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function an(b,x,G){let nt=n.get(b);x!==void 0&&me(nt.__webglFramebuffer,b,b.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Ye(b)}function $e(b){let x=b.texture,G=n.get(b),nt=n.get(x);b.addEventListener("dispose",B),L(b);let tt=b.textures,ct=b.isWebGLCubeRenderTarget===!0,dt=tt.length>1;if(dt||(nt.__webglTexture===void 0&&(nt.__webglTexture=i.createTexture()),nt.__version=x.version,o.memory.textures++),ct){G.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0){G.__webglFramebuffer[Z]=[];for(let j=0;j<x.mipmaps.length;j++)G.__webglFramebuffer[Z][j]=i.createFramebuffer()}else G.__webglFramebuffer[Z]=i.createFramebuffer()}else{if(x.mipmaps.length>0){G.__webglFramebuffer=[];for(let Z=0;Z<x.mipmaps.length;Z++)G.__webglFramebuffer[Z]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(dt)for(let Z=0,j=tt.length;Z<j;Z++){let ht=n.get(tt[Z]);ht.__webglTexture===void 0&&(ht.__webglTexture=i.createTexture(),o.memory.textures++)}if(b.samples>0&&q(b)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Z=0;Z<tt.length;Z++){let j=tt[Z];G.__webglColorRenderbuffer[Z]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[Z]);let ht=r.convert(j.format,j.colorSpace),Rt=r.convert(j.type),O=T(j.internalFormat,ht,Rt,j.normalized,j.colorSpace,b.isXRRenderTarget===!0),$=ut(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,$,O,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,G.__webglColorRenderbuffer[Z])}i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),En(G.__webglDepthRenderbuffer,b,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ct){e.bindTexture(i.TEXTURE_CUBE_MAP,nt.__webglTexture),re(i.TEXTURE_CUBE_MAP,x);for(let Z=0;Z<6;Z++)if(x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)me(G.__webglFramebuffer[Z][j],b,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,j);else me(G.__webglFramebuffer[Z],b,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);A(x)?M(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}else if(dt){for(let Z=0,j=tt.length;Z<j;Z++){let ht=tt[Z],Rt=n.get(ht),O=i.TEXTURE_2D;(b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(O=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(O,Rt.__webglTexture),re(O,ht),me(G.__webglFramebuffer,b,ht,i.COLOR_ATTACHMENT0+Z,O,0),A(ht)&&M(O)}e.unbindTexture()}else{let Z=i.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(Z=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(Z,nt.__webglTexture),re(Z,x),x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)me(G.__webglFramebuffer[j],b,x,i.COLOR_ATTACHMENT0,Z,j);else me(G.__webglFramebuffer,b,x,i.COLOR_ATTACHMENT0,Z,0);A(x)?M(Z):x.mipmaps.length>0&&i.texParameteri(Z,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}b.depthBuffer&&Ye(b)}function F(b){let x=b.textures;for(let G=0,nt=x.length;G<nt;G++){let tt=x[G];if(A(tt)&&tt.mipmapsAutoUpdate===!0){let ct=R(b),dt=n.get(tt).__webglTexture;e.bindTexture(ct,dt),M(ct),e.unbindTexture()}}}let I=[];function D(b){if(b.samples>0){if(q(b)===!1){let x=b.textures,G=b.width,nt=b.height,tt=i.COLOR_BUFFER_BIT,ct=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,dt=n.get(b),Z=x.length>1;if(Z)for(let ht=0;ht<x.length;ht++)e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,dt.__webglMultisampledFramebuffer),b.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,dt.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,dt.__webglFramebuffer);for(let ht=0;ht<x.length;ht++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(tt|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(tt|=i.STENCIL_BUFFER_BIT)),Z){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,dt.__webglColorRenderbuffer[ht]);let Rt=n.get(x[ht]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Rt,0)}i.blitFramebuffer(0,0,G,nt,0,0,G,nt,tt,i.NEAREST),l===!0&&(I.length=0,I.push(i.COLOR_ATTACHMENT0+ht),b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&I.push(ct),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,I))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Z)for(let ht=0;ht<x.length;ht++){e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,dt.__webglColorRenderbuffer[ht]);let Rt=n.get(x[ht]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,dt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,Rt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,dt.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&l){let x=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function ut(b){return Math.min(s.maxSamples,b.samples)}function q(b){let x=n.get(b);return b.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Kt(b){let x=o.render.frame;h.get(b)!==x&&(h.set(b,x),b.update())}function yt(b,x){let G=b.colorSpace,nt=b.format,tt=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||G!==kr&&G!==Hn&&(te.getTransfer(G)===oe?(nt!==Gn||tt!==pn)&&Gt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):kt("WebGLTextures: Unsupported texture color space:",G)),x}function At(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(c.width=b.naturalWidth||b.width,c.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(c.width=b.displayWidth,c.height=b.displayHeight):(c.width=b.width,c.height=b.height),c}this.allocateTextureUnit=Zt,this.resetTextureUnits=Q,this.getTextureUnits=Et,this.setTextureUnits=ot,this.setTexture2D=rt,this.setTexture2DArray=lt,this.setTexture3D=Pt,this.setTextureCube=_t,this.rebindTextures=an,this.setupRenderTarget=$e,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=D,this.setupDepthRenderbuffer=Ye,this.setupFrameBufferTexture=me,this.useMultisampledRTT=q,this.dispose=W}function mv(i,t){function e(n,s=Hn){let r,o=te.getTransfer(s);if(n===pn)return i.UNSIGNED_BYTE;if(n===hl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ul)return i.UNSIGNED_SHORT_5_5_5_1;if(n===fu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===pu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===uu)return i.BYTE;if(n===du)return i.SHORT;if(n===ur)return i.UNSIGNED_SHORT;if(n===cl)return i.INT;if(n===Bn)return i.UNSIGNED_INT;if(n===fn)return i.FLOAT;if(n===Fe)return i.HALF_FLOAT;if(n===mu)return i.ALPHA;if(n===gu)return i.RGB;if(n===Gn)return i.RGBA;if(n===jn)return i.DEPTH_COMPONENT;if(n===si)return i.DEPTH_STENCIL;if(n===dl)return i.RED;if(n===fl)return i.RED_INTEGER;if(n===Hi)return i.RG;if(n===pl)return i.RG_INTEGER;if(n===ml)return i.RGBA_INTEGER;if(n===fo||n===po||n===mo||n===go)if(o===oe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===fo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===fo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===po)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===mo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===go)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===gl||n===_l||n===xl||n===Sl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===gl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===_l)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===xl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Sl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===El||n===yl||n===vl||n===Tl||n===Ml||n===_o||n===bl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===El||n===yl)return o===oe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===vl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Tl)return r.COMPRESSED_R11_EAC;if(n===Ml)return r.COMPRESSED_SIGNED_R11_EAC;if(n===_o)return r.COMPRESSED_RG11_EAC;if(n===bl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Al||n===Rl||n===wl||n===Cl||n===Il||n===Ol||n===Pl||n===Nl||n===Ll||n===Ul||n===Dl||n===Fl||n===kl||n===Bl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Al)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Rl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===wl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Cl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Il)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ol)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Pl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Nl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ll)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ul)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Dl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Fl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===kl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Bl)return o===oe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Gl||n===Hl||n===zl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Gl)return o===oe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Hl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===zl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Vl||n===Wl||n===xo||n===Xl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Vl)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Wl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===xo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Xl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ms?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var gv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,_v=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,ku=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Yr(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new We({vertexShader:gv,fragmentShader:_v,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Nt(new sn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Bu=class extends kn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,_=null,y=typeof XRWebGLBinding<"u",m=new ku,p={},E=e.getContextAttributes(),A=null,M=null,R=[],T=[],g=new mt,v=null,L=null,w=new en;w.viewport=new _e;let k=new en;k.viewport=new _e;let B=[w,k],C=new ol,N=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let rt=R[K];return rt===void 0&&(rt=new Qs,R[K]=rt),rt.getTargetRaySpace()},this.getControllerGrip=function(K){let rt=R[K];return rt===void 0&&(rt=new Qs,R[K]=rt),rt.getGripSpace()},this.getHand=function(K){let rt=R[K];return rt===void 0&&(rt=new Qs,R[K]=rt),rt.getHandSpace()};function J(K){let rt=T.indexOf(K.inputSource);if(rt===-1)return;let lt=R[rt];lt!==void 0&&(lt.update(K.inputSource,K.frame,c||o),lt.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",et);for(let K=0;K<R.length;K++){let rt=T[K];rt!==null&&(T[K]=null,R[K].disconnect(rt))}N=null,W=null,m.reset();for(let K in p)delete p[K];if(t.setRenderTarget(A),f=null,d=null,u=null,s=null,M=null,Zt.stop(),n.isPresenting=!1,t.setPixelRatio(v),t.setSize(g.width,g.height,!1),L!==null){let K=L.camera;K.fov=L.fov,K.zoom=L.zoom,K.updateProjectionMatrix(),L=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&Gt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,n.isPresenting===!0&&Gt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(A=t.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",V),s.addEventListener("inputsourceschange",et),E.xrCompatible!==!0&&await e.makeXRCompatible(),v=t.getPixelRatio(),t.getSize(g),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let lt=null,Pt=null,_t=null;E.depth&&(_t=E.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,lt=E.stencil?si:jn,Pt=E.stencil?ms:Bn);let Wt={colorFormat:e.RGBA8,depthFormat:_t,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Wt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),M=new Oe(d.textureWidth,d.textureHeight,{format:Gn,type:pn,depthTexture:new _i(d.textureWidth,d.textureHeight,Pt,void 0,void 0,void 0,void 0,void 0,void 0,lt),stencilBuffer:E.stencil,colorSpace:t.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let lt={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,e,lt),s.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Oe(f.framebufferWidth,f.framebufferHeight,{format:Gn,type:pn,colorSpace:t.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Zt.setContext(s),Zt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function et(K){for(let rt=0;rt<K.removed.length;rt++){let lt=K.removed[rt],Pt=T.indexOf(lt);Pt>=0&&(T[Pt]=null,R[Pt].disconnect(lt))}for(let rt=0;rt<K.added.length;rt++){let lt=K.added[rt],Pt=T.indexOf(lt);if(Pt===-1){for(let Wt=0;Wt<R.length;Wt++)if(Wt>=T.length){T.push(lt),Pt=Wt;break}else if(T[Wt]===null){T[Wt]=lt,Pt=Wt;break}if(Pt===-1)break}let _t=R[Pt];_t&&_t.connect(lt)}}function Y(K,rt){rt===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(rt.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let rt=K.near,lt=K.far;m.texture!==null&&(m.depthNear>0&&(rt=m.depthNear),m.depthFar>0&&(lt=m.depthFar)),C.near=k.near=w.near=rt,C.far=k.far=w.far=lt,(N!==C.near||W!==C.far)&&(s.updateRenderState({depthNear:C.near,depthFar:C.far}),N=C.near,W=C.far),C.layers.mask=K.layers.mask|6,w.layers.mask=C.layers.mask&-5,k.layers.mask=C.layers.mask&-3;let Pt=K.parent,_t=C.cameras;Y(C,Pt);for(let Wt=0;Wt<_t.length;Wt++)Y(_t[Wt],Pt);C.projectionMatrix.copy(w.projectionMatrix),C.projectionMatrixInverse.copy(w.projectionMatrixInverse),L===null&&K.isPerspectiveCamera&&(L={camera:K,fov:K.fov,zoom:K.zoom}),Q(K,C,Pt)};function Q(K,rt,lt){lt===null?K.matrix.copy(rt.matrixWorld):(K.matrix.copy(lt.matrixWorld),K.matrix.invert(),K.matrix.multiply(rt.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(rt.projectionMatrix),K.projectionMatrixInverse.copy(rt.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Zs*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(C)},this.getCameraTexture=function(K){return p[K]};let Et=null;function ot(K,rt){if(h=rt.getViewerPose(c||o),_=rt,h!==null){let lt=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Pt=!1;lt.length!==C.cameras.length&&(C.cameras.length=0,Pt=!0);for(let Dt=0;Dt<lt.length;Dt++){let re=lt[Dt],fe=null;if(f!==null)fe=f.getViewport(re);else{let Pe=u.getViewSubImage(d,re);fe=Pe.viewport,Dt===0&&(t.setRenderTargetTextures(M,Pe.colorTexture,Pe.depthStencilTexture),t.setRenderTarget(M))}let qt=B[Dt];qt===void 0&&(qt=new en,qt.layers.enable(Dt),qt.viewport=new _e,B[Dt]=qt),qt.matrix.fromArray(re.transform.matrix),qt.matrix.decompose(qt.position,qt.quaternion,qt.scale),qt.projectionMatrix.fromArray(re.projectionMatrix),qt.projectionMatrixInverse.copy(qt.projectionMatrix).invert(),qt.viewport.set(fe.x,fe.y,fe.width,fe.height),Dt===0&&(C.matrix.copy(qt.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),Pt===!0&&C.cameras.push(qt)}let _t=s.enabledFeatures;if(_t&&_t.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let Dt=u.getDepthInformation(lt[0]);Dt&&Dt.isValid&&Dt.texture&&m.init(Dt,s.renderState)}if(_t&&_t.includes("camera-access")&&y){t.state.unbindTexture(),u=n.getBinding();for(let Dt=0;Dt<lt.length;Dt++){let re=lt[Dt].camera;if(re){let fe=p[re];fe||(fe=new Yr,p[re]=fe);let qt=u.getCameraImage(re);fe.sourceTexture=qt}}}}for(let lt=0;lt<R.length;lt++){let Pt=T[lt],_t=R[lt];Pt!==null&&_t!==void 0&&_t.update(Pt,rt,c||o)}Et&&Et(K,rt),rt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:rt}),_=null}let Zt=new Em;Zt.setAnimationLoop(ot),this.setAnimationLoop=function(K){Et=K},this.dispose=function(){}}},xv=new ee,Im=new Xt;Im.set(-1,0,0,0,1,0,0,0,1);function Sv(i,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,bu(i)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,E,A,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,M)):p.isMeshMatcapMaterial?(r(m,p),_(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,E,A):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===qe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===qe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let E=t.get(p),A=E.envMap,M=E.envMapRotation;A&&(m.envMap.value=A,m.envMapRotation.value.setFromMatrix4(xv.makeRotationFromEuler(M)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Im),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,E,A){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*E,m.scale.value=A*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,E){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,e(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===qe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=E.texture,m.transmissionSamplerSize.value.set(E.width,E.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let E=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(E.matrixWorld),m.nearDistance.value=E.shadow.camera.near,m.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Ev(i,t,e,n){let s={},r={};function o(E,A){let M=A.program;n.uniformBlockBinding(E,M,s[E.id])}function a(E,A){let M=s[E.id];M===void 0&&(_(E),M=l(E),s[E.id]=M,E.addEventListener("dispose",m));let R=A.program;n.updateUBOMapping(E,R);let T=t.render.frame;r[E.id]!==T&&(c(E),r[E.id]=T)}function l(E){let A=i.createBuffer(),M=E.__size,R=E.usage;return i.bindBuffer(i.UNIFORM_BUFFER,A),i.bufferData(i.UNIFORM_BUFFER,M,R),i.bindBuffer(i.UNIFORM_BUFFER,null),A}function c(E){let A=s[E.id],M=E.uniforms,R=E.__cache;i.bindBuffer(i.UNIFORM_BUFFER,A);for(let T=0,g=M.length;T<g;T++){let v=M[T];if(Array.isArray(v))for(let L=0,w=v.length;L<w;L++)h(v[L],T,L,R);else h(v,T,0,R)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(E,A,M,R){if(d(E,A,M,R)===!0){let T=E.__offset,g=E.value;if(Array.isArray(g)){let v=0;for(let L=0;L<g.length;L++){let w=g[L],k=y(w,!0);u(w,E.__data,v),v+=k.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,E.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,T,E.__data)}}function u(E,A,M){typeof E=="number"||typeof E=="boolean"?A[M]=E:E.isMatrix3?(A[M]=E.elements[0],A[M+1]=E.elements[1],A[M+2]=E.elements[2],A[M+3]=0,A[M+4]=E.elements[3],A[M+5]=E.elements[4],A[M+6]=E.elements[5],A[M+7]=0,A[M+8]=E.elements[6],A[M+9]=E.elements[7],A[M+10]=E.elements[8],A[M+11]=0):ArrayBuffer.isView(E)?A.set(E.subarray(0,A.length-M),M):E.toArray(A,M)}function d(E,A,M,R){let T=E.value,g=A+"_"+M;if(Array.isArray(T)){R[g]===void 0&&(R[g]=[]);let v=R[g],L=!1;for(let w=0;w<T.length;w++)f(T[w],v,w)===!0&&(L=!0);return L}return f(T,R,g)}function f(E,A,M){if(A[M]===void 0)return typeof E=="number"||typeof E=="boolean"?A[M]=E:ArrayBuffer.isView(E)?A[M]=E.slice():A[M]=E.clone(),!0;{let R=A[M];if(typeof E=="number"||typeof E=="boolean"){if(R!==E)return A[M]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(R.equals(E)===!1)return R.copy(E),!0}}return!1}function _(E){let A=E.uniforms,M=0,R=16;for(let g=0,v=A.length;g<v;g++){let L=Array.isArray(A[g])?A[g]:[A[g]];for(let w=0,k=L.length;w<k;w++){let B=L[w],C=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(A[g])||Array.isArray(B.value),W=M;for(let V=0,et=C.length;V<et;V++){let Y=C[V],Q=y(Y,N),Et=M%R,ot=Et%Q.boundary,Zt=Et+ot;M+=ot,Zt!==0&&R-Zt<Q.storage&&(M+=R-Zt),V===0&&(W=M),M+=Q.storage}let J=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new J((M-W)/Float32Array.BYTES_PER_ELEMENT),B.__offset=W}}let T=M%R;return T>0&&(M+=R-T),E.__size=M,E.__cache={},this}function y(E,A){let M={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(M.boundary=4,M.storage=4):E.isVector2?(M.boundary=8,M.storage=8):E.isVector3||E.isColor?(M.boundary=16,M.storage=12):E.isVector4?(M.boundary=16,M.storage=16):E.isMatrix3?(M.boundary=16,M.storage=48):E.isMatrix4?(M.boundary=16,M.storage=64):E.isTexture?Gt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(M.boundary=16,M.storage=E.byteLength):Gt("WebGLRenderer: Unsupported uniform value type.",E),A===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(E){let A=E.target;A.removeEventListener("dispose",m),i.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function p(){for(let E in s)i.deleteBuffer(s[E]);s={},r={}}return{bind:o,update:a,dispose:p}}var yv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ri=null;function vv(){return ri===null&&(ri=new Wr(yv,16,16,Hi,Fe),ri.name="DFG_LUT",ri.minFilter=un,ri.magFilter=un,ri.wrapS=Zn,ri.wrapT=Zn,ri.generateMipmaps=!1,ri.needsUpdate=!0),ri}var Jl=class{constructor(t={}){let{canvas:e=Xp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=pn}=t;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=o;let y=f,m=new Set([ml,pl,fl]),p=new Set([pn,Bn,ur,ms,hl,ul]),E=new Uint32Array(4),A=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},R=null,T=null,g=[],v=[],L=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ii,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,k=!1,B=null,C=null,N=null,W=null;this._outputColorSpace=hn;let J=0,V=0,et=null,Y=-1,Q=null,Et=new _e,ot=new _e,Zt=null,K=new bt(0),rt=0,lt=e.width,Pt=e.height,_t=1,Wt=null,Te=null,Dt=new _e(0,0,lt,Pt),re=new _e(0,0,lt,Pt),fe=!1,qt=new Oi,Pe=new Xa,Se=!1,on=!1,me=new ee,En=new P,Re=new _e,Ye={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},an=!1;function $e(){return et===null?_t:1}let F=n;function I(S,U){return e.getContext(S,U)}let D,ut,q,Kt,yt,At,b,x,G,nt,tt,ct,dt,Z,j,ht,Rt,O,$,it,at,gt,xt;try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Yt,!1),e.addEventListener("webglcontextrestored",Ot,!1),e.addEventListener("webglcontextcreationerror",St,!1),F===null){let U="webgl2";if(F=I(U,S),F===null)throw I(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ht()}catch(S){throw e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",St,!1),kt("WebGLRenderer: "+S.message),S}function Ht(){D=new NE(F),D.init(),at=new mv(F,D),ut=new vE(F,D,t,at),q=new fv(F,D),ut.reversedDepthBuffer&&d&&q.buffers.depth.setReversed(!0),C=F.createFramebuffer(),N=F.createFramebuffer(),W=F.createFramebuffer(),Kt=new DE(F),yt=new Qy,At=new pv(F,D,q,yt,ut,at,Kt),b=new PE(w),x=new U_(F),gt=new EE(F,x),G=new LE(F,x,Kt,gt),nt=new kE(F,G,x,gt,Kt),O=new FE(F,ut,At),j=new TE(yt),tt=new jy(w,b,D,ut,gt,j),ct=new Sv(w,yt),dt=new ev,Z=new av(D),Rt=new SE(w,b,q,nt,_,l),ht=new dv(w,nt,ut),xt=new Ev(F,Kt,ut,q),$=new yE(F,D,Kt),it=new UE(F,D,Kt),Kt.programs=tt.programs,w.capabilities=ut,w.extensions=D,w.properties=yt,w.renderLists=dt,w.shadowMap=ht,w.state=q,w.info=Kt}y!==pn&&(L=new GE(y,e.width,e.height,a,s,r));let st=new Bu(w,F);this.xr=st,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let S=D.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=D.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return _t},this.setPixelRatio=function(S){S===void 0||S===_t||(_t=S,this.setSize(lt,Pt,!1))},this.getSize=function(S){return S.set(lt,Pt)},this.setSize=function(S,U,X=!0){if(st.isPresenting){Gt("WebGLRenderer: Can't change size while VR device is presenting.");return}lt=S,Pt=U,e.width=Math.floor(S*_t),e.height=Math.floor(U*_t),X===!0&&(e.style.width=S+"px",e.style.height=U+"px"),L!==null&&L.setSize(e.width,e.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(lt*_t,Pt*_t).floor()},this.setDrawingBufferSize=function(S,U,X){lt=S,Pt=U,_t=X,e.width=Math.floor(S*X),e.height=Math.floor(U*X),L!==null&&L.setSize(e.width,e.height),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(y===pn){kt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){Gt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(Et)},this.getViewport=function(S){return S.copy(Dt)},this.setViewport=function(S,U,X,H){S.isVector4?Dt.set(S.x,S.y,S.z,S.w):Dt.set(S,U,X,H),q.viewport(Et.copy(Dt).multiplyScalar($e()).round())},this.getScissor=function(S){return S.copy(re)},this.setScissor=function(S,U,X,H){S.isVector4?re.set(S.x,S.y,S.z,S.w):re.set(S,U,X,H),q.scissor(ot.copy(re).multiplyScalar($e()).round())},this.getScissorTest=function(){return fe},this.setScissorTest=function(S){q.setScissorTest(fe=S)},this.setOpaqueSort=function(S){Wt=S},this.setTransparentSort=function(S){Te=S},this.getClearColor=function(S){return S.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor(...arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,X=!0){let H=0;if(S){let z=!1;if(et!==null){let ft=et.texture.format;z=m.has(ft)}if(z){let ft=et.texture.type,wt=p.has(ft),pt=Rt.getClearColor(),Mt=Rt.getClearAlpha(),Lt=pt.r,Vt=pt.g,ne=pt.b;wt?(E[0]=Lt,E[1]=Vt,E[2]=ne,E[3]=Mt,F.clearBufferuiv(F.COLOR,0,E)):(A[0]=Lt,A[1]=Vt,A[2]=ne,A[3]=Mt,F.clearBufferiv(F.COLOR,0,A))}else H|=F.COLOR_BUFFER_BIT}U&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),B=S},this.dispose=function(){e.removeEventListener("webglcontextlost",Yt,!1),e.removeEventListener("webglcontextrestored",Ot,!1),e.removeEventListener("webglcontextcreationerror",St,!1),L!==null&&L.dispose(),Rt.dispose(),dt.dispose(),Z.dispose(),At.dispose(),yt.dispose(),b.dispose(),nt.dispose(),G.dispose(),gt.dispose(),xt.dispose(),tt.dispose(),st.dispose(),st.removeEventListener("sessionstart",od),st.removeEventListener("sessionend",ad),$i.stop()};function Yt(S){S.preventDefault(),Hr("WebGLRenderer: Context Lost."),k=!0}function Ot(){Hr("WebGLRenderer: Context Restored."),k=!1;let S=Kt.autoReset,U=ht.enabled,X=ht.autoUpdate,H=ht.needsUpdate,z=ht.type;Ht(),Kt.autoReset=S,ht.enabled=U,ht.autoUpdate=X,ht.needsUpdate=H,ht.type=z}function St(S){kt("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function Jt(S){let U=S.target;U.removeEventListener("dispose",Jt),Ne(U)}function Ne(S){Pn(S),yt.remove(S)}function Pn(S){let U=yt.get(S).programs;U!==void 0&&(U.forEach(function(X){tt.releaseProgram(X)}),(S.isShaderMaterial||S.isNodeMaterial)&&tt.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,X,H,z,ft){U===null&&(U=Ye);let wt=z.isMesh&&z.matrixWorld.determinantAffine()<0,pt=T0(S,U,X,H,z);q.setMaterial(H,wt);let Mt=X.index,Lt=1;if(H.wireframe===!0){if(Mt=G.getWireframeAttribute(X),Mt===void 0)return;Lt=2}let Vt=X.drawRange,ne=X.attributes.position,It=Vt.start*Lt,Qt=(Vt.start+Vt.count)*Lt;ft!==null&&(It=Math.max(It,ft.start*Lt),Qt=Math.min(Qt,(ft.start+ft.count)*Lt)),Mt!==null?(It=Math.max(It,0),Qt=Math.min(Qt,Mt.count)):ne!=null&&(It=Math.max(It,0),Qt=Math.min(Qt,ne.count));let we=Qt-It;if(we<0||we===1/0)return;gt.setup(z,H,pt,X,Mt);let xe,ge=$;if(Mt!==null&&(xe=x.get(Mt),ge=it,ge.setIndex(xe)),z.isMesh)H.wireframe===!0?(q.setLineWidth(H.wireframeLinewidth*$e()),ge.setMode(F.LINES)):ge.setMode(F.TRIANGLES);else if(z.isLine){let Ze=H.linewidth;Ze===void 0&&(Ze=1),q.setLineWidth(Ze*$e()),z.isLineSegments?ge.setMode(F.LINES):z.isLineLoop?ge.setMode(F.LINE_LOOP):ge.setMode(F.LINE_STRIP)}else z.isPoints?ge.setMode(F.POINTS):z.isSprite&&ge.setMode(F.TRIANGLES);if(z.isBatchedMesh)if(D.get("WEBGL_multi_draw"))ge.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Ze=z._multiDrawStarts,Ct=z._multiDrawCounts,ln=z._multiDrawCount,ae=Mt?x.get(Mt).bytesPerElement:1,Zi=yt.get(H).currentProgram.getUniforms();for(let Je=0;Je<ln;Je++)Zi.setValue(F,"_gl_DrawID",Je),ge.render(Ze[Je]/ae,Ct[Je])}else if(z.isInstancedMesh)ge.renderInstances(It,we,z.count);else if(X.isInstancedBufferGeometry){let Ze=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ct=Math.min(X.instanceCount,Ze);ge.renderInstances(It,we,Ct)}else ge.render(It,we)};function rd(S,U,X,H){B!==null&&S.isNodeMaterial&&B.setObject(H,S),Se===!0&&j.setState(S,X,!1),S.transparent===!0&&S.side===Cn&&S.forceSinglePass===!1?(S.side=qe,S.needsUpdate=!0,yr(S,U,H),S.side=Bi,S.needsUpdate=!0,yr(S,U,H),S.side=Cn):yr(S,U,H)}this.compile=function(S,U,X=null){X===null&&(X=S),B!==null&&B.renderStart(S,U,X),T=Z.get(X),T.init(U),v.push(T),X.traverseVisible(function(z){z.isLight&&z.layers.test(U.layers)&&(T.pushLight(z),z.castShadow&&T.pushShadow(z))}),S!==X&&S.traverseVisible(function(z){z.isLight&&z.layers.test(U.layers)&&(T.pushLight(z),z.castShadow&&T.pushShadow(z))}),T.setupLights(),B!==null&&B.updateLights(T.state.lightsArray),on=this.localClippingEnabled,Se=j.init(this.clippingPlanes,on),Se===!0&&j.setGlobalState(this.clippingPlanes,U),B!==null&&ht.render(T.state.shadowsArray,X,U);let H=new Set;return S.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let ft=z.material;if(ft)if(Array.isArray(ft))for(let wt=0;wt<ft.length;wt++){let pt=ft[wt];rd(pt,X,U,z),H.add(pt)}else rd(ft,X,U,z),H.add(ft)}),T=v.pop(),B!==null&&B.renderEnd(),H},this.compileAsync=function(S,U,X=null){let H=this.compile(S,U,X);return new Promise(z=>{function ft(){if(H.forEach(function(wt){let Mt=yt.get(wt).currentProgram;(Mt===void 0||Mt.isReady())&&H.delete(wt)}),H.size===0){z(S);return}setTimeout(ft,10)}D.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let Dc=null;function y0(S){Dc&&Dc(S)}function od(){$i.stop()}function ad(){$i.start()}let $i=new Em;$i.setAnimationLoop(y0),typeof self<"u"&&$i.setContext(self),this.setAnimationLoop=function(S){Dc=S,st.setAnimationLoop(S),S===null?$i.stop():$i.start()},st.addEventListener("sessionstart",od),st.addEventListener("sessionend",ad),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){kt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;B!==null&&B.renderStart(S,U);let X=st.enabled===!0&&st.isPresenting===!0,H=L!==null&&(et===null||X)&&L.begin(w,et);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(U),U=st.getCamera()),S.isScene===!0&&S.onBeforeRender(w,S,U,et),T=Z.get(S,v.length),T.init(U),T.state.textureUnits=At.getTextureUnits(),v.push(T),me.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Pe.setFromArrayCamera(U):qt.setFromProjectionMatrix(me,wn,U.reversedDepth),on=this.localClippingEnabled,Se=j.init(this.clippingPlanes,on),R=dt.get(S,g.length),R.init(),g.push(R),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let wt=w.xr.getDepthSensingMesh();wt!==null&&Fc(wt,U,-1/0,w.sortObjects)}Fc(S,U,0,w.sortObjects),R.finish(),B!==null&&B.updateLights(T.state.lightsArray),w.sortObjects===!0&&R.sort(Wt,Te),an=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,an&&Rt.addToRenderList(R,S),this.info.autoReset===!0&&this.info.reset(),Se===!0&&j.beginShadows();let z=T.state.shadowsArray;if(ht.render(z,S,U),Se===!0&&j.endShadows(),(H&&L.hasRenderPass())===!1){let wt=R.opaque,pt=R.transmissive;if(T.setupLights(),U.isArrayCamera){let Mt=U.cameras;if(pt.length>0)for(let Lt=0,Vt=Mt.length;Lt<Vt;Lt++){let ne=Mt[Lt];cd(wt,pt,S,ne)}an&&Rt.render(S);for(let Lt=0,Vt=Mt.length;Lt<Vt;Lt++){let ne=Mt[Lt];ld(R,S,ne,ne.viewport)}}else pt.length>0&&cd(wt,pt,S,U),an&&Rt.render(S),ld(R,S,U)}et!==null&&V===0&&(At.updateMultisampleRenderTarget(et),At.updateRenderTargetMipmap(et)),H&&L.end(w),S.isScene===!0&&S.onAfterRender(w,S,U),gt.resetDefaultState(),Y=-1,Q=null,v.pop(),v.length>0?(T=v[v.length-1],At.setTextureUnits(T.state.textureUnits),Se===!0&&j.setGlobalState(w.clippingPlanes,T.state.camera)):T=null,g.pop(),g.length>0?R=g[g.length-1]:R=null,B!==null&&B.renderEnd()};function Fc(S,U,X,H){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)T.pushLight(S),S.castShadow&&T.pushShadow(S);else if(S.isSprite){let wt=U.isArrayCamera?Pe:qt;if(!S.frustumCulled||S.intersectsFrustum(wt)){H&&Re.setFromMatrixPosition(S.matrixWorld).applyMatrix4(me);let pt=nt.update(S),Mt=S.material;Mt.visible&&R.push(S,pt,Mt,X,Re.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){let wt=U.isArrayCamera?Pe:qt;if(!S.frustumCulled||S.intersectsFrustum(wt)){let pt=nt.update(S),Mt=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Re.copy(S.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),Re.copy(pt.boundingSphere.center)),Re.applyMatrix4(S.matrixWorld).applyMatrix4(me)),Array.isArray(Mt)){let Lt=pt.groups;for(let Vt=0,ne=Lt.length;Vt<ne;Vt++){let It=Lt[Vt],Qt=Mt[It.materialIndex];Qt&&Qt.visible&&R.push(S,pt,Qt,X,Re.z,It,U)}}else Mt.visible&&R.push(S,pt,Mt,X,Re.z,null,U)}}}let ft=S.children;for(let wt=0,pt=ft.length;wt<pt;wt++)Fc(ft[wt],U,X,H)}function ld(S,U,X,H){let{opaque:z,transmissive:ft,transparent:wt}=S;T.setupLightsView(X),Se===!0&&j.setGlobalState(w.clippingPlanes,X),H&&q.viewport(Et.copy(H)),z.length>0&&Do(z,U,X),ft.length>0&&Do(ft,U,X),wt.length>0&&Do(wt,U,X),q.buffers.depth.setTest(!0),q.buffers.depth.setMask(!0),q.buffers.color.setMask(!0),q.setPolygonOffset(!1)}function cd(S,U,X,H){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[H.id]===void 0){let It=D.has("EXT_color_buffer_half_float")||D.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[H.id]=new Oe(1,1,{generateMipmaps:!0,type:It?Fe:pn,minFilter:ps,samples:Math.max(4,ut.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:te.workingColorSpace})}let ft=T.state.transmissionRenderTarget[H.id],wt=H.viewport||Et;ft.setSize(wt.z*w.transmissionResolutionScale,wt.w*w.transmissionResolutionScale);let pt=w.getRenderTarget(),Mt=w.getActiveCubeFace(),Lt=w.getActiveMipmapLevel();w.setRenderTarget(ft),w.getClearColor(K),rt=w.getClearAlpha(),rt<1&&w.setClearColor(16777215,.5),w.clear(),an&&Rt.render(X);let Vt=w.toneMapping;w.toneMapping=ii;let ne=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),T.setupLightsView(H),Se===!0&&j.setGlobalState(w.clippingPlanes,H),Do(S,X,H),At.updateMultisampleRenderTarget(ft),At.updateRenderTargetMipmap(ft),D.has("WEBGL_multisampled_render_to_texture")===!1){let It=!1;for(let Qt=0,we=U.length;Qt<we;Qt++){let xe=U[Qt],{object:ge,geometry:Ze,material:Ct,group:ln}=xe;if(Ct.side===Cn&&ge.layers.test(H.layers)){let ae=Ct.side;Ct.side=qe,Ct.needsUpdate=!0,hd(ge,X,H,Ze,Ct,ln),Ct.side=ae,Ct.needsUpdate=!0,It=!0}}It===!0&&(At.updateMultisampleRenderTarget(ft),At.updateRenderTargetMipmap(ft))}w.setRenderTarget(pt,Mt,Lt),w.setClearColor(K,rt),ne!==void 0&&(H.viewport=ne),w.toneMapping=Vt}function Do(S,U,X){let H=U.isScene===!0?U.overrideMaterial:null;for(let z=0,ft=S.length;z<ft;z++){let wt=S[z],{object:pt,geometry:Mt,group:Lt}=wt,Vt=wt.material;Vt.allowOverride===!0&&H!==null&&(Vt=H),pt.layers.test(X.layers)&&hd(pt,U,X,Mt,Vt,Lt)}}function hd(S,U,X,H,z,ft){B!==null&&z.isNodeMaterial&&B.setObject(S,z),S.onBeforeRender(w,U,X,H,z,ft),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),z.onBeforeRender(w,U,X,H,S,ft),z.transparent===!0&&z.side===Cn&&z.forceSinglePass===!1?(z.side=qe,z.needsUpdate=!0,w.renderBufferDirect(X,U,H,z,S,ft),z.side=Bi,z.needsUpdate=!0,w.renderBufferDirect(X,U,H,z,S,ft),z.side=Cn):w.renderBufferDirect(X,U,H,z,S,ft),S.onAfterRender(w,U,X,H,z,ft)}function ud(S){let U=0;for(let X of S)X.texture!==null&&U++;return U}function yr(S,U,X){U.isScene!==!0&&(U=Ye);let H=yt.get(S),z=T.state.lights,ft=T.state.shadowsArray,wt=z.state.version,pt=tt.getParameters(S,z.state,ft,U,X,T.state.lightProbeGridArray),Mt=tt.getProgramCacheKey(pt),Lt=H.programs;H.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,H.fog=U.fog;let Vt=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;H.envMap=b.get(S.envMap||H.environment,Vt),H.envMapRotation=H.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Lt===void 0&&(S.addEventListener("dispose",Jt),Lt=new Map,H.programs=Lt,H.programVariants=new Map);let ne=Lt.get(Mt);if(ne!==void 0){if(H.currentProgram===ne&&H.lightsStateVersion===wt)return fd(S,pt),ne}else pt.uniforms=tt.getUniforms(S),B!==null&&S.isNodeMaterial&&B.build(S,X,pt),S.onBeforeCompile(pt,w),ne=tt.acquireProgram(pt,Mt),Lt.set(Mt,ne),H.uniforms=pt.uniforms;let It=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(It.clippingPlanes=j.uniform),fd(S,pt),H.needsLights=b0(S),H.lightsStateVersion=wt,H.needsLights&&(It.ambientLightColor.value=z.state.ambient,It.sunLights.value=z.state.sun,It.sunLightShadows.value=z.state.sunShadow,It.directionalLights.value=z.state.directional,It.directionalLightShadows.value=z.state.directionalShadow,It.spotLights.value=z.state.spot,It.spotLightShadows.value=z.state.spotShadow,It.rectAreaLights.value=z.state.rectArea,It.ltc_1.value=z.state.rectAreaLTC1,It.ltc_2.value=z.state.rectAreaLTC2,It.pointLights.value=z.state.point,It.pointLightShadows.value=z.state.pointShadow,It.hemisphereLights.value=z.state.hemi,It.sunShadowMatrix.value=z.state.sunShadowMatrix,It.sunShadowCascade.value=z.state.sunShadowCascade,It.directionalShadowMatrix.value=z.state.directionalShadowMatrix,It.spotLightMatrix.value=z.state.spotLightMatrix,It.spotLightMap.value=z.state.spotLightMap,It.pointShadowMatrix.value=z.state.pointShadowMatrix),H.numLightProbeGrids=ud(T.state.lightProbeGridArray),H.currentProgram=ne,H.uniformsList=null,ne}function v0(S,U,X,H,z){let ft=yt.get(S),wt=ft.currentProgram.id+","+H+","+z,pt=ft.programVariants.get(wt);return pt===void 0?(pt=yr(S,U,X),ft.programVariants.set(wt,pt)):(ft.currentProgram=pt,ft.uniformsList=null,ft.outputColorSpace=H,ft.toneMapping=z),pt}function dd(S){if(S.uniformsList===null){let U=S.currentProgram.getUniforms();S.uniformsList=dr.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function fd(S,U){let X=yt.get(S);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function T0(S,U,X,H,z){U.isScene!==!0&&(U=Ye),At.resetTextureUnits();let ft=U.fog,wt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?U.environment:null,pt=et===null?w.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:te.workingColorSpace,Mt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Lt=b.get(H.envMap||wt,Mt),Vt=H.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,ne=!!X.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),It=!!X.morphAttributes.position,Qt=!!X.morphAttributes.normal,we=!!X.morphAttributes.color,xe=ii;H.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(xe=w.toneMapping);let ge=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Ze=ge!==void 0?ge.length:0,Ct=yt.get(H),ln=T.state.lights;if(Se===!0&&(on===!0||S!==Q)){let Ee=S===Q&&H.id===Y;j.setState(H,S,Ee)}let ae=!1,Zi=!1;H.version===Ct.__version?Ct.needsLights&&Ct.lightsStateVersion!==ln.state.version||z.isBatchedMesh&&Ct.batching===!1||!z.isBatchedMesh&&Ct.batching===!0||z.isBatchedMesh&&Ct.batchingColor===!0&&z._colorsTexture===null||z.isBatchedMesh&&Ct.batchingColor===!1&&z._colorsTexture!==null||z.isInstancedMesh&&Ct.instancing===!1||!z.isInstancedMesh&&Ct.instancing===!0||z.isSkinnedMesh&&Ct.skinning===!1||!z.isSkinnedMesh&&Ct.skinning===!0||z.isInstancedMesh&&Ct.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Ct.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Ct.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Ct.instancingMorph===!1&&z.morphTexture!==null||Ct.envMap!==Lt||H.fog===!0&&Ct.fog!==ft||Ct.numClippingPlanes!==void 0&&(Ct.numClippingPlanes!==j.numPlanes||Ct.numIntersection!==j.numIntersection)||Ct.vertexAlphas!==Vt||Ct.vertexTangents!==ne||Ct.morphTargets!==It||Ct.morphNormals!==Qt||Ct.morphColors!==we||Ct.morphTargetsCount!==Ze||Ct.numLightProbeGrids!==ud(T.state.lightProbeGridArray)?ae=!0:(Ct.outputColorSpace!==pt||Ct.toneMapping!==xe)&&(Zi=!0):(ae=!0,Ct.__version=H.version);let Je=Ct.currentProgram;(ae===!0||Zi===!0)&&(Je=Zi===!0?v0(H,U,z,pt,xe):yr(H,U,z),B&&H.isNodeMaterial&&B.onUpdateProgram(H,Je,Ct));let Fo=!1,Mi=!1,Ji=!1,se=Je.getUniforms(),ze=Ct.uniforms;if(q.useProgram(Je.program)&&(Fo=!0,Mi=!0,Ji=!0),H.id!==Y&&(Y=H.id,Mi=!0),Fo||Q!==S){q.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),se.setValue(F,"projectionMatrix",S.projectionMatrix),se.setValue(F,"viewMatrix",S.matrixWorldInverse);let De=se.map.cameraPosition;De!==void 0&&De.setValue(F,En.setFromMatrixPosition(S.matrixWorld)),ut.logarithmicDepthBuffer&&se.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&se.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),Q!==S&&(Q=S,Mi=!0,Ji=!0)}if(Ct.needsLights&&(ln.state.sunShadowMap.length>0&&se.setValue(F,"sunShadowMap",ln.state.sunShadowMap,At),ln.state.directionalShadowMap.length>0&&se.setValue(F,"directionalShadowMap",ln.state.directionalShadowMap,At),ln.state.spotShadowMap.length>0&&se.setValue(F,"spotShadowMap",ln.state.spotShadowMap,At),ln.state.pointShadowMap.length>0&&se.setValue(F,"pointShadowMap",ln.state.pointShadowMap,At)),z.isSkinnedMesh){se.setOptional(F,z,"bindMatrix"),se.setOptional(F,z,"bindMatrixInverse");let Ee=z.skeleton;Ee&&(Ee.boneTexture===null&&Ee.computeBoneTexture(),se.setValue(F,"boneTexture",Ee.boneTexture,At))}z.isBatchedMesh&&(se.setOptional(F,z,"batchingTexture"),se.setValue(F,"batchingTexture",z._matricesTexture,At),se.setOptional(F,z,"batchingIdTexture"),se.setValue(F,"batchingIdTexture",z._indirectTexture,At),se.setOptional(F,z,"batchingColorTexture"),z._colorsTexture!==null&&se.setValue(F,"batchingColorTexture",z._colorsTexture,At));let Nn=X.morphAttributes;if((Nn.position!==void 0||Nn.normal!==void 0||Nn.color!==void 0)&&O.update(z,X,Je),(Mi||Ct.receiveShadow!==z.receiveShadow)&&(Ct.receiveShadow=z.receiveShadow,se.setValue(F,"receiveShadow",z.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&U.environment!==null&&(ze.envMapIntensity.value=U.environmentIntensity),ze.dfgLUT!==void 0&&(ze.dfgLUT.value=vv()),Mi){if(se.setValue(F,"toneMappingExposure",w.toneMappingExposure),Ct.needsLights&&M0(ze,Ji),ft&&H.fog===!0&&ct.refreshFogUniforms(ze,ft),ct.refreshMaterialUniforms(ze,H,_t,Pt,T.state.transmissionRenderTarget[S.id]),Ct.needsLights&&Ct.numLightProbeGrids>0){let Ee=M,De=0;for(let qn of T.state.lightProbeGridArray)qn.texture!==null&&(Ee.textures[De]=qn.texture,Ee.min[De]=qn.boundingBox.min,Ee.max[De]=qn.boundingBox.max,Ee.resolution[De]=qn.resolution,Ee.intensity[De]=qn.intensity,De++);for(let qn in Ee)Ee[qn].length=De;ze.probesSH.value=Ee.textures,ze.probesMin.value=Ee.min,ze.probesMax.value=Ee.max,ze.probesResolution.value=Ee.resolution,ze.probesIntensity.value=Ee.intensity}dr.upload(F,dd(Ct),ze,At)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(dr.upload(F,dd(Ct),ze,At),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&se.setValue(F,"center",z.center),se.setValue(F,"modelViewMatrix",z.modelViewMatrix),se.setValue(F,"normalMatrix",z.normalMatrix),se.setValue(F,"modelMatrix",z.matrixWorld),H.uniformsGroups!==void 0){let Ee=H.uniformsGroups;for(let De=0,qn=Ee.length;De<qn;De++){let md=Ee[De];xt.update(md,Je),xt.bind(md,Je)}}return Je}function M0(S,U){S.ambientLightColor.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function b0(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(S,U,X){let H=yt.get(S);H.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),yt.get(S.texture).__webglTexture=U,yt.get(S.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:X,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){let X=yt.get(S);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,X=0){et=S,J=U,V=X;let H=null,z=!1,ft=!1;if(S){let pt=yt.get(S);if(pt.__useDefaultFramebuffer!==void 0){q.bindFramebuffer(F.FRAMEBUFFER,pt.__webglFramebuffer),Et.copy(S.viewport),ot.copy(S.scissor),Zt=S.scissorTest,q.viewport(Et),q.scissor(ot),q.setScissorTest(Zt),Y=-1;return}else if(pt.__webglFramebuffer===void 0)At.setupRenderTarget(S);else if(pt.__hasExternalTextures)At.rebindTextures(S,yt.get(S.texture).__webglTexture,yt.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let Vt=S.depthTexture;if(pt.__boundDepthTexture!==Vt){if(Vt!==null&&yt.has(Vt)&&(S.width!==Vt.image.width||S.height!==Vt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");At.setupDepthRenderbuffer(S)}}let Mt=S.texture;(Mt.isData3DTexture||Mt.isDataArrayTexture||Mt.isCompressedArrayTexture)&&(ft=!0);let Lt=yt.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Lt[U])?H=Lt[U][X]:H=Lt[U],z=!0):S.samples>0&&At.useMultisampledRTT(S)===!1?H=yt.get(S).__webglMultisampledFramebuffer:Array.isArray(Lt)?H=Lt[X]:H=Lt,Et.copy(S.viewport),ot.copy(S.scissor),Zt=S.scissorTest}else Et.copy(Dt).multiplyScalar(_t).round(),ot.copy(re).multiplyScalar(_t).round(),Zt=fe;if(X!==0&&(H=C),q.bindFramebuffer(F.FRAMEBUFFER,H)&&q.drawBuffers(S,H),q.viewport(Et),q.scissor(ot),q.setScissorTest(Zt),z){let pt=yt.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,pt.__webglTexture,X)}else if(ft){let pt=U;for(let Mt=0;Mt<S.textures.length;Mt++){let Lt=yt.get(S.textures[Mt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+Mt,Lt.__webglTexture,X,pt)}}else if(S!==null&&X!==0){let pt=yt.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,pt.__webglTexture,X)}Y=-1};function pd(S){let U=yt.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=ut.textureFormatReadable(S.format),U.__typeReadable=ut.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,X,H,z,ft,wt,pt=0){if(!(S&&S.isWebGLRenderTarget)){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Mt=yt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&wt!==void 0&&(Mt=Mt[wt]),Array.isArray(Mt)&&(Mt=Mt[0]),Mt){let Lt=q.getBoundFramebuffer(F.READ_FRAMEBUFFER);q.bindFramebuffer(F.READ_FRAMEBUFFER,Mt);try{let Vt=S.textures[pt],ne=Vt.format,It=Vt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pt);let Qt=pd(Vt);if(Qt.__formatReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Qt.__typeReadable===!1){kt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-H&&X>=0&&X<=S.height-z&&F.readPixels(U,X,H,z,at.convert(ne),at.convert(It),ft)}finally{q.bindFramebuffer(F.READ_FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(S,U,X,H,z,ft,wt,pt=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Mt=yt.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&wt!==void 0&&(Mt=Mt[wt]),Array.isArray(Mt)&&(Mt=Mt[0]),Mt)if(U>=0&&U<=S.width-H&&X>=0&&X<=S.height-z){let Lt=q.getBoundFramebuffer(F.READ_FRAMEBUFFER);q.bindFramebuffer(F.READ_FRAMEBUFFER,Mt);let Vt=S.textures[pt],ne=Vt.format,It=Vt.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pt);let Qt=pd(Vt);if(Qt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Qt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let we=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,we),F.bufferData(F.PIXEL_PACK_BUFFER,ft.byteLength,F.STREAM_READ),F.readPixels(U,X,H,z,at.convert(ne),at.convert(It),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),q.bindFramebuffer(F.READ_FRAMEBUFFER,Lt);let xe=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await qp(F,xe,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,we),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ft),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(we),F.deleteSync(xe),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,X=0){let H=Math.pow(2,-X),z=Math.floor(S.image.width*H),ft=Math.floor(S.image.height*H),wt=U!==null?U.x:0,pt=U!==null?U.y:0;At.setTexture2D(S,0),q.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,wt,pt,z,ft),q.unbindTexture()},this.copyTextureToTexture=function(S,U,X=null,H=null,z=0,ft=0){let wt,pt,Mt,Lt,Vt,ne,It,Qt,we,xe=S.isCompressedTexture?S.mipmaps[ft]:S.image;if(X!==null)wt=X.max.x-X.min.x,pt=X.max.y-X.min.y,Mt=X.isBox3?X.max.z-X.min.z:1,Lt=X.min.x,Vt=X.min.y,ne=X.isBox3?X.min.z:0;else{let se=Math.pow(2,-z);wt=Math.floor(S.width*se),pt=Math.floor(S.height*se),S.isDataArrayTexture?Mt=xe.depth:S.isData3DTexture?Mt=Math.floor(xe.depth*se):Mt=1,Lt=0,Vt=0,ne=0}H!==null?(It=H.x,Qt=H.y,we=H.z):(It=0,Qt=0,we=0);let ge=at.convert(U.format),Ze=at.convert(U.type),Ct;U.isData3DTexture?(At.setTexture3D(U,0),Ct=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(At.setTexture2DArray(U,0),Ct=F.TEXTURE_2D_ARRAY):(At.setTexture2D(U,0),Ct=F.TEXTURE_2D),q.activeTexture(F.TEXTURE0),q.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),q.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),q.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);let ln=q.getParameter(F.UNPACK_ROW_LENGTH),ae=q.getParameter(F.UNPACK_IMAGE_HEIGHT),Zi=q.getParameter(F.UNPACK_SKIP_PIXELS),Je=q.getParameter(F.UNPACK_SKIP_ROWS),Fo=q.getParameter(F.UNPACK_SKIP_IMAGES);q.pixelStorei(F.UNPACK_ROW_LENGTH,xe.width),q.pixelStorei(F.UNPACK_IMAGE_HEIGHT,xe.height),q.pixelStorei(F.UNPACK_SKIP_PIXELS,Lt),q.pixelStorei(F.UNPACK_SKIP_ROWS,Vt),q.pixelStorei(F.UNPACK_SKIP_IMAGES,ne);let Mi=S.isDataArrayTexture||S.isData3DTexture,Ji=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){let se=yt.get(S),ze=yt.get(U),Nn=yt.get(se.__renderTarget),Ee=yt.get(ze.__renderTarget);q.bindFramebuffer(F.READ_FRAMEBUFFER,Nn.__webglFramebuffer),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,Ee.__webglFramebuffer);for(let De=0;De<Mt;De++)Mi&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,yt.get(S).__webglTexture,z,ne+De),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,yt.get(U).__webglTexture,ft,we+De)),F.blitFramebuffer(Lt,Vt,Lt+wt,Vt+pt,It,Qt,It+wt,Qt+pt,F.DEPTH_BUFFER_BIT,F.NEAREST);q.bindFramebuffer(F.READ_FRAMEBUFFER,null),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(z!==0||S.isRenderTargetTexture||yt.has(S)){let se=yt.get(S),ze=yt.get(U);q.bindFramebuffer(F.READ_FRAMEBUFFER,N),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,W);for(let Nn=0;Nn<Mt;Nn++)Mi?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,se.__webglTexture,z,ne+Nn):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,se.__webglTexture,z),Ji?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ze.__webglTexture,ft,we+Nn):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,ze.__webglTexture,ft),z!==0?F.blitFramebuffer(Lt,Vt,Lt+wt,Vt+pt,It,Qt,It+wt,Qt+pt,F.COLOR_BUFFER_BIT,F.NEAREST):Ji?F.copyTexSubImage3D(Ct,ft,It,Qt,we+Nn,Lt,Vt,wt,pt):F.copyTexSubImage2D(Ct,ft,It,Qt,Lt,Vt,wt,pt);q.bindFramebuffer(F.READ_FRAMEBUFFER,null),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else Ji?S.isDataTexture||S.isData3DTexture?F.texSubImage3D(Ct,ft,It,Qt,we,wt,pt,Mt,ge,Ze,xe.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(Ct,ft,It,Qt,we,xe.width,xe.height,Mt,ge,xe.data):F.texSubImage3D(Ct,ft,It,Qt,we,wt,pt,Mt,ge,Ze,xe):S.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ft,It,Qt,wt,pt,ge,Ze,xe.data):S.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ft,It,Qt,xe.width,xe.height,ge,xe.data):F.texSubImage2D(F.TEXTURE_2D,ft,It,Qt,wt,pt,ge,Ze,xe);q.pixelStorei(F.UNPACK_ROW_LENGTH,ln),q.pixelStorei(F.UNPACK_IMAGE_HEIGHT,ae),q.pixelStorei(F.UNPACK_SKIP_PIXELS,Zi),q.pixelStorei(F.UNPACK_SKIP_ROWS,Je),q.pixelStorei(F.UNPACK_SKIP_IMAGES,Fo),ft===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&F.generateMipmap(Ct),q.unbindTexture()},this.initRenderTarget=function(S){yt.get(S).__webglFramebuffer===void 0&&At.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?At.setTextureCube(S,0):S.isData3DTexture?At.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?At.setTexture2DArray(S,0):At.setTexture2D(S,0),q.unbindTexture()},this.resetState=function(){J=0,V=0,et=null,q.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=te._getDrawingBufferColorSpace(t),e.unpackColorSpace=te._getUnpackColorSpace()}};var Ae={x0:-16,z0:-11,x1:16,z1:11},Mo=2.3,Vi=4,ai=5,pe={manager:{id:"manager",title:"M\xDCD\xDCR",rect:{x0:-16,z0:-11,x1:-8.5,z1:-4},color:14721852},research:{id:"research",title:"ARA\u015ETIRMA & PLANLAMA",rect:{x0:-8.5,z0:-11,x1:0,z1:-4},color:4163288},dev:{id:"dev",title:"GEL\u0130\u015ET\u0130RME",rect:{x0:0,z0:-11,x1:8.5,z1:-4},color:2859887},design:{id:"design",title:"TASARIM & \u0130\xC7ER\u0130K",rect:{x0:-8.5,z0:-1.5,x1:-1,z1:5.5},color:14705022},qa:{id:"qa",title:"QA & DENET\u0130M",rect:{x0:1,z0:-1.5,x1:8.5,z1:5.5},color:9071574},tech:{id:"tech",title:"TEKN\u0130K DEPARTMAN",rect:{x0:8.5,z0:-11,x1:16,z1:2},color:2605272},coffee:{id:"coffee",title:"KAHVE MOLASI",rect:{x0:-16,z0:-1.5,x1:-8.5,z1:11},color:14256718},library:{id:"library",title:"K\xDCT\xDCPHANE & AR\u015E\u0130V",rect:{x0:8.5,z0:2,x1:16,z1:11},color:13209402},lobby:{id:"lobby",title:"AI OF\u0130S",rect:{x0:-8.5,z0:5.5,x1:8.5,z1:11},color:9280168}},bo=["research","dev","design","qa"],tc={research:"Ara\u015Ft\u0131rma",dev:"Geli\u015Ftirme",design:"Tasar\u0131m",qa:"QA"},Ao=[{axis:"z",at:-8.5,from:-11,to:-4,doors:[]},{axis:"x",at:-4,from:-16,to:-8.5,doors:[{at:-10.4,width:1.6}]},{axis:"z",at:0,from:-11,to:-4,doors:[]},{axis:"x",at:-4,from:-8.5,to:0,doors:[{at:-5.5,width:1.6}]},{axis:"x",at:-4,from:0,to:8.5,doors:[{at:3,width:1.6}]},{axis:"x",at:-1.5,from:-8.5,to:-1,doors:[{at:-3.6,width:1.6}]},{axis:"x",at:5.5,from:-8.5,to:-1,doors:[{at:-3.6,width:1.6}]},{axis:"z",at:-1,from:-1.5,to:5.5,doors:[]},{axis:"x",at:-1.5,from:1,to:8.5,doors:[{at:2.7,width:1.6}]},{axis:"x",at:5.5,from:1,to:8.5,doors:[{at:2.7,width:1.6}]},{axis:"z",at:1,from:-1.5,to:5.5,doors:[]},{axis:"z",at:8.5,from:-11,to:2,doors:[{at:-2.75,width:1.7}]},{axis:"x",at:2,from:8.5,to:16,doors:[{at:10.1,width:1.7}]},{axis:"z",at:8.5,from:2,to:11,doors:[{at:8.2,width:1.7}]},{axis:"x",at:-1.5,from:-16,to:-8.5,doors:[{at:-11.4,width:2}]},{axis:"z",at:-8.5,from:-1.5,to:11,doors:[{at:8.2,width:1.7}]}],Ge=Math.PI/2,mn=[],Wi=new Map;function ie(i,t,e,n,s,r,o=0,a){let l={kind:i,zone:t,x:e,z:n,w:s,d:r,rot:o,ref:a,index:mn.filter(c=>c.kind===i).length};return mn.push(l),l}function Ie(i,t,e,n,s,r,o=0,a={x:n,z:s}){Wi.set(i,{id:i,kind:t,zone:e,x:n,z:s,facing:r,seat:o,approach:a})}function Om(i,t,e){let n=Math.cos(i.rot),s=Math.sin(i.rot);return{x:i.x+t*n+e*s,z:i.z-t*s+e*n}}function ec(i,t,e,n,s,r,o,a,l,c=0){let h=ie(i,s,r,o,a,l,c,e),u=Om(h,0,l/2+.34);ie(t,s,u.x,u.z,.56,.56,c+Math.PI,e),Ie(e,n,s,u.x,u.z,c+Math.PI,.42,Om(h,0,l/2+1.1))}ec("execDesk","execChair","mgr-desk","managerDesk","manager",-12.5,-7.2,2.6,1.05,Math.PI);Ie("mgr-board","managerBoard","manager",-14.3,-9.9,1.9);Ie("mgr-front","managerFront","manager",-10.3,-5.9,.5);ie("guestChair","manager",-13.3,-5.7,.6,.6,Math.PI);ie("guestChair","manager",-12,-5.7,.6,.6,Math.PI);ie("cabinet","manager",-15.6,-7.4,2.2,.5,Ge);ie("bigPlant","manager",-15.4,-4.8,.7,.7);ie("bigPlant","manager",-9.2,-10.3,.7,.7);var Pm={research:[-6.9,-4.25,-1.6],dev:[1.6,4.25,6.9],design:[-7.2,-4.75,-2.3],qa:[4.9,7.25]};for(let i of bo){let t=pe[i].rect.z0;[1.5,4.15].forEach((e,n)=>Pm[i].forEach((s,r)=>{ec("desk","chair",`${i}-${n*Pm[i].length+r+1}`,"desk",i,s,t+e,1.5,.75)}))}ie("plant","research",-8.05,-4.45,.45,.45);ie("plant","dev",8.05,-4.45,.45,.45);ie("plant","design",-8.05,5.05,.45,.45);ie("plant","qa",8.05,5.05,.45,.45);for(let[i,t]of[.7,2,3.3].entries())Ie(`review-${i+1}`,"review","qa",2.35,t,-Ge);for(let i=0;i<Vi;i++){let t=9.75+i*1.4;ie("rack","tech",t,-10.25,1.15,.95,0,String(i)),Ie(`rack-${i+1}`,"rack","tech",t,-8.95,Math.PI)}ie("cooling","tech",15.35,-10.25,.95,.95);[[12.35,-6.7],[14.65,-6.7],[12.35,-3.5],[14.65,-3.5]].forEach(([i,t],e)=>{ec("bashDesk","chair",`bash-${e+1}`,"bash","tech",i,t,1.55,.8)});ec("analysisDesk","chair","analysis","analysis","tech",9.35,-6.4,1.7,.6,Ge);ie("elevator","tech",15.25,1.15,1.3,1.3,-Ge);Ie("service","service","tech",14.1,1.15,-Ge);ie("counter","coffee",-15.5,2.3,4.4,.85,Ge);ie("fridge","coffee",-15.5,-.75,.85,.8,Ge);Ie("machine-1","machine","coffee",-14.55,1.5,-Ge);Ie("machine-2","machine","coffee",-14.55,2.7,-Ge);[[-12.1,1.3],[-10.4,3.7]].forEach(([i,t],e)=>{ie("bistro","coffee",i,t,.8,.8);for(let[n,s]of[-1,1].entries())ie("stool","coffee",i+s*.78,t,.36,.36),Ie(`bistro-${e*2+n+1}`,"coffeeSeat","coffee",i+s*.78,t,-s*Ge,.6,{x:i+s*.85,z:t+.6})});ie("sofa","coffee",-15.35,7.6,2.8,.95,Ge);Ie("sofa-1","coffeeSeat","coffee",-15.2,6.95,Ge,.38,{x:-14.4,z:6.95});Ie("sofa-2","coffeeSeat","coffee",-15.2,8.25,Ge,.38,{x:-14.4,z:8.25});ie("coffeeTable","coffee",-13.3,7.6,1.5,.8,Ge);[6.8,8.6].forEach((i,t)=>{ie("armchair","coffee",-11.4,i,.9,.9,-Ge),Ie(`armchair-${t+1}`,"coffeeSeat","coffee",-11.5,i,-Ge,.38,{x:-12.25,z:i})});Ie("stand-1","coffeeStand","coffee",-13.6,4.4,2.2);Ie("stand-2","coffeeStand","coffee",-12.7,4.9,-1.2);Ie("stand-3","coffeeStand","coffee",-13.2,3.7,.2);ie("water","coffee",-9.1,-.85,.45,.45);ie("bigPlant","coffee",-15.4,10.3,.7,.7);ie("bigPlant","coffee",-9.2,10.3,.7,.7);ie("shelf","library",12.5,2.4,2.1,.5,0);ie("shelf","library",14.75,2.4,2.1,.5,0);ie("shelf","library",8.9,4.9,2.6,.5,Ge);Ie("shelf-1","shelf","library",12.5,3.15,Math.PI);Ie("shelf-2","shelf","library",14.75,3.15,Math.PI);Ie("shelf-3","shelf","library",9.65,4.4,-Ge);Ie("shelf-4","shelf","library",9.65,5.4,-Ge);[[12.2,5.9],[13.9,8.9]].forEach(([i,t],e)=>{ie("readTable","library",i,t,2,.95);for(let[n,s]of[-1,1].entries()){let r=i+s*.45,o=t+s*.83,a=s>0?Math.PI:0;ie("chair","library",r,o,.56,.56,a),Ie(`read-${e*2+n+1}`,"read","library",r,o,a,.42,{x:r-s*.75,z:t+s*.95})}});ie("plant","library",15.5,10.5,.45,.45);ie("plant","library",9,10.5,.45,.45);ie("reception","lobby",-5.3,8,2.6,.9);ie("bench","lobby",5.4,9.9,2.6,.7,Math.PI);ie("bigPlant","lobby",3.5,10.2,.7,.7);ie("bigPlant","lobby",7.7,10.2,.7,.7);ie("bigPlant","lobby",-7.8,10.2,.7,.7);Ie("entrance","entrance","lobby",0,10.4,Math.PI);for(let i=0;i<8;i++)Ie(`overflow-${i+1}`,"overflow","lobby",3.2+i%4*1.15,6.9+Math.floor(i/4)*1.3,.6);function nc(i){let t=Math.abs(Math.sin(i.rot))>.5,e=(t?i.d:i.w)/2,n=(t?i.w:i.d)/2;return{x0:i.x-e,z0:i.z-n,x1:i.x+e,z1:i.z+n}}function Ro(i){let t=[],e=i.from;for(let n of[...i.doors].sort((s,r)=>s.at-r.at))t.push([e,n.at-n.width/2]),e=n.at+n.width/2;return t.push([e,i.to]),t}function _s(i,t){return[...Wi.values()].filter(e=>e.kind===i&&(!t||e.zone===t))}function xs(i){let t=Wi.get(i);if(!t)throw new Error(`Bilinmeyen durak: ${i}`);return t}var wo=new P;function On(i,t,e,n,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;wo.copy(t),wo[n]=0,wo.normalize();let c=.5*o/(o+a),h=1-wo.angleTo(i)/l;return Math.sign(wo[e])===1?h*c:a/(o+a)+c+c*(1-h)}var ic=class i extends Ue{constructor(t=1,e=1,n=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(t/2,e/2,n/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:t,height:e,depth:n,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new P,c=new P,h=new P(t,e,n).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,_=u.length/6,y=new P,m=.5/o;for(let p=0,E=0;p<u.length;p+=3,E+=2)switch(l.fromArray(u,p),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[p+0]=h.x*Math.sign(l.x)+c.x*r,u[p+1]=h.y*Math.sign(l.y)+c.y*r,u[p+2]=h.z*Math.sign(l.z)+c.z*r,d[p+0]=c.x,d[p+1]=c.y,d[p+2]=c.z,Math.floor(p/_)){case 0:y.set(1,0,0),f[E+0]=On(y,c,"z","y",r,n),f[E+1]=1-On(y,c,"y","z",r,e);break;case 1:y.set(-1,0,0),f[E+0]=1-On(y,c,"z","y",r,n),f[E+1]=1-On(y,c,"y","z",r,e);break;case 2:y.set(0,1,0),f[E+0]=1-On(y,c,"x","z",r,t),f[E+1]=On(y,c,"z","x",r,n);break;case 3:y.set(0,-1,0),f[E+0]=1-On(y,c,"x","z",r,t),f[E+1]=1-On(y,c,"z","x",r,n);break;case 4:y.set(0,0,1),f[E+0]=1-On(y,c,"x","y",r,t),f[E+1]=1-On(y,c,"y","x",r,e);break;case 5:y.set(0,0,-1),f[E+0]=On(y,c,"x","y",r,t),f[E+1]=1-On(y,c,"y","x",r,e);break}}static fromJSON(t){return new i(t.width,t.height,t.depth,t.segments,t.radius)}};function Lm(i,t=!1){let e=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,l=new Ve;l.morphTargetsRelative=a;let c=0;for(let h=0;h<i.length;++h){let u=i[h],d=0,f=0;if(e!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in u.attributes){if(!n.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;r[_]===void 0&&(r[_]=[]),r[_].push(u.attributes[_]),d++}if(d!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in u.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[_].length!==i[0].morphAttributes[_].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+_+'" morph attribute.'),null;o[_]===void 0&&(o[_]=[]),o[_].push(u.morphAttributes[_]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(t){let _;if(e)_=u.index.count;else if(u.attributes.position!==void 0)_=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,_,h),c+=_}}if(e){let h=0,u=[];for(let d=0;d<i.length;++d){let f=i[d].index;for(let _=0;_<f.count;++_)u.push(f.getX(_)+h);h+=i[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Nm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let y=0;y<o[h].length;++y)f.push(o[h][y][d]);let _=Nm(f);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(_)}}}return l}function Nm(i){let t,e,n,s=-1,r=0;for(let c=0;c<i.length;++c){let h=i[c];if(t===void 0&&(t=h.array.constructor),t!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(e===void 0&&(e=h.itemSize),e!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=h.normalized),n!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?fn:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*e}let o=new t(r),a=new nn(o,e,n),l=0;for(let c=0;c<i.length;++c){let h=i[c];if(h.isInterleavedBufferAttribute){let u=l/e;for(let d=0,f=h.count;d<f;d++)for(let _=0;_<e;_++){let y=h.getComponent(d,_);a.setComponent(d+u,_,y)}}else o.set(h.array,l);l+=h.count*e}return s!==void 0&&(a.gpuType=s),a}var Tv=new Float64Array(1),jN=new Int32Array(Tv.buffer);var li=class{parts=new Map;matrix=new ee;at(t,e,n,s,r){let o=this.matrix.clone();this.matrix.multiply(new ee().makeRotationY(s).setPosition(t,e,n)),r(),this.matrix=o}box(t,e,n,s,r,o,a,l,c=.02,h=0){let u=Math.min(c,n/2.01,s/2.01,r/2.01),d=u>.004&&Math.min(n,s,r)>.035?new ic(n,s,r,u>.06?3:1,u):new Ue(n,s,r);h&&d.rotateX(h),this.add(t,e,d,o,a+s/2,l)}cyl(t,e,n,s,r,o,a,l,c=16){this.add(t,e,new as(n,s,r,c),o,a+r/2,l)}ball(t,e,n,s,r,o,a=1,l=1){this.add(t,e,new ls(n,a).scale(1,l,1),s,r,o)}add(t,e,n,s=0,r=0,o=0){let a=n.index?n.toNonIndexed():n;a.translate(s,r,o).applyMatrix4(this.matrix);let l=a.attributes.position.count,c=new bt(e),h=new Float32Array(l*3);for(let d=0;d<l;d++)c.toArray(h,d*3);a.setAttribute("color",new nn(h,3));let u=this.parts.get(t);u?u.push(a):this.parts.set(t,[a])}geometry(t){let e=this.parts.get(t);return e?Lm(e):null}build(t,e=()=>!0){let n=new ue;for(let s of this.parts.keys()){let r=new Nt(this.geometry(s),t[s]);r.castShadow=r.receiveShadow=e(s),n.add(r)}return n}};function Mv(i,t){let e=new li;t(e);let n=new Nt(e.geometry("matte"),i);return n.castShadow=!0,n}var Um=new Map;function sc(i,t,e){let n=Um.get(i);if(n){let r=new Nt(n,t);return r.castShadow=!0,r}let s=Mv(t,e);return Um.set(i,s.geometry),s}function Dm(i){return sc("mug",i,t=>{t.cyl("matte",16774888,.05,.043,.11,0,-.05,0,12),t.cyl("matte",14247727,.0515,.049,.035,0,-.02,0,12),t.cyl("matte",4138006,.043,.043,.004,0,.058,0,12),t.box("matte",16774888,.02,.06,.045,.06,-.03,0,.008)})}function Fm(i){return sc("book",i,t=>{t.box("matte",11028539,.055,.24,.19,0,-.12,0,.006),t.box("matte",15985366,.04,.22,.185,0,-.11,.008,0),t.box("matte",15188319,.058,.02,.192,0,.05,-.001,0)})}function km(i){return sc("open",i,t=>{t.box("matte",4157068,.4,.012,.25,0,-.012,0,0);for(let e of[-1,1])t.at(e*.095,.008,0,0,()=>t.box("matte",16446434,.185,.02,.23,0,0,0,.006));for(let e of[-1,1])for(let n=0;n<4;n++)t.box("matte",11116428,.13,.002,.012,e*.095,.029,-.075+n*.045,0)})}function Bm(i){return sc("clip",i,t=>{t.box("matte",9067066,.24,.31,.015,0,-.15,0,.004),t.box("matte",16447730,.2,.26,.006,0,-.14,.01,0),t.box("matte",10134701,.09,.03,.02,0,.13,.005,0);for(let e=0;e<4;e++)t.box("matte",e<3?3843434:12170408,.12,.014,.004,0,-.08+e*.05,.014,0)})}var Gu=.44,bv=.36,Hu=.21,zu=.18,Gm={lift:0,lean:0,headX:0,headY:0,armLX:0,armLZ:.12,elbowL:-.15,armRX:0,armRZ:.12,elbowR:-.15,hipL:0,kneeL:0,hipR:0,kneeR:0},Hm=[15978414,14855555,13011551,10249794,7620397,15778716],zm=[2826265,5518367,9067052,13212235,3817290,10766382];function Vm(i){let t=2166136261;for(let e=0;e<i.length;e++)t=Math.imul(t^i.charCodeAt(e),16777619);return t>>>0}function Av(i){let t=Vm(i.id+i.name),e={skin:Hm[t%Hm.length],hair:zm[(t>>>5)%zm.length],style:(t>>>9)%3,shoes:2830134};switch(i.kind){case"manager":return{...e,skin:14855555,hair:3881794,style:0,top:2372687,bottom:1911360};case"technician":return{...e,top:3104670,bottom:3358797,shoes:6112038};case"analyst":return{...e,top:15922420,bottom:4148570,style:1};case"archivist":return{...e,top:9067066,bottom:4997944,style:1};case"subagent":return{...e,top:pe[i.dept??"dev"].color,bottom:[4015959,5917246,3095110][(t>>>12)%3]}}}var rc=class{root=new ue;pick;body=new ue;head=new ue;armL=new ue;armR=new ue;foreL=new ue;foreR=new ue;legL=new ue;legR=new ue;shinL=new ue;shinR=new ue;mug;book;page;clip;owned=[];now={...Gm};seat=0;phase;constructor(t,e){this.phase=Vm(t.id)%100/10;let n=Av(t),s=o=>{let a=new li;o(a);let l=a.geometry("matte");this.owned.push(l);let c=new Nt(l,e);return c.castShadow=c.receiveShadow=!0,c};this.root.add(this.body),this.body.position.y=Gu,this.body.add(s(o=>this.torso(o,t,n)),this.head),this.head.position.y=.42,this.head.add(s(o=>this.face(o,t,n)));let r=t.kind==="subagent"&&n.style===2;for(let[o,a,l]of[[1,this.armL,this.foreL],[-1,this.armR,this.foreR]])a.position.set(o*.215,bv,0),a.add(s(c=>c.box("matte",n.top,.115,zu+.06,.125,0,-zu-.02,0,.05)),l),l.position.y=-zu,l.add(s(c=>{c.box("matte",r?n.skin:n.top,.1,.17,.11,0,-.15,0,.045),c.ball("matte",n.skin,.058,0,-.185,0,1)})),this.body.add(a);for(let[o,a,l]of[[1,this.legL,this.shinL],[-1,this.legR,this.shinR]])a.position.set(o*.09,.02,0),a.add(s(c=>c.box("matte",n.bottom,.15,Hu+.07,.16,0,-Hu-.03,0,.055)),l),l.position.y=-Hu,l.add(s(c=>{c.box("matte",n.bottom,.13,.2,.14,0,-.19,0,.045),c.box("matte",n.shoes,.145,.09,.23,0,-.25,.035,.035)})),this.body.add(a);this.mug=Dm(e),this.mug.position.set(0,-.2,.07),this.mug.rotation.x=1.45,this.book=Fm(e),this.book.position.set(0,-.2,.05),this.page=km(e),this.page.position.set(0,.29,.36),this.page.rotation.x=.35,this.clip=Bm(e),this.clip.position.set(.05,-.2,.09),this.clip.rotation.set(1.1,Math.PI,0),this.foreR.add(this.mug,this.book),this.foreL.add(this.clip),this.body.add(this.page),this.pick=new Nt(new Ue(.75,1.55,.75)),this.owned.push(this.pick.geometry),this.pick.position.y=.75,this.pick.visible=!1,this.pick.userData.pick={type:"actor",id:t.id},this.root.add(this.pick)}update(t,e,n){let s=t.presence*t.presence*(3-2*t.presence),r=(t.kind==="manager"?1.1:1)*Math.max(.001,s);this.root.position.set(t.x,0,t.z),this.root.rotation.y=t.heading,this.root.scale.setScalar(r);let o=n+this.phase,a=t.visiblePose,l=this.target(a,o,t),c=1-Math.exp(-e*(a==="walk"?18:10));for(let u of Object.keys(l))this.now[u]+=(l[u]-this.now[u])*c;this.seat+=((t.seat>0?t.seat-Gu+.08:0)-this.seat)*c;let h=this.now;this.body.position.y=Gu+this.seat+h.lift,this.body.rotation.x=h.lean,this.head.rotation.set(h.headX-h.lean*.5,h.headY,0),this.armL.rotation.set(h.armLX,0,h.armLZ),this.armR.rotation.set(h.armRX,0,-h.armRZ),this.foreL.rotation.x=h.elbowL,this.foreR.rotation.x=h.elbowR,this.legL.rotation.x=h.hipL-h.lean,this.legR.rotation.x=h.hipR-h.lean,this.shinL.rotation.x=h.kneeL,this.shinR.rotation.x=h.kneeR,this.mug.visible=t.carry==="mug",this.page.visible=a==="read",this.book.visible=t.carry==="book"&&a!=="read"&&!(a==="shelve"&&o*.5%1>.55),this.clip.visible=a==="review"}dispose(){this.root.removeFromParent();for(let t of this.owned)t.dispose()}target(t,e,n){let s=Math.sin(e*1.9)*.006,r={...Gm,lift:s},o=Math.sin;if(n.seat>0){let l=n.seat>.5;r.hipL=r.hipR=-1.5,r.kneeL=l?1.15:1.4,r.kneeR=l?1.3:1.4}let a=Math.max(0,o(e*.9))**6;switch(t){case"walk":{let l=n.gait*6.6,c=o(l);r.lift=Math.abs(Math.cos(l))*.035,r.lean=.06,r.hipL=c*.62,r.hipR=-c*.62,r.kneeL=Math.max(0,o(l+1.4))*.85,r.kneeR=Math.max(0,-o(l+1.4))*.85,r.armLX=-c*.55,r.elbowL=-.4,n.carry==="none"?(r.armRX=c*.55,r.elbowR=-.4):(r.armRX=-.35,r.elbowR=-1.25);break}case"type":r.lean=.08,r.headX=.1,r.headY=o(e*.6)*.1,r.armLX=-.75+o(e*11)*.05,r.armRX=-.75+o(e*13+2)*.05,r.elbowL=-.75+o(e*12+1)*.08,r.elbowR=-.75+o(e*10)*.08,r.armLZ=r.armRZ=-.06;break;case"think":r.lean=-.04,r.headX=-.18,r.headY=.25+o(e*.7)*.18,r.armRX=-.75,r.elbowR=-2.05,r.armRZ=-.25,r.armLX=-.55,r.elbowL=-1.1,r.armLZ=-.15;break;case"sitIdle":r.lean=-.08,r.headY=o(e*.4)*.4,r.armLX=r.armRX=-.45,r.elbowL=r.elbowR=-.6;break;case"sitSip":case"standSip":r.headY=o(e*.43)*.35*(1-a),r.headX=-a*.18,r.armRX=-.5-a*.75,r.elbowR=-1.05-a*.95,r.armRZ=-.05-a*.2,n.seat>0&&(r.armLX=-.4,r.elbowL=-.6);break;case"brew":r.armRX=-1.25+o(e*3)*.08,r.elbowR=-.35,r.headX=.15,r.armLX=-.9,r.elbowL=-.5;break;case"shelve":{let l=.5+.5*o(e*Math.PI);r.armRX=-1.1-l*1.35,r.elbowR=-.45+l*.3,r.headX=-.12-l*.25,r.lift=l*.03;break}case"read":r.headX=.32,r.lean=.05,r.headY=o(e*.8)*.12,r.armLX=r.armRX=-.85,r.elbowL=r.elbowR=-.6,r.armLZ=r.armRZ=-.02;break;case"install":r.lean=.1,r.headX=o(e*1.3)*.15,r.armLX=-1.35+o(e*4)*.15,r.armRX=-1.35-o(e*4)*.15,r.elbowL=r.elbowR=-.3;break;case"review":r.headX=.22+o(e*.9)*.2,r.headY=o(e*.5)*.15,r.armLX=-.6,r.elbowL=-1.1,r.armRX=-.7+o(e*5)*.06,r.elbowR=-1.25,r.armRZ=-.25;break;case"present":r.headY=.5*o(e*.7),r.armLX=-1.35+o(e*1.7)*.25,r.elbowL=-.2,r.armLZ=.35,r.armRX=-.4,r.elbowR=-1.2;break;case"direct":r.lean=.05,r.headY=o(e*1.1)*.45,r.armRX=-1.3+o(e*2.2)*.22,r.elbowR=-.15,r.armRZ=.2+o(e*1.1)*.25,r.armLX=-.7,r.elbowL=-.8;break;case"alert":r.headY=o(e*.9)*.25,r.armRX=-2.55+o(e*3.4)*.12,r.armRZ=.25+o(e*3.4)*.18,r.elbowR=-.2,r.armLX=-.2,r.elbowL=-.5;break;case"stand":r.headY=o(e*.5)*.3;break}return r}torso(t,e,n){let s="matte";switch(t.box(s,n.bottom,.32,.13,.2,0,-.05,0,.05),t.box(s,n.top,.36,.38,.23,0,.03,0,.08),t.cyl(s,n.skin,.06,.065,.08,0,.38,0,10),e.kind){case"manager":t.box(s,16184300,.13,.3,.02,0,.1,.108,.005),t.box(s,14263361,.045,.25,.02,0,.11,.12,.005);for(let r of[-1,1])t.box(s,1713984,.05,.24,.02,r*.085,.15,.115,.005);t.box(s,16184300,.17,.05,.17,0,.385,0,.02),t.box(s,14263361,.05,.025,.012,.13,.27,.115,0);break;case"technician":{t.box(s,15761450,.385,.34,.255,0,.055,0,.07),t.box(s,16052424,.392,.035,.262,0,.13,0,.012);for(let r of[-1,1])t.box(s,16052424,.04,.3,.262,r*.11,.08,0,.01);t.box(s,6112038,.35,.05,.225,0,0,0,.015),t.box(s,9279134,.05,.1,.05,-.18,-.06,.05,.01);break}case"analyst":t.box(s,3844548,.1,.3,.02,0,.1,.108,.005),t.box(s,n.top,.35,.16,.22,0,-.12,0,.04);break;case"archivist":t.box(s,15786692,.12,.3,.02,0,.1,.108,.005);break;case"subagent":t.box(s,n.top,.25,.09,.2,0,.36,-.03,.04),t.box(s,16777215,.07,.09,.012,.08,.2,.115,.004);for(let r of[-1,1])t.box(s,16052714,.012,.1,.012,r*.045,.27,.115,0);break}}face(t,e,n){let s="matte";t.box(s,n.skin,.35,.33,.32,0,0,0,.12);for(let a of[-1,1])t.ball(s,2303531,.024,a*.075,.165,.153,1,1.3),t.ball(s,n.skin,.04,a*.178,.155,0,1);t.box(s,12148814,.06,.012,.01,0,.088,.157,0);let r=e.kind==="technician";r||(t.box(s,n.hair,.37,.13,.34,0,.225,-.012,.06),t.box(s,n.hair,.37,.24,.12,0,.1,-.12,.05),n.style===1&&t.ball(s,n.hair,.085,0,.38,-.09,1),n.style===2&&t.box(s,n.hair,.3,.2,.09,0,-.03,-.15,.04),t.box(s,n.hair,.2,.06,.06,n.style===0?.06:-.05,.255,.145,.025));let o=a=>{for(let l of[-1,1])t.add(s,a,new rr(.046,.009,6,14),l*.078,.165,.172),t.box(s,a,.01,.012,.16,l*.168,.16,.09,0);t.box(s,a,.05,.01,.01,0,.165,.172,0)};if(r){let a=new Si(.215,18,9,0,Math.PI*2,0,Math.PI/2).scale(1,.95,1);t.add(s,16171565,a,0,.215,-.005),t.cyl(s,16171565,.235,.24,.022,0,.205,.012,20),t.box(s,14723608,.05,.04,.3,0,.395,-.005,.015),t.box(s,n.hair,.34,.12,.08,0,.09,-.135,.03)}else if(e.kind==="manager")o(2830134);else if(e.kind==="archivist")o(11568442);else if(e.kind==="analyst")t.box(s,3130590,.3,.07,.03,0,.13,.16,.015);else if(e.dept==="research")o(3104670);else if(e.dept==="dev"){t.add(s,2830134,new rr(.2,.018,6,20,Math.PI),0,.19,0);for(let a of[-1,1])t.box(s,2830134,.05,.12,.11,a*.19,.1,0,.022)}else if(e.dept==="design"){let a=new Si(.2,16,8).scale(1.08,.36,1.02);t.add(s,9318220,a,.035,.36,-.02),t.ball(s,9318220,.022,.035,.44,-.02,0)}else e.dept==="qa"&&(t.box(s,6243752,.38,.09,.35,0,.295,-.01,.04),t.box(s,6243752,.28,.022,.15,0,.295,.2,.01))}};var Vu=22,Wm=14,oc=class{group=new ue;packets=[];rings=[];orbs=new Map;steam=[];glow;time=0;dot=new ls(1,2);ringGeometry=new xi(.82,1,48).rotateX(-Math.PI/2);coreMaterial=new ce({color:13219583,transparent:!0,opacity:.92});dotMaterial=new ce({color:9399295});matrix=new ee;night=0;constructor(t,e){this.glow=t;for(let n=0;n<Wm;n++){let s=new Ii(new gi({map:t,color:16777215,transparent:!0,depthWrite:!1}));s.position.copy(e),s.renderOrder=6,this.group.add(s),this.steam.push({sprite:s,age:n/Wm,x:n})}this.steamAt=e}steamAt;setNight(t){this.night=t,this.coreMaterial.color.set(11111423).multiplyScalar(1+t*.9),this.dotMaterial.color.set(8017392).multiplyScalar(1+t*1.6)}packet(t,e,n){let s=t==="task",r=new P(e.x,1.15,e.z),o=new P(n.x,.95,n.z),a=r.distanceTo(o),l=r.clone().lerp(o,.5);l.y+=(s?2.6:1.7)+a*.16;let c=new bt(s?1026272:2078822).multiplyScalar(1+this.night*1.8),h=new ni(this.dot,new ce({color:c}),Vu);h.frustumCulled=!1,h.renderOrder=7;let u=new Nt(this.ringGeometry,new ce({color:c,transparent:!0,depthWrite:!1}));u.position.set(n.x,.04,n.z),u.visible=!1,this.group.add(h,u),this.packets.push({mesh:h,ring:u,curve:new $r(r,l,o),t:0,duration:.9+a*.045,size:s?.13:.06})}pulse(t,e,n=1){let s=new Nt(this.ringGeometry,new ce({color:e,transparent:!0,depthWrite:!1}));s.position.set(t.x,.05,t.z+.5),this.group.add(s),this.rings.push({mesh:s,t:0,size:n})}update(t,e,n){this.time+=t,this.updatePackets(t),this.rings=this.rings.filter(s=>(s.t+=t/.9,s.mesh.scale.setScalar(.2+s.t*s.size),s.mesh.material.opacity=Math.max(0,1-s.t)*.8,s.t<1?!0:(s.mesh.removeFromParent(),s.mesh.material.dispose(),!1))),this.updateOrbs(t,e,n);for(let s of this.steam){s.age=(s.age+t/2.6)%1;let r=s.x%2?1:-1;s.sprite.position.set(this.steamAt.x+Math.sin(this.time*1.2+s.x)*.06*s.age,this.steamAt.y+s.age*.85,this.steamAt.z+r*.18+Math.cos(this.time+s.x*2)*.07*s.age),s.sprite.scale.setScalar(.16+s.age*.36),s.sprite.material.opacity=Math.sin(s.age*Math.PI)*(.5-this.night*.22)}}clear(){for(let t of this.packets)this.drop(t);this.packets=[]}updatePackets(t){let e=new P;this.packets=this.packets.filter(n=>{n.t+=t/n.duration;for(let s=0;s<Vu;s++){let r=n.t-s*.012,o=r>0&&r<1;o&&n.curve.getPoint(r,e);let a=o?n.size*(s===0?1:.75*(1-s/Vu)):0;this.matrix.makeScale(a,a,a).setPosition(e),n.mesh.setMatrixAt(s,this.matrix)}if(n.mesh.instanceMatrix.needsUpdate=!0,n.t>=1){let s=(n.t-1)*n.duration/.7;if(n.ring.visible=!0,n.ring.scale.setScalar(.2+s*(n.size*9)),n.ring.material.opacity=Math.max(0,1-s),s>=1)return this.drop(n),!1}return!0})}drop(t){t.mesh.removeFromParent(),t.ring.removeFromParent(),t.mesh.material.dispose(),t.ring.material.dispose(),t.mesh.dispose()}updateOrbs(t,e,n){let s=new Set;for(let r of e){s.add(r.id);let o=this.orbs.get(r.id),a=r.thinking&&r.presence>=1;if(!o){if(!a)continue;o=this.makeOrb(),this.orbs.set(r.id,o)}if(o.level+=((a?1:0)-o.level)*(1-Math.exp(-t*6)),o.root.visible=o.level>.02,!o.root.visible)continue;let l=(r.seat>0?r.seat+.08:.44)+1.18+(r.kind==="manager"?.1:0);o.root.position.set(r.x,l+Math.sin(this.time*2)*.03,r.z),o.root.quaternion.copy(n.quaternion),o.root.scale.setScalar(o.level);let c=.5+.5*Math.sin(this.time*2.6);o.core.scale.setScalar(.1+c*.018),o.halo.scale.setScalar(.72+c*.14),o.halo.material.opacity=.5+c*.25,o.dots.children.forEach((h,u)=>{let d=this.time*2.1+u/6*Math.PI*2;h.position.set(Math.cos(d)*.24,Math.sin(d)*.24,0),h.scale.setScalar(.022+.018*(.5+.5*Math.sin(d*1+this.time)))})}for(let[r,o]of this.orbs)s.has(r)||(o.root.removeFromParent(),this.orbs.delete(r))}makeOrb(){let t=new ue,e=new ue,n=new Nt(this.dot,this.coreMaterial),s=new Ii(new gi({map:this.glow,color:10452479,transparent:!0,depthWrite:!1}));for(let r=0;r<6;r++)e.add(new Nt(this.dot,this.dotMaterial));return t.add(s,n,e),t.traverse(r=>{r.renderOrder=9}),this.group.add(t),{root:t,dots:e,core:n,halo:s,level:0}}};var ac=7,Xi=10,Rv=.165,wv=.385,Cv=i=>1-(1-i)**3,lc=class{group=new ue;units=new Map;departing=[];leds;gauge;body;material;racks=mn.filter(t=>t.kind==="rack");time=0;matrix=new ee;color=new bt;constructor(t){this.material=t;let e=new li;e.box("metal",9279909,.98,.28,.76,0,0,0,.012),e.box("metal",2963008,.94,.24,.02,0,.02,.38,.006);for(let s=0;s<4;s++)e.box("metal",5858671,.105,.17,.014,-.38+s*.125,.055,.392,.004),e.box("metal",11187389,.05,.012,.012,-.38+s*.125,.19,.4,0);for(let s of[-1,1])e.box("metal",12831955,.02,.14,.04,s*.465,.07,.41,.006);this.body=e.geometry("metal");let n=new ce;this.leds=new ni(new Ue(.036,.036,.012),n,Vi*ai*ac*2),this.gauge=new ni(new Ue(.035,.15,.02),n,Vi*Xi),this.leds.frustumCulled=this.gauge.frustumCulled=!1,this.leds.count=0,this.racks.forEach((s,r)=>{for(let o=0;o<Xi;o++)this.matrix.makeTranslation(s.x+s.w/2-.035,.2+o*.185,s.z+s.d/2+.005),this.gauge.setMatrixAt(r*Xi+o,this.matrix),this.gauge.setColorAt(r*Xi+o,this.color.set(0))}),this.group.add(this.leds,this.gauge)}update(t,e,n,s){this.time+=t;for(let l of e.units.values()){if(l.slot===null)continue;let c=this.units.get(l.id);c?c.unit=l:this.mount(l,l.slot,s)}for(let[l,c]of this.units)e.units.get(l)&&e.units.get(l).slot===c.slot||(this.units.delete(l),c.leaving=0,c.root.children.forEach(h=>s.delete(h)),this.departing.push(c));let r=0,o=1+n*1.6;for(let l of this.units.values()){l.born+=t;let c=Cv(Math.min(1,l.born/1.1));this.place(l,1-c),c>.98&&(r=this.lights(l,r,o,e.heat))}this.departing=this.departing.filter(l=>(l.leaving+=t/.9,l.leaving>=1?(l.root.removeFromParent(),!1):(this.place(l,l.leaving**2),!0))),this.leds.count=r,this.leds.instanceMatrix.needsUpdate=!0,this.leds.instanceColor&&(this.leds.instanceColor.needsUpdate=!0);let a=e.heat*Xi;for(let l=0;l<Vi*Xi;l++){let c=l%Xi,h=Xe.clamp(a-c,0,1);this.color.setHSL(.52-Math.min(1,c/(Xi-1))*.5,.85,.5).multiplyScalar(h*o),this.color.r+=.03,this.color.g+=.045,this.color.b+=.06,this.gauge.setColorAt(l,this.color)}this.gauge.instanceColor.needsUpdate=!0}locate(t){let e=this.units.get(t);return e?e.root.position.clone().add(new P(0,.15,.4)):null}mount(t,e,n){let s=new ue,r=new Nt(this.body,this.material);r.castShadow=r.receiveShadow=!0,r.userData.pick={type:"server",id:t.id},s.add(r),n.add(r),this.group.add(s);let o={root:s,slot:e,born:0,leaving:null,unit:t};this.units.set(t.id,o),this.place(o,1)}place(t,e){let n=this.racks[Math.floor(t.slot/ai)],s=Rv+t.slot%ai*wv,r=Math.max(0,e-.4)/.6,o=Math.min(1,e/.4);t.root.position.set(n.x,s+r*1.6,n.z+.03+o*.95),t.root.scale.setScalar(1-r*.6)}lights(t,e,n,s){let{x:r,y:o,z:a}=t.root.position,l=t.unit.activity,c=t.slot*7.31;for(let h=0;h<ac*2;h++){let u=h%ac,d=Math.floor(h/ac);this.matrix.makeTranslation(r+.12+u*.05,o+.09+d*.09,a+.396),this.leds.setMatrixAt(e,this.matrix);let f=1.3+(h*2.7+c)%2.1+l*5+s*2,_=Math.sin(this.time*f+h*1.9+c)>(l>.05?-.2:.15)?1:.16;u===0?this.color.setRGB(.16,.95,.45):l>.05?this.color.setRGB(1,.72,.2).multiplyScalar(_):s>.6&&u>4?this.color.setRGB(1,.32,.18).multiplyScalar(_):this.color.setRGB(.2,.75,1).multiplyScalar(_),this.leds.setColorAt(e,this.color.multiplyScalar(n)),e++}return e}};var Co='system-ui, "Segoe UI", Roboto, sans-serif',Iv='Consolas, Menlo, "DejaVu Sans Mono", monospace';function Ki(i){let t=i%2147483647||1;return()=>(t=t*16807%2147483647)/2147483647}function zn(i,t){let e=document.createElement("canvas");return e.width=i,e.height=t,e.getContext("2d")}function Vn(i,t=!1){let e=new Kr(i.canvas);return e.colorSpace=hn,e.anisotropy=8,t&&(e.wrapS=e.wrapT=qs),e}var Ov=(i,t)=>`rgb(${i.map(e=>Math.round(Math.min(255,e*t))).join()})`;function Wu(i,t,e=.12){let n=zn(512,512),s=Ki(t),r=8,o=512/r;for(let a=0;a<r;a++){let l=-s()*256,c=[];for(;l<512;){let h=170+s()*90;c.push([l,h,Ov(i,1-e/2+s()*e)]),l+=h}for(let[h,u,d]of c){n.fillStyle=d,n.fillRect(h,a*o,u,o),n.strokeStyle="rgba(60,35,15,.07)";for(let f=0;f<4;f++){let _=a*o+6+s()*(o-12);n.beginPath(),n.moveTo(h,_),n.bezierCurveTo(h+u/3,_+s()*6-3,h+u*2/3,_+s()*6-3,h+u,_),n.stroke()}n.fillStyle="rgba(40,22,8,.28)",n.fillRect(h,a*o,1.5,o)}n.fillStyle="rgba(40,22,8,.28)",n.fillRect(0,a*o,512,1.5)}return Vn(n,!0)}function Ym(){let i=zn(512,512),t=Ki(11);i.fillStyle="#d9d5cc",i.fillRect(0,0,512,512);let e=["#bdb6a8","#c9c2b6","#a9a89f","#e8e4db","#c4ad93","#b3bbbd"];for(let n=0;n<620;n++)i.fillStyle=e[Math.floor(t()*e.length)],i.save(),i.translate(t()*512,t()*512),i.rotate(t()*6),i.fillRect(0,0,3+t()*8,2+t()*5),i.restore();return i.strokeStyle="rgba(90,84,74,.25)",i.lineWidth=2,i.strokeRect(0,0,512,512),Vn(i,!0)}function $m(i,t,e){let n=zn(256,256);for(let s=0;s<4;s++)n.fillStyle=(s+Math.floor(s/2))%2?i:t,n.fillRect(s%2*128,Math.floor(s/2)*128,128,128);n.strokeStyle=e,n.lineWidth=3;for(let s=0;s<=2;s++)n.strokeRect(s*128,-4,.01,264),n.strokeRect(-4,s*128,264,.01);return Vn(n,!0)}function Zm(){let i=zn(256,256);i.fillStyle="#39434f",i.fillRect(0,0,256,256),i.strokeStyle="#232b35",i.lineWidth=4,i.strokeRect(0,0,256,256),i.strokeStyle="rgba(150,175,200,.16)",i.lineWidth=1.5,i.strokeRect(5,5,246,246),i.fillStyle="#2b343f";for(let t=0;t<5;t++)for(let e=0;e<5;e++)i.beginPath(),i.arc(48+e*40,48+t*40,4,0,7),i.fill();return Vn(i,!0)}function Jm(){let i=zn(256,256);i.fillStyle="rgb(105,105,105)",i.fillRect(0,0,256,256);for(let[e,n,s]of[[20,34,.55],[70,10,.4],[170,18,.35]])for(let r of[-256,0,256])i.fillStyle=`rgba(255,255,255,${s})`,i.beginPath(),i.moveTo(e+r,256),i.lineTo(e+r+256,0),i.lineTo(e+r+256+n,0),i.lineTo(e+r+n,256),i.fill();let t=Vn(i,!0);return t.colorSpace=Hn,t}function dc(){let i=zn(128,128),t=i.createRadialGradient(64,64,0,64,64,64);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.3,"rgba(255,255,255,.42)"),t.addColorStop(.65,"rgba(255,255,255,.1)"),t.addColorStop(1,"rgba(255,255,255,0)"),i.fillStyle=t,i.fillRect(0,0,128,128),Vn(i)}function jm(i,t=!1){let e=zn(1024,128);e.fillStyle="#fff",e.textAlign="center",e.textBaseline="middle",e.letterSpacing=t?"18px":"6px";let n=t?112:78;do e.font=`700 ${n}px ${Co}`;while(e.measureText(i).width>1e3&&--n>20);return e.fillText(i,512,68),Vn(e)}var Pv={research:["#0f2238",["#7ab8ff","#cfe4ff","#4d86c6","#f0c674"]],dev:["#0f1f1b",["#7ee2a8","#c5cdd3","#e3b56a","#7fb7f0","#d48bd0"]],design:["#fdf3f4",["#e0617e","#f2a65a","#5aa9e6","#7fc8a9"]],qa:["#1c1730",["#b49bf5","#6fdc9f","#d9d3ee","#f08a8a"]]};function Qm(i){let t=zn(256,256),[e,n]=Pv[i],s=Ki(i.length*97);t.fillStyle=e,t.fillRect(0,0,256,256);let r=()=>n[Math.floor(s()*n.length)];if(i==="design")for(let a=0;a<4;a++){let l=a*64;t.fillStyle=r(),t.fillRect(12,l+8,92,48),t.fillStyle=r(),t.beginPath(),t.arc(142,l+32,22,0,7),t.fill(),t.fillStyle="#d8c7cb",t.fillRect(176,l+14,66,9),t.fillRect(176,l+30,50,7),t.fillRect(176,l+43,58,7)}else for(let a=0;a<16;a++){let l=a*16+5,c=12;i==="qa"?(t.fillStyle=s()<.85?n[1]:n[3],t.fillRect(c,l,9,8),c+=18):i==="dev"&&(c+=Math.floor(s()*4)*14);let h=1+Math.floor(s()*4);for(let u=0;u<h&&c<225;u++){let d=Math.min(240-c,18+s()*48);t.fillStyle=r(),t.fillRect(c,l,d,7),c+=d+8}}let o=Vn(t,!0);return o.repeat.set(1,.62),o}var Xm={command:"#e8f4ff",output:"#7f93a6",ok:"#58e08f",error:"#ff7b72"},Km=["\xE7\xF6z\xFCmleniyor\u2026","okunuyor: src/","yaz\u0131l\u0131yor: dist/","ba\u011Flant\u0131 kuruldu","\xF6nbellek g\xFCncel","paketler denetleniyor","128 mod\xFCl i\u015Flendi","denetim s\xFCr\xFCyor\u2026"],cc=class{texture;ctx=zn(384,224);extra=[];clock=0;spinner=0;wasBusy=!0;seen=0;constructor(){this.texture=Vn(this.ctx),this.draw([],!1)}update(t,e,n){let s=e.length!==this.seen;this.clock+=t,!(!s&&n===this.wasBusy&&!(n&&this.clock>.16))&&(e.length<this.seen&&(this.extra=[]),this.seen=e.length,this.wasBusy=n,this.clock=0,this.spinner++,n&&this.spinner%5===0&&(this.extra.push({text:Km[this.spinner/5%Km.length],after:e.length}),this.extra.length>10&&this.extra.shift()),this.draw(e,n))}draw(t,e){let{ctx:n}=this;n.fillStyle="#0a1017",n.fillRect(0,0,384,224),n.fillStyle="#16212c",n.fillRect(0,0,384,24),["#ff6b61","#f5bf4f","#61c554"].forEach((o,a)=>{n.fillStyle=o,n.beginPath(),n.arc(16+a*18,12,5,0,7),n.fill()});let s=[];for(let o=0;o<=t.length;o++){for(let a of this.extra)a.after===o&&s.push({text:"  "+a.text,color:Xm.output});o<t.length&&s.push({text:t[o].text,color:Xm[t[o].tone]})}n.font=`19px ${Iv}`,n.textBaseline="top";let r=s.slice(-7);r.forEach((o,a)=>{n.fillStyle=o.color,n.fillText(o.text.slice(0,34),12,34+a*25)}),e?(n.fillStyle="#58e08f",n.fillRect(12+this.spinner%14*26,215,26,4)):(n.fillStyle="#4b5d6e",r.length<7&&n.fillText("$ _",12,34+r.length*25)),this.texture.needsUpdate=!0}},hc=class{texture;ctx=zn(512,256);nodes=[];clock=1;time=0;level=0;drawn=-1;constructor(){this.texture=Vn(this.ctx);let t=Ki(23);for(let e=0;e<15;e++)this.nodes.push({x:40+e%5*108+t()*34-17,y:74+Math.floor(e/5)*62+t()*26-13,links:[]}),e%5<4&&this.nodes[e].links.push(e+1),e<10&&this.nodes[e].links.push(e+5-(t()<.4&&e%5>0?1:0))}update(t,e){this.level+=((e?1:0)-this.level)*(1-Math.exp(-t*4)),this.time+=t,this.clock+=t;let n=this.level<.01;return this.clock>.08&&!(n&&this.drawn===0)&&(this.clock=0,this.draw(),this.drawn=n?0:1),this.level}draw(){let{ctx:t,level:e}=this;t.fillStyle="#0d1a26",t.fillRect(0,0,512,256),t.fillStyle=`rgba(120,225,245,${.35+e*.65})`,t.font=`600 24px ${Co}`,t.textBaseline="middle",t.fillText(e>.4?"ANAL\u0130Z S\xDCR\xDCYOR":"ANAL\u0130Z PANOSU",22,28);let n=this.time*.45%1;for(let[s,r]of this.nodes.entries())for(let o of r.links){let a=this.nodes[o];if(t.strokeStyle=`rgba(90,190,220,${.16+e*.34})`,t.lineWidth=2,t.beginPath(),t.moveTo(r.x,r.y),t.lineTo(a.x,a.y),t.stroke(),e>.1){let l=(n+s*.137)%1;t.fillStyle=`rgba(255,214,120,${e})`,t.beginPath(),t.arc(r.x+(a.x-r.x)*l,r.y+(a.y-r.y)*l,4,0,7),t.fill()}}for(let[s,r]of this.nodes.entries()){let o=.5+.5*Math.sin(this.time*3+s*1.7);t.fillStyle=`rgba(130,235,250,${.3+e*(.35+o*.35)})`,t.beginPath(),t.arc(r.x,r.y,8+e*o*4,0,7),t.fill()}this.texture.needsUpdate=!0}},uc=class{texture;ctx=zn(640,320);key="";constructor(){this.texture=Vn(this.ctx)}update(t,e,n,s){let r=[t,e,n,s].join("|");if(r===this.key)return;this.key=r;let{ctx:o}=this;o.fillStyle="#111c2b",o.fillRect(0,0,640,320),o.fillStyle=s,o.fillRect(0,0,14,320),o.textBaseline="alphabetic",o.fillStyle="#9fb2c8",o.font=`500 34px ${Co}`,o.fillText(qm(o,t,570),44,68),o.fillStyle=s;let a=78;do o.font=`700 ${a}px ${Co}`;while(o.measureText(e).width>570&&--a>30);o.fillText(e,42,168),o.fillStyle="#e6edf5",o.font=`500 36px ${Co}`,o.fillText(qm(o,n,570),44,244),this.texture.needsUpdate=!0}};function qm(i,t,e){if(i.measureText(t).width<=e)return t;let n=t;for(;n&&i.measureText(n+"\u2026").width>e;)n=n.slice(0,-1);return n.trimEnd()+"\u2026"}var fc=class{t=0;name="day";listeners=[];onChange(t){this.listeners.push(t),t(this.t)}set(t,e=!1){this.name=t,e&&this.apply(t==="night"?1:0)}update(t){let e=this.name==="night"?1:0;if(this.t===e)return;let n=t/.9;this.apply(e>this.t?Math.min(e,this.t+n):Math.max(e,this.t-n))}apply(t){this.t=t;for(let e of this.listeners)e(t)}},ve=(i,t,e)=>i+(t-i)*e;var pc=class{matte=new Ce({vertexColors:!0,roughness:.82});metal=new Ce({vertexColors:!0,roughness:.34,metalness:.7});gloss=new Ce({vertexColors:!0,roughness:.28,metalness:.1});glass=new Ce({color:13625066,roughness:.06,metalness:.1,transparent:!0,opacity:.34,alphaMap:Jm(),depthWrite:!1,side:Cn});warm=new Ce({vertexColors:!0,roughness:.7,emissive:16754253});edge=new ce;led;screenOff=new Ce({color:1844011,roughness:.22,metalness:.2});screenOn;glow=dc();level;night=0;constructor(t){let e=Object.keys(pe);this.led=Object.fromEntries(e.map(n=>[n,new ce])),this.level=Object.fromEntries(e.map(n=>[n,0])),this.screenOn=Object.fromEntries(bo.map(n=>[n,new ce({map:Qm(n)})])),t.onChange(n=>{this.night=n,this.warm.emissiveIntensity=ve(.05,2.4,n),this.edge.color.setRGB(ve(.72,.5,n),ve(.78,1.15,n),ve(.8,1.5,n)),this.glass.opacity=ve(.36,.3,n),this.glass.color.set(13625066).lerp(new bt(8365784),n);for(let s of Object.values(this.screenOn))s.color.setScalar(ve(1,1.25,n))})}get static(){let t={matte:this.matte,metal:this.metal,gloss:this.gloss,glass:this.glass,warm:this.warm,edge:this.edge};for(let[e,n]of Object.entries(this.led))t[`led-${e}`]=n;return t}update(t,e){let n=1-Math.exp(-t*3),s=new bt,r=new bt;for(let o of Object.keys(this.led)){this.level[o]+=(e(o)-this.level[o])*n;let a=this.level[o];s.set(10134699).multiplyScalar(ve(1,.22,this.night)),r.set(pe[o].color).multiplyScalar(ve(1.1,2.6,this.night)),this.led[o].color.copy(s).lerp(r,a)}for(let o of Object.values(this.screenOn))o.map.offset.y-=t*.045;this.screenOn.design.map.offset.y+=t*.03}};var Io=13146982,Oo=8016439,Es=6044969,mc=12173510,gn=5858157,t0=3423044,Wn=15855335,Nv=15327181,Ku=5212759,Lv=3829577,de=.68;function gr(i,t,e,n,s=gn){for(let r of[-1,1])for(let o of[-1,1])i.box("metal",s,.05,n,.05,r*(t/2-.07),0,o*(e/2-.07),0)}function Po(i,t,e,n,s,r,o=0){i.at(n,s,r,o,()=>{i.box("matte",9279134,.24,.015,.16,0,0,-.02,0),i.box("metal",mc,.04,.16,.03,0,0,-.05,0),i.box("gloss",2106925,t+.04,e+.04,.035,0,.1,0,.012)})}function Xu(i,t,e,n=de){i.box("matte",14672870,.36,.02,.13,t,n,e,.008),i.box("matte",4475989,.32,.012,.095,t,n+.015,e,0),i.box("matte",14672870,.06,.025,.09,t+.27,n,e,.012)}function Ss(i,t,e,n,s){i.cyl("gloss",t,.036,.032,.085,e,n,s,10),i.cyl("matte",4138006,.03,.03,.004,e,n+.083,s,10)}function e0(i,t,e,n,s,r){let o=Ki(t*31+5);for(let a=0;a<s;a++){let l=a/s*Math.PI*2+o(),c=n*(.35+o()*.65);i.ball("matte",o()<.5?Ku:Lv,r*(.7+o()*.5),Math.cos(l)*c,e+o()*n*1.5,Math.sin(l)*c,0,1.15)}}function n0(i,t,e,n,s,r){let o=Ki(t),a=[11028539,4157068,13803839,5012053,8149638,14931645,3098712,12151103],l=-e/2+.03;for(;l<e/2-.06;){let c=.045+o()*.045;o()<.86&&i.box("matte",a[Math.floor(o()*a.length)],c-.006,r*(.68+o()*.28),.22+o()*.06,l+c/2,n,s,0),l+=c}}function i0(i,t,e,n,s,r){i.box("matte",t,e,s,n,0,.08,0,.07),i.box("matte",t,e,r,.24,0,.12,-n/2+.12,.09);for(let o of[-1,1])i.box("matte",t,.18,s+.18,n,o*(e/2-.09),.08,0,.07);for(let o of[-1,1])for(let a of[-1,1])i.box("matte",Es,.06,.1,.06,o*(e/2-.12),0,a*(n/2-.12),0)}var s0={desk(i,t){let e=Ki(t.index*13+3);i.box("matte",14266754,t.w,.05,t.d,0,de-.05,0,.018),gr(i,t.w,t.d,de-.05,9279134),i.box("matte",pe[t.zone].color,t.w,.26,.03,0,de-.02,-t.d/2+.02,.012),i.box("matte",Wn,.36,.46,.5,t.w/2-.26,.08,0,.02),Po(i,.62,.38,0,de,-.14),Xu(i,-.04,.17),e()<.6&&Ss(i,[14705022,4163288,15855335,2859887][t.index%4],.5,de,.12),e()<.65&&(i.box("matte",16447730,.2,.012,.27,-.52,de,.12,0),i.box("matte",15979386,.09,.016,.09,-.5,de,.14,0)),i.cyl("metal",gn,.06,.07,.02,-.55,de,-.2,12),i.cyl("metal",gn,.011,.011,.3,-.55,de,-.2,6)},chair(i,t){let e=t.zone==="library"?9132602:t.zone==="tech"?3951192:4871263;i.cyl("metal",gn,.03,.03,.3,0,.05,0,8),i.cyl("metal",gn,.05,.24,.05,0,.02,0,5),i.box("matte",e,.42,.07,.4,0,.34,0,.03),i.box("matte",e,.38,.4,.06,0,.46,-.2,.03)},execChair(i){i.cyl("metal",gn,.035,.035,.3,0,.05,0,8),i.cyl("metal",gn,.06,.28,.05,0,.02,0,5),i.box("gloss",3877410,.52,.09,.46,0,.33,0,.04),i.box("gloss",3877410,.5,.72,.09,0,.42,-.25,.04);for(let t of[-1,1])i.box("gloss",2957338,.06,.05,.32,t*.27,.56,-.02,.02)},guestChair(i){i.box("matte",5599370,.5,.1,.48,0,.32,0,.04),i.box("matte",5599370,.5,.4,.08,0,.4,-.22,.04),gr(i,.5,.48,.33,Es)},stool(i){i.cyl("metal",gn,.02,.02,.55,0,.02,0,8),i.cyl("metal",gn,.16,.17,.02,0,0,0,16),i.cyl("matte",12085308,.17,.16,.05,0,.54,0,16)},execDesk(i,t){i.box("matte",Oo,t.w,.07,t.d,0,.67,0,.025),i.box("matte",Es,t.w-.16,.56,.06,0,.1,-t.d/2+.12,.01);for(let e of[-1,1])i.box("matte",Es,.46,.67,t.d-.14,e*(t.w/2-.3),0,0,.02);i.box("metal",14266972,t.w-.1,.02,.02,0,.655,-t.d/2+.01,0),Po(i,.66,.4,-.4,.74,-.16,.16),Po(i,.66,.4,.34,.74,-.16,-.16),Xu(i,-.05,.24,.74),Ss(i,Wn,.42,.74,.3),i.box("metal",14266972,.62,.13,.035,0,.74,-t.d/2+.1,.01,.25),i.box("matte",16447730,.3,.02,.22,-.95,.74,.2,0)},bashDesk(i,t){i.box("matte",4871779,t.w,.05,t.d,0,de-.05,0,.015),gr(i,t.w,t.d,de-.05,2962750),i.box("metal",14715438,t.w,.02,.02,0,de-.035,t.d/2,0),i.box("matte",t0,.26,.48,.52,-t.w/2+.2,.03,0,.02),Po(i,.98,.58,0,de,-.18),i.box("matte",2106925,.44,.025,.15,0,de,.18,.01)},analysisDesk(i,t){i.box("matte",4871779,t.w,.05,t.d,0,de-.05,0,.015),i.box("matte",t0,t.w-.2,.6,.08,0,.02,-.1,.01),i.box("led-tech",16777215,t.w,.018,.02,0,de-.035,t.d/2,0),Xu(i,0,.12),i.box("gloss",2106925,.3,.02,.22,-.55,de,.08,.008),i.box("metal",2765371,2.5,1.28,.05,0,.92,-.62,.015);for(let e of[-1,1])i.box("metal",2765371,.05,.95,.05,e*1.05,0,-.62,0)},rack(i,t){for(let n of[-1,1])i.box("metal",2501942,.07,2.18,t.d,n*(t.w/2-.035),0,0,.01);i.box("metal",2501942,t.w,.1,t.d,0,0,0,.01),i.box("metal",2501942,t.w,.08,t.d,0,2.18-.08,0,.01),i.box("matte",1514530,t.w-.1,2.18-.1,.04,0,.06,-t.d/2+.04,0);for(let n=0;n<5;n++)i.box("matte",3752782,t.w-.12,.012,t.d-.1,0,.145+n*.385,0,0);i.box("metal",5858157,.2,.05,.6,0,2.18,-.1,0)},cooling(i,t){i.box("metal",14015198,t.w,1.7,t.d,0,0,0,.03);for(let e=0;e<7;e++)i.box("matte",7174016,t.w-.2,.04,.02,0,.9+e*.09,t.d/2,0);i.box("led-tech",16777215,.3,.05,.02,0,.7,t.d/2,0)},elevator(i,t){i.box("metal",599e4,t.w,2.1,t.d,0,0,0,.03),i.box("gloss",3752781,.92,1.75,.03,0,.04,t.d/2,0),i.box("metal",9279650,.42,1.7,.03,-.22,.05,t.d/2+.01,0),i.box("metal",9279650,.42,1.7,.03,.22,.05,t.d/2+.01,0),i.box("led-tech",16777215,.5,.05,.03,0,1.88,t.d/2,0)},shelf(i,t){i.box("matte",Es,t.w,2,.04,0,0,-t.d/2+.03,0);for(let n of[-1,0,1])i.box("matte",Oo,.05,2,t.d,n*(t.w/2-.025),0,0,.008);for(let n=0;n<=5;n++)i.box("matte",Oo,t.w,.045,t.d,0,n*.391,0,.008);for(let n=0;n<5;n++)for(let s of[-1,1])i.at(s*(t.w/4-.005),0,0,0,()=>n0(i,t.index*100+n*10+s+2,t.w/2-.08,n*.391+.045,.02,.33));i.box("warm",16769712,t.w-.2,.025,.04,0,2+.02,t.d/2-.05,0)},readTable(i,t){i.box("matte",Oo,t.w,.06,t.d,0,de-.06,0,.02),gr(i,t.w,t.d,de-.06,Es),i.cyl("metal",13081157,.09,.1,.025,0,de,0,16),i.cyl("metal",13081157,.014,.014,.3,0,de,0,8),i.cyl("warm",15912842,.09,.2,.13,0,de+.27,0,20),i.box("matte",11028539,.24,.045,.17,-.7,de,.05,.005),i.box("matte",4157068,.22,.04,.16,-.69,de+.045,.05,.005)},counter(i,t){i.box("matte",7031349,t.w,.82,t.d-.1,0,0,-.03,.015),i.box("gloss",Nv,t.w+.06,.06,t.d,0,.82,0,.015);for(let e=0;e<5;e++)i.box("matte",8214592,t.w/5-.05,.68,.02,-t.w/2+(e+.5)*(t.w/5),.08,t.d/2-.08,0);i.at(.8,.88,-.05,0,()=>{i.box("gloss",12073263,.78,.2,.44,0,.34,0,.04),i.box("metal",mc,.74,.36,.16,0,0,-.13,.01),i.box("metal",mc,.78,.05,.44,0,0,0,.01),i.box("metal",9279134,.7,.03,.36,0,.54,0,.01);for(let e of[-.18,.18])i.cyl("metal",gn,.045,.045,.08,e,.27,.08,12),i.box("matte",2825236,.03,.03,.18,e,.28,.2,.01),Ss(i,Wn,e,.05,.08);for(let e=0;e<4;e++)Ss(i,[Wn,14721852,4163288,Wn][e],-.24+e*.16,.57,0)}),i.cyl("gloss",3752781,.09,.1,.3,-.35,.88,-.1,14),i.cyl("glass",16777215,.11,.07,.18,-.35,1.18,-.1,14);for(let e=0;e<3;e++)Ss(i,[2859887,Wn,14705022][e],-.85-e*.13,.88,.1);i.box("matte",14201732,.4,.03,.26,-1.5,.88,0,.01);for(let e=0;e<3;e++)i.ball("matte",13208133,.06,-1.62+e*.12,.94,0,1,.7)},fridge(i,t){i.box("gloss",14673636,t.w,1.75,t.d,0,0,0,.05),i.box("matte",10463656,t.w-.06,.012,.01,0,1.15,t.d/2,0);for(let e of[.7,1.25])i.box("metal",mc,.03,.3,.04,-t.w/2+.1,e,t.d/2+.02,.01)},bistro(i,t){i.cyl("metal",gn,.03,.03,.82,0,.02,0,8),i.cyl("metal",gn,.22,.24,.025,0,0,0,20),i.cyl("matte",Io,.4,.4,.045,0,.84,0,24),t.index%2===0&&Ss(i,14721852,.05,.885,.2),i.cyl("matte",Wn,.04,.05,.1,0,.885,0,10),i.ball("matte",Ku,.07,0,1.02,0,0)},sofa(i,t){i0(i,5209990,t.w,t.d,.28,.66);for(let e of[-1,1])i.box("matte",6066586,t.w/2-.22,.12,t.d-.32,e*(t.w/4-.09),.3,.1,.05);i.box("matte",15183950,.36,.34,.12,-t.w/2+.42,.42,-.12,.05,-.3)},armchair(i,t){i0(i,13201727,t.w,t.d,.28,.6),i.box("matte",14255186,t.w-.36,.12,t.d-.28,0,.3,.1,.05)},coffeeTable(i,t){i.box("matte",Io,t.w,.05,t.d,0,.32,0,.02),gr(i,t.w,t.d,.32,Es),i.box("matte",14705022,.24,.02,.3,-.35,.37,.05,0),i.box("matte",16052196,.24,.02,.3,-.31,.39,.02,0),Ss(i,Wn,.3,.37,.12)},plant(i,t){i.cyl("matte",15196371,.17,.13,.26,0,0,0,14),e0(i,t.index+40,.36,.17,9,.12)},bigPlant(i,t){i.cyl("matte",t.index%2?13201727:4937313,.27,.2,.42,0,0,0,16),i.cyl("matte",7031349,.03,.045,.6,0,.4,0,7),e0(i,t.index+3,.86,.36,15,.2)},cabinet(i,t){i.box("matte",Oo,t.w,.8,t.d,0,0,0,.015);for(let e of[-1,0,1])i.box("matte",9068611,t.w/3-.05,.66,.02,e*(t.w/3),.07,t.d/2,0),i.box("metal",14266972,.12,.02,.03,e*(t.w/3),.56,t.d/2+.02,0);i.at(-.6,.8,0,0,()=>n0(i,77,.7,0,0,.3)),i.cyl("metal",14266972,.05,.08,.05,.35,.8,0,12),i.cyl("metal",14266972,.1,.03,.18,.35,.85,0,12),i.cyl("metal",gn,.07,.08,.02,.8,.8,0,12),i.cyl("metal",gn,.012,.012,.28,.8,.8,0,6),i.cyl("warm",15912842,.09,.16,.18,.8,1.05,0,18)},reception(i,t){i.box("matte",Wn,t.w,.86,.3,0,0,t.d/2-.15,.03),i.box("matte",Io,t.w+.08,.05,.4,0,.86,t.d/2-.17,.02),i.box("matte",Io,t.w,.05,t.d-.3,0,.62,-.15,.015);for(let e of[-1,1])i.box("matte",Wn,.08,.62,t.d-.1,e*(t.w/2-.04),0,-.05,.02);i.box("led-lobby",16777215,t.w-.1,.02,.02,0,.1,t.d/2+.01,0),Po(i,.5,.32,-.5,.67,0,Math.PI),i.cyl("matte",15196371,.07,.06,.12,.95,.91,t.d/2-.17,12),i.ball("matte",Ku,.13,.95,1.12,t.d/2-.17,0)},bench(i,t){i.box("matte",Io,t.w,.08,t.d,0,.34,0,.03),i.box("matte",5599370,t.w-.1,.09,t.d-.08,0,.41,0,.04),gr(i,t.w-.2,t.d,.34)},water(i){i.box("matte",Wn,.34,.85,.34,0,0,0,.03),i.cyl("gloss",10473702,.13,.13,.32,0,.88,0,16)}};var Uv={idle:{text:"BO\u015ETA",color:8360870},planning:{text:"PLANLIYOR",color:4891647},delegating:{text:"G\xD6REV DA\u011EITIYOR",color:4116366},waiting_decision:{text:"KARAR BEKL\u0130YOR",color:16751150}},gc=class{group=new ue;picks=[];lights=[];desks=new Map;terminals=new Map;board=new hc;boardMaterial=new ce({map:this.board.texture});status=new uc;lamp;halo;alertRing;alertLight;bulbOn=new ce;bulbOff=new Ce({color:4937055,roughness:.5});rugs=[];labels=[];mats;theme;time=0;constructor(t,e){this.mats=t,this.theme=e,this.buildFloors();let n=new li;this.buildShell(n),this.buildGlass(n);for(let r of mn)n.at(r.x,0,r.z,r.rot,()=>s0[r.kind](n,r));let s=n.build(t.static,r=>r==="matte"||r==="metal"||r==="gloss");s.children.forEach(r=>{r.material===t.glass&&(r.renderOrder=5)}),this.group.add(s),this.buildDesks(),this.buildTech(),this.lamp=new Ce({color:2238513,roughness:.3}),this.halo=new Ii(new gi({map:t.glow,transparent:!0,depthWrite:!1})),this.alertRing=new Nt(new xi(.9,1,64).rotateX(-Math.PI/2),new ce({color:16751150,transparent:!0,depthWrite:!1})),this.alertLight=new Ui(16751150,0,7,1.6),this.buildManager(),this.buildLights(),e.onChange(r=>{this.bulbOn.color.setRGB(ve(1,2.2,r),ve(.86,1.5,r),ve(.6,.75,r))})}update(t,e){this.time+=t;let n=this.theme.t,s=e.activeDepartments(),r=e.thinkingActive;this.mats.update(t,l=>{switch(l){case"manager":return e.managerState==="idle"?.25:1;case"tech":return r||[...this.terminals.keys()].some(c=>e.terminalBusy(c))?1:.5;case"coffee":case"library":return .35+.35*n;case"lobby":return .4;default:return s.has(l)?1:.06}});for(let l of this.rugs){let c=this.mats.level[l.zone];l.mat.color.set(12039083).lerp(new bt(pe[l.zone].color),.22+c*.55),l.mat.emissive.set(pe[l.zone].color),l.mat.emissiveIntensity=c*ve(.05,.12,n)}for(let l of this.labels){let c=l.zone==="tech"?.8:.42+this.mats.level[l.zone]*.4;l.mat.opacity=ve(c,c*.85,n)}let o=new Set;for(let l of e.actors.values())l.desk&&(l.state==="WORKING"||l.state==="THINKING")&&o.add(l.desk);for(let[l,c]of this.desks){let h=o.has(l);c.screen.material=h?this.mats.screenOn[c.dept]:this.mats.screenOff,c.bulb.material=h?this.bulbOn:this.bulbOff;let u=c.pool.material;u.opacity+=((h?.5*n:0)-u.opacity)*Math.min(1,t*5),c.pool.visible=u.opacity>.01}for(let[l,c]of this.terminals)c.update(t,e.terminals.get(l)??[],e.terminalBusy(l));let a=this.board.update(t,r);this.boardMaterial.color.setScalar(ve(.85,1.1,n)*(.8+a*.45)),this.updateManager(t,e);for(let l of this.lights){let c=this.mats.level[l.zone],h=l.zone==="research"||l.zone==="dev"||l.zone==="design"||l.zone==="qa";l.light.visible=n>0,l.light.intensity=l.night*n*(h?.25+c*.75:1)}}updateManager(t,e){let n=Uv[e.managerState],s=new bt(n.color),r=e.managerState==="waiting_decision",o=r?.5+.5*Math.sin(this.time*5.2):1,a=e.managerState==="idle"?.35:r?.7+o*1.5:1.1;if(this.lamp.emissive.lerp(s,Math.min(1,t*8)),this.lamp.emissiveIntensity=a*ve(1,1.6,this.theme.t),this.halo.material.color.copy(s),this.halo.material.opacity=e.managerState==="idle"?0:r?.35+o*.55:.35,this.halo.scale.setScalar(r?1.1+o*.6:.8),this.alertRing.visible=r,r){let l=this.time*.6%1;this.alertRing.scale.setScalar(.6+l*2.4),this.alertRing.material.opacity=(1-l)*.75}this.alertLight.intensity=r?ve(3,14,this.theme.t)*(.4+o*.6):0,this.status.update(e.session.active?e.session.title:"A\xE7\u0131k oturum yok",n.text,e.decision?.title??e.managerLabel,`#${s.getHexString()}`)}plane(t,e,n,s=0){let r=t.x1-t.x0,o=t.z1-t.z0,a=new sn(r,o).rotateX(-Math.PI/2);if(s){let c=a.attributes.uv,h=a.attributes.position;for(let u=0;u<c.count;u++)c.setXY(u,(h.getX(u)+(t.x0+t.x1)/2)/s,-(h.getZ(u)+(t.z0+t.z1)/2)/s)}let l=new Nt(a,n);return l.position.set((t.x0+t.x1)/2,e,(t.z0+t.z1)/2),l.receiveShadow=!0,this.group.add(l),l}buildFloors(){let t=(o,a=.7)=>new Ce({map:o,roughness:a}),e=t(Wu([214,178,134],5)),n=t(Wu([142,98,66],9,.18),.55);this.plane(Ae,.002,t(Ym(),.5),3),this.plane(pe.manager.rect,.006,n,3);for(let o of["research","dev","design","qa"]){this.plane(pe[o].rect,.006,e,3.4);let a=new Ce({roughness:.95}),l=pe[o].rect;this.plane({x0:l.x0+.6,x1:l.x1-.6,z0:l.z0+.75,z1:l.z1-1.25},.012,a),this.rugs.push({mat:a,zone:o})}this.plane(pe.coffee.rect,.006,t($m("#d9b79a","#eee2d0","#c9b39c"),.55),1.5),this.plane(pe.tech.rect,.006,t(Zm(),.45),1.25),this.plane(pe.library.rect,.006,n,3);let s=(o,a,l)=>{this.plane(o,.011,new Ce({color:l,roughness:1})),this.plane({x0:o.x0+.14,z0:o.z0+.14,x1:o.x1-.14,z1:o.z1-.14},.015,new Ce({color:a,roughness:1}))};s({x0:-14.5,z0:-9.2,x1:-10.4,z1:-5},3099235,13873258),s({x0:-14.7,z0:5.9,x1:-10.8,z1:9.4},14459479,15786953),s({x0:10.6,z0:4.4,x1:15.6,z1:10.2},8208181,14069868);let r={manager:[-14,-4.55,3],research:[-2.3,-4.6,4.4],dev:[6,-4.6,3.4],design:[-6.4,4.9,3.7],qa:[6,4.9,3.6],tech:[10.75,-1.15,3.6],coffee:[-12.3,10.3,4.2],library:[12.4,10.55,5.2],lobby:[0,8.1,5.6]};for(let o of Object.keys(r)){let[a,l,c]=r[o],h=o==="tech"||o==="manager"||o==="library",u=new ce({map:jm(pe[o].title,o==="lobby"),color:h?15985369:4867648,transparent:!0,depthWrite:!1}),d=c/8,f=this.plane({x0:a-c/2,x1:a+c/2,z0:l-d/2,z1:l+d/2},.02,u);f.receiveShadow=!1,this.labels.push({mat:u,zone:o});let _=u.color.clone(),y=new bt(h?15985369:12174550);this.theme.onChange(m=>u.color.copy(_).lerp(y,m))}}buildShell(t){let e=Ae;t.box("matte",14999250,33.4,.34,23.4,0,-.342,0,.1),t.box("matte",11106636,33.1,.26,23.1,0,-.6,0,.05),t.box("matte",3948871,32.4,.3,22.4,0,-.9,0,.05);let n=(r,o,a,l)=>{let c=l-a,h=(a+l)/2;t.at(r==="x"?h:o,0,r==="x"?o:h,r==="x"?0:Math.PI/2,()=>{t.box("matte",15789025,c+.16,.5,.16,0,0,0,.02),t.box("metal",11186872,c+.16,.08,.16,0,Mo+.1,0,.01);let u=Math.round(c/2.15);for(let d=0;d<=u;d++)t.box("metal",11186872,.07,Mo-.35,.1,-c/2+d*c/u,.47,0,0);this.pane(t,c,Mo-.4,0,.5,0)})};n("x",e.z0-.09,e.x0,e.x1),n("z",e.x0-.09,e.z0,e.z1);let s=(r,o,a,l)=>{let c=l-a,h=(a+l)/2;t.at(r==="x"?h:o,0,r==="x"?o:h,r==="x"?0:Math.PI/2,()=>{this.pane(t,c,.6,0,.06,0),t.box("metal",11186872,c,.04,.06,0,.66,0,.01),t.box("metal",11186872,c,.06,.08,0,0,0,0)})};s("x",e.z1+.08,e.x0,-1.4),s("x",e.z1+.08,1.4,e.x1),s("z",e.x1+.08,e.z0,e.z1);for(let r of[-1,1])t.box("metal",7174016,.12,1.1,.12,r*1.4,0,e.z1+.08,.02),t.box("led-lobby",16777215,.13,.05,.13,r*1.4,1.1,e.z1+.08,0);t.box("matte",5858157,2.2,.025,1.1,0,0,10.4,.01);for(let r of[-8.35,-2.05])t.box("led-tech",16777215,6.9,.012,.05,12.25,.008,r,0),t.box("matte",2107183,6.9,.008,.28,12.25,.008,r,0)}pane(t,e,n,s,r,o){let a=new sn(e,n),l=a.attributes.uv;for(let c=0;c<l.count;c++)l.setXY(c,l.getX(c)*e/4.6,l.getY(c)*n/4.6);t.add("glass",16777215,a,s,r+n/2,o)}buildGlass(t){let e=Mo;for(let n of Ao){let s=(r,o)=>n.axis==="x"?t.at(r,0,n.at,0,o):t.at(n.at,0,r,-Math.PI/2,o);for(let[r,o]of Ro(n)){let a=o-r;a<.05||s((r+o)/2,()=>{this.pane(t,a,e-.1,0,.06,0),t.box("metal",qu,a,.07,.09,0,0,0,0),t.box("metal",qu,a,.05,.08,0,e-.05,0,0),t.box("edge",16777215,a,.014,.03,0,e,0,0);let l=Math.max(1,Math.round(a/1.9));for(let c=0;c<=l;c++)t.box("metal",qu,.05,e,.07,-a/2+c*a/l,0,0,0)})}for(let r of n.doors)s(r.at,()=>{for(let o of[-1,1])t.box("metal",7174016,.08,e,.12,o*r.width/2,0,0,.01);t.box("metal",7174016,r.width,.1,.12,0,e-.1,0,.01),t.at(r.width*.82,0,.09,0,()=>{this.pane(t,r.width*.6,e-.25,0,.05,0),t.box("metal",7174016,.03,.5,.05,-r.width*.26,.85,0,0)})})}for(let n of Object.values(pe)){if(n.id==="lobby")continue;let{x0:s,x1:r,z0:o,z1:a}=n.rect,l=`led-${n.id}`,c=(h,u,d,f,_)=>{let y=Ao.filter(m=>m.axis===h&&m.at===u).flatMap(m=>m.doors).filter(m=>m.at>d&&m.at<f);for(let[m,p]of Ro({axis:h,at:u,from:d+.12,to:f-.12,doors:y})){let E=(m+p)/2,A=p-m;h==="x"?t.box(l,16777215,A,.02,.045,E,.006,u+_,0):t.box(l,16777215,.045,.02,A,u+_,.006,E,0)}};c("x",o,s,r,.12),c("x",a,s,r,-.12),c("z",s,o,a,.12),c("z",r,o,a,-.12)}}pickBox(t,e,n,s,r,o,a){let l=new Nt(new Ue(e,n,s));l.position.set(r,o+n/2,a),l.visible=!1,l.userData.pick=t,this.group.add(l),this.picks.push(l)}buildDesks(){let t=new sn(.62,.38),e=new Si(.06,12,8),n=new sn(2.6,2.2).rotateX(-Math.PI/2);for(let s of mn){if(s.kind!=="desk"||!s.ref)continue;let r=new Nt(t,this.mats.screenOff);r.position.set(s.x,de+.31,s.z-.14+.02);let o=new Nt(e,this.bulbOff);o.position.set(s.x-.55,de+.33,s.z-.2),o.castShadow=!0;let a=new Nt(n,new ce({map:this.mats.glow,color:16758629,transparent:!0,opacity:0,depthWrite:!1,blending:us}));a.position.set(s.x-.3,de+.004,s.z),a.scale.set(.55,1,.33),a.renderOrder=2,this.group.add(r,o,a),this.desks.set(s.ref,{dept:s.zone,screen:r,bulb:o,pool:a});let l=nc(s);this.pickBox({type:"desk",id:s.ref},l.x1-l.x0,1.15,l.z1-l.z0,s.x,0,s.z)}}buildTech(){for(let t of mn){if(t.kind==="bashDesk"&&t.ref){let e=new cc,n=new ce({map:e.texture});this.theme.onChange(r=>n.color.setScalar(ve(1.05,1.3,r)));let s=new Nt(new sn(.98,.58),n);s.position.set(t.x,de+.41,t.z-.16),this.group.add(s),this.terminals.set(t.ref,e),this.pickBox({type:"desk",id:t.ref},t.w,1.4,t.d,t.x,0,t.z)}if(t.kind==="analysisDesk"){let e=new Nt(new sn(2.4,1.18),this.boardMaterial);e.position.set(t.x-.62+.03,1.56,t.z),e.rotation.y=t.rot,this.group.add(e),this.pickBox({type:"desk",id:"analysis"},.9,2.2,2.4,t.x-.25,0,t.z)}}}buildManager(){let t=mn.find(a=>a.kind==="execDesk"),e=new Nt(new Si(.1,20,14),this.lamp);e.position.set(t.x+1.05,.98,t.z+.25);let n=new Nt(new as(.05,.08,.16,14),new Ce({color:14266972,metalness:.7,roughness:.35}));n.position.set(e.position.x,.82,e.position.z),this.halo.position.copy(e.position),this.halo.renderOrder=8,this.alertRing.position.set(-10.3,.03,-5.9),this.alertLight.position.set(t.x+1,1.7,t.z+.8);let s=new ce({map:this.mats.screenOn.research.map,color:16777215});for(let[a,l]of[[.4,Math.PI+.16],[-.34,Math.PI-.16]]){let c=new Nt(new sn(.66,.4),s);c.position.set(t.x+a,1.06,t.z+.16),c.rotation.y=l,c.translateZ(.021),this.group.add(c)}let r=new Nt(new sn(3.1,1.55),new ce({map:this.status.texture}));r.position.set(-12,1.42,-10.86);let o=new Nt(new Ue(3.2,1.65,.05),new Ce({color:2106925,roughness:.4}));o.position.set(-12,1.42,-10.89),this.group.add(e,n,this.halo,this.alertRing,this.alertLight,r,o),this.pickBox({type:"desk",id:"mgr-desk"},t.w,1.2,t.d,t.x,0,t.z)}buildLights(){let t=(e,n,s,r,o,a,l=9)=>{let c=new Ui(n,0,l,1.7);c.position.set(r,o,a),this.group.add(c),this.lights.push({light:c,night:s,zone:e})};t("manager",16760952,13,-12.5,2.4,-7.4),t("research",16764826,13,-4.25,2.6,-7.6),t("dev",16764826,13,4.25,2.6,-7.6),t("design",16764826,12,-4.75,2.6,1.6),t("qa",16764826,12,5,2.6,1.6),t("tech",5818623,18,12.4,2.8,-6.2,11),t("coffee",16754524,17,-12.6,2.6,3.8,11),t("library",16757864,18,12.8,2.4,6.6,10)}},qu=12173510;var _c=class extends rs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let t=new Ue;t.deleteAttribute("uv");let e=new Ce({side:qe}),n=new Ce,s=new Ui(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Nt(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new ni(t,n,6),a=new Ke;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new Nt(t,_r(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Nt(t,_r(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new Nt(t,_r(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new Nt(t,_r(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Nt(t,_r(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Nt(t,_r(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function _r(i){return new Zr({color:0,emissive:16777215,emissiveIntensity:i})}var xr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var An=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Dv=new Ei(-1,1,1,-1,0,1),Yu=class extends Ve{constructor(){super(),this.setAttribute("position",new le([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new le([0,2,0,0,2,0],2))}},Fv=new Yu,qi=class{constructor(t){this._mesh=new Nt(Fv,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,Dv)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var xc=class extends An{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof We?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Ti.clone(t.uniforms),this.material=new We({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new qi(this.material)}render(t,e,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var No=class extends An{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,n){let s=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(n),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Sc=class extends An{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var Ec=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let n=t.getSize(new mt);this._width=n.width,this._height=n.height,e=new Oe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Fe}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new xc(xr),this.copyPass.material.blending=yi,this.timer=new cs}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}No!==void 0&&(o instanceof No?n=!0:o instanceof Sc&&(n=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new mt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var Lo={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var yc=class extends An{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ti.clone(Lo.uniforms),this.material=new or({name:Lo.name,uniforms:this.uniforms,vertexShader:Lo.vertexShader,fragmentShader:Lo.fragmentShader}),this._fsQuad=new qi(this.material),this._outputColorSpace=null,this._toneMapping=null}render(t,e,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=t.toneMappingExposure,(this._outputColorSpace!==t.outputColorSpace||this._toneMapping!==t.toneMapping)&&(this._outputColorSpace=t.outputColorSpace,this._toneMapping=t.toneMapping,this.material.defines={},te.getTransfer(this._outputColorSpace)===oe&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===so?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ro?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===oo?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===fs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===lo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===co?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ao&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var vc=class extends An{constructor(t,e,n=null,s=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new bt}render(t,e,n){let s=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=s}};var r0={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new bt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Sr=class i extends An{constructor(t,e=1,n,s){super(),this.strength=e,this.radius=n,this.threshold=s,this.resolution=t!==void 0?new mt(t.x,t.y):new mt(256,256),this.clearColor=new bt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Oe(r,o,{type:Fe,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new Oe(r,o,{type:Fe,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new Oe(r,o,{type:Fe,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}let a=r0;this.highPassUniforms=Ti.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new We({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new mt(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Ti.clone(xr.uniforms),this.blendMaterial=new We({uniforms:this.copyUniforms,vertexShader:xr.vertexShader,fragmentShader:xr.fragmentShader,premultipliedAlpha:!0,blending:us,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new bt,this._oldClearAlpha=1,this._basic=new ce,this._fsQuad=new qi(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let n=Math.round(t/2),s=Math.round(e/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new mt(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(t,e,n,s,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(n),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){let e=[],n=t/3;for(let o=0;o<t;o++)e.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let s=[],r=[];for(let o=1;o<t;o+=2){let a=e[o],l=o+1<t?e[o+1]:0,c=a+l;s.push((o*a+(o+1)*l)/c),r.push(c)}return new We({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new mt(.5,.5)},direction:{value:new mt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new We({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Sr.BlurDirectionX=new mt(1,0);Sr.BlurDirectionY=new mt(0,1);var o0={type:"change"},Zu={type:"start"},l0={type:"end"},Tc=new os,a0=new Tn,kv=Math.cos(70*Xe.DEG2RAD),He=new P,_n=2*Math.PI,he={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},$u=1e-6,Mc=class extends io{constructor(t,e=null){super(t,e),this.state=he.NONE,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fi.ROTATE,MIDDLE:Fi.DOLLY,RIGHT:Fi.PAN},this.touches={ONE:ki.ROTATE,TWO:ki.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new Mn,this._lastTargetPosition=new P,this._quat=new Mn().setFromUnitVectors(t.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Di,this._sphericalDelta=new Di,this._scale=1,this._panOffset=new P,this._rotateStart=new mt,this._rotateEnd=new mt,this._rotateDelta=new mt,this._panStart=new mt,this._panEnd=new mt,this._panDelta=new mt,this._dollyStart=new mt,this._dollyEnd=new mt,this._dollyDelta=new mt,this._dollyDirection=new P,this._mouse=new mt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Gv.bind(this),this._onPointerDown=Bv.bind(this),this._onPointerUp=Hv.bind(this),this._onContextMenu=Yv.bind(this),this._onMouseWheel=Wv.bind(this),this._onKeyDown=Xv.bind(this),this._onTouchStart=Kv.bind(this),this._onTouchMove=qv.bind(this),this._onMouseDown=zv.bind(this),this._onMouseMove=Vv.bind(this),this._interceptControlDown=$v.bind(this),this._interceptControlUp=Zv.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=he.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(o0),this.update(),this.state=he.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;He.copy(e).sub(this.target),He.applyQuaternion(this._quat),this._spherical.setFromVector3(He),this.autoRotate&&this.state===he.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=_n:n>Math.PI&&(n-=_n),s<-Math.PI?s+=_n:s>Math.PI&&(s-=_n),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(He.setFromSpherical(this._spherical),He.applyQuaternion(this._quatInverse),e.copy(this.target).add(He),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=He.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new P(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=He.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Tc.origin.copy(this.object.position),Tc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Tc.direction))<kv?this.object.lookAt(this.target):(a0.setFromNormalAndCoplanarPoint(this.object.up,this.target),Tc.intersectPlane(a0,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>$u||8*(1-this._lastQuaternion.dot(this.object.quaternion))>$u||this._lastTargetPosition.distanceToSquared(this.target)>$u?(this.dispatchEvent(o0),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?_n/60*this.autoRotateSpeed*t:_n/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){He.setFromMatrixColumn(e,0),He.multiplyScalar(-t),this._panOffset.add(He)}_panUp(t,e){this.screenSpacePanning===!0?He.setFromMatrixColumn(e,1):(He.setFromMatrixColumn(e,0),He.crossVectors(this.object.up,He)),He.multiplyScalar(t),this._panOffset.add(He)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;He.copy(s).sub(this.target);let r=He.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(_n*this._rotateDelta.x/e.clientHeight),this._rotateUp(_n*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(_n*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-_n*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(_n*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-_n*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(_n*this._rotateDelta.x/e.clientHeight),this._rotateUp(_n*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new mt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function Bv(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Gv(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function Hv(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(l0),this.state=he.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function zv(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Fi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=he.DOLLY;break;case Fi.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=he.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=he.ROTATE}break;case Fi.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=he.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=he.PAN}break;default:this.state=he.NONE}this.state!==he.NONE&&this.dispatchEvent(Zu)}function Vv(i){switch(this.state){case he.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case he.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case he.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function Wv(i){this.enabled===!1||this.enableZoom===!1||this.state!==he.NONE||(i.preventDefault(),this.dispatchEvent(Zu),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(l0))}function Xv(i){this.enabled!==!1&&this._handleKeyDown(i)}function Kv(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case ki.ROTATE:if(this.enableRotate===!1){this.state=he.NONE;break}this._handleTouchStartRotate(i),this.state=he.TOUCH_ROTATE;break;case ki.PAN:if(this.enablePan===!1){this.state=he.NONE;break}this._handleTouchStartPan(i),this.state=he.TOUCH_PAN;break;default:this.state=he.NONE}break;case 2:switch(this.touches.TWO){case ki.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=he.TOUCH_DOLLY_PAN;break;case ki.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=he.TOUCH_DOLLY_ROTATE;break;default:this.state=he.NONE}break;default:this.state=he.NONE}this.state!==he.NONE&&this.dispatchEvent(Zu)}function qv(i){switch(this._trackPointer(i),this.state){case he.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case he.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case he.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case he.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=he.NONE}}function Yv(i){this.enabled!==!1&&i.preventDefault()}function $v(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Zv(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var c0=28,Yi=10,Jv=60,jv=.96,Qv=1.38,Ju=2,ju=34,bc=Math.tan(Xe.degToRad(c0/2)),tT={overview:{rect:Ae,azimuth:Math.PI/4,margin:1.02},manager:{rect:pe.manager.rect,azimuth:.62,margin:1.12},departments:{rect:{x0:-8.5,z0:-11,x1:8.5,z1:5.5},azimuth:.6,margin:1.02},tech:{rect:pe.tech.rect,azimuth:.66,margin:1.08},library:{rect:pe.library.rect,azimuth:.7,margin:1.1},coffee:{rect:pe.coffee.rect,azimuth:.8,margin:1.06}},Ac=class{camera;projection="iso";view="overview";onViewChange=()=>{};insets=()=>({top:0,bottom:0});ortho=new Ei(-1,1,1,-1,1,200);persp=new en(c0,1,1,400);controls;flight=null;aspect=1;height=1;calm=matchMedia("(prefers-reduced-motion: reduce)");constructor(t){this.camera=this.ortho;let e=new Mc(this.ortho,t);e.enableDamping=!0,e.dampingFactor=.09,e.maxPolarAngle=Qv,e.minPolarAngle=.05,e.screenSpacePanning=!1,e.minZoom=Yi/ju,e.maxZoom=Yi/Ju,e.minDistance=Ju/bc,e.maxDistance=ju/bc,e.zoomToCursor=!0,e.addEventListener("start",()=>this.release()),t.addEventListener("wheel",()=>this.release(),{passive:!0}),this.controls=e,this.apply(this.framed("overview"))}resize(t,e){this.aspect=t/Math.max(1,e),this.height=Math.max(1,e),this.persp.aspect=this.aspect,this.persp.updateProjectionMatrix(),this.ortho.top=Yi,this.ortho.bottom=-Yi,this.ortho.left=-Yi*this.aspect,this.ortho.right=Yi*this.aspect,this.ortho.updateProjectionMatrix(),this.view&&(this.flight=null,this.apply(this.framed(this.view)))}fly(t){this.view=t,this.onViewChange(t);let e=this.framed(t);if(this.calm.matches){this.flight=null,this.apply(e);return}let n=this.current();e.azimuth=n.azimuth+Xe.euclideanModulo(e.azimuth-n.azimuth+Math.PI,Math.PI*2)-Math.PI,this.flight={from:n,to:e,t:0}}setProjection(t){if(t===this.projection)return;let e=this.current();this.projection=t,this.camera=t==="iso"?this.ortho:this.persp,this.controls.object=this.camera,this.apply(e)}update(t){let e=this.flight;if(e){e.t=Math.min(1,e.t+t/1.1);let a=e.t<.5?4*e.t**3:1-(-2*e.t+2)**3/2;this.apply({target:e.from.target.clone().lerp(e.to.target,a),azimuth:Xe.lerp(e.from.azimuth,e.to.azimuth,a),polar:Xe.lerp(e.from.polar,e.to.polar,a),half:Math.exp(Xe.lerp(Math.log(e.from.half),Math.log(e.to.half),a))}),e.t===1&&(this.flight=null);return}this.controls.update();let n=this.controls.target,s=Xe.clamp(n.x,Ae.x0,Ae.x1),r=Xe.clamp(n.z,Ae.z0,Ae.z1),o=Xe.clamp(n.y,0,1.5);this.camera.position.add(new P(s-n.x,o-n.y,r-n.z)),n.set(s,o,r)}release(){this.flight=null,this.view!==null&&(this.view=null,this.onViewChange(null))}current(){let t=this.camera.position.clone().sub(this.controls.target),e=new Di().setFromVector3(t);return{target:this.controls.target.clone(),azimuth:e.theta,polar:e.phi,half:this.projection==="iso"?Yi/this.ortho.zoom:e.radius*bc}}apply(t){let e=this.projection==="iso"?Jv:t.half/bc;this.camera.position.setFromSphericalCoords(e,t.polar,t.azimuth).add(t.target),this.controls.target.copy(t.target),this.camera.lookAt(t.target),this.projection==="iso"&&(this.ortho.zoom=Yi/t.half,this.ortho.updateProjectionMatrix()),this.camera.updateMatrixWorld()}framed(t){let{rect:e,azimuth:n,polar:s=jv,margin:r}=tT[t],o=new P(Math.cos(n),0,-Math.sin(n)),a=new P().setFromSphericalCoords(1,s,n),l=new P().crossVectors(a,o),c=1/0,h=-1/0,u=1/0,d=-1/0;for(let M of[e.x0,e.x1])for(let R of[e.z0,e.z1])for(let T of[-.6,2.4]){let g=new P(M,T,R),v=g.dot(o),L=g.dot(l);c=Math.min(c,v),h=Math.max(h,v),u=Math.min(u,L),d=Math.max(d,L)}let f=new P((e.x0+e.x1)/2,.6,(e.z0+e.z1)/2),{top:_,bottom:y}=this.insets(),m=Math.max(.4,1-(_+y)/this.height),p=Xe.clamp(Math.max((d-u)/2/m,(h-c)/2/this.aspect)*r,Ju,ju),E=(u+d)/2-f.dot(l)+(_-y)/this.height*p,A=new P(-Math.sin(n),0,-Math.cos(n));return f.addScaledVector(o,(c+h)/2-f.dot(o)).addScaledVector(A,E/Math.cos(s)),{target:f,azimuth:n,polar:s,half:p}}};var eT=new bt(14673382),h0=new bt(2174023),Rc=class{renderer;scene=new rs;rig;host;composer;renderPass;bloom;theme;ratio=Math.min(window.devicePixelRatio,1.5);bloomAllowed=!0;slow=0;frames=0;constructor(t,e){this.host=t,this.theme=e;let n=new Jl({antialias:!0,powerPreference:"high-performance"});n.toneMapping=fs,n.shadowMap.enabled=!0,n.shadowMap.type=hs,n.shadowMap.autoUpdate=!1,t.append(n.domElement),this.renderer=n,this.rig=new Ac(n.domElement);let s=h0.clone();this.scene.background=s;let r=new fr(n);this.scene.environment=r.fromScene(new _c,.04).texture,r.dispose();let o=new jr(16777215,12035469,1),a=new eo(16777215,3);a.position.set(-9,22,13),a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.radius=3,a.shadow.bias=-4e-4,a.shadow.normalBias=.03,Object.assign(a.shadow.camera,{left:-20,right:20,top:17,bottom:-17,near:4,far:50}),this.scene.add(o,a);let l=new Nt(new sn(58,46).rotateX(-Math.PI/2),new ce({map:dc(),color:0,transparent:!0,depthWrite:!1}));l.position.y=-.95,this.scene.add(l),this.composer=new Ec(n,new Oe(1,1,{type:Fe,samples:2})),this.renderPass=new vc(this.scene,this.rig.camera),this.bloom=new Sr(new mt(1,1),.5,.55,.95),this.composer.addPass(this.renderPass),this.composer.addPass(this.bloom),this.composer.addPass(new yc);let c=new bt(16773596),h=new bt(9415144),u=new bt(16054527),d=new bt(5400988);e.onChange(f=>{s.copy(eT).lerp(h0,f),a.color.copy(c).lerp(h,f),a.intensity=ve(2.7,.55,f),o.color.copy(u).lerp(d,f),o.intensity=ve(.75,.55,f),this.scene.environmentIntensity=ve(.5,.13,f),n.toneMappingExposure=ve(.98,1.1,f),l.material.opacity=ve(.3,.6,f),this.bloom.strength=.55*f}),new ResizeObserver(()=>this.resize()).observe(t),this.resize()}render(t){this.rig.update(t),this.renderer.shadowMap.needsUpdate=this.frames%2===0,this.theme.t>.02&&this.bloomAllowed?(this.renderPass.camera=this.rig.camera,this.composer.render(t)):this.renderer.render(this.scene,this.rig.camera),this.adapt(t)}resize(){let t=Math.max(1,this.host.clientWidth),e=Math.max(1,this.host.clientHeight);this.renderer.setPixelRatio(this.ratio),this.renderer.setSize(t,e),this.composer.setPixelRatio(this.ratio),this.composer.setSize(t,e),this.bloom.setSize(t*this.ratio/2,e*this.ratio/2),this.rig.resize(t,e)}adapt(t){if(!(document.hidden||++this.frames<90)&&(this.slow=t>1/32?this.slow+1:Math.max(0,this.slow-2),!(this.slow<=60))){if(this.slow=0,this.frames=0,this.ratio>1)this.ratio=Math.max(1,this.ratio*.8);else if(this.bloomAllowed&&this.theme.t>.02){this.bloomAllowed=!1;return}else if(this.ratio===1)this.ratio=.85;else return;this.resize()}}};var u0=[{title:"\xD6deme ak\u0131\u015F\u0131n\u0131 yenile",crew:[{name:"Ada",role:"Ara\u015Ft\u0131rmac\u0131",department:"research",task:"Mevcut \xF6deme ak\u0131\u015F\u0131n\u0131 haritala",focus:"U\xE7 noktalar taran\u0131yor",thought:"Hangi ak\u0131\u015F \xF6nce ta\u015F\u0131nmal\u0131?"},{name:"Kerem",role:"Geli\u015Ftirici",department:"dev",task:"Yeni \xF6deme servisini yaz",focus:"checkout.ts d\xFCzenleniyor",thought:"Tekrar denemede \xE7ift \xE7ekim nas\u0131l \xF6nlenir?"},{name:"Lale",role:"Tasar\u0131mc\u0131",department:"design",task:"\xD6deme ekran\u0131n\u0131 sadele\u015Ftir",focus:"Form d\xFCzeni haz\u0131rlan\u0131yor",thought:"\u0130ki ad\u0131m tek ekrana s\u0131\u011Far m\u0131?"},{name:"Deniz",role:"Denet\xE7i",department:"qa",task:"Kabul testlerini haz\u0131rla",focus:"Senaryolar yaz\u0131l\u0131yor",thought:"K\u0131smi iade durumu kapsand\u0131 m\u0131?"}],commands:["npm install","npm run build","npm test -- payments","git diff --stat"],servers:["postgres","redis","api-gateway","worker","webhook"],analysis:"Ba\u011F\u0131ml\u0131l\u0131k grafi\u011Fi inceleniyor",decision:{title:"Eski \xF6deme API\u2019si kapat\u0131ls\u0131n m\u0131?",summary:"Yeni servis haz\u0131r. Eski u\xE7 noktay\u0131 h\xE2l\xE2 iki istemci kullan\u0131yor; kapatmak onlar\u0131 etkiler."},archive:["\xD6deme mimarisi notlar\u0131","Test raporu"]},{title:"Arama deneyimini h\u0131zland\u0131r",crew:[{name:"Mert",role:"Planlay\u0131c\u0131",department:"research",task:"Yava\u015F sorgular\u0131 listele",focus:"G\xFCnl\xFCkler okunuyor",thought:"Gecikme a\u011Fdan m\u0131, dizinden mi?"},{name:"Selin",role:"Geli\u015Ftirici",department:"dev",task:"Arama dizinini yeniden kur",focus:"indexer.ts yaz\u0131l\u0131yor",thought:"Art\u0131ml\u0131 dizin yeterli mi?"},{name:"Can",role:"Geli\u015Ftirici",department:"dev",task:"\xD6nbellek katman\u0131n\u0131 ekle",focus:"cache.ts yaz\u0131l\u0131yor",thought:"\xD6nbellek ne zaman ge\xE7ersiz olmal\u0131?"},{name:"Naz",role:"Denet\xE7i",department:"qa",task:"Yan\u0131t s\xFCrelerini \xF6l\xE7",focus:"\xD6l\xE7\xFCm beti\u011Fi haz\u0131rlan\u0131yor",thought:"So\u011Fuk ba\u015Flang\u0131\xE7 ayr\u0131 \xF6l\xE7\xFClmeli mi?"}],commands:["docker compose up -d","node scripts/reindex.js","npm run bench","git log --oneline -5"],servers:["search-1","search-2","cache","queue","metrics","proxy"],analysis:"Sorgu planlar\u0131 kar\u015F\u0131la\u015Ft\u0131r\u0131l\u0131yor",decision:{title:"Dizin gece mi yeniden kurulsun?",summary:"Yeniden kurulum 20 dakika s\xFCr\xFCyor ve bu s\u0131rada arama sonu\xE7lar\u0131 eksik g\xF6r\xFCnebilir."},archive:["Dizin tasar\u0131m\u0131 karar\u0131","Performans \xF6l\xE7\xFCmleri"]}],nT=104;function iT(i){let t=u0[i%u0.length],e=l=>`demo-${i}-a${l}`,n=[],s=(l,c)=>{n.push([l,c])},r=(l,c,h,u="done")=>{let d={type:"tool_bash",id:`demo-${i}-b${c}`,command:t.commands[l]};s(c,{...d,status:"running"}),s(c+h,{...d,status:u})},o=(l,c,h,u)=>{s(c,{type:"thinking",targetId:l,active:!0,summary:u}),s(c+h,{type:"thinking",targetId:l,active:!1})},a=(l,c,h)=>{s(c,{type:"tool_system",id:`demo-${i}-s${l}`,label:t.servers[l],action:h})};return s(0,{type:"session_start",title:t.title}),s(.8,{type:"manager_state",state:"planning",label:"Plan \xE7\u0131kar\u0131l\u0131yor"}),o("manager",2.5,5,"\u0130\u015F par\xE7alara ayr\u0131l\u0131yor"),s(8,{type:"manager_state",state:"delegating",label:"Ekip kuruluyor"}),t.crew.forEach((l,c)=>{s(8.5+c*1.6,{type:"agent_spawn",id:e(c),name:l.name,role:l.role,department:l.department}),s(13.5+c*1.5,{type:"task_delegate",fromId:"manager",toId:e(c),title:l.task}),s(20+c*1.3,{type:"agent_state",id:e(c),state:"working",label:l.focus})}),a(0,17,"add_server"),r(0,21,9),a(1,24,"add_server"),o(e(1),28,7,t.crew[1].thought),a(2,30,"add_server"),r(1,32,9),o("tech",34,12,t.analysis),o(e(0),37,6,t.crew[0].thought),a(3,39,"add_server"),s(40,{type:"knowledge_archive",id:`demo-${i}-k0`,title:t.archive[0]}),r(2,43,6,"error"),o(e(2),44,6,t.crew[2].thought),a(0,46,"pulse"),s(50,{type:"decision_required",...t.decision}),s(51,{type:"agent_state",id:e(0),state:"coffee_break",label:"Ara\u015Ft\u0131rma tamam, mola"}),r(2,53,8),a(4,55,"add_server"),o(e(3),56,6,t.crew[3].thought),s(62,{type:"manager_state",state:"delegating",label:"Karar verildi, devam"}),s(64,{type:"agent_state",id:e(1),state:"qa_review",label:"De\u011Fi\u015Fiklik denetime g\xF6nderildi"}),s(66,{type:"agent_state",id:e(2),state:"coffee_break",label:"Ekran teslim edildi, mola"}),r(3,68,6),t.servers.forEach((l,c)=>{c<4&&a(c,70+c*.6,"pulse")}),t.servers[5]&&a(5,72,"add_server"),s(76,{type:"agent_state",id:e(1),state:"coffee_break",label:"Denetimden ge\xE7ti, mola"}),s(78,{type:"agent_state",id:e(3),state:"library",label:"Test raporu ar\u015Five"}),s(79,{type:"agent_state",id:e(0),state:"library",label:"Notlar ar\u015Five"}),s(81,{type:"knowledge_archive",id:`demo-${i}-k1`,title:t.archive[1]}),a(3,84,"remove_server"),s(86,{type:"manager_state",state:"idle",label:"T\xFCm g\xF6revler tamam"}),s(94,{type:"session_end",summary:"Oturum tamamland\u0131"}),n.sort((l,c)=>l[0]-c[0])}var wc=class{running=!1;round=0;time=0;cues=[];emit;constructor(t){this.emit=t}start(){this.running=!0,this.load()}stop(){this.running=!1,this.cues=[]}update(t){if(this.running){for(this.time+=t;this.running&&this.cues.length&&this.cues[0][0]<=this.time;)this.emit(this.cues.shift()[1]);this.time>=nT&&(this.round++,this.load())}}load(){this.time=0,this.cues=iT(this.round)}};var Uo="manager";var sT=2.3,d0=.6,Er=class{id;kind;name;role;dept;task="";lastEvent="";desk=null;x;z;heading;seat=0;presence=0;gait=0;pose="stand";carry="none";thinking=!1;gone=!1;nav;base="SPAWNING";plan=[];path=[];docking=!1;spot;arrived=!1;timer=0;onDone=null;constructor(t,e,n){this.id=t.id,this.kind=t.kind,this.name=t.name,this.role=t.role,this.dept=t.dept,this.nav=n;let s=xs(e);this.spot=s,this.x=s.x,this.z=s.z,this.heading=s.facing}get state(){return this.base==="WORKING"&&this.thinking?"THINKING":this.base}get visiblePose(){return this.pose==="type"&&this.thinking?"think":this.pose}get walking(){return this.path.length>0}claims(t){return this.desk===t||this.spot?.id===t||this.plan.some(e=>e.spot===t)}run(t,e=null){this.plan=[...t],this.onDone=e,this.begin()}settle(){this.presence=1;let t=this.plan[0];if(!t)return;let e=xs(t.spot);this.x=e.x,this.z=e.z,this.heading=e.facing,this.path=[],this.arrive(t,e)}leave(t){this.desk=null,this.thinking=!1,this.run([{spot:t,walkState:"DESPAWNING",state:"DESPAWNING",pose:"stand"}])}get leaving(){return this.base==="DESPAWNING"}update(t,e){if(this.base==="DESPAWNING"&&this.arrived){this.presence-=t/d0,this.presence<=0&&(this.presence=0,this.gone=!0);return}if(this.presence<1&&(this.presence=Math.min(1,this.presence+t/d0),this.presence<1))return;if(this.path.length){this.walk(t,e);return}let n=this.plan[0];if(n){if(!this.arrived){this.depart(n);return}if(this.spot&&this.turn(this.spot.facing,t),this.timer+=t,n.duration!==void 0&&this.timer>=n.duration)if(this.plan.shift(),this.plan.length)this.begin();else{let s=this.onDone;this.onDone=null,s?.()}}}begin(){this.arrived=!1,this.timer=0,this.path=[];let t=this.plan[0];t&&this.presence>=1&&this.depart(t)}depart(t){let e=xs(t.spot);if(this.spot?.id===e.id&&Math.hypot(this.x-e.x,this.z-e.z)<.02){this.arrive(t,e);return}let n=this.spot&&this.seat>0?this.spot.approach:this,s=this.nav.findPath(n,e.approach);if(!s)throw new Error(`${this.id}: ${e.id} dura\u011F\u0131na yol yok.`);this.path=n===this?s:[{x:n.x,z:n.z},...s],this.docking=e.approach.x!==e.x||e.approach.z!==e.z,this.docking&&this.path.push({x:e.x,z:e.z}),this.spot=null,this.seat=0,this.base=t.walkState,this.pose="walk",this.carry=t.walkCarry??"none"}arrive(t,e){this.arrived=!0,this.timer=0,this.spot=e,this.seat=e.seat,this.base=t.state,this.pose=t.pose,this.carry=t.carry??"none",t.onArrive?.()}walk(t,e){let n=sT*t;for(;n>0&&this.path.length;){let r=this.path[0],o=r.x-this.x,a=r.z-this.z,l=Math.hypot(o,a);l>.001&&this.turn(Math.atan2(o,a),t);let c=Math.min(n,l);if(l>.001&&(this.x+=o/l*c,this.z+=a/l*c),this.gait+=c,n-=c,c>=l-1e-6)this.path.shift();else break}if(this.path.length){this.sidestep(t,e);return}let s=this.plan[0];s&&this.arrive(s,xs(s.spot))}sidestep(t,e){if(this.docking&&this.path.length<2)return;let n=this.path[0];for(let s of e){if(s===this||!s.walking)continue;let r=s.x-this.x,o=s.z-this.z,a=Math.hypot(r,o),l=r*Math.sin(this.heading)+o*Math.cos(this.heading)>0;if(a>.75||!l)continue;let c=(.75-a)*2.2*t,h={x:this.x-Math.cos(this.heading)*c,z:this.z+Math.sin(this.heading)*c};this.nav.clear(h,n)&&this.nav.isFree(h.x,h.z)&&(this.x=h.x,this.z=h.z)}}turn(t,e){let n=(t-this.heading)%(Math.PI*2);n>Math.PI&&(n-=Math.PI*2),n<-Math.PI&&(n+=Math.PI*2),this.heading+=n*(1-Math.exp(-e*11))}};var Xn=.2,f0=.2,Cc=.06,p0=Math.SQRT2,Ic=class{cols=Math.round((Ae.x1-Ae.x0)/Xn);rows=Math.round((Ae.z1-Ae.z0)/Xn);blocked=new Uint8Array(this.cols*this.rows);g=new Float32Array(this.cols*this.rows);parent=new Int32Array(this.cols*this.rows);closed=new Uint8Array(this.cols*this.rows);constructor(){for(let e of mn)this.block(nc(e));for(let e of Ao)for(let[n,s]of Ro(e))this.block(e.axis==="x"?{x0:n,x1:s,z0:e.at-Cc,z1:e.at+Cc}:{z0:n,z1:s,x0:e.at-Cc,x1:e.at+Cc});let t=Ae;this.block({x0:t.x0,x1:t.x1,z0:t.z0,z1:t.z0+.1}),this.block({x0:t.x0,x1:t.x1,z0:t.z1-.1,z1:t.z1}),this.block({x0:t.x0,x1:t.x0+.1,z0:t.z0,z1:t.z1}),this.block({x0:t.x1-.1,x1:t.x1,z0:t.z0,z1:t.z1})}isFree(t,e){let n=Math.floor((t-Ae.x0)/Xn),s=Math.floor((e-Ae.z0)/Xn);return n>=0&&s>=0&&n<this.cols&&s<this.rows&&!this.blocked[s*this.cols+n]}findPath(t,e){let n=this.nearestFree(t),s=this.nearestFree(e);if(n<0||s<0)return null;let r=this.search(n,s);if(!r)return null;let o=r.map(a=>this.center(a));return this.isFree(t.x,t.z)&&(o[0]={x:t.x,z:t.z}),this.isFree(e.x,e.z)&&(o[o.length-1]={x:e.x,z:e.z}),this.simplify(o)}block(t){let e=(n,s,r)=>n>s-f0&&n<r+f0;for(let n=0;n<this.rows;n++){let s=Ae.z0+(n+.5)*Xn;if(e(s,t.z0,t.z1))for(let r=0;r<this.cols;r++)e(Ae.x0+(r+.5)*Xn,t.x0,t.x1)&&(this.blocked[n*this.cols+r]=1)}}center(t){return{x:Ae.x0+(t%this.cols+.5)*Xn,z:Ae.z0+(Math.floor(t/this.cols)+.5)*Xn}}nearestFree(t){let e=Math.min(this.cols-1,Math.max(0,Math.floor((t.x-Ae.x0)/Xn))),n=Math.min(this.rows-1,Math.max(0,Math.floor((t.z-Ae.z0)/Xn))),s=-1,r=1/0;for(let o=0;o<=8;o++){for(let a=n-o;a<=n+o;a++)for(let l=e-o;l<=e+o;l++){if(Math.max(Math.abs(a-n),Math.abs(l-e))!==o||a<0||l<0||a>=this.rows||l>=this.cols)continue;let c=a*this.cols+l;if(this.blocked[c])continue;let h=this.center(c),u=Math.hypot(h.x-t.x,h.z-t.z);u<r&&(r=u,s=c)}if(s>=0)return s}return-1}search(t,e){let{cols:n,rows:s,blocked:r,g:o,parent:a,closed:l}=this;o.fill(1/0),l.fill(0);let c=e%n,h=Math.floor(e/n),u=f=>{let _=Math.abs(f%n-c),y=Math.abs(Math.floor(f/n)-h);return Math.max(_,y)+(p0-1)*Math.min(_,y)},d=new Qu;for(o[t]=0,a[t]=-1,d.push(t,u(t));d.size;){let f=d.pop();if(l[f])continue;if(f===e){let m=[];for(let p=e;p!==-1;p=a[p])m.push(p);return m.reverse()}l[f]=1;let _=f%n,y=Math.floor(f/n);for(let m=-1;m<=1;m++)for(let p=-1;p<=1;p++){if(!m&&!p)continue;let E=_+p,A=y+m;if(E<0||A<0||E>=n||A>=s)continue;let M=A*n+E;if(r[M]||l[M]||m&&p&&(r[y*n+E]||r[A*n+_]))continue;let R=o[f]+(m&&p?p0:1);R<o[M]&&(o[M]=R,a[M]=f,d.push(M,R+u(M)))}}return null}simplify(t){let e=[],n=0;for(;n<t.length-1;){let s=t.length-1;for(;s>n+1&&!this.clear(t[n],t[s]);)s--;e.push(t[s]),n=s}return e}clear(t,e){let n=Math.ceil(Math.hypot(e.x-t.x,e.z-t.z)/(Xn/4));for(let s=1;s<n;s++){let r=s/n;if(!this.isFree(t.x+(e.x-t.x)*r,t.z+(e.z-t.z)*r))return!1}return!0}},Qu=class{items=[];keys=[];get size(){return this.items.length}push(t,e){let{items:n,keys:s}=this,r=n.length;for(n.push(t),s.push(e);r>0;){let o=r-1>>1;if(s[o]<=e)break;n[r]=n[o],s[r]=s[o],r=o}n[r]=t,s[r]=e}pop(){let{items:t,keys:e}=this,n=t[0],s=t.pop(),r=e.pop(),o=t.length;if(o){let a=0;for(;;){let l=2*a+1;if(l>=o||(l+1<o&&e[l+1]<e[l]&&l++,e[l]>=r))break;t[a]=t[l],e[a]=e[l],a=l}t[a]=s,e[a]=r}return n}};var rT=[3,2,4,1,0],oT=Vi*ai,Oc=class{units=new Map;heat=0;add(t,e){let n=this.units.get(t);if(n)return n.label=e,this.touch(n,"Yeniden yap\u0131land\u0131r\u0131ld\u0131");let s={id:t,label:e,slot:this.freeSlot(),activity:0,lastEvent:""};return this.units.set(t,s),this.touch(s,s.slot===null?"Kapasite dolu: y\xFCk payla\u015Ft\u0131r\u0131ld\u0131":"Rafa tak\u0131ld\u0131")}pulse(t,e){let n=this.units.get(t);return n?this.touch(n,e):null}remove(t){let e=this.units.get(t);if(!e)return null;if(this.units.delete(t),e.slot!==null){let n=[...this.units.values()].find(s=>s.slot===null);n&&(n.slot=e.slot,this.touch(n,"Bo\u015Falan yuvaya tak\u0131ld\u0131"))}return e}get overflow(){let t=0;for(let e of this.units.values())e.slot===null&&t++;return t}update(t){let e=0;for(let r of this.units.values())r.activity=Math.max(0,r.activity-t/4),e+=r.activity;let n=this.units.size-this.overflow,s=Math.min(1,n/oT*.45+this.overflow*.12+Math.min(.2,e*.05));this.heat+=(s-this.heat)*(1-Math.exp(-t*1.5))}clear(){this.units.clear(),this.heat=0}touch(t,e){return t.activity=1,t.lastEvent=e,t}freeSlot(){let t=new Set([...this.units.values()].map(s=>s.slot)),e=null,n=ai;for(let s=0;s<Vi;s++){let r=rT.map(a=>s*ai+a),o=r.filter(a=>t.has(a)).length;o<n&&(n=o,e=r.find(a=>!t.has(a)))}return e}};var m0=_s("bash").length,aT=4,lT=2.5,cT=40,hT=10,uT=["Tekin","Usta","Volkan","Demir"],Pc=class{nav=new Ic;actors=new Map;servers=new Oc;terminals=new Map(_s("bash").map(t=>[t.id,[]]));manager;managerState="idle";managerLabel="";session={active:!1,title:""};decision=null;onFx=()=>{};known=new Map;delegators=new Map;workers=[];jobs=new Map;analystTargets=new Set;serial=0;instant=!1;constructor(){this.manager=new Er({id:Uo,kind:"manager",name:"M\xFCd\xFCr",role:"Oturum y\xF6neticisi",dept:null},"mgr-desk",this.nav),this.actors.set(Uo,this.manager),this.setManager("idle"),this.manager.settle()}get activeAgents(){let t=0;for(let e of this.actors.values())e.kind==="subagent"&&!e.leaving&&t++;return t}get thinkingActive(){for(let t of this.actors.values())if(t.thinking)return!0;return!1}activeDepartments(){let t=new Set;for(let e of this.actors.values())e.kind!=="subagent"||!e.dept||(["WORKING","THINKING","WALKING_TO_DESK","SPAWNING"].includes(e.state)&&t.add(e.dept),e.state==="QA_REVIEW"&&t.add("qa"));return t}restore(t){this.reset(),this.instant=!0;try{for(let e of t)this.apply(e)}finally{this.instant=!1}}reset(){for(let[t,e]of this.actors)e!==this.manager&&this.actors.delete(t);this.workers=[],this.jobs.clear(),this.known.clear(),this.delegators.clear(),this.analystTargets.clear(),this.servers.clear();for(let t of this.terminals.values())t.length=0;this.decision=null,this.session={active:!1,title:""},this.manager.thinking=!1,this.manager.task="",this.manager.lastEvent="",this.setManager("idle"),this.manager.settle()}apply(t){switch(t.type){case"session_start":{this.endSession();for(let e of[...this.servers.units.keys()])this.removeServer(e);this.session={active:!0,title:t.title??"Yeni oturum"},this.manager.task=this.session.title,this.manager.lastEvent="Oturum ba\u015Flad\u0131";break}case"session_title":if(!this.session.active)break;this.manager.task===this.session.title&&(this.manager.task=t.title),this.session.title=t.title;break;case"session_end":this.endSession(),this.manager.lastEvent=t.summary??"Oturum bitti";break;case"manager_state":t.state!=="waiting_decision"&&(this.decision=null),this.setManager(t.state,t.label);break;case"agent_spawn":this.known.set(t.id,{name:t.name,role:t.role,dept:t.department}),this.toDesk(this.ensureAgent(t.id));break;case"agent_state":this.agentState(t);break;case"task_delegate":{let e=t.toId===Uo?this.manager:this.ensureAgent(t.toId),n=this.actors.get(t.fromId)??this.manager;e.task=t.title,e.lastEvent=`G\xF6rev al\u0131nd\u0131: ${t.title}`,this.delegators.set(e.id,n.id),this.fx({type:"packet",kind:"task",from:this.anchor(n),to:this.anchor(e)});break}case"decision_required":this.decision={title:t.title,summary:t.summary},this.setManager("waiting_decision",t.title);break;case"tool_bash":this.bash(t);break;case"tool_system":this.system(t);break;case"thinking":this.think(t.targetId,t.active,t.summary);break;case"knowledge_archive":this.archive(t.id,t.title);break}}update(t){this.servers.update(t);for(let e of this.actors.values())e.update(t,this.actors.values()),e.gone&&this.forget(e);for(let e of this.workers)e.actor.state!=="WORKING"||e.actor.kind!=="technician"||(e.worked+=t,e.jobs.size===0&&e.worked>=lT&&(e.desk=null,e.actor.run(this.archivePlan(),()=>e.actor.leave("service"))))}terminalBusy(t){return this.workers.some(e=>e.desk===t&&e.jobs.size>0)}setManager(t,e=""){this.managerState=t,this.managerLabel=e,e&&(this.manager.lastEvent=e);let n={idle:{spot:"mgr-desk",walkState:"WALKING",state:"IDLE",pose:"sitSip",carry:"mug"},planning:{spot:"mgr-board",walkState:"WALKING",state:"WORKING",pose:"present"},delegating:{spot:"mgr-desk",walkState:"WALKING",state:"WORKING",pose:"direct"},waiting_decision:{spot:"mgr-front",walkState:"WALKING",state:"IDLE",pose:"alert"}};this.go(this.manager,[n[t]])}ensureAgent(t){let e=this.known.get(t)??{name:t,role:"Subagent",dept:"dev"};this.known.set(t,e);let n=this.actors.get(t);if(n)return n.name=e.name,n.role=e.role,n.dept!==e.dept&&(n.dept=e.dept,n.desk=null),n.leaving&&this.toDesk(n),n;let s=new Er({id:t,kind:"subagent",...e},"entrance",this.nav);return this.actors.set(t,s),this.toDesk(s),s}toDesk(t){t.desk??=this.freeDesk(t.dept??"dev"),this.go(t,[this.deskStep(t)])}deskStep(t){t.desk??=this.freeDesk(t.dept??"dev");let e=xs(t.desk).seat>0;return{spot:t.desk,walkState:"WALKING_TO_DESK",state:"WORKING",pose:e?"type":"review"}}freeDesk(t){let e=[t,...bo.filter(n=>n!==t)];for(let n of e){let s=_s("desk",n).find(r=>!this.claimed(r.id));if(s)return s.id}return this.pick("overflow")}agentState(t){if(t.state==="idle"&&!this.actors.has(t.id))return;let e=this.ensureAgent(t.id);if(e.kind!=="subagent")return;let n=e.state==="WORKING"||e.state==="THINKING"||e.state==="QA_REVIEW";switch(e.thinking=t.state==="thinking",t.label&&(e.lastEvent=t.label,t.state==="working"&&!e.task&&(e.task=t.label)),t.state){case"working":case"thinking":this.toDesk(e);break;case"qa_review":this.confirm(e),this.go(e,[{spot:this.pick("review",e),walkState:"WALKING_TO_QA",state:"QA_REVIEW",pose:"review"}]);break;case"coffee_break":n&&this.confirm(e),this.go(e,[{spot:this.pick("machine",e),walkState:"WALKING_TO_COFFEE",state:"WALKING_TO_COFFEE",pose:"brew",duration:2.2},this.coffeeStep(e)],()=>e.leave("entrance"));break;case"library":n&&this.confirm(e),this.go(e,this.archivePlan(e),()=>e.leave("entrance"));break;case"idle":n&&this.confirm(e),e.desk&&n&&e.state!=="QA_REVIEW"?this.go(e,[{spot:e.desk,walkState:"WALKING",state:"IDLE",pose:"sitIdle",duration:hT}],()=>e.leave("entrance")):e.leave("entrance");break}}coffeeStep(t){let e=this.free("coffeeSeat",t);return{spot:e??this.pick("coffeeStand",t),walkState:"WALKING_TO_COFFEE",walkCarry:"mug",state:"COFFEE_BREAK",pose:e?"sitSip":"standSip",carry:"mug",duration:cT}}confirm(t){let e=this.actors.get(this.delegators.get(t.id)??Uo)??this.manager;this.fx({type:"packet",kind:"confirm",from:this.anchor(t),to:this.anchor(e)})}bash(t){let e=this.jobs.get(t.id);if(!e){let r=t.command||t.id,o=this.bashWorker();e={command:r,worker:o},this.jobs.set(t.id,e),o.jobs.add(t.id),o.actor.task=r,this.print(o,{text:`$ ${r}`,tone:"command"})}let{worker:n,command:s}=e;n.actor.lastEvent=`${{running:"$",done:"\u2713",error:"\u2717"}[t.status]} ${s}`,t.status!=="running"&&(this.print(n,t.status==="done"?{text:"\u2713 tamamland\u0131",tone:"ok"}:{text:"\u2717 hata ile \xE7\u0131kt\u0131",tone:"error"}),n.jobs.delete(t.id),this.jobs.delete(t.id))}bashWorker(){let e=this.workers.find(n=>n.actor.kind==="technician"&&!n.desk)??(this.workers.filter(n=>n.actor.kind==="technician").length<m0?this.hire("technician"):null)??this.workers.filter(n=>n.actor.kind==="technician").sort((n,s)=>n.jobs.size-s.jobs.size)[0];return e.desk||(e.desk=_s("bash").find(n=>!this.workers.some(s=>s.desk===n.id)).id,e.worked=0,this.terminals.get(e.desk).length=0,this.go(e.actor,[{spot:e.desk,walkState:"WALKING_TO_DESK",state:"WORKING",pose:"type"}])),e}print(t,e){let n=t.desk?this.terminals.get(t.desk):void 0;n&&(n.push(e),n.length>12&&n.shift())}hire(t){let e=this.serial++,n=new Set(this.workers.map(l=>l.actor.name)),s={technician:"Bash teknisyeni",analyst:"Analiz uzman\u0131",archivist:"Ar\u015Fiv g\xF6revlisi"},r={technician:uT.find(l=>!n.has(l))??"Teknisyen",analyst:"Analist",archivist:"Ar\u015Fivci"},o=new Er({id:`~${t}-${e}`,kind:t,name:r[t],role:s[t],dept:null},"service",this.nav);this.actors.set(o.id,o);let a={actor:o,desk:null,jobs:new Set,worked:0};return this.workers.push(a),a}system(t){if(t.action==="remove_server"){this.removeServer(t.id);return}if(t.action==="pulse"&&this.servers.pulse(t.id,t.label)){this.fx({type:"server",action:"pulse",id:t.id});return}let e=this.servers.add(t.id,t.label);if(this.fx({type:"server",action:"add",id:t.id}),e.slot===null||this.instant)return;let n=this.workers.filter(o=>o.actor.kind==="technician"),s=n.find(o=>!o.desk&&o.actor.state!=="WORKING")??(n.length<m0?this.hire("technician"):null);if(!s)return;s.actor.task=`Sunucu kurulumu: ${t.label}`,s.actor.lastEvent=`Sisteme eklendi: ${t.label}`;let r=`rack-${Math.floor(e.slot/ai)+1}`;s.actor.run([{spot:r,walkState:"WALKING",state:"WORKING",pose:"install",duration:3.2},...this.archivePlan(s.actor)],()=>s.actor.leave("service"))}removeServer(t){this.servers.remove(t)&&this.fx({type:"server",action:"remove",id:t})}think(t,e,n){let s=this.actors.get(t)??this.jobs.get(t)?.worker.actor;if(s){s.thinking=e,n&&(s.lastEvent=n);return}if(e)this.analystTargets.add(t);else if(!this.analystTargets.delete(t))return;let r=this.workers.find(o=>o.actor.kind==="analyst");if(this.analystTargets.size)r??=this.hire("analyst"),r.actor.thinking=!0,r.actor.task=n??"Ak\u0131l y\xFCr\xFCtme",r.actor.lastEvent=r.actor.task,this.go(r.actor,[{spot:"analysis",walkState:"WALKING_TO_DESK",state:"WORKING",pose:"type"}]);else if(r){let{actor:o}=r;o.thinking=!1,o.run(this.archivePlan(o),()=>o.leave("service"))}}archive(t,e){if(this.instant)return;let n=this.actors.get(t);if(n?.kind==="subagent"){let r=n.state==="WORKING"||n.state==="THINKING"||n.state==="WALKING_TO_DESK";n.lastEvent=`Ar\u015Fivlendi: ${e}`,n.thinking=!1,n.run([...this.archivePlan(n),...r?[this.deskStep(n)]:[]],()=>n.leave("entrance"));return}if(this.workers.filter(r=>r.actor.kind==="archivist").length>=aT)return;let{actor:s}=this.hire("archivist");s.task=`Ar\u015Fivleme: ${e}`,s.lastEvent=e,s.run(this.archivePlan(s),()=>s.leave("service"))}archivePlan(t){let e=[{spot:this.pick("shelf",t),walkState:"WALKING_TO_LIBRARY",walkCarry:"book",state:"ARCHIVING",pose:"shelve",carry:"book",duration:4}],n=this.free("read",t);return this.serial++%2===0&&n&&e.push({spot:n,walkState:"WALKING_TO_LIBRARY",walkCarry:"book",state:"ARCHIVING",pose:"read",carry:"book",duration:8}),e}endSession(){this.session.active=!1,this.decision=null,this.manager.thinking=!1,this.manager.task="",this.analystTargets.clear(),this.jobs.clear();for(let t of this.workers)t.jobs.clear(),t.actor.kind==="analyst"&&t.actor.thinking&&(t.actor.thinking=!1,t.actor.run(this.archivePlan(t.actor),()=>t.actor.leave("service")));for(let t of this.actors.values())t.kind==="subagent"&&!t.leaving&&t.leave("entrance");this.setManager("idle")}go(t,e,n=null){t.run(e,n),this.instant&&t.settle()}claimed(t,e){for(let n of this.actors.values())if(n!==e&&n.claims(t))return!0;return!1}free(t,e){let n=_s(t).filter(s=>!this.claimed(s.id,e));return n.length?n[this.serial++%n.length].id:null}pick(t,e){let n=_s(t);return this.free(t,e)??n[this.serial++%n.length].id}anchor(t){let e=t===this.manager?Wi.get("mgr-desk"):t.desk?Wi.get(t.desk):void 0;return e?{x:e.x,z:e.z}:{x:t.x,z:t.z}}fx(t){this.instant||this.onFx(t)}forget(t){this.actors.delete(t.id),this.delegators.delete(t.id),this.workers=this.workers.filter(e=>e.actor!==t)}};var td={SPAWNING:"Geliyor",WALKING_TO_DESK:"Masas\u0131na y\xFCr\xFCyor",WORKING:"\xC7al\u0131\u015F\u0131yor",THINKING:"D\xFC\u015F\xFCn\xFCyor",WALKING_TO_QA:"Denetime gidiyor",QA_REVIEW:"Denetimde",WALKING_TO_COFFEE:"Kahveye gidiyor",COFFEE_BREAK:"Kahve molas\u0131nda",WALKING_TO_LIBRARY:"K\xFCt\xFCphaneye gidiyor",ARCHIVING:"Ar\u015Fivliyor",WALKING:"Y\xFCr\xFCyor",IDLE:"Bo\u015Fta",DESPAWNING:"Ayr\u0131l\u0131yor"};function g0(i,t){let e=(n,s,r="")=>({icon:n,text:s,tone:r});switch(i.type){case"session_start":return e("flag",`Oturum ba\u015Flad\u0131: ${i.title??"ads\u0131z"}`);case"session_title":return e("flag",`Oturum ad\u0131: ${i.title}`);case"session_end":return e("flag",i.summary??"Oturum bitti");case"manager_state":return e("agent",`M\xFCd\xFCr ${{planning:"planl\u0131yor",delegating:"g\xF6rev da\u011F\u0131t\u0131yor",waiting_decision:"karar bekliyor",idle:"bo\u015Fta"}[i.state]}`,i.state==="waiting_decision"?"warn":"");case"agent_spawn":return e("agent",`${i.name} kat\u0131ld\u0131 (${tc[i.department]})`);case"agent_state":{let n={working:"desk",thinking:"bulb",qa_review:"check",coffee_break:"cup",library:"book",idle:"agent"},s={working:"\xE7al\u0131\u015F\u0131yor",thinking:"d\xFC\u015F\xFCn\xFCyor",qa_review:"denetimde",coffee_break:"kahve molas\u0131nda",library:"k\xFCt\xFCphaneye gidiyor",idle:"i\u015Fini bitirdi"};return e(n[i.state],`${t(i.id)}: ${i.label??s[i.state]}`)}case"task_delegate":return e("arrow",`${t(i.toId)} g\xF6revi ald\u0131: ${i.title}`);case"decision_required":return e("alert",`Karar gerekli: ${i.title}`,"warn");case"tool_bash":return i.status==="running"?e("terminal",i.command):e("terminal",`${i.command||i.id} ${i.status==="done"?"tamamland\u0131":"hata verdi"}`,i.status==="done"?"ok":"error");case"tool_system":{let n={add_server:"rafa eklendi",pulse:"tetiklendi",remove_server:"raftan \xE7\u0131kar\u0131ld\u0131"};return e("server",`${i.label} ${n[i.action]}`)}case"thinking":return e("bulb",i.active?`${t(i.targetId)}: ${i.summary??"d\xFC\u015F\xFCn\xFCyor"}`:`${t(i.targetId)} d\xFC\u015F\xFCnmeyi bitirdi`);case"knowledge_archive":return e("book",`Ar\u015Five: ${i.title}`)}}function Ut(i,t="",...e){let n=document.createElement(i);t&&(n.className=t);for(let s of e)s&&n.append(s);return n}function Kn(i,t,e,...n){let s=Ut("button",i,...n);return s.type="button",s.title=t,s.setAttribute("aria-label",t),s.addEventListener("click",e),s}function xn(i,t){i.textContent!==t&&(i.textContent=t)}var dT={stop:"M5 5h10v10H5z",sun:"M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3",moon:"M16 11.8A6.5 6.5 0 018.2 4a6.5 6.5 0 107.8 7.8z",server:"M3 4h14v5H3zM3 11h14v5H3zM6 6.5h.01M6 13.5h.01M9 6.5h5M9 13.5h5",agent:"M10 3a3 3 0 100 6 3 3 0 000-6zM4 17c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5",list:"M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01",chevron:"M5 8l5 5 5-5",close:"M5 5l10 10M15 5L5 15",alert:"M10 3l8 14H2zM10 8v4M10 14.5h.01",terminal:"M3 4h14v12H3zM6 8l2.5 2L6 12M10.5 12.5H14",bulb:"M7.5 14.5h5M8.3 17h3.4M10 2.8a5 5 0 00-3 9c.6.5 1 1.1 1 1.9h4c0-.8.4-1.4 1-1.9a5 5 0 00-3-9z",book:"M10 5.5C8 4 5.5 4 3 4.5V16c2.5-.5 5-.5 7 1 2-1.5 4.5-1.5 7-1V4.5C14.500 4 12 4 10 5.5zM10 5.500V17",cup:"M4 7h10v5a4 4 0 01-4 4H8a4 4 0 01-4-4zM14 8.500h1.500a2 2 0 010 4H14M7 2.500V4.500M11 2.500V4.500",arrow:"M3 10h13M11 5l5 5-5 5",flag:"M5 17V3M5 4h10l-2 3.500 2 3.500H5",check:"M4 10.500l4 4 8-9",desk:"M2 9h16M4 9v7M16 9v7M7 3.500h6v4H7z",cube:"M10 2.500l7 3.700v7.600l-7 3.700-7-3.700V6.200zM3 6.200l7 3.800 7-3.800M10 10v7.500",tag:"M3 3h7l7 7-7 7-7-7zM6.500 6.500h.01"};function Sn(i){let t="http://www.w3.org/2000/svg",e=document.createElementNS(t,"svg");e.setAttribute("viewBox","0 0 20 20"),e.setAttribute("aria-hidden","true");let n=document.createElementNS(t,"path");return n.setAttribute("d",dT[i]),e.append(n),e}var fT=[["overview","Genel Bak\u0131\u015F"],["manager","M\xFCd\xFCr"],["departments","Departmanlar"],["tech","Teknik Oda"],["library","K\xFCt\xFCphane"],["coffee","Kahve K\xF6\u015Fesi"]],_0=[1,2,4],pT=20,Nc=class{root=Ut("div","hud");bar;cameras;demo;speeds;theme;themeIcon=Ut("span","swap");themeText=Ut("span","wide");views=new Map;projection;projectionText=Ut("span","wide");labels;servers=Ut("b","","0");agents=Ut("b","","0");title=Ut("span","session","A\xE7\u0131k oturum yok");link;linkText=Ut("span");feed=Ut("section","panel feed");list=Ut("ol","rows");empty=Ut("p","empty","Hen\xFCz olay yok. Oturumda bir \u015Fey oldu\u011Funda burada g\xF6r\xFCn\xFCr.");last=Ut("span","last");decision=Ut("section","panel decision");decisionTitle=Ut("strong");decisionText=Ut("p");card=Ut("section","panel card");cardKey="";dismissed="";constructor(t){this.demo=Kn("btn demo","Demoyu durdur",t.stopDemo,Sn("stop"),"Demoyu durdur"),this.demo.hidden=!0,this.speeds=_0.map(o=>Kn("seg",`H\u0131z ${o}x`,()=>{this.setSpeed(o),t.setSpeed(o)},`${o}x`)),this.theme=Kn("btn panel theme","",()=>t.setTheme(this.theme.dataset.next),this.themeIcon,this.themeText),this.labels=Kn("btn icon","\u0130sim etiketleri",()=>{let o=this.labels.getAttribute("aria-pressed")!=="true";this.labels.setAttribute("aria-pressed",String(o)),t.setLabels(o)},Sn("tag")),this.labels.setAttribute("aria-pressed","true");let e=Ut("nav","panel bar",this.demo,Ut("div","group",...this.speeds),Ut("div","count",Sn("server"),this.servers,Ut("span","wide","sunucu")),Ut("div","count",Sn("agent"),this.agents,Ut("span","wide","aktif ajan")),this.labels);e.setAttribute("aria-label","Kontroller"),this.bar=e,this.link=Kn("link","Canl\u0131 k\xF6pr\xFCye ba\u011Flan",t.toggleLive,Ut("i"),this.linkText);let n=Ut("header","panel brand",Ut("h1","","AI Ofis"),this.title,this.link);this.projection=Kn("btn","",()=>{let o=this.projection.dataset.next;this.setProjection(o),t.setProjection(o)},Sn("cube"),this.projectionText);let s=Ut("nav","panel cameras");s.setAttribute("aria-label","Kamera k\u0131sayollar\u0131"),this.cameras=s;for(let[o,a]of fT){let l=Kn("btn",`${a} (${this.views.size+1})`,()=>t.flyTo(o),a);this.views.set(o,l),s.append(l)}s.append(Ut("span","rule"),this.projection);let r=Kn("feedhead","Olay ak\u0131\u015F\u0131n\u0131 a\xE7 ya da kapat",()=>this.setFeed(this.feed.classList.contains("closed")),Sn("list"),Ut("span","name","Olay ak\u0131\u015F\u0131"),this.last,Ut("span","chev",Sn("chevron")));this.feed.append(r,this.list,this.empty),this.feedToggle=r,this.decision.setAttribute("role","status"),this.decision.append(Ut("span","badge",Sn("alert")),Ut("div","",Ut("small","","B\xFCy\xFCk karar bekleniyor"),this.decisionTitle,this.decisionText),Kn("btn icon","Kart\u0131 kapat",()=>{this.dismissed=this.decisionTitle.textContent??"",this.decision.hidden=!0},Sn("close"))),this.decision.hidden=!0,this.card.hidden=!0,this.closeCard=Kn("btn icon close","Se\xE7imi kapat",t.clearSelection,Sn("close")),this.root.append(n,e,this.theme,this.decision,this.card,s,this.feed),this.setSpeed(1),this.setProjection("iso"),this.setView("overview"),this.setFeed(innerWidth>1275)}feedToggle;closeCard;insets(){return{top:this.bar.offsetTop+this.bar.offsetHeight,bottom:this.root.clientHeight-this.cameras.offsetTop}}setDemo(t){this.demo.hidden=!t}setSpeed(t){this.speeds.forEach((e,n)=>e.setAttribute("aria-pressed",String(_0[n]===t)))}setTheme(t){document.documentElement.dataset.theme=t;let e=t==="day"?"night":"day",n=e==="night"?"Gece mesaisi":"G\xFCnd\xFCz";this.theme.dataset.next=e,this.theme.title=`${n} temas\u0131na ge\xE7`,this.theme.setAttribute("aria-label",this.theme.title),this.themeIcon.replaceChildren(Sn(e==="night"?"moon":"sun")),xn(this.themeText,n)}setView(t){for(let[e,n]of this.views)n.setAttribute("aria-pressed",String(e===t))}setProjection(t){this.projection.dataset.next=t==="iso"?"perspective":"iso";let e=t==="iso"?"\u0130zometrik":"Perspektif";xn(this.projectionText,e),this.projection.title=`${e} kamera. De\u011Fi\u015Ftirmek i\xE7in t\u0131klay\u0131n.`,this.projection.setAttribute("aria-label",this.projection.title)}setConnection(t){this.link.dataset.state=t.state,xn(this.linkText,t.text)}setCounts(t,e,n){xn(this.servers,e?`${t-e}+${e}`:String(t)),xn(this.agents,String(n))}setSession(t){xn(this.title,t),this.title.title=t}setDecision(t){if(!t){this.decision.hidden=!0,this.dismissed="";return}xn(this.decisionTitle,t.title),xn(this.decisionText,t.summary),this.decision.hidden=t.title===this.dismissed}log(t,e,n){let s=new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",second:"2-digit"}),r=Ut("span","text",e);r.title=e;let o=Ut("li",n,Sn(t),r,Ut("time","",s));for(this.list.prepend(o);this.list.children.length>pT;)this.list.lastElementChild.remove();xn(this.last,e),this.empty.hidden=!0}clearLog(){this.list.replaceChildren(),xn(this.last,""),this.empty.hidden=!1}setDetail(t){let e=JSON.stringify(t);if(e===this.cardKey||(this.cardKey=e,this.card.hidden=!t,!t))return;let n=Ut("span","badge",Sn(t.icon));n.style.setProperty("--c",t.color);let s=Ut("dl");for(let[r,o]of t.rows)o&&s.append(Ut("dt","",r),Ut("dd","",o));this.card.replaceChildren(Ut("header","",n,Ut("div","",Ut("strong","",t.title),Ut("small","",t.subtitle)),this.closeCard),Ut("p","state",t.state),s)}setFeed(t){this.feed.classList.toggle("closed",!t),this.feedToggle.setAttribute("aria-expanded",String(t))}};var mT=4.2,gT={manager:"#d99a2b",technician:"#f0802a",analyst:"#27a9c4",archivist:"#a8743f"};function ed(i){return i.kind==="subagent"?`#${pe[i.dept??"dev"].color.toString(16).padStart(6,"0")}`:gT[i.kind]}var Lc=class{root=Ut("div","labels");enabled=!0;tags=new Map;point=new P;update(t,e,n,s,r,o,a){let l=new Set;for(let c of e){l.add(c.id);let h=this.tags.get(c.id);if(!h){let p=Ut("span","who",c.name),E=Ut("span","bubble");h={root:Ut("div",`tag ${c.kind}`,E,p),name:p,bubble:E,seen:c.lastEvent,left:0},this.root.append(h.root),this.tags.set(c.id,h)}xn(h.name,c.name),h.root.style.setProperty("--c",ed(c)),c.lastEvent!==h.seen&&(h.seen=c.lastEvent,h.left=c.lastEvent?mT:0),h.left-=t;let u=c.id===o||c.id===a,d=(this.enabled||u)&&c.presence>.5;h.root.classList.toggle("on",d),h.root.classList.toggle("focus",u);let f=!!c.lastEvent&&(u||h.left>0);if(f&&xn(h.bubble,c.lastEvent),h.root.classList.toggle("talk",f),!d)continue;let _=(c.seat>0?c.seat+.08:.44)+(c.thinking?1.62:1.02);this.point.set(c.x,_,c.z).project(n);let y=(this.point.x*.5+.5)*s,m=(.5-this.point.y*.5)*r;h.root.style.transform=`translate(${y.toFixed(1)}px, ${m.toFixed(1)}px) translate(-50%, -100%)`,h.root.style.zIndex=String((u?2e4:f?1e4:0)+Math.round(m))}for(let[c,h]of this.tags)l.has(c)||(h.root.remove(),this.tags.delete(c))}};var x0="ai-ofis-theme",_T=["overview","manager","departments","tech","library","coffee"],Uc=class{director=new Pc;stage;theme=new fc;materials;office;racks;effects;views=new Map;labels=new Lc;hud;demo;source;picks;ring;selected=null;hovered=null;pointer=null;speed=1;time=0;uiClock=0;host;constructor(t,e){this.host=Ut("div","stage"),t.append(this.host,this.labels.root),this.stage=new Rc(this.host,this.theme),this.materials=new pc(this.theme),this.office=new gc(this.materials,this.theme),this.racks=new lc(this.materials.metal);let n=mn.find(s=>s.kind==="counter");this.effects=new oc(this.materials.glow,new P(n.x+.05,1.35,n.z-.8)),this.theme.onChange(s=>this.effects.setNight(s)),this.picks=new Set(this.office.picks),this.ring=new Nt(new xi(.42,.5,48).rotateX(-Math.PI/2),new ce({color:1029526,transparent:!0,depthWrite:!1})),this.ring.visible=!1,this.stage.scene.add(this.office.group,this.racks.group,this.effects.group,this.ring),this.demo=new wc(s=>this.receive(s)),this.hud=new Nc({stopDemo:()=>this.stopDemo(),setSpeed:s=>{this.speed=s},setTheme:s=>this.setTheme(s),flyTo:s=>this.stage.rig.fly(s),setProjection:s=>this.stage.rig.setProjection(s),setLabels:s=>{this.labels.enabled=s},toggleLive:()=>this.source.toggle(),clearSelection:()=>this.select(null)}),t.append(this.hud.root),this.stage.rig.insets=()=>this.hud.insets(),this.stage.rig.resize(this.host.clientWidth,this.host.clientHeight),this.stage.rig.onViewChange=s=>this.hud.setView(s),this.director.onFx=s=>{s.type==="packet"?this.effects.packet(s.kind,s.from,s.to):s.action!=="remove"&&this.pulseServer(s.id,s.action==="add"?1.1:0)},this.setTheme(xT()??"day",!0),this.bindInput(),this.source=e(s=>this.onHost(s),(s,r)=>{let o={on:"on",connecting:"wait",off:"off"},a={on:"Canl\u0131",connecting:"K\xF6pr\xFC aran\u0131yor\u2026",off:"Canl\u0131 k\xF6pr\xFCye ba\u011Flan"};this.hud.setConnection({state:o[s],text:r??a[s]})}),new URLSearchParams(location.search).has("demo")&&this.startDemo()}start(){let t=new cs;t.connect(document),this.stage.renderer.setAnimationLoop(()=>{t.update();let e=Xe.clamp(t.getDelta(),0,.1);this.frame(e)})}frame(t){let e=t*this.speed;this.time+=e,this.demo.update(e),this.director.update(e),this.theme.update(t),this.office.update(t,this.director),this.racks.update(e,this.director.servers,this.theme.t,this.picks),this.updatePulses(e);let n=this.director.actors;for(let o of n.values()){let a=this.views.get(o);a||(a=new rc(o,this.materials.matte),this.views.set(o,a),this.stage.scene.add(a.root),this.picks.add(a.pick)),a.update(o,e,this.time)}for(let[o,a]of this.views)n.get(o.id)!==o&&(this.picks.delete(a.pick),a.dispose(),this.views.delete(o));this.effects.update(e,n.values(),this.stage.rig.camera),this.hover(),this.updateRing(t),this.stage.render(t);let s=this.selected?.type==="actor"?this.selected.id:null,r=this.hovered?.type==="actor"?this.hovered.id:null;this.labels.update(e,n.values(),this.stage.rig.camera,this.host.clientWidth,this.host.clientHeight,s,r),this.uiClock+=t,this.uiClock>.15&&(this.uiClock=0,this.refresh())}receive(t){this.director.apply(t);let e=g0(t,n=>this.director.actors.get(n)?.name??(n==="tech"?"Analiz istasyonu":n));this.hud.log(e.icon,e.text,e.tone)}onHost(t){switch(t.kind){case"event":this.demo.running?this.stopDemo():this.receive(t.event);break;case"snapshot":this.demo.running||this.director.restore(t.events);break}}startDemo(){this.clear(),this.demo.start(),this.hud.setDemo(!0)}stopDemo(){this.demo.stop(),this.hud.setDemo(!1),this.clear(),this.source.requestSnapshot()}clear(){this.director.reset(),this.effects.clear(),this.hud.clearLog(),this.select(null)}setTheme(t,e=!1){this.theme.set(t,e),this.hud.setTheme(t);try{localStorage.setItem(x0,t)}catch{}}bindInput(){let t=this.stage.renderer.domElement,e=null;t.addEventListener("pointerdown",n=>{e=n.button===0?{x:n.clientX,y:n.clientY}:null}),t.addEventListener("pointerup",n=>{e&&Math.hypot(n.clientX-e.x,n.clientY-e.y)<5&&this.select(this.cast(n.clientX,n.clientY)),e=null}),t.addEventListener("pointermove",n=>{this.pointer=n.buttons===0&&n.pointerType==="mouse"?{x:n.clientX,y:n.clientY}:null}),t.addEventListener("pointerleave",()=>{this.pointer=null}),window.addEventListener("keydown",n=>{if(n.ctrlKey||n.metaKey||n.altKey)return;n.key==="Escape"&&this.select(null);let s=_T[Number(n.key)-1];s&&this.stage.rig.fly(s)})}cast(t,e){let n=this.stage.renderer.domElement.getBoundingClientRect(),s=new no;s.setFromCamera(new mt((t-n.left)/n.width*2-1,1-(e-n.top)/n.height*2),this.stage.rig.camera);let r=s.intersectObjects([...this.picks],!1),o=r[0]?.distance??0;return(r.find(l=>l.distance<o+1.2&&l.object.userData.pick.type==="actor")??r[0])?.object.userData.pick??null}hover(){this.hovered=this.pointer?this.cast(this.pointer.x,this.pointer.y):null,this.host.classList.toggle("hit",this.hovered!==null)}select(t){this.selected=t,this.hud.setDetail(t&&this.detail(t))}updateRing(t){let e=this.selected,n=null;if(e?.type==="actor"){let r=this.director.actors.get(e.id);r&&(n={x:r.x,z:r.z,size:1})}else if(e?.type==="desk"){let r=mn.find(o=>o.ref===e.id);r&&(n={x:r.x,z:r.z,size:r.w*1.35})}else if(e?.type==="server"){let r=this.racks.locate(e.id);r&&(n={x:r.x,z:r.z+.3,size:1.3})}if(this.ring.visible=n!==null,!n)return;this.ring.position.set(n.x,.035,n.z);let s=n.size*(1+Math.sin(performance.now()/260)*.04);this.ring.scale.setScalar(this.ring.scale.x+(s-this.ring.scale.x)*Math.min(1,t*12))}detail(t){let e=this.director;if(t.type==="actor"){let a=e.actors.get(t.id);if(!a)return null;let l=a.dept?`${a.role} \xB7 ${tc[a.dept]}`:a.role;return{icon:a.kind==="technician"?"terminal":a.kind==="archivist"?"book":"agent",title:a.name,subtitle:l,color:ed(a),state:a===e.manager?this.managerState():td[a.state],rows:[["Aktif g\xF6rev",a.task||"Atanm\u0131\u015F g\xF6rev yok"],["Son olay",a.lastEvent||"Hen\xFCz olay yok"]]}}if(t.type==="server"){let a=e.servers.units.get(t.id);return!a||a.slot===null?null:{icon:"server",title:a.label,color:"#1f9fb8",subtitle:`Raf ${Math.floor(a.slot/5)+1}, yuva ${a.slot%5+1}`,state:a.activity>.05?"Yo\u011Fun":"\xC7al\u0131\u015F\u0131yor",rows:[["Son olay",a.lastEvent],["Raf y\xFCk\xFC",`%${Math.round(e.servers.heat*100)}`]]}}let n=Wi.get(t.id),s=[...e.actors.values()].find(a=>a.claims(t.id)&&!a.leaving),r={managerDesk:"M\xFCd\xFCr masas\u0131",bash:"Terminal masas\u0131",analysis:"Analiz istasyonu"},o=e.terminals.get(t.id)?.findLast(a=>a.tone==="command")?.text;return{icon:n.kind==="bash"?"terminal":"desk",title:r[n.kind]??`Masa ${t.id.split("-")[1]}`,subtitle:pe[n.zone].title.toLocaleLowerCase("tr").replace(/(^|\s)\S/g,a=>a.toLocaleUpperCase("tr")).replace("Qa","QA"),color:`#${pe[n.zone].color.toString(16).padStart(6,"0")}`,state:s?`${s.name}: ${td[s.state]}`:"Bo\u015F",rows:[["Aktif g\xF6rev",s?.task??""],["Son komut",o??""],["Son olay",s?.lastEvent??""]]}}managerState(){return{idle:"Bo\u015Fta",planning:"Planl\u0131yor",delegating:"G\xF6rev da\u011F\u0131t\u0131yor",waiting_decision:"B\xFCy\xFCk karar bekliyor"}[this.director.managerState]}refresh(){let t=this.director;if(this.hud.setCounts(t.servers.units.size,t.servers.overflow,t.activeAgents),this.hud.setSession(t.session.active?t.session.title:"A\xE7\u0131k oturum yok"),this.hud.setDecision(t.decision),this.selected){let e=this.detail(this.selected);e?this.hud.setDetail(e):this.select(null)}}pulses=[];pulseServer(t,e){this.pulses.push({id:t,wait:e})}updatePulses(t){this.pulses=this.pulses.filter(e=>{if(e.wait-=t,e.wait>0)return!0;let n=this.racks.locate(e.id);return n&&this.effects.pulse(n,2605272,.8),!1})}};function xT(){try{let i=localStorage.getItem(x0);return i==="day"||i==="night"?i:null}catch{return null}}var S0="/akis",E0="ofis";var sd=class{onSwitch=()=>{};host;onMessage;onLink;session="";stream="";seq=0;turn=0;wanted=!1;early=null;timer=0;constructor(t,e,n){this.host=t,this.onMessage=e,this.onLink=n,t.onServiceEvent(({topic:s,data:r})=>{s===E0&&this.wanted&&this.receive(r)}),this.onLink("connecting","OpenChamber bekleniyor\u2026")}follow(t){this.wanted&&t===this.session||(this.session=t,this.wanted=!0,this.refresh())}toggle(){if(this.wanted=!this.wanted,this.wanted){this.refresh();return}this.turn++,clearTimeout(this.timer),this.onLink("off","Duraklat\u0131ld\u0131")}requestSnapshot(){this.stream="",this.wanted&&this.refresh()}async refresh(){let t=++this.turn;clearTimeout(this.timer),this.early=[];for(let e=1e3;t===this.turn;e=Math.min(e*2,15e3))try{let{status:n,body:s}=await this.host.serviceRequest({method:"GET",path:S0,query:{session:this.session}});if(t!==this.turn)return;if(n!==200)throw new Error(`Servis HTTP ${n} d\xF6nd\xFC`);this.restore(JSON.parse(s)),this.timer=window.setTimeout(()=>{this.refresh()},6e4);return}catch(n){if(t!==this.turn)return;let s=n.code==="NO_SERVICE";this.onLink("connecting",s?"Settings \u2192 Extensions i\xE7inden izin verin":"Servise ula\u015F\u0131lam\u0131yor, yeniden deneniyor"),await new Promise(r=>setTimeout(r,e))}}restore(t){(t.stream!==this.stream||t.seq!==this.seq)&&(t.stream!==this.stream&&this.onSwitch(),this.stream=t.stream,this.seq=t.seq,this.onMessage({kind:"snapshot",events:t.events})),this.showLive(t.live);let e=this.early??[];this.early=null;for(let n of e)this.receive(n)}receive(t){if(this.early){this.early.push(t);return}if(t.stream!==this.stream){this.session||this.refresh();return}if(t.from>this.seq){this.refresh();return}for(let e of t.events.slice(this.seq-t.from))this.onMessage({kind:"event",event:e});this.seq=Math.max(this.seq,t.from+t.events.length),this.showLive(t.live)}showLive(t){this.onLink(t?"on":"connecting",t?"Canl\u0131: OpenChamber":"OpenCode bekleniyor\u2026")}},nd=document.getElementById("app"),id=Mh();try{let i,t=new Uc(nd,(n,s)=>i=new sd(id,n,s));i.onSwitch=()=>t.clear();let e="";id.onReady(n=>{n.theme.mode!==e&&t.setTheme((e=n.theme.mode)==="dark"?"night":"day",!0),i.follow(n.session?.id??"")}),id.onSession(n=>i.follow(n?.id??"")),t.start()}catch(i){throw nd.className="fatal",nd.textContent=`AI Ofis a\xE7\u0131lamad\u0131: ${i.message}`,i}})();
