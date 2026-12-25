"use strict";(()=>{var ke="openchamber.sdk";var zo="data-oc-scrolling",k0=`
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
:hover, [${zo}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${zo}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${zo}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${zo}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function B0(n){let e=n.documentElement;if(e.hasAttribute("data-oc-scrollbar-activity"))return;e.setAttribute("data-oc-scrollbar-activity","");let t=new WeakMap;n.addEventListener("scroll",i=>{let s=i.target===n?e:i.target;if(!(s instanceof Element))return;s.hasAttribute("data-oc-scrolling")||s.setAttribute("data-oc-scrolling","");let r=t.get(s);r!==void 0&&clearTimeout(r),t.set(s,setTimeout(()=>{t.delete(s),s.removeAttribute("data-oc-scrolling")},1e3))},{capture:!0,passive:!0})}var G0=`(${B0.toString()})(document);`;var Me=class extends Error{code;constructor(e,t){super(t),this.name="HostRequestError",this.code=e}},bt=(n,e=1024)=>{if(!n.trim()||n.length>e)throw new Me("HOST_REJECTED",`Identity must contain 1 to ${e} characters.`)};var Md=8e3,bd=192e3,Ad=12e4;var H0=n=>{let e=[],t=0,i=0;return{push:s=>{for(e.push(s),i+=s.length;i-t>n&&e.length>1;){let r=e.shift();i-=r?.length??0,t=0}},pull:s=>{let r=0;for(;r<s.length&&e.length>0;){let o=e[0],a=Math.min(s.length-r,o.length-t);s.set(o.subarray(t,t+a),r),r+=a,t+=a,t>=o.length&&(e.shift(),i-=o.length,t=0)}s.fill(0,r)},clear:()=>{e.length=0,t=0,i=0},get size(){return i-t}}},Rd=({isEnabled:n,envelope:e,nextId:t,send:i,postClose:s})=>{let r=null;return{open:async()=>{if(r)throw new Me("HOST_REJECTED","The microphone is already open in this frame.");if(!n())throw new Me("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let c=globalThis.AudioContext;if(!(c instanceof Function))throw new Me("UNSUPPORTED","This frame has no Web Audio.");let h=new c;if(h.sampleRate<Md||h.sampleRate>bd)throw h.close().catch(()=>{}),new Me("UNSUPPORTED",`Audio at ${h.sampleRate} Hz is not supported.`);let u=h.state==="suspended"?h.resume().catch(()=>{}):void 0,d=H0(Math.round(h.sampleRate/4)),f=h.createScriptProcessor(1024,1,1);f.onaudioprocess=p=>d.pull(p.outputBuffer.getChannelData(0));let _=h.createMediaStreamDestination();f.connect(_);let y=new Set,m={queue:d,endedListeners:y,release:()=>{f.onaudioprocess=null,f.disconnect(),d.clear();for(let p of _.stream.getTracks())p.stop();h.close().catch(()=>{})}};r=m;try{let p=await i({...e,type:"microphone-open",id:t(),payload:{sampleRate:h.sampleRate}},Ad);if(!p||!("opened"in p)||p.opened!==!0)throw new Me("HOST_REJECTED","Host did not open the microphone.");if(await u,r!==m)throw new Me("DISCONNECTED","The microphone closed while it was opening.")}catch(p){throw r===m&&(r=null),m.release(),s(),p}return{stream:_.stream,close:()=>{r===m&&(r=null,m.release(),s())},onEnded:p=>(y.add(p),()=>{y.delete(p)})}},handleMessage:c=>{if(c.type==="microphone-audio"){r?.queue.push(c.payload.samples);return}let h=r;if(h){r=null,h.release();for(let u of h.endedListeners)try{u(c.payload.reason)}catch(d){console.error(d)}}},release:()=>{r&&(s(),r.release(),r=null)}}};var Od=/^[a-z][a-z0-9-]{0,39}$/;var wd=n=>Object(n)===n&&!Array.isArray(n),qc=(n,e)=>Object.keys(n).every(t=>e.includes(t)),Cd=n=>String(n)===n&&n.length>=1&&n.length<=60,Id=n=>String(n)===n&&n.length>=1&&n.length<=80,Pd=n=>{if(!Array.isArray(n)||n.length>4)return!1;let e=new Set;for(let t of n){if(!wd(t)||!Od.test(t.id)||!Cd(t.label)||t.disabled!==void 0&&t.disabled!==!0&&t.disabled!==!1||e.has(t.id))return!1;if(e.add(t.id),t.kind==="button"){if(!qc(t,["kind","id","label","disabled"]))return!1;continue}if(t.kind!=="select"||!qc(t,["kind","id","label","value","options","disabled"])||!Id(t.value)||!Array.isArray(t.options)||t.options.length<1||t.options.length>16)return!1;let i=new Set;for(let s of t.options){if(!wd(s)||!qc(s,["value","label"])||!Id(s.value)||!Cd(s.label)||i.has(s.value))return!1;i.add(s.value)}if(!i.has(t.value))return!1}return!0};var j0=1024*1024;var Nd=["{id}","{segment}","{segments+}"];var hM=new Set(Nd);var Ld=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var gM=new Set(Ld);var Yc=n=>"bytes"in n?n.bytes.byteLength:n.content.length,Ud=(n,e)=>{if(n.path!==e.path||n.readOnly!==e.readOnly)return!1;if(n.encoding==="text"||e.encoding==="text")return n.encoding==="text"&&e.encoding==="text"&&n.content===e.content;if(n.bytes.byteLength!==e.bytes.byteLength)return!1;for(let t=0;t<n.bytes.byteLength;t+=1)if(n.bytes[t]!==e.bytes[t])return!1;return!0};var Fd=128,kd=256,Bd=864e5,Dd=(n,e)=>String(n)===n&&n.length>0&&n.length<=e,Zc=n=>n!=null&&Object(n)===n&&Dd(n.providerID,Fd)&&Dd(n.modelID,kd),eg=n=>!!(n&&"model"in n&&(n.model===null||Zc(n.model))),Gd=(n,e,t,i)=>({pickModel:async(s={})=>{if(!i())return t("UNSUPPORTED","This OpenChamber cannot show its model picker to extensions.");let r=s.current;if(r!==void 0&&!Zc(r))return t("HOST_REJECTED","current needs a providerID and a modelID.");let o=await n({channel:ke,v:1,type:"pick-model",id:e(),payload:r?{current:{providerID:r.providerID,modelID:r.modelID}}:{}},Bd);return eg(o)?o.model:t("HOST_REJECTED","Host did not return a model choice.")}});var $c=120,Jc=500,jc=128,Hd=n=>!!(n&&"delivered"in n&&(n.delivered===!0||n.delivered===!1&&"reason"in n&&n.reason==="extension-disabled")),zd=(n,e,t,i)=>({notify:async s=>{if(!i())return t("UNSUPPORTED","This host does not support extension notifications.");let r=s.title.trim();if(!r||r.length>$c)return t("HOST_REJECTED",`Notification title must contain 1 to ${$c} characters.`);let o={title:r};if(s.body!==void 0){let l=s.body.trim();if(!l||l.length>Jc)return t("HOST_REJECTED",`Notification body must contain 1 to ${Jc} characters.`);o.body=l}if(s.tag!==void 0){let l=s.tag.trim();if(!l||l.length>jc)return t("HOST_REJECTED",`Notification tag must contain 1 to ${jc} characters.`);o.tag=l}s.showWhenFocused!==void 0&&(o.showWhenFocused=s.showWhenFocused);let a=await n({channel:ke,v:1,type:"notify",id:e(),payload:o});return Hd(a)?a:t("HOST_REJECTED","Host did not return a notification result.")}});var Vd=/^[A-Za-z][A-Za-z0-9_.-]{0,63}$/;var tg=new Set(["prototype","constructor"]),Vo=n=>n!=null&&Object(n)!==n&&String(n)===n,Qc=n=>n===!0||n===!1,ng=n=>Vo(n)||Number.isFinite(n)||Qc(n);var Ms=n=>Vo(n)&&Vd.test(n)&&!tg.has(n);var Wd=n=>{if(n==null||Array.isArray(n)||Object(n)!==n)return!1;let e=Object.getPrototypeOf(n);return e===null||e===Object.prototype},bs=n=>{if(!Wd(n))return!1;let e=Object.entries(Object.getOwnPropertyDescriptors(n)).filter(([,t])=>t.enumerable);return e.length>32||!e.every(([t,i])=>"value"in i&&Ms(t)&&ng(i.value))?!1:new TextEncoder().encode(JSON.stringify(n)).byteLength<=65536},eh=n=>{if(!Wd(n))return!1;let e=Object.entries(Object.getOwnPropertyDescriptors(n)).filter(([,t])=>t.enumerable);for(let[t,i]of e){if(!("value"in i))return!1;if(t==="options"){if(i.value!==void 0&&!bs(i.value))return!1}else if(t==="unset"){if(i.value!==void 0&&(!Array.isArray(i.value)||i.value.length>32||!i.value.every(s=>Vo(s)&&Ms(s))))return!1}else if(t==="replace"){if(i.value!==void 0&&!Qc(i.value))return!1}else return!1}return!0},ig=n=>Array.isArray(n)&&n.length<=32&&n.every(e=>Vo(e)&&Ms(e)),Wo=n=>!!(n&&"kind"in n&&n.kind==="opencode-plugin-options"&&bs(n.options)&&ig(n.secretsSet)&&(n.applied===void 0||Qc(n.applied)));var Xd={channel:ke,v:1},Kd=n=>n.applied===void 0?{options:n.options,secretsSet:n.secretsSet}:{options:n.options,secretsSet:n.secretsSet,applied:n.applied},sg=n=>{if(Array.isArray(n))return!1;let e=Object.getPrototypeOf(n);return e===null||e===Object.prototype},rg=n=>Object(n)!==n&&String(n)===n,qd=({send:n,nextId:e,refuse:t,hostSupportsOptions:i,emit:s})=>{let r=new Set,o=null;return{calls:{getOpenCodePluginOptions:async()=>{if(!i())return t("UNSUPPORTED","This OpenChamber does not support OpenCode plugin options.");let l=await n({...Xd,type:"opencode-plugin-options-get",id:e()});return Wo(l)?Kd(l):t("HOST_REJECTED","Host did not return OpenCode plugin options.")},setOpenCodePluginOptions:async(l,c)=>{if(!i())return t("UNSUPPORTED","This OpenChamber does not support OpenCode plugin options.");if(!bs(l))return t("HOST_REJECTED","Plugin options must be a bounded JSON object with safe keys.");let h={options:l};if(c!==void 0){if(c===null||Object(c)!==c||!sg(c))return t("HOST_REJECTED","Plugin options update settings must be a plain object.");let d=Object.entries(Object.getOwnPropertyDescriptors(c)).filter(([,f])=>f.enumerable);for(let[f,_]of d)if(!("value"in _)||f!=="unset"&&f!=="replace")return t("HOST_REJECTED","Plugin options update only supports unset and replace.");c.unset!==void 0&&(h.unset=c.unset),c.replace!==void 0&&(h.replace=c.replace)}if(!eh(h))return t("HOST_REJECTED","Plugin options update is invalid.");let u=await n({...Xd,type:"opencode-plugin-options-set",id:e(),payload:h});return Wo(u)?Kd(u):t("HOST_REJECTED","Host did not return updated OpenCode plugin options.")},onOpenCodePluginOptions:l=>(r.add(l),o&&l(o),()=>{r.delete(l)})},push:({payload:l})=>{if(!bs(l.options)||!Array.isArray(l.secretsSet)||!l.secretsSet.every(h=>rg(h)&&Ms(h)))return;let c=l.applied===void 0?{options:l.options,secretsSet:l.secretsSet}:{options:l.options,secretsSet:l.secretsSet,applied:l.applied};o=c,s(r,c)},dispose:()=>{r.clear(),o=null}}};var Yd=(n,e)=>{let t=s=>{n.add(s);let r=e();return r&&s(r),()=>{n.delete(s)}};return{onReady:t,onLocale:s=>{let r=null;return t(o=>{o.locale!==r&&(r=o.locale,s(o.locale))})}}};var Zd=/^[A-Za-z0-9_-]{1,80}$/;var $d=["left","right","top","bottom"];var Jd=(n,e=0,t={remaining:16e3})=>{if(--t.remaining<0||e>=32)return!1;if(n===null)return!0;let i=Array.isArray(n)?n:Object(n)===n?Object.values(n):[];for(let s of i)if(!Jd(s,e+1,t))return!1;return!0},th=n=>{if(n===null||n===!0||n===!1)return!0;if(Array.isArray(n))return Object.keys(n).every(e=>/^(0|[1-9]\d*)$/.test(e)&&Number(e)<n.length)&&n.every(th);if(Object(n)===n){let e=Object.getPrototypeOf(n);return(e===null||e===Object.prototype)&&Object.values(n).every(th)}return String(n)===n||Number.isFinite(n)},nh=n=>{try{return String(n.id)!==n.id||!Zd.test(n.id)||!Number.isFinite(n.anchor.x)||Math.abs(n.anchor.x)>1e5||!Number.isFinite(n.anchor.y)||Math.abs(n.anchor.y)>1e5||!Number.isFinite(n.anchor.width)||!Number.isFinite(n.anchor.height)||n.anchor.width<=0||n.anchor.height<=0||n.anchor.width>1e5||n.anchor.height>1e5||!Number.isInteger(n.width)||n.width<160||n.width>640||!Number.isInteger(n.height)||n.height<48||n.height>480||n.side!==void 0&&!$d.includes(n.side)||n.focus!==void 0&&n.focus!==!0&&n.focus!==!1||!Jd(n.data)||!th(n.data)?!1:JSON.stringify(n.data).length<=16e3}catch{return!1}};var jd=/^[0-9a-f]{7,64}$/i,Qd=n=>jd.test(n),ih=255,ef=(n,e,t)=>({openSurface:(i,s)=>n({channel:ke,v:1,type:"open-surface",id:e(),payload:s===void 0?{surfaceId:i}:{surfaceId:i,options:s}}),openCommit:i=>Qd(i)?n({channel:ke,v:1,type:"open-commit",id:e(),payload:{sha:i}}):t("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:i})=>{let s=i.trim();return!s||s.length>ih?t(`Base must contain 1 to ${ih} characters.`):n({channel:ke,v:1,type:"open-walkthrough",id:e(),payload:{base:s}})}});var og=n=>n<=31||n>=127&&n<=159||n===1564||n===8206||n===8207||n>=8234&&n<=8238||n>=8294&&n<=8297,tf=n=>{if(n===void 0||String(n)!==n)return;let e="";for(let i=0;i<n.length;i+=1){let s=n.charCodeAt(i);e+=og(s)?" ":n[i]}let t=e.replace(/\s+/g," ").trim().slice(0,200).trim();return t.length>0?t:void 0},nf=n=>{if(!n.dirty)return{dirty:!1};let e=tf(n.reason);return e?{dirty:!0,reason:e}:{dirty:!0}},sf=n=>{let e=null,t=null,i=s=>{!n.canPost()||!n.isSupported()||t&&t.dirty===s.dirty&&t.reason===s.reason||(t={dirty:s.dirty,reason:s.reason},n.post({...n.envelope,type:"page-dirty",payload:s}))};return{report:s=>{if(!n.canPost()||!s||s.dirty!==!0&&s.dirty!==!1)return;let r=nf(s);if(!n.hasReady()){e=r;return}i(r)},onReady:s=>{if(!s){e=null,t=null;return}if(e!==null){let r=e;e=null,i(r)}},dispose:()=>{e=null,t=null}}};var rh=2e3;var of=["file","directory","other","missing"],oh=n=>!!(n&&"sessionId"in n),ah=n=>!!(n&&"sent"in n&&!("sessionId"in n));var Xo=500,Ko=32e3,af=16e3,lf=128,cf=200,qo=2e3,hf=16e3,uf=80,df=200,ff=16e3;var pf=2e3;var lh=2e4,Yo=1024,Zo=2e6;var $o=64e3,Jo=8e3,ch=4e3;var hh=96e4,ag=60*6e4;var mf=999,gf=1e4,br=500,jo=1024,uh=512,Qo=2048,Ar=32,dh=12e4,_f=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","TOO_MANY_NOTIFICATIONS","UNSUPPORTED"],xf=["stopped","starting","ready","failed"],lg=new Set(_f),Sf=n=>lg.has(n),Ef=n=>n&&Sf(n)?n:"HOST_REJECTED",As=n=>n===void 0?!1:n===null||n===!0||n===!1||String(n)===n?!0:Number(n)===n?Number.isFinite(n):Array.isArray(n)?n.every(As):Object(n)===n?Object.values(n).every(As):!1,yf=n=>As(n)&&JSON.stringify(n).length<=ff,rf=n=>n?.trim().slice(0,df)??"",ns=n=>{let e=n.id.trim().slice(0,lf),t=n.title.trim().slice(0,cf),i=n.url.trim().slice(0,qo),s=n.text?.trim().slice(0,hf),r=n.author?.trim().slice(0,uf),o=n.kind==="pull"?"pull":"issue",a={providerId:n.providerId.trim(),id:e,title:t||e,url:i,kind:o};if(s&&(a.text=s),r&&(a.author=r),o==="pull"){let l=rf(n.branches?.head),c=rf(n.branches?.base);l&&c&&(a.branches={head:l,base:c})}return yf(n.data)&&(a.data=n.data),a},fh=n=>{let e=ns(n);return n.projectId&&(e.projectId=n.projectId),n.navigation&&(e.navigation=n.navigation),n.worktree&&(e.worktree=n.worktree),e},ph=n=>{let e={text:n.text.trim().slice(0,af)};return n.send&&(e.send=!0),e},mh=n=>n===null||!Number.isFinite(n)?null:Math.min(mf,Math.max(0,Math.round(n))),gh=n=>Number.isFinite(n)?Math.min(gf,Math.max(0,Math.ceil(n))):0;var Rs=n=>n.length>0&&n.length<=Yo&&!n.includes("\0")&&!n.includes("\\");var Rr=n=>!n.startsWith("/")||n.includes("\0")||n.includes("\\")||n.includes("://")||n.length>pf?!1:!n.split("/").some(t=>t==="."||t===".."),cg=new Set(xf),_h=n=>!!(n&&"status"in n&&cg.has(String(n.status))&&!("body"in n)),xh=n=>!!(n&&"content"in n&&String(n.content)===n.content),Sh=n=>!!(n&&"written"in n&&n.written===!0),Eh=n=>!!(n&&"entries"in n&&Array.isArray(n.entries)),hg=new Set(of),yh=n=>!!(n&&"kind"in n&&"size"in n&&hg.has(String(n.kind))&&Number.isFinite(n.size)),vh=n=>!!(n&&"text"in n&&String(n.text)===n.text&&!("status"in n)),ug=new Set(["workspace","shells","knowledge","workflow-runs","ready","directory","session","connection","settings","opencode-plugin-options","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),dg=n=>Object(n)===n?n:null,sh=n=>String(n)===n&&n.length>0,fg=n=>{if(!sh(n.id))return null;if(n.ok===!0){let e={channel:ke,v:1,type:"result",id:n.id,ok:!0};return Object(n.payload)===n.payload&&(e.payload=n.payload),e}return n.ok===!1&&sh(n.error)?{channel:ke,v:1,type:"result",id:n.id,ok:!1,error:n.error,code:Ef(sh(n.code)?n.code:void 0)}:null},Th=n=>{let e=dg(n);return!e||e.channel!==ke||e.v!==1?null:e.type==="result"?fg(e):!ug.has(String(e.type))||Object(e.payload)!==e.payload?null:e};var vf=(n,e,t,i)=>{let s={channel:ke,v:1},r=a=>a!==void 0&&(!a.trim()||a.length>1024),o=()=>t("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:a=>r(a.sessionId)?t("HOST_REJECTED","Identity must contain 1 to 1024 characters."):a.sessionId!==void 0&&!i()?o():n({...s,type:"session-link",id:e(),payload:{...ns(a),sessionId:a.sessionId}}),sessionUnlink:({url:a,sessionId:l})=>{if(r(l))return t("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!i())return o();let c=a.trim().slice(0,qo);return c?n({...s,type:"session-unlink",id:e(),payload:{url:c,sessionId:l}}):t("BAD_PATH","A link URL is required.")}}};var Mh=67108864,Tf=3e5,ea=n=>!!(n&&"status"in n&&"body"in n&&Number.isInteger(n.status)),Mf=n=>!!(n&&"status"in n&&"bytes"in n&&Number.isInteger(n.status)&&n.bytes instanceof Uint8Array),bf=(n,e,t,i,s)=>{async function r(o){if(!Rr(o.path))return i();let a=o.responseType==="bytes",l=o.bytes!==void 0||a;if(l&&!s())return t("UNSUPPORTED","This OpenChamber cannot move bytes between a panel and its service.");if(o.bytes!==void 0){if(!(o.bytes instanceof Uint8Array)||o.body!==void 0||o.method==="GET")return t("HOST_REJECTED","Send bytes as a Uint8Array, without a body, on a method other than GET.");if(o.bytes.byteLength>Mh)return t("FILE_TOO_LARGE",`Bytes are over ${Mh}.`)}let c={channel:ke,v:1,type:"service-request",id:e(),payload:o},h=await(l?n(c,Tf):n(c));if(a){if(Mf(h))return h}else if(ea(h))return h;return t("HOST_REJECTED","Host service request result was empty.")}return r};var Af=n=>{if(!n||Object(n)!==n)return!1;let e=n;if(e.kind==="image"){let t=String(e.mime),i=String(e.dataUrl),s=e.background===null?null:String(e.background);return t===e.mime&&t.length>0&&i===e.dataUrl&&i.startsWith("data:")&&(s===null||s===e.background)}if(e.kind==="symbol"){let t=String(e.symbol),i=e.color===null?null:String(e.color);return t===e.symbol&&t.length>0&&(i===null||i===e.color)}return!1};var Rf=(n,e,t,i)=>{let s={channel:ke,v:1},r=async o=>{o.kind!=="projects"&&t(o.projectId);let a=await n({...s,type:"workspace-read",id:e(),payload:o});return!a||!("kind"in a)||!("state"in a)||a.kind!==o.kind?i("Host did not return workspace data."):a};return{listProjects:async()=>{let o=await r({kind:"projects"});return o.kind!=="projects"?i("Expected projects."):o},getProjectIcon:async o=>{t(o);let a=await n({...s,type:"project-icon",id:e(),payload:{projectId:o}});return Af(a)?a:i("Host did not return a project icon.")},listWorktrees:async o=>{let a=await r({kind:"worktrees",projectId:o});return a.kind!=="worktrees"?i("Expected worktrees."):a},listSessions:async o=>{let a=await r({kind:"sessions",projectId:o});return a.kind!=="sessions"?i("Expected sessions."):a}}};var ws={channel:ke,v:1},bh=n=>Number.isSafeInteger(n)&&n>=0,wf=n=>Array.isArray(n.plans)&&Array.isArray(n.todos)&&bh(n.plansTotal)&&bh(n.todosTotal)&&(n.complete===!0||n.complete===!1)&&["ready","loading","error"].includes(n.state),Cf=({send:n,post:e,nextId:t,isDisposed:i,emit:s})=>{let r=new Map;return{calls:{listKnowledge:async(a,l)=>{bt(a,1024);let{plansOffset:c,todosOffset:h}=l??{};if([c,h].some(d=>d!==void 0&&!bh(d)))throw new Me("HOST_REJECTED","Knowledge offsets must be non-negative safe integers.");let u=await n({...ws,type:"knowledge-list",id:t(),payload:{projectId:a,plansOffset:c,todosOffset:h}});if(!u||!("kind"in u)||u.kind!=="knowledge"||u.projectId!==a||!wf(u))throw new Me("HOST_REJECTED","Host did not return project knowledge.");return u},onKnowledge:async(a,l)=>{bt(a,1024);let c=t(),h=()=>{!r.delete(c)||i()||e({...ws,type:"knowledge-unsubscribe",id:t(),payload:{subscriptionId:c}})};r.set(c,u=>{u?.kind==="knowledge"&&u.projectId===a&&wf(u)&&l(u)});try{await n({...ws,type:"knowledge-subscribe",id:t(),payload:{subscriptionId:c,projectId:a}})}catch(u){throw h(),u}return h},readKnowledgePlan:async(a,l)=>{bt(a,1024),bt(l,1024);let c=await n({...ws,type:"knowledge-read-plan",id:t(),payload:{projectId:a,planId:l}});if(!c||!("id"in c)||c.id!==l||!("title"in c)||String(c.title)!==c.title||!("body"in c)||String(c.body)!==c.body)throw new Me("HOST_REJECTED","Host did not return a project plan.");return{id:c.id,title:c.title,body:c.body}},openKnowledgePlan:async(a,l)=>{bt(a,1024),bt(l,1024),await n({...ws,type:"knowledge-open-plan",id:t(),payload:{projectId:a,planId:l}})}},push:({payload:a})=>{let l=r.get(a.subscriptionId);l&&s([l],a.snapshot)},dispose:()=>{for(let a of r.keys())e({...ws,type:"knowledge-unsubscribe",id:t(),payload:{subscriptionId:a}});r.clear()}}};var na={channel:ke,v:1},If=(n,e)=>!!(n&&"kind"in n&&n.kind==="workflow-runs"&&n.sessionId===e&&Array.isArray(n.runs)&&Number.isSafeInteger(n.runsTotal)&&n.runsTotal>=0&&(n.complete===!0||n.complete===!1)&&["loading","ready","error","unavailable"].includes(n.state)),Of=({send:n,post:e,nextId:t,isDisposed:i,emit:s})=>{let r=new Map,o=l=>e({...na,type:"workflow-runs-unsubscribe",id:t(),payload:{subscriptionId:l}});return{calls:{listWorkflowRuns:async(l,c)=>{bt(l,1024);let{runsOffset:h}=c??{};if(h!==void 0&&(!Number.isSafeInteger(h)||h<0))throw new Me("HOST_REJECTED","Workflow run offset must be a non-negative safe integer.");let u=await n({...na,type:"workflow-runs-list",id:t(),payload:{sessionId:l,runsOffset:h}});if(!If(u,l))throw new Me("HOST_REJECTED","Host did not return workflow runs for that session.");return u},onWorkflowRuns:async(l,c)=>{bt(l,1024);let h=t(),u=()=>{r.delete(h)&&!i()&&o(h)};r.set(h,{sessionId:l,listener:c});try{await n({...na,type:"workflow-runs-subscribe",id:t(),payload:{subscriptionId:h,sessionId:l}})}catch(d){throw u(),d}return u},openWorkflowRun:async(l,c)=>{bt(l,1024),bt(c,1024),await n({...na,type:"workflow-run-open",id:t(),payload:{sessionId:l,runId:c}})}},push:({payload:l})=>{let c=r.get(l.subscriptionId);!c||!If(l.snapshot,c.sessionId)||(l.terminal===!0&&r.delete(l.subscriptionId),s([c.listener],l.snapshot))},dispose:()=>{for(let l of r.keys())o(l);r.clear()}}};var Pf=n=>{let e=Cf(n),t=Of(n);return{calls:{...e.calls,...t.calls},push:i=>{i.type==="knowledge"?e.push(i):t.push(i)},dispose:()=>{e.dispose(),t.dispose()}}};var _g=n=>n==="any"||n==="me"||n==="created",xg=n=>n==="all"||n==="none"||n==="urgent"||n==="high"||n==="medium"||n==="low",Rh=(n,e,t)=>{let i=n.trim();if(!i||i.length>e)throw new Me("HOST_REJECTED",`${t} must contain 1 to ${e} characters.`);return i},Ah=(n,e,t)=>n===void 0?void 0:Rh(n,e,t),Sg=n=>{let e={},t=Ah(n.query,uh,"Query");t!==void 0&&(e.query=t);let i=Ah(n.cursor,Qo,"Cursor");i!==void 0&&(e.cursor=i);let s=Ah(n.state,Ar,"State filter");if(s!==void 0&&(e.state=s),n.people!==void 0){if(!_g(n.people))throw new Me("HOST_REJECTED",`Unknown people filter: ${String(n.people)}`);e.people=n.people}if(n.priority!==void 0){if(!xg(n.priority))throw new Me("HOST_REJECTED",`Unknown priority filter: ${String(n.priority)}`);e.priority=n.priority}return n.containerId===null?e.containerId=null:n.containerId!==void 0&&(e.containerId=Rh(n.containerId,jo,"Container id")),e},Eg=n=>n==="triage"||n==="backlog"||n==="todo"||n==="in-progress"||n==="done"||n==="canceled",yg=n=>n==="none"||n==="urgent"||n==="high"||n==="medium"||n==="low",vg=n=>n==="project"||n==="board"||n==="sprint",Qt=(n,e)=>String(n)===n&&n.length>=1&&n.length<=e,wr=(n,e)=>String(n)===n&&n.length<=e,ui=(n,e)=>n==null||wr(n,e),Tg=n=>Qt(n,2048)&&/^https?:\/\//i.test(n)&&URL.canParse(n),Nf=n=>Object(n)===n&&!Array.isArray(n)&&ui(n.name,256)&&ui(n.avatarUrl,2048),Mg=n=>Object(n)===n&&!Array.isArray(n)&&(n.id===null||Qt(n.id,1024))&&wr(n.name,256)&&(n.category===null||Eg(n.category)),bg=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.id,1024)&&Qt(n.name,256)&&ui(n.color,32),Ag=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.id,1024)&&Qt(n.label,128)&&wr(n.value,1024),Rg=n=>Object(n)===n&&!Array.isArray(n)&&Number.isInteger(n.total)&&n.total>=0&&Number.isInteger(n.done)&&n.done>=0&&(n.more===!0||n.more===!1),wg=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.id,1024)&&ui(n.key,64)&&Qt(n.name,256),Cg=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.id,1024)&&ui(n.key,64)&&Qt(n.name,256)&&(n.kind===void 0||vg(n.kind))&&(n.parent===void 0||n.parent===null||wg(n.parent)),ia=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.provider,256)&&Qt(n.id,1024)&&Qt(n.identifier,128)&&wr(n.title,4096)&&Tg(n.url)&&(n.state===null||Mg(n.state))&&(n.priority===void 0||n.priority===null||yg(n.priority))&&(n.labels===void 0||Array.isArray(n.labels)&&n.labels.length<=100&&n.labels.every(bg))&&(n.fields===void 0||Array.isArray(n.fields)&&n.fields.length<=20&&n.fields.every(Ag))&&(n.assignee===void 0||n.assignee===null||Nf(n.assignee))&&(n.container===void 0||n.container===null||Cg(n.container))&&(n.progress===void 0||n.progress===null||Rg(n.progress))&&ui(n.updatedAt,64)&&(n.parent===void 0||n.parent===null||ia(n.parent)),Ig=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.id,1024)&&wr(n.body,65536)&&ui(n.createdAt,64)&&(n.author===null||Nf(n.author)),Og=n=>ia(n)&&ui(n.description,262144)&&(n.comments===void 0||Array.isArray(n.comments)&&n.comments.length<=100&&n.comments.every(Ig))&&(n.children===void 0||Array.isArray(n.children)&&n.children.length<=100&&n.children.every(ia))&&(n.childrenMore===void 0||n.childrenMore===!0||n.childrenMore===!1),Pg=n=>Object(n)!==n||Array.isArray(n)?!1:n.connected===!1?!0:n.connected===!0&&Array.isArray(n.items)&&n.items.length<=100&&n.items.every(ia)&&ui(n.cursor,Qo)&&(n.hasMore===!0||n.hasMore===!1),Ng=n=>Object(n)!==n||Array.isArray(n)?!1:n.connected===!1?!0:n.connected===!0&&(n.item===null||Og(n.item)),Lg=n=>Object(n)===n&&!Array.isArray(n)&&Qt(n.name,256)&&Array.isArray(n.stateFilters)&&n.stateFilters.length<=Ar&&n.stateFilters.every(e=>Qt(e,Ar))&&(n.people===!0||n.people===!1)&&(n.priority===!0||n.priority===!1),Lf=(n,e)=>!n||!("op"in n)||!("result"in n)||e!==void 0&&n.op!==e?!1:n.op==="list"?Pg(n.result):n.op==="get"?Ng(n.result):n.op==="filters"?Lg(n.result):!1,wh=({envelope:n,nextId:e,send:t})=>{let i=async s=>{let r=await t({...n,type:"tracker",id:e(),payload:s});if(!Lf(r,s.op))throw new Me("HOST_REJECTED","Host did not return tracker data.");return r};return{list:async(s={})=>{let r=await i({op:"list",options:Sg(s)});if(r.op!=="list")throw new Me("HOST_REJECTED","Host did not return tracker items.");return r.result},get:async s=>{let r=await i({op:"get",id:Rh(s,jo,"Item id")});if(r.op!=="get")throw new Me("HOST_REJECTED","Host did not return the tracker item.");return r.result},filters:async()=>{let s=await i({op:"filters"});if(s.op!=="filters")throw new Me("HOST_REJECTED","Host did not return tracker filters.");return s.result}}};var Uf=n=>"key"in n&&"metaKey"in n&&"ctrlKey"in n,Ug=n=>(n.metaKey||n.ctrlKey)&&!n.altKey&&!n.shiftKey&&n.key.toLowerCase()==="s",Df=()=>Promise.reject(new Me("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),sa=()=>Promise.reject(new Me("BAD_PATH",`File path must be 1 to ${Yo} characters without NUL or backslash.`)),ra=n=>{if(n!==void 0){if(Object(n)!==n||Array.isArray(n)||n.scope!==void 0&&n.scope!=="instance"&&n.scope!=="device")throw new Me("HOST_REJECTED",'Storage scope must be "instance" or "device".');return n.scope==="device"?"device":void 0}},Ve=n=>(n.value+=1,`oc-${n.value}`),Oh=(n={})=>{let e=n.target??("window"in globalThis?window:null);if(!e)throw new Me("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let t=n.acceptSource??(I=>I===e.parent),i=n.requestTimeoutMs??lh,s=n.trackerTimeoutMs??dh,r=new Set,o=new Set,a=new Set,l=new Set,c=new Set,h=new Set,u=new Set,d=new Set,f=new Set,_=new Set,y=new Set,m=new Set,p=[],E=null,A=null,M=new Set,R=new Set,T=null,g=null,v=!1,L=new Map,w=new Map,k=new Map,B=!1,C={value:0},N=null,W=null,J=!1,V=!1,ne=null,Y=I=>I?{sessionId:I.id,phase:I.busy?"started":"completed"}:null,Q=I=>{e.parent.postMessage(I,"*")},ye=()=>{B||e.parent===e||m.size===0||N?.features?.lateGenerateResults!==!0||Q({channel:ke,v:1,type:"generate-late-listen"})},ae=(I,D)=>{for(let de of I)try{de(D)}catch(q){console.error(q)}},Je=I=>{if(!(I instanceof MessageEvent)||!t(I.source))return;let D=Th(I.data);if(!D)return;if(D.type==="workspace"){let q=w.get(D.payload.subscriptionId);q&&ae([q],D.payload.snapshot);return}if(D.type==="shells"){let q=k.get(D.payload.subscriptionId);q&&ae([q],D.payload.snapshot);return}if(D.type==="knowledge"||D.type==="workflow-runs")return $t.push(D);if(D.type==="opencode-plugin-options")return F.push(D);if(D.type==="microphone-audio"||D.type==="microphone-ended"){Mt.handleMessage(D);return}if(D.type==="ready"){N=D.payload,W=Y(D.payload.session),xe.onReady(D.payload.features?.pageDirtyGuard===!0),ae(r,D.payload),ae(o,D.payload.directory),ae(a,D.payload.session),W&&ae(l,W),ae(c,D.payload.connection),ae(h,D.payload.settings),ae(u,D.payload.item),D.payload.block&&ae(d,D.payload.block),ye();return}if(D.type==="service-event"){ae(f,D.payload);return}if(D.type==="generate-late"){m.size===0?p.push(D.payload):ae(m,D.payload);return}if(D.type==="directory"){N&&(N={...N,directory:D.payload.directory}),ae(o,D.payload.directory);return}if(D.type==="session"){N&&(N={...N,session:D.payload.session}),D.payload.session?W?.sessionId!==D.payload.session.id&&(W=Y(D.payload.session)):W=null,ae(a,D.payload.session);return}if(D.type==="session-lifecycle"){W=D.payload,ae(l,D.payload);return}if(D.type==="connection"){N&&(N={...N,connection:D.payload.connection}),ae(c,D.payload.connection);return}if(D.type==="settings"){N&&(N={...N,settings:D.payload.settings}),ae(h,D.payload.settings);return}if(D.type==="item"){N&&(N={...N,item:D.payload.item}),ae(u,D.payload.item);let q=I.ports[0];q?.postMessage(null),q?.close();return}if(D.type==="status-control-event"){ae(_,D.payload);return}if(D.type==="popover-closed"){ae(y,D.payload);return}if(D.type==="action"){let q=ve=>{B||Q({channel:ke,v:1,type:"action-result",id:D.id,payload:ve})},qe=A;if(!qe){q({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>qe(D.payload)).then(()=>q({ok:!0}),ve=>{let Re=(ve instanceof Error?ve.message:String(ve)).trim();q({ok:!1,error:(Re||"Action failed.").slice(0,br)})});return}if(D.type==="file-open"){let q=D.payload;if(g&&Ud(g,q))return;g=q,ae(M,D.payload);return}if(D.type==="file-saved"){ae(R,D.payload.version);return}if(D.type==="file-snapshot"){let q=Re=>{B||Q({channel:ke,v:1,type:"file-snapshot-result",id:D.id,payload:Re})},qe=Re=>q({error:(Re.trim()||"Could not read the edited file.").slice(0,br)}),ve=T;if(!ve){qe("This extension does not edit files.");return}Promise.resolve().then(()=>ve(D.payload.purpose)).then(Re=>{if(Yc(Re)>2e7){qe(`The file is over ${2e7} ${"bytes"in Re?"bytes":"characters"}.`);return}if(Re.version.length>256){qe(`The snapshot version is over ${256} characters.`);return}q({snapshot:"bytes"in Re?{bytes:Re.bytes,version:Re.version}:{content:Re.content,version:Re.version}})},Re=>qe(Re instanceof Error?Re.message:String(Re)));return}if(D.type==="resolve"){let q=ve=>{Q({channel:ke,v:1,type:"resolve-result",id:D.id,payload:ve})},qe=E;if(!qe){q({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>qe(D.payload)).then(ve=>q({item:ve?ns(ve):null}),ve=>{let Re=(ve instanceof Error?ve.message:String(ve)).trim();q({error:(Re||"Command failed.").slice(0,br)})});return}let de=L.get(D.id);if(de){if(clearTimeout(de.timer),L.delete(D.id),D.ok){de.resolve(D.payload);return}de.reject(new Me(D.code,D.error))}},K=(I,D=i)=>B||e.parent===e?Promise.reject(new Me("HOST_UNAVAILABLE","No host frame. This page is not in an iframe.")):new Promise((de,q)=>{let qe=setTimeout(()=>{L.delete(I.id),q(new Me("HOST_TIMEOUT","Host did not answer in time."))},D);L.set(I.id,{resolve:de,reject:q,timer:qe}),Q(I)}),oe=I=>K(I).then(()=>{}),ce={channel:ke,v:1},Ne=I=>{!B&&e.parent!==e&&Q(I)},xe=sf({envelope:ce,canPost:()=>!B&&e.parent!==e,hasReady:()=>N!==null,isSupported:()=>N?.features?.pageDirtyGuard===!0,post:Ne}),Xe=()=>Ne({...ce,type:"file-save"}),Mt=Rd({isEnabled:()=>N?.features?.microphone===!0,envelope:ce,nextId:()=>Ve(C),send:K,postClose:()=>{!B&&e.parent!==e&&Q({...ce,type:"microphone-close",id:Ve(C)})}}),Fe=I=>{!Uf(I)||!Ug(I)||(I.preventDefault(),Xe())},ot=I=>{!Uf(I)||I.key!=="Escape"||N?.surface!=="popover"||!N.popover||(I.preventDefault(),Zt(N.popover.id,"escape").catch(()=>{}))},pt=()=>{let I=N?.surface==="popover"?N.popover:void 0;if(!I)return;let D=J||V;ne!==D&&(ne=D,ln(I.id,D).catch(()=>{}))},Ye=()=>{N?.surface!=="popover"||J||(J=!0,pt())},Nt=I=>{N?.surface!=="popover"||I.relatedTarget!==null||!J||(J=!1,pt())},Et=()=>{N?.surface!=="popover"||V||(V=!0,pt())},an=()=>{N?.surface!=="popover"||!V||(V=!1,pt())},gt=async(I,D)=>{I.kind!=="projects"&&bt(I.projectId);let de=Ve(C);w.set(de,D);try{await oe({...ce,type:"workspace-subscribe",id:Ve(C),payload:{subscriptionId:de,query:I}})}catch(q){throw w.delete(de),B||Q({...ce,type:"workspace-unsubscribe",id:Ve(C),payload:{subscriptionId:de}}),q}return()=>{!w.delete(de)||B||Q({...ce,type:"workspace-unsubscribe",id:Ve(C),payload:{subscriptionId:de}})}},yn=async(I,D)=>{I.kind==="session"&&bt(I.sessionId),I.kind==="project"&&bt(I.projectId);let de=Ve(C);k.set(de,D);try{await oe({...ce,type:"shells-subscribe",id:Ve(C),payload:{subscriptionId:de,scope:I}})}catch(q){throw k.delete(de),B||Q({...ce,type:"shells-unsubscribe",id:Ve(C),payload:{subscriptionId:de}}),q}return()=>{!k.delete(de)||B||Q({...ce,type:"shells-unsubscribe",id:Ve(C),payload:{subscriptionId:de}})}},wt=async I=>{if("key"in I&&(I.key.length===0||I.key.length>128))throw new Me("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(I.op==="set"&&!As(I.value))throw new Me("HOST_REJECTED","Storage values must be JSON.");if(I.op==="set"&&new TextEncoder().encode(JSON.stringify(I.value)).length>65536)throw new Me("HOST_REJECTED","Storage value exceeds 64 KiB.");if(I.scope==="device"&&N?.features?.deviceStorage!==!0)throw new Me("UNSUPPORTED","This host does not support device storage.");let D=await K({...ce,type:"storage",id:Ve(C),payload:I});if(!D||!("storage"in D)||D.op!==I.op)throw new Me("HOST_REJECTED","Host did not return storage data.");return D},Zt=(I,D)=>N?.features?.popovers!==!0&&!(N?.surface==="popover"&&N.popover?.id===I)?Promise.reject(new Me("UNSUPPORTED","This host does not support popovers.")):oe({...ce,type:"popover-close",id:Ve(C),payload:D?{id:I,reason:D}:{id:I}}),ln=(I,D)=>N?.features?.popovers!==!0&&!(N?.surface==="popover"&&N.popover?.id===I)?Promise.reject(new Me("UNSUPPORTED","This host does not support popovers.")):oe({...ce,type:"popover-anchor",id:Ve(C),payload:{id:I,active:D}}),$t=Pf({send:K,post:Q,emit:ae,nextId:()=>Ve(C),isDisposed:()=>B}),F=qd({send:K,emit:ae,nextId:()=>Ve(C),refuse:(I,D)=>Promise.reject(new Me(I,D)),hostSupportsOptions:()=>N?.features?.opencodePluginOptions===!0});return e.addEventListener("message",Je),Q({...ce,type:"hello"}),e.addEventListener("keydown",ot,!0),e.addEventListener("pointerover",Ye),e.addEventListener("pointermove",Ye),e.addEventListener("pointerout",Nt),e.addEventListener("focus",Et),e.addEventListener("blur",an),{onAction:I=>(A=I,()=>{A===I&&(A=null)}),...Rf(K,()=>Ve(C),bt,I=>Promise.reject(new Me("HOST_REJECTED",I))),onProjects:I=>gt({kind:"projects"},D=>{D.kind==="projects"&&I(D)}),onWorktrees:(I,D)=>gt({kind:"worktrees",projectId:I},de=>{de.kind==="worktrees"&&D(de)}),onSessions:(I,D)=>gt({kind:"sessions",projectId:I},de=>{de.kind==="sessions"&&D(de)}),onRunningShells:(I,D)=>yn(I,D),...$t.calls,readShellOutput:async(I,D)=>{bt(I,128);let de=D?.cursor;if(de!==void 0&&(!Number.isInteger(de)||de<0))throw new Me("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let q=D?.tailBytes;if(q!==void 0&&(!Number.isInteger(q)||q<1||q>65536))throw new Me("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${65536}.`);let ve=await K({...ce,type:"shell-output",id:Ve(C),payload:{shellId:I,cursor:de,tailBytes:q}});if(!ve||typeof ve.output!="string"||!Number.isFinite(ve.cursor))throw new Me("HOST_REJECTED","Host did not return shell output.");return ve},stopShell:async I=>{if(bt(I,128),(await K({...ce,type:"shell-stop",id:Ve(C),payload:{shellId:I}}))?.stopped!==!0)throw new Me("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(I,D)=>{bt(I),await oe({...ce,type:"open-session",id:Ve(C),payload:{sessionId:I,messageId:D?.messageId}})},storage:{get:async(I,D)=>{let de=ra(D),q={op:"get",key:I};de&&(q.scope=de);let qe=await wt(q);return qe.op==="get"&&qe.found?qe.value:void 0},set:async(I,D,de)=>{let q=ra(de),qe={op:"set",key:I,value:D};q&&(qe.scope=q),await wt(qe)},delete:async(I,D)=>{let de=ra(D),q={op:"delete",key:I};de&&(q.scope=de),await wt(q)},keys:async I=>{let D=ra(I),de={op:"keys"};D&&(de.scope=D);let q=await wt(de);if(q.op!=="keys")throw new Me("HOST_REJECTED","Expected storage keys.");return q.keys}},...Yd(r,()=>N),onDirectory:I=>(o.add(I),N&&I(N.directory),()=>{o.delete(I)}),onSession:I=>(a.add(I),N&&I(N.session),()=>{a.delete(I)}),onSessionLifecycle:I=>(l.add(I),W&&I(W),()=>{l.delete(I)}),onConnection:I=>(c.add(I),N&&I(N.connection),()=>{c.delete(I)}),onSettings:I=>(h.add(I),N&&I(N.settings),()=>{h.delete(I)}),onItem:I=>(u.add(I),N&&I(N.item),()=>{u.delete(I)}),onBlock:I=>(d.add(I),N?.block&&I(N.block),()=>{d.delete(I)}),onServiceEvent:I=>(f.add(I),()=>{f.delete(I)}),onStatusControl:I=>(_.add(I),()=>{_.delete(I)}),onPopoverClosed:I=>(y.add(I),()=>{y.delete(I)}),setStatusControls:I=>N?.features?.statusControls!==!0?Promise.reject(new Me("UNSUPPORTED","This host does not support status controls.")):Pd(I)?oe({...ce,type:"status-controls",id:Ve(C),payload:{controls:I}}):Promise.reject(new Me("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options.")),openPopover:I=>N?.features?.popovers!==!0?Promise.reject(new Me("UNSUPPORTED","This host does not support popovers.")):nh(I)?oe({...ce,type:"popover-open",id:Ve(C),payload:I}):Promise.reject(new Me("HOST_REJECTED","Popover requests need bounded geometry and JSON data.")),closePopover:Zt,setPopoverAnchorActive:ln,onResolve:I=>(E=I,()=>{E===I&&(E=null)}),toast:I=>{let D=I.message.trim();return!D||D.length>Xo?Promise.reject(new Me("HOST_REJECTED",`Toast message must contain 1 to ${Xo} characters.`)):I.copy&&I.copy!==!0&&(!I.copy.text.length||I.copy.text.length>Ko)?Promise.reject(new Me("HOST_REJECTED",`Toast copy text must contain 1 to ${Ko} characters.`)):oe({channel:ke,v:1,type:"toast",id:Ve(C),payload:{...I,message:D}})},openUrl:I=>oe({channel:ke,v:1,type:"open-url",id:Ve(C),payload:{url:I}}),...ef(oe,()=>Ve(C),I=>Promise.reject(new Me("HOST_REJECTED",I))),answerBlock:I=>oe({channel:ke,v:1,type:"block-answer",id:Ve(C),payload:{text:I.trim().slice(0,rh)}}),writeClipboard:I=>oe({channel:ke,v:1,type:"clipboard-write",id:Ve(C),payload:{text:I}}),compose:I=>oe({channel:ke,v:1,type:"compose",id:Ve(C),payload:I}),attach:I=>oe({channel:ke,v:1,type:"attach",id:Ve(C),payload:ns(I)}),startSession:async I=>{I.projectId!==void 0&&bt(I.projectId);let D=I.worktree;D&&D!==!0&&(D.kind==="existing"?bt(D.directory):(D.name!==void 0&&bt(D.name,200),D.baseBranch!==void 0&&bt(D.baseBranch,200)));let de=await K({channel:ke,v:1,type:"start-session",id:Ve(C),payload:fh(I)},n.requestTimeoutMs??18e4);if(!oh(de))throw new Me("HOST_REJECTED","Host did not return a session.");return de},prompt:I=>K({channel:ke,v:1,type:"prompt",id:Ve(C),payload:ph(I)}).then(D=>{if(!ah(D))throw new Me("HOST_REJECTED","Host did not return a prompt result.");return D}),...vf(oe,()=>Ve(C),(I,D)=>Promise.reject(new Me(I,D)),()=>N?.features?.sessionLinks===!0),...Gd(K,()=>Ve(C),(I,D)=>Promise.reject(new Me(I,D)),()=>N?.features?.modelPicker===!0),...zd(K,()=>Ve(C),(I,D)=>Promise.reject(new Me(I,D)),()=>N?.features?.notify===!0),...F.calls,close:()=>oe({channel:ke,v:1,type:"close",id:Ve(C)}),oauthStart:()=>oe({channel:ke,v:1,type:"oauth-start",id:Ve(C)}),oauthDisconnect:()=>oe({channel:ke,v:1,type:"oauth-disconnect",id:Ve(C)}),request:I=>(Rr(I.path)?K({channel:ke,v:1,type:"request",id:Ve(C),payload:I}):Df()).then(D=>{if(!ea(D))throw new Me("HOST_REJECTED","Host request result was empty.");return D}),serviceRequest:bf(K,()=>Ve(C),(I,D)=>Promise.reject(new Me(I,D)),Df,()=>N?.features?.serviceBytes===!0),serviceStatus:()=>K({channel:ke,v:1,type:"service-status",id:Ve(C)}).then(I=>{if(!_h(I))throw new Me("HOST_REJECTED","Host did not return service status.");return I}),tracker:wh({envelope:ce,nextId:()=>Ve(C),send:I=>K(I,s)}),readFile:I=>(Rs(I)?K({channel:ke,v:1,type:"file-read",id:Ve(C),payload:{path:I}}):sa()).then(D=>{if(!xh(D))throw new Me("HOST_REJECTED","Host did not return file content.");return D}),writeFile:(I,D)=>Rs(I)?D.length>Zo?Promise.reject(new Me("FILE_TOO_LARGE",`Content is over ${Zo} characters.`)):K({channel:ke,v:1,type:"file-write",id:Ve(C),payload:{path:I,content:D}}).then(de=>{if(!Sh(de))throw new Me("HOST_REJECTED","Host did not confirm the write.");return de}):sa(),listDir:I=>(Rs(I)?K({channel:ke,v:1,type:"file-list",id:Ve(C),payload:{path:I}}):sa()).then(D=>{if(!Eh(D))throw new Me("HOST_REJECTED","Host did not return directory entries.");return D}),stat:I=>(Rs(I)?K({channel:ke,v:1,type:"file-stat",id:Ve(C),payload:{path:I}}):sa()).then(D=>{if(!yh(D))throw new Me("HOST_REJECTED","Host did not return file status.");return D}),generate:I=>{let D=I.prompt.trim(),de=I.system?.trim();if(D.length===0||D.length>$o)return Promise.reject(new Me("HOST_REJECTED",`Prompt must be 1 to ${$o} characters.`));if(de!==void 0&&(de.length===0||de.length>Jo))return Promise.reject(new Me("HOST_REJECTED",`System prompt must be 1 to ${Jo} characters.`));let q=I.maxOutputTokens===void 0?void 0:Math.min(ch,Math.max(1,Math.floor(I.maxOutputTokens)));if(q!==void 0&&!Number.isFinite(q))return Promise.reject(new Me("HOST_REJECTED","maxOutputTokens must be a number."));let qe={prompt:D};return de!==void 0&&(qe.system=de),q!==void 0&&(qe.maxOutputTokens=q),K({channel:ke,v:1,type:"generate",id:Ve(C),payload:qe},n.requestTimeoutMs??hh).then(ve=>{if(!vh(ve))throw new Me("HOST_REJECTED","Host did not return generated text.");return ve})},onLateGenerateResult:I=>{m.add(I);for(let D of p.splice(0))ae([I],D);return ye(),()=>{m.delete(I)}},openMicrophone:Mt.open,setBadge:I=>oe({channel:ke,v:1,type:"badge",id:Ve(C),payload:{count:mh(I)}}),setHeight:I=>oe({channel:ke,v:1,type:"resize",id:Ve(C),payload:{height:gh(I)}}),onFileOpen:I=>(M.add(I),v||(v=!0,e.addEventListener("keydown",Fe,!0)),g&&I(g),()=>{M.delete(I)}),onFileSnapshot:I=>(T=I,()=>{T===I&&(T=null)}),onFileSaved:I=>(R.add(I),()=>{R.delete(I)}),reportFileChange:I=>Ne({...ce,type:"file-change",payload:{dirty:I.dirty,edited:I.edited}}),requestFileSave:Xe,reportFileUnsupported:()=>Ne({...ce,type:"file-unsupported"}),reportPageDirty:xe.report,dispose:()=>{xe.dispose();for(let I of w.keys())Q({...ce,type:"workspace-unsubscribe",id:Ve(C),payload:{subscriptionId:I}});w.clear();for(let I of k.keys())Q({...ce,type:"shells-unsubscribe",id:Ve(C),payload:{subscriptionId:I}});k.clear(),$t.dispose(),F.dispose(),Mt.release(),B=!0,E=null,A=null,T=null,M.clear(),R.clear(),v&&e.removeEventListener("keydown",Fe,!0),e.removeEventListener("message",Je),e.removeEventListener("keydown",ot,!0),e.removeEventListener("pointerover",Ye),e.removeEventListener("pointermove",Ye),e.removeEventListener("pointerout",Nt),e.removeEventListener("focus",Et),e.removeEventListener("blur",an);for(let I of L.values())clearTimeout(I.timer),I.reject(new Me("HOST_UNAVAILABLE","Host client was disposed."));L.clear(),r.clear(),o.clear(),a.clear(),l.clear(),c.clear(),h.clear(),u.clear(),d.clear(),f.clear(),_.clear(),y.clear(),m.clear(),p.length=0}}};var Bf=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Dg=10*6e4,Db=new Set(Bf);var Fg=10*6e4;var kg=10*6e4;var Bg=10*6e4;var Gg=10*6e4;var Gf=["none","agent","user"];var Gb=new Set(Gf);var Gi={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Hi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},yp=0,uu=1,vp=2;var fs=1,Tp=2,dr=3,zi=0,Yt=1,In=2,Ti=0,fr=1,ps=2,du=3,fu=4,Mp=5;var ms=100,bp=101,Ap=102,Rp=103,wp=104,Cp=200,Ip=201,Op=202,Pp=203,pu=204,mu=205,Np=206,Lp=207,Up=208,Dp=209,Fp=210,kp=211,Bp=212,Gp=213,Hp=214,Fa=0,ka=1,Ba=2,Zs=3,Ga=4,Ha=5,za=6,Va=7,ul=0,zp=1,Vp=2,si=0,ao=1,lo=2,co=3,gs=4,ho=5,uo=6,fo=7;var gu=300,Mi=301,Vi=302,po=303,mo=304,$s=1e3,Jn=1001,Wa=1002,At=1003,dl=1004;var _u=1005;var dn=1006,Wp=1007;var _s=1008;var mn=1009,xu=1010,Su=1011,pr=1012,fl=1013,Hn=1014,pn=1015,kt=1016,pl=1017,ml=1018,xs=1020,Eu=35902,yu=35899,vu=1021,Tu=1022,zn=1023,Qn=1026,ri=1027,gl=1028,_l=1029,Wi=1030,xl=1031;var Sl=1033,go=33776,_o=33777,xo=33778,So=33779,El=35840,yl=35841,vl=35842,Tl=35843,Ml=36196,bl=37492,Al=37496,Rl=37488,wl=37489,Eo=37490,Cl=37491,Il=37808,Ol=37809,Pl=37810,Nl=37811,Ll=37812,Ul=37813,Dl=37814,Fl=37815,kl=37816,Bl=37817,Gl=37818,Hl=37819,zl=37820,Vl=37821,Wl=36492,Xl=36494,Kl=36495,ql=36283,Yl=36284,yo=36285,Zl=36286;var Gr=2300,Xa=2301,Ua=2302,nu=2303,iu=2400,su=2401,ru=2402;var Xp=3200;var vo=0,Kp=1,Vn="",un="srgb",Hr="srgb-linear",zr="linear",at="srgb";var Da=7680;var qp=519,Yp=512,Zp=513,$p=514,Mu=515,Jp=516,jp=517,bu=518,Au=519,Ru=35044;var wu="300 es",Cn=2e3,Js=2001;function Hg(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}var zg={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(zg.Float16Array=Float16Array);function Vg(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function Vr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Qp(){let n=Vr("canvas");return n.style.display="block",n}var Hf={},js=null;function Wr(...n){let e="THREE."+n.shift();js?js("log",e,...n):console.log(e,...n)}function em(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function He(...n){n=em(n);let e="THREE."+n.shift();if(js)js("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Be(...n){n=em(n);let e="THREE."+n.shift();if(js)js("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function jn(...n){let e=n.join(" ");e in Hf||(Hf[e]=!0,He(...n))}function tm(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}var nm={[Fa]:Fa,[Ba]:za,[Ga]:Ga,[Zs]:Ha,[ka]:ka,[za]:Ba,[Va]:Va,[Ha]:Zs},Gn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},en=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zf=1234567,kr=Math.PI/180,Qs=180/Math.PI;function Xi(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(en[n&255]+en[n>>8&255]+en[n>>16&255]+en[n>>24&255]+"-"+en[e&255]+en[e>>8&255]+"-"+en[e>>16&15|64]+en[e>>24&255]+"-"+en[t&63|128]+en[t>>8&255]+"-"+en[t>>16&255]+en[t>>24&255]+en[i&255]+en[i>>8&255]+en[i>>16&255]+en[i>>24&255]).toLowerCase()}function $e(n,e,t){return Math.max(e,Math.min(t,n))}function Cu(n,e){return(n%e+e)%e}function Wg(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function Xg(n,e,t){return n!==e?(t-n)/(e-n):0}function Br(n,e,t){return(1-t)*n+t*e}function Kg(n,e,t,i){return Br(n,e,1-Math.exp(-t*i))}function qg(n,e=1){return e-Math.abs(Cu(n,e*2)-e)}function Yg(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function Zg(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function $g(n,e){return n+Math.floor(Math.random()*(e-n+1))}function Jg(n,e){return n+Math.random()*(e-n)}function jg(n){return n*(.5-Math.random())}function Qg(n){n!==void 0&&(zf=n);let e=zf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function e_(n){return n*kr}function t_(n){return n*Qs}function n_(n){return n>0&&Number.isInteger(n)&&2**Math.round(Math.log2(n))===n}function i_(n){return Math.pow(2,Math.ceil(Math.log2(n)))}function To(n){return Math.pow(2,Math.floor(Math.log2(n)))}function s_(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),h=o((e+i)/2),u=r((e-i)/2),d=o((e-i)/2),f=r((i-e)/2),_=o((i-e)/2);switch(s){case"XYX":n.set(a*h,l*u,l*d,a*c);break;case"YZY":n.set(l*d,a*h,l*u,a*c);break;case"ZXZ":n.set(l*u,l*d,a*h,a*c);break;case"XZX":n.set(a*h,l*_,l*f,a*c);break;case"YXY":n.set(l*f,a*h,l*_,a*c);break;case"ZYZ":n.set(l*_,l*f,a*h,a*c);break;default:He("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function $l(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Iu(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=$l(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Ou(n,e){if(e.constructor===Float32Array||typeof Float16Array<"u"&&e.constructor===Float16Array)return n;let t=$l(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Kt={DEG2RAD:kr,RAD2DEG:Qs,generateUUID:Xi,clamp:$e,euclideanModulo:Cu,mapLinear:Wg,inverseLerp:Xg,lerp:Br,damp:Kg,pingpong:qg,smoothstep:Yg,smootherstep:Zg,randInt:$g,randFloat:Jg,randFloatSpread:jg,seededRandom:Qg,degToRad:e_,radToDeg:t_,isPowerOfTwo:n_,ceilPowerOfTwo:i_,floorPowerOfTwo:To,setQuaternionFromProperEuler:s_,normalize:Ou,denormalize:Iu},ge=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos($e(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},bn=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],h=i[s+2],u=i[s+3],d=r[o+0],f=r[o+1],_=r[o+2],y=r[o+3];if(u!==y||l!==d||c!==f||h!==_){let m=l*d+c*f+h*_+u*y;m<0&&(d=-d,f=-f,_=-_,y=-y,m=-m);let p=1-a;if(m<.9995){let E=Math.acos(m),A=Math.sin(E);p=Math.sin(p*E)/A,a=Math.sin(a*E)/A,l=l*p+d*a,c=c*p+f*a,h=h*p+_*a,u=u*p+y*a}else{l=l*p+d*a,c=c*p+f*a,h=h*p+_*a,u=u*p+y*a;let E=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=E,c*=E,h*=E,u*=E}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],h=i[s+3],u=r[o],d=r[o+1],f=r[o+2],_=r[o+3];return e[t]=a*_+h*u+l*f-c*d,e[t+1]=l*_+h*d+c*u-a*f,e[t+2]=c*_+h*f+a*d-l*u,e[t+3]=h*_-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(s/2),u=a(r/2),d=l(i/2),f=l(s/2),_=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u-d*f*_;break;case"YXZ":this._x=d*h*u+c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u+d*f*_;break;case"ZXY":this._x=d*h*u-c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u-d*f*_;break;case"ZYX":this._x=d*h*u-c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u+d*f*_;break;case"YZX":this._x=d*h*u+c*f*_,this._y=c*f*u+d*h*_,this._z=c*h*_-d*f*u,this._w=c*h*u-d*f*_;break;case"XZY":this._x=d*h*u-c*f*_,this._y=c*f*u-d*h*_,this._z=c*h*_+d*f*u,this._w=c*h*u+d*f*_;break;default:He("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=i+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>u){let f=2*Math.sqrt(1+i-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-i-u);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs($e(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=i*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-s*a,this._w=o*h-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},P=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Vf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Vf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),h=2*(a*t-r*s),u=2*(r*i-o*t);return this.x=t+l*c+o*u-a*h,this.y=i+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Ph.copy(this).projectOnVector(e),this.sub(Ph)}reflect(e){return this.sub(Ph.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos($e(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ph=new P,Vf=new bn,Ke=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],u=i[7],d=i[2],f=i[5],_=i[8],y=s[0],m=s[3],p=s[6],E=s[1],A=s[4],M=s[7],R=s[2],T=s[5],g=s[8];return r[0]=o*y+a*E+l*R,r[3]=o*m+a*A+l*T,r[6]=o*p+a*M+l*g,r[1]=c*y+h*E+u*R,r[4]=c*m+h*A+u*T,r[7]=c*p+h*M+u*g,r[2]=d*y+f*E+_*R,r[5]=d*m+f*A+_*T,r[8]=d*p+f*M+_*g,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-i*r*h+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,_=t*u+i*d+s*f;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/_;return e[0]=u*y,e[1]=(s*c-h*i)*y,e[2]=(a*i-s*o)*y,e[3]=d*y,e[4]=(h*t-s*l)*y,e[5]=(s*r-a*t)*y,e[6]=f*y,e[7]=(i*l-c*t)*y,e[8]=(o*t-i*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return jn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Nh.makeScale(e,t)),this}rotate(e){return jn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Nh.makeRotation(-e)),this}translate(e,t){return jn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Nh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Nh=new Ke,Wf=new Ke().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Xf=new Ke().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function r_(){let n={enabled:!0,workingColorSpace:Hr,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===at&&(s.r=_i(s.r),s.g=_i(s.g),s.b=_i(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===at&&(s.r=Ys(s.r),s.g=Ys(s.g),s.b=Ys(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Vn?zr:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[Hr]:{primaries:e,whitePoint:i,transfer:zr,toXYZ:Wf,fromXYZ:Xf,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:un},outputColorSpaceConfig:{drawingBufferColorSpace:un}},[un]:{primaries:e,whitePoint:i,transfer:at,toXYZ:Wf,fromXYZ:Xf,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:un}}}),n}var tt=r_();function _i(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ys(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var Is,Ka=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Is===void 0&&(Is=Vr("canvas")),Is.width=e.width,Is.height=e.height;let s=Is.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Is}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Vr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=_i(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(_i(t[i]/255)*255):t[i]=_i(t[i]);return{data:t,width:e.width,height:e.height}}else return He("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},o_=0,er=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:o_++}),this.uuid=Xi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Lh(s[o].image)):r.push(Lh(s[o]))}else r=Lh(s);i.url=r}return t||(e.images[this.uuid]=i),i}};function Lh(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ka.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(He("Texture: Unable to serialize Texture."),{})}var a_=0,Uh=new P,fn=class n extends Gn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=Jn,s=Jn,r=dn,o=_s,a=zn,l=mn,c=n.DEFAULT_ANISOTROPY,h=Vn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:a_++}),this.uuid=Xi(),this.name="",this.source=new er(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new ge(0,0),this.repeat=new ge(1,1),this.center=new ge(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ke,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Uh).x}get height(){return this.source.getSize(Uh).y}get depth(){return this.source.getSize(Uh).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){He(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==gu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case $s:e.x=e.x-Math.floor(e.x);break;case Jn:e.x=e.x<0?0:1;break;case Wa:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case $s:e.y=e.y-Math.floor(e.y);break;case Jn:e.y=e.y<0?0:1;break;case Wa:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};fn.DEFAULT_IMAGE=null;fn.DEFAULT_MAPPING=gu;fn.DEFAULT_ANISOTROPY=1;var xt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=$e(e.w,-1,1);this.w=2*Math.acos(t);let i=Math.sqrt(1-t*t);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],_=l[9],y=l[2],m=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(_+m)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let A=(c+1)/2,M=(f+1)/2,R=(p+1)/2,T=(h+d)/4,g=(u+y)/4,v=(_+m)/4;return A>M&&A>R?A<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(A),s=T/i,r=g/i):M>R?M<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(M),i=T/s,r=v/s):R<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),i=g/r,s=v/r),this.set(i,s,r,t),this}let E=Math.sqrt((m-_)*(m-_)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(E)<.001&&(E=1),this.x=(m-_)/E,this.y=(u-y)/E,this.z=(d-h)/E,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=$e(this.x,e.x,t.x),this.y=$e(this.y,e.y,t.y),this.z=$e(this.z,e.z,t.z),this.w=$e(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=$e(this.x,e,t),this.y=$e(this.y,e,t),this.z=$e(this.z,e,t),this.w=$e(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar($e(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},qa=class extends Gn{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:dn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new xt(0,0,e,t),this.scissorTest=!1,this.viewport=new xt(0,0,e,t),this.textures=[];let s=i.count;for(let r=0;r<s;r++)this.textures[r]=new fn({width:e,height:t,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:dn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=e,l.height=t,l.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=e,s.image.height=t,s.image.depth=i),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new er(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Pt=class extends qa{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Xr=class extends fn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ya=class extends fn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=At,this.minFilter=At,this.wrapR=Jn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var nt=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,s,r,o,a,l,c,h,u,d,f,_,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,h,u,d,f,_,y,m)}set(e,t,i,s,r,o,a,l,c,h,u,d,f,_,y,m){let p=this.elements;return p[0]=e,p[4]=t,p[8]=i,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=_,p[11]=y,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/Os.setFromMatrixColumn(e,0).length(),r=1/Os.setFromMatrixColumn(e,1).length(),o=1/Os.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,_=a*h,y=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+_*c,t[5]=d-y*c,t[9]=-a*l,t[2]=y-d*c,t[6]=_+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,_=c*h,y=c*u;t[0]=d+y*a,t[4]=_*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-_,t[6]=y+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,_=c*h,y=c*u;t[0]=d-y*a,t[4]=-o*u,t[8]=_+f*a,t[1]=f+_*a,t[5]=o*h,t[9]=y-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,_=a*h,y=a*u;t[0]=l*h,t[4]=_*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-_,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,_=a*l,y=a*c;t[0]=l*h,t[4]=y-d*u,t[8]=_*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+_,t[10]=d-y*u}else if(e.order==="XZY"){let d=o*l,f=o*c,_=a*l,y=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=o*h,t[9]=f*u-_,t[2]=_*u-f,t[6]=a*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(l_,e,c_)}lookAt(e,t,i){let s=this.elements;return vn.subVectors(e,t),vn.lengthSq()===0&&(vn.z=1),vn.normalize(),wi.crossVectors(i,vn),wi.lengthSq()===0&&(Math.abs(i.z)===1?vn.x+=1e-4:vn.z+=1e-4,vn.normalize(),wi.crossVectors(i,vn)),wi.normalize(),oa.crossVectors(vn,wi),s[0]=wi.x,s[4]=oa.x,s[8]=vn.x,s[1]=wi.y,s[5]=oa.y,s[9]=vn.y,s[2]=wi.z,s[6]=oa.z,s[10]=vn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],u=i[5],d=i[9],f=i[13],_=i[2],y=i[6],m=i[10],p=i[14],E=i[3],A=i[7],M=i[11],R=i[15],T=s[0],g=s[4],v=s[8],L=s[12],w=s[1],k=s[5],B=s[9],C=s[13],N=s[2],W=s[6],J=s[10],V=s[14],ne=s[3],Y=s[7],Q=s[11],ye=s[15];return r[0]=o*T+a*w+l*N+c*ne,r[4]=o*g+a*k+l*W+c*Y,r[8]=o*v+a*B+l*J+c*Q,r[12]=o*L+a*C+l*V+c*ye,r[1]=h*T+u*w+d*N+f*ne,r[5]=h*g+u*k+d*W+f*Y,r[9]=h*v+u*B+d*J+f*Q,r[13]=h*L+u*C+d*V+f*ye,r[2]=_*T+y*w+m*N+p*ne,r[6]=_*g+y*k+m*W+p*Y,r[10]=_*v+y*B+m*J+p*Q,r[14]=_*L+y*C+m*V+p*ye,r[3]=E*T+A*w+M*N+R*ne,r[7]=E*g+A*k+M*W+R*Y,r[11]=E*v+A*B+M*J+R*Q,r[15]=E*L+A*C+M*V+R*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],_=e[3],y=e[7],m=e[11],p=e[15],E=l*f-c*d,A=a*f-c*u,M=a*d-l*u,R=o*f-c*h,T=o*d-l*h,g=o*u-a*h;return t*(y*E-m*A+p*M)-i*(_*E-m*R+p*T)+s*(_*A-y*R+p*g)-r*(_*M-y*T+m*g)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-i*(r*h-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],_=e[12],y=e[13],m=e[14],p=e[15],E=t*a-i*o,A=t*l-s*o,M=t*c-r*o,R=i*l-s*a,T=i*c-r*a,g=s*c-r*l,v=h*y-u*_,L=h*m-d*_,w=h*p-f*_,k=u*m-d*y,B=u*p-f*y,C=d*p-f*m,N=E*C-A*B+M*k+R*w-T*L+g*v;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/N;return e[0]=(a*C-l*B+c*k)*W,e[1]=(s*B-i*C-r*k)*W,e[2]=(y*g-m*T+p*R)*W,e[3]=(d*T-u*g-f*R)*W,e[4]=(l*w-o*C-c*L)*W,e[5]=(t*C-s*w+r*L)*W,e[6]=(m*M-_*g-p*A)*W,e[7]=(h*g-d*M+f*A)*W,e[8]=(o*B-a*w+c*v)*W,e[9]=(i*w-t*B-r*v)*W,e[10]=(_*T-y*M+p*E)*W,e[11]=(u*M-h*T-f*E)*W,e[12]=(a*L-o*k-l*v)*W,e[13]=(t*k-i*L+s*v)*W,e[14]=(y*A-_*R-m*E)*W,e[15]=(h*R-u*A+d*E)*W,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+i,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,_=r*u,y=o*h,m=o*u,p=a*u,E=l*c,A=l*h,M=l*u,R=i.x,T=i.y,g=i.z;return s[0]=(1-(y+p))*R,s[1]=(f+M)*R,s[2]=(_-A)*R,s[3]=0,s[4]=(f-M)*T,s[5]=(1-(d+p))*T,s[6]=(m+E)*T,s[7]=0,s[8]=(_+A)*g,s[9]=(m-E)*g,s[10]=(1-(d+y))*g,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=Os.set(s[0],s[1],s[2]).length(),a=Os.set(s[4],s[5],s[6]).length(),l=Os.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Dn.copy(this);let c=1/o,h=1/a,u=1/l;return Dn.elements[0]*=c,Dn.elements[1]*=c,Dn.elements[2]*=c,Dn.elements[4]*=h,Dn.elements[5]*=h,Dn.elements[6]*=h,Dn.elements[8]*=u,Dn.elements[9]*=u,Dn.elements[10]*=u,t.setFromRotationMatrix(Dn),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Cn,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(i-s),d=(t+e)/(t-e),f=(i+s)/(i-s),_,y;if(l)_=r/(o-r),y=o*r/(o-r);else if(a===Cn)_=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===Js)_=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Cn,l=!1){let c=this.elements,h=2/(t-e),u=2/(i-s),d=-(t+e)/(t-e),f=-(i+s)/(i-s),_,y;if(l)_=1/(o-r),y=o/(o-r);else if(a===Cn)_=-2/(o-r),y=-(o+r)/(o-r);else if(a===Js)_=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},Os=new P,Dn=new nt,l_=new P(0,0,0),c_=new P(1,1,1),wi=new P,oa=new P,vn=new P,Kf=new nt,qf=new bn,ei=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin($e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-$e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin($e(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-$e(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin($e(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-$e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:He("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Kf.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Kf,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return qf.setFromEuler(this),this.setFromQuaternion(qf,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ei.DEFAULT_ORDER="XYZ";var tr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},h_=0,Yf=new P,Ps=new bn,di=new nt,aa=new P,Cr=new P,u_=new P,d_=new bn,Zf=new P(1,0,0),$f=new P(0,1,0),Jf=new P(0,0,1),jf={type:"added"},f_={type:"removed"},Ns={type:"childadded",child:null},Dh={type:"childremoved",child:null},Fh=!0,kh=!0,qt=class n extends Gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:h_++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new P,t=new ei,i=new bn,s=new P(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new nt},normalMatrix:{value:new Ke}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=Fh,this.matrixWorldAutoUpdate=kh,this.matrixWorldNeedsUpdate=!1,this.layers=new tr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.multiply(Ps),this}rotateOnWorldAxis(e,t){return Ps.setFromAxisAngle(e,t),this.quaternion.premultiply(Ps),this}rotateX(e){return this.rotateOnAxis(Zf,e)}rotateY(e){return this.rotateOnAxis($f,e)}rotateZ(e){return this.rotateOnAxis(Jf,e)}translateOnAxis(e,t){return Yf.copy(e).applyQuaternion(this.quaternion),this.position.add(Yf.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Zf,e)}translateY(e){return this.translateOnAxis($f,e)}translateZ(e){return this.translateOnAxis(Jf,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(di.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?aa.copy(e):aa.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Cr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?di.lookAt(Cr,aa,this.up):di.lookAt(aa,Cr,this.up),this.quaternion.setFromRotationMatrix(di),s&&(di.extractRotation(s.matrixWorld),Ps.setFromRotationMatrix(di),this.quaternion.premultiply(Ps.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Be("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(jf),Ns.child=e,this.dispatchEvent(Ns),Ns.child=null):Be("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(f_),Dh.child=e,this.dispatchEvent(Dh),Dh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),di.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),di.multiply(e.parent.matrixWorld)),e.applyMatrix4(di),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(jf),Ns.child=e,this.dispatchEvent(Ns),Ns.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cr,e,u_),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Cr,d_,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),_=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),d.length>0&&(i.skeletons=d),f.length>0&&(i.animations=f),_.length>0&&(i.nodes=_)}return i.object=s,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Fh}static set DEFAULT_MATRIX_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Fh=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),kh}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){jn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),kh=e}};qt.DEFAULT_UP=new P(0,1,0);var dt=class extends qt{constructor(){super(),this.isGroup=!0,this.type="Group"}},p_={type:"move"},nr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new dt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new dt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new P,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new P),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new dt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new P,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new P,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let m=t.getJointPose(y,i),p=this._getHandJoint(c,y);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,_=.005;c.inputState.pinching&&d>f+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(p_)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new dt;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},im={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Fn={h:0,s:0,l:0},is={h:0,s:0,l:0};function Bh(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var Ae=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=un){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,tt.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=tt.workingColorSpace){return this.r=e,this.g=t,this.b=i,tt.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=tt.workingColorSpace){if(e=Cu(e,1),t=$e(t,0,1),i=$e(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=Bh(o,r,e+1/3),this.g=Bh(o,r,e),this.b=Bh(o,r,e-1/3)}return tt.colorSpaceToWorking(this,s),this}setStyle(e,t=un){function i(r){r!==void 0&&parseFloat(r)<1&&He("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:He("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);He("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=un){let i=im[e.toLowerCase()];return i!==void 0?this.setHex(i,t):He("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_i(e.r),this.g=_i(e.g),this.b=_i(e.b),this}copyLinearToSRGB(e){return this.r=Ys(e.r),this.g=Ys(e.g),this.b=Ys(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=un){return tt.workingToColorSpace(tn.copy(this),e),Math.round($e(tn.r*255,0,255))*65536+Math.round($e(tn.g*255,0,255))*256+Math.round($e(tn.b*255,0,255))}getHexString(e=un){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=tt.workingColorSpace){tt.workingToColorSpace(tn.copy(this),t);let i=tn.r,s=tn.g,r=tn.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case i:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-i)/u+2;break;case r:l=(i-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=tt.workingColorSpace){return tt.workingToColorSpace(tn.copy(this),t),e.r=tn.r,e.g=tn.g,e.b=tn.b,e}getStyle(e=un){tt.workingToColorSpace(tn.copy(this),e);let t=tn.r,i=tn.g,s=tn.b;return e!==un?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(Fn),this.setHSL(Fn.h+e,Fn.s+t,Fn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Fn),e.getHSL(is),Fn.s===0&&(Fn.h=is.h),is.s===0&&(is.h=Fn.h);let i=Br(Fn.h,is.h,t),s=Br(Fn.s,is.s,t),r=Br(Fn.l,is.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},tn=new Ae;Ae.NAMES=im;var ls=class extends qt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ei,this.environmentIntensity=1,this.environmentRotation=new ei,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},kn=new P,fi=new P,Gh=new P,pi=new P,Ls=new P,Us=new P,Qf=new P,Hh=new P,zh=new P,Vh=new P,Wh=new xt,Xh=new xt,Kh=new xt,ir=class n{constructor(e=new P,t=new P,i=new P){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),kn.subVectors(e,t),s.cross(kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){kn.subVectors(s,t),fi.subVectors(i,t),Gh.subVectors(e,t);let o=kn.dot(kn),a=kn.dot(fi),l=kn.dot(Gh),c=fi.dot(fi),h=fi.dot(Gh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,_=(o*h-a*l)*d;return r.set(1-f-_,_,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,pi)===null?!1:pi.x>=0&&pi.y>=0&&pi.x+pi.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,pi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,pi.x),l.addScaledVector(o,pi.y),l.addScaledVector(a,pi.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return Wh.setScalar(0),Xh.setScalar(0),Kh.setScalar(0),Wh.fromBufferAttribute(e,t),Xh.fromBufferAttribute(e,i),Kh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Wh,r.x),o.addScaledVector(Xh,r.y),o.addScaledVector(Kh,r.z),o}static isFrontFacing(e,t,i,s){return kn.subVectors(i,t),fi.subVectors(e,t),kn.cross(fi).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return kn.subVectors(this.c,this.b),fi.subVectors(this.a,this.b),kn.cross(fi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;Ls.subVectors(s,i),Us.subVectors(r,i),Hh.subVectors(e,i);let l=Ls.dot(Hh),c=Us.dot(Hh);if(l<=0&&c<=0)return t.copy(i);zh.subVectors(e,s);let h=Ls.dot(zh),u=Us.dot(zh);if(h>=0&&u<=h)return t.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(i).addScaledVector(Ls,o);Vh.subVectors(e,r);let f=Ls.dot(Vh),_=Us.dot(Vh);if(_>=0&&f<=_)return t.copy(r);let y=f*c-l*_;if(y<=0&&c>=0&&_<=0)return a=c/(c-_),t.copy(i).addScaledVector(Us,a);let m=h*_-f*u;if(m<=0&&u-h>=0&&f-_>=0)return Qf.subVectors(r,s),a=(u-h)/(u-h+(f-_)),t.copy(s).addScaledVector(Qf,a);let p=1/(m+y+d);return o=y*p,a=d*p,t.copy(i).addScaledVector(Ls,o).addScaledVector(Us,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},ti=class{constructor(e=new P(1/0,1/0,1/0),t=new P(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(Bn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(Bn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=Bn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Bn):Bn.fromBufferAttribute(r,o),Bn.applyMatrix4(e.matrixWorld),this.expandByPoint(Bn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),la.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),la.copy(i.boundingBox)),la.applyMatrix4(e.matrixWorld),this.union(la)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return e.isEmpty()?!1:(this.clampPoint(e.center,Bn),Bn.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(Ir),ca.subVectors(this.max,Ir),Ds.subVectors(e.a,Ir),Fs.subVectors(e.b,Ir),ks.subVectors(e.c,Ir),!qh(m_,Ds,Fs,ks,ca)))return!1;Ci.subVectors(Fs,Ds),Ii.subVectors(ks,Fs),ss.subVectors(Ds,ks);let t=[0,-Ci.z,Ci.y,0,-Ii.z,Ii.y,0,-ss.z,ss.y,Ci.z,0,-Ci.x,Ii.z,0,-Ii.x,ss.z,0,-ss.x,-Ci.y,Ci.x,0,-Ii.y,Ii.x,0,-ss.y,ss.x,0];return qh(t,Ds,Fs,ks,ca)?(ha.crossVectors(Ci,Ii),t=[ha.x,ha.y,ha.z],qh(t,Ds,Fs,ks,ca)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Bn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Bn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(mi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),mi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),mi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),mi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),mi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),mi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),mi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),mi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(mi),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},mi=[new P,new P,new P,new P,new P,new P,new P,new P],Bn=new P,la=new ti,Ds=new P,Fs=new P,ks=new P,Ci=new P,Ii=new P,ss=new P,Ir=new P,ca=new P,ha=new P,rs=new P,m_=[1,0,0,0,1,0,0,0,1];function qh(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){rs.fromArray(n,r);let a=s.x*Math.abs(rs.x)+s.y*Math.abs(rs.y)+s.z*Math.abs(rs.z),l=e.dot(rs),c=t.dot(rs),h=i.dot(rs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Ut=new P,ua=new ge,g_=0,sn=class extends Gn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:g_++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Ru,this.updateRanges=[],this.gpuType=pn,this.version=0,this._normalizationScale=e!==void 0?$l(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ua.fromBufferAttribute(this,t),ua.applyMatrix3(e),this.setXY(t,ua.x,ua.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix3(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Iu(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ou(e,this.array)}};var sr=class extends sn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var rr=class extends sn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var ct=class extends sn{constructor(e,t,i){super(new Float32Array(e),t,i)}},__=new ti,Or=new P,Yh=new P,Pi=class{constructor(e=new P,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):__.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Or.subVectors(e,this.center);let t=Or.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Or,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Yh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Or.copy(e.center).add(Yh)),this.expandByPoint(Or.copy(e.center).sub(Yh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},x_=0,wn=new nt,Zh=new qt,Bs=new P,Tn=new ti,Pr=new ti,Zn=new P,da=new P,fa=new P,Wt=class n extends Gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:x_++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Hg(e)?rr:sr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ke().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wn.makeRotationFromQuaternion(e),this.applyMatrix4(wn),this}rotateX(e){return wn.makeRotationX(e),this.applyMatrix4(wn),this}rotateY(e){return wn.makeRotationY(e),this.applyMatrix4(wn),this}rotateZ(e){return wn.makeRotationZ(e),this.applyMatrix4(wn),this}translate(e,t,i){return wn.makeTranslation(e,t,i),this.applyMatrix4(wn),this}scale(e,t,i){return wn.makeScale(e,t,i),this.applyMatrix4(wn),this}lookAt(e){return Zh.lookAt(e),Zh.updateMatrix(),this.applyMatrix4(Zh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bs).negate(),this.translate(Bs.x,Bs.y,Bs.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ct(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&He("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ti);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new P(-1/0,-1/0,-1/0),new P(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];Tn.setFromBufferAttribute(r),this.morphTargetsRelative?(da.addVectors(this.boundingBox.min,Tn.min),fa.addVectors(this.boundingBox.max,Tn.max),this.boundingBox.expandByPoint(da),this.boundingBox.expandByPoint(fa)):(this.boundingBox.expandByPoint(Tn.min),this.boundingBox.expandByPoint(Tn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Be('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Pi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Be("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new P,1/0);return}if(e){let i=this.boundingSphere.center;if(Tn.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];Pr.setFromBufferAttribute(a),this.morphTargetsRelative?(da.addVectors(Tn.min,Pr.min),fa.addVectors(Tn.max,Pr.max),Tn.expandByPoint(da),Tn.expandByPoint(fa)):(Tn.expandByPoint(Pr.min),Tn.expandByPoint(Pr.max))}Tn.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Zn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Zn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Zn.fromBufferAttribute(a,c),l&&(Bs.fromBufferAttribute(e,c),Zn.add(Bs)),s=Math.max(s,i.distanceToSquared(Zn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Be('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Be("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new sn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let L=0;L<i.count;L++)a[L]=new P,l[L]=new P;let h=new P,u=new P,d=new P,f=new ge,_=new ge,y=new ge,m=new P,p=new P;function E(L,w,k){c[L]=c[w]=c[k]=1,h.fromBufferAttribute(i,L),u.fromBufferAttribute(i,w),d.fromBufferAttribute(i,k),f.fromBufferAttribute(r,L),_.fromBufferAttribute(r,w),y.fromBufferAttribute(r,k),u.sub(h),d.sub(h),_.sub(f),y.sub(f);let B=1/(_.x*y.y-y.x*_.y);isFinite(B)&&(m.copy(u).multiplyScalar(y.y).addScaledVector(d,-_.y).multiplyScalar(B),p.copy(d).multiplyScalar(_.x).addScaledVector(u,-y.x).multiplyScalar(B),a[L].add(m),a[w].add(m),a[k].add(m),l[L].add(p),l[w].add(p),l[k].add(p))}let A=this.groups;A.length===0&&(A=[{start:0,count:e.count}]);for(let L=0,w=A.length;L<w;++L){let k=A[L],B=k.start,C=k.count;for(let N=B,W=Math.min(e.count,B+C);N<W;N+=3)E(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let M=new P,R=new P,T=new P,g=new P;function v(L){T.fromBufferAttribute(s,L),g.copy(T);let w=a[L];M.copy(w),M.sub(T.multiplyScalar(T.dot(w))).normalize(),M.lengthSq()===0&&(Math.abs(g.x)<.9?M.set(1,0,0):M.set(0,1,0),M.crossVectors(g,M).normalize()),R.crossVectors(g,w);let B=R.dot(l[L])<0?-1:1;o.setXYZW(L,M.x,M.y,M.z,B)}for(let L=0,w=i.count;L<w;++L)c[L]&&v(L);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new sn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let d=0,f=i.count;d<f;d++)i.setXYZ(d,0,0,0);let s=new P,r=new P,o=new P,a=new P,l=new P,c=new P,h=new P,u=new P;if(e)for(let d=0,f=e.count;d<f;d+=3){let _=e.getX(d+0),y=e.getX(d+1),m=e.getX(d+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,m),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(i,_),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,m),a.add(h),l.add(h),c.add(h),i.setXYZ(_,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)s.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Zn.fromBufferAttribute(e,t),Zn.normalize(),e.setXYZ(t,Zn.x,Zn.y,Zn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,_=0;for(let y=0,m=l.length;y<m;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*h;for(let p=0;p<h;p++)d[_++]=c[f++]}return new sn(d,h,u)}if(this.index===null)return He("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Kr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ru,this.updateRanges=[],this.version=0,this.uuid=Xi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ep(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let i=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(i,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=ep(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function ep(n){return n.buffer._uuid===void 0&&(n.buffer._uuid=Xi()),n.byteOffset===0&&n.byteLength===n.buffer.byteLength?n.buffer._uuid:n.buffer._uuid+":"+n.byteOffset+":"+n.byteLength}var hn=new P,or=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s,this._normalizationScale=e!==void 0?$l(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),i=this._normalize(i),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Wr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new sn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Wr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Iu(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Ou(e,this.data.array)}},$h=new P,S_=new P,E_=new Ke,Mn=class{constructor(e=new P(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=$h.subVectors(i,t).cross(S_.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta($h),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||E_.getNormalMatrix(e),s=this.coplanarPoint($h).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},y_=0,ni=class extends Gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:y_++}),this.uuid=Xi(),this.name="",this.type="Material",this.blending=fr,this.side=zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=pu,this.blendDst=mu,this.blendEquation=ms,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ae(0,0,0),this.blendAlpha=0,this.depthFunc=Zs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=qp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Da,this.stencilZFail=Da,this.stencilZPass=Da,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){He(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){He(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Ae().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new Mn().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new ge().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ge().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},xi=class extends ni{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Ae(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Gs,Nr=new P,Hs=new P,zs=new P,Vs=new ge,Lr=new ge,sm=new nt,pa=new P,Ur=new P,ma=new P,tp=new ge,Jh=new ge,np=new ge,Ni=class extends qt{constructor(e=new xi){if(super(),this.isSprite=!0,this.type="Sprite",Gs===void 0){Gs=new Wt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new Kr(t,5);Gs.setIndex([0,1,2,0,2,3]),Gs.setAttribute("position",new or(i,3,0,!1)),Gs.setAttribute("uv",new or(i,2,3,!1))}this.geometry=Gs,this.material=e,this.center=new ge(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Be('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Hs.setFromMatrixScale(this.matrixWorld),sm.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),zs.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Hs.multiplyScalar(-zs.z);let i=this.material.rotation,s,r;i!==0&&(r=Math.cos(i),s=Math.sin(i));let o=this.center;ga(pa.set(-.5,-.5,0),zs,o,Hs,s,r),ga(Ur.set(.5,-.5,0),zs,o,Hs,s,r),ga(ma.set(.5,.5,0),zs,o,Hs,s,r),tp.set(0,0),Jh.set(1,0),np.set(1,1);let a=e.ray.intersectTriangle(pa,Ur,ma,!1,Nr);if(a===null&&(ga(Ur.set(-.5,.5,0),zs,o,Hs,s,r),Jh.set(0,1),a=e.ray.intersectTriangle(pa,ma,Ur,!1,Nr),a===null))return;let l=e.ray.origin.distanceTo(Nr);l<e.near||l>e.far||t.push({distance:l,point:Nr.clone(),uv:ir.getInterpolation(Nr,pa,Ur,ma,tp,Jh,np,new ge),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function ga(n,e,t,i,s,r){Vs.subVectors(n,t).addScalar(.5).multiply(i),s!==void 0?(Lr.x=r*Vs.x-s*Vs.y,Lr.y=s*Vs.x+r*Vs.y):Lr.copy(Vs),n.copy(e),n.x+=Lr.x,n.y+=Lr.y,n.applyMatrix4(sm)}var gi=new P,jh=new P,_a=new P,xa=new P,cs=class{constructor(e=new P,t=new P(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,gi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=gi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(gi.copy(this.origin).addScaledVector(this.direction,t),gi.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){jh.copy(e).add(t).multiplyScalar(.5),_a.copy(t).sub(e).normalize(),xa.copy(this.origin).sub(jh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(_a),a=xa.dot(this.direction),l=-xa.dot(_a),c=xa.lengthSq(),h=Math.abs(1-o*o),u,d,f,_;if(h>0)if(u=o*l-a,d=o*a-l,_=r*h,u>=0)if(d>=-_)if(d<=_){let y=1/h;u*=y,d*=y,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-_?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=_?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(jh).addScaledVector(_a,d),f}intersectSphere(e,t){if(e.radius<0)return null;gi.subVectors(e.center,this.origin);let i=gi.dot(this.direction),s=gi.dot(gi)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(i=(e.min.x-d.x)*c,s=(e.max.x-d.x)*c):(i=(e.max.x-d.x)*c,s=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,gi)!==null}intersectTriangle(e,t,i,s,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,_=t.x-o.x,y=t.y-o.y,m=t.z-o.z,p=i.x-o.x,E=i.y-o.y,A=i.z-o.z,M=Math.abs(l),R=Math.abs(c),T=Math.abs(h),g,v,L,w,k,B,C,N,W,J,V,ne;if(M>=R&&M>=T?(L=l,B=u,W=_,ne=p,l>=0?(g=c,v=h,w=d,k=f,C=y,N=m,J=E,V=A):(g=h,v=c,w=f,k=d,C=m,N=y,J=A,V=E)):R>=T?(L=c,B=d,W=y,ne=E,c>=0?(g=h,v=l,w=f,k=u,C=m,N=_,J=A,V=p):(g=l,v=h,w=u,k=f,C=_,N=m,J=p,V=A)):(L=h,B=f,W=m,ne=A,h>=0?(g=l,v=c,w=u,k=d,C=_,N=y,J=p,V=E):(g=c,v=l,w=d,k=u,C=y,N=_,J=E,V=p)),L===0)return null;let Y=g/L,Q=v/L,ye=1/L,ae=w-Y*B,Je=k-Q*B,K=C-Y*W,oe=N-Q*W,ce=J-Y*ne,Ne=V-Q*ne,xe=ce*oe-Ne*K,Xe=ae*Ne-Je*ce,Mt=K*Je-oe*ae;if(s){if(xe<0||Xe<0||Mt<0)return null}else if((xe<0||Xe<0||Mt<0)&&(xe>0||Xe>0||Mt>0))return null;let Fe=xe+Xe+Mt;if(Fe===0)return null;let ot=ye*(xe*B+Xe*W+Mt*ne);return(Fe>0?ot<0:ot>0)?null:this.at(ot/Fe,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ht=class extends ni{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=ul,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ip=new nt,os=new cs,Sa=new Pi,sp=new P,Ea=new P,ya=new P,va=new P,rp=new P,op=new P,ap=new P,Ta=new ge,Ma=new ge,ba=new ge,Qh=new xt,Aa=new xt,lp=new P,Ra=new P,Le=class extends qt{constructor(e=new Wt,t=new ht){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){return this.getVertexAttribute("position",e,t)}getVertexAttribute(e,t,i){let s=this.geometry,r=s.attributes[e],o=s.morphAttributes[e],a=s.morphTargetsRelative;i.fromBufferAttribute(r,t);let l=this.morphTargetInfluences;if(o&&l){Aa.setScalar(0);for(let c=0,h=o.length;c<h;c++){let u=l[c];u!==0&&(Qh.fromBufferAttribute(o[c],t),a?Aa.addScaledVector(Qh,u):Aa.addScaledVector(Qh.sub(i),u))}i.add(Aa)}return i}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Sa.copy(i.boundingSphere),Sa.applyMatrix4(r),os.copy(e.ray).recast(e.near),!(Sa.containsPoint(os.origin)===!1&&(os.intersectSphere(Sa,sp)===null||os.origin.distanceToSquared(sp)>(e.far-e.near)**2))&&(ip.copy(r).invert(),os.copy(e.ray).applyMatrix4(ip),!(i.boundingBox!==null&&os.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,os)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,y=d.length;_<y;_++){let m=d[_],p=o[m.materialIndex],E=Math.max(m.start,f.start),A=Math.min(a.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=A;M<R;M+=3){let T=a.getX(M),g=a.getX(M+1),v=a.getX(M+2);s=wa(this,p,e,i,c,h,u,T,g,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let m=_,p=y;m<p;m+=3){let E=a.getX(m),A=a.getX(m+1),M=a.getX(m+2);s=wa(this,o,e,i,c,h,u,E,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let _=0,y=d.length;_<y;_++){let m=d[_],p=o[m.materialIndex],E=Math.max(m.start,f.start),A=Math.min(l.count,Math.min(m.start+m.count,f.start+f.count));for(let M=E,R=A;M<R;M+=3){let T=M,g=M+1,v=M+2;s=wa(this,p,e,i,c,h,u,T,g,v),s&&(s.faceIndex=Math.floor(M/3),s.face.materialIndex=m.materialIndex,t.push(s))}}else{let _=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let m=_,p=y;m<p;m+=3){let E=m,A=m+1,M=m+2;s=wa(this,o,e,i,c,h,u,E,A,M),s&&(s.faceIndex=Math.floor(m/3),t.push(s))}}}};function v_(n,e,t,i,s,r,o,a){let l;if(e.side===Yt?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===zi,a),l===null)return null;Ra.copy(a),Ra.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(Ra);return c<t.near||c>t.far?null:{distance:c,point:Ra.clone(),object:n}}function wa(n,e,t,i,s,r,o,a,l,c){n.getVertexAttribute("position",a,Ea),n.getVertexAttribute("position",l,ya),n.getVertexAttribute("position",c,va);let h=v_(n,e,t,i,Ea,ya,va,lp);if(h){let u=new P;ir.getBarycoord(lp,Ea,ya,va,u),s&&(n.getVertexAttribute("uv",a,Ta),n.getVertexAttribute("uv",l,Ma),n.getVertexAttribute("uv",c,ba),h.uv=new ge().addScaledVector(Ta,u.x).addScaledVector(Ma,u.y).addScaledVector(ba,u.z)),r&&(n.getVertexAttribute("uv1",a,Ta),n.getVertexAttribute("uv1",l,Ma),n.getVertexAttribute("uv1",c,ba),h.uv1=new ge().addScaledVector(Ta,u.x).addScaledVector(Ma,u.y).addScaledVector(ba,u.z)),o&&(n.getVertexAttribute("normal",a,rp),n.getVertexAttribute("normal",l,op),n.getVertexAttribute("normal",c,ap),h.normal=new P().addScaledVector(rp,u.x).addScaledVector(op,u.y).addScaledVector(ap,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new P,materialIndex:0};ir.getNormal(Ea,ya,va,d.normal),h.face=d,h.barycoord=u}return h}var qr=class extends fn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=At,h=At,u,d){super(null,o,a,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ar=class extends sn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Ws=new nt,cp=new nt,Ca=[],hp=new ti,T_=new nt,Dr=new Le,Fr=new Pi,ii=class extends Le{constructor(e,t,i){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new ar(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<i;s++)this.setMatrixAt(s,T_)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new ti),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ws),hp.copy(e.boundingBox).applyMatrix4(Ws),this.boundingBox.union(hp)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Pi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<t;i++)this.getMatrixAt(i,Ws),Fr.copy(e.boundingSphere).applyMatrix4(Ws),this.boundingSphere.union(Fr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let i=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=i.length+1,o=e*r+1;for(let a=0;a<i.length;a++)i[a]=s[o+a]}raycast(e,t){let i=this.matrixWorld,s=this.count;if(Dr.geometry=this.geometry,Dr.material=this.material,Dr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Fr.copy(this.boundingSphere),Fr.applyMatrix4(i),e.ray.intersectsSphere(Fr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ws),cp.multiplyMatrices(i,Ws),Dr.matrixWorld=cp,Dr.raycast(e,Ca);for(let o=0,a=Ca.length;o<a;o++){let l=Ca[o];l.instanceId=r,l.object=this,t.push(l)}Ca.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new ar(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let i=t.morphTargetInfluences,s=i.length+1;this.morphTexture===null&&(this.morphTexture=new qr(new Float32Array(s*this.count),s,this.count,gl,pn));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<i.length;c++)o+=i[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;return r[l]=a,r.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},as=new Pi,M_=new ge(.5,.5),Ia=new P,Li=class{constructor(e=new Mn,t=new Mn,i=new Mn,s=new Mn,r=new Mn,o=new Mn){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Cn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],_=r[8],y=r[9],m=r[10],p=r[11],E=r[12],A=r[13],M=r[14],R=r[15];if(s[0].setComponents(c-o,f-h,p-_,R-E).normalize(),s[1].setComponents(c+o,f+h,p+_,R+E).normalize(),s[2].setComponents(c+a,f+u,p+y,R+A).normalize(),s[3].setComponents(c-a,f-u,p-y,R-A).normalize(),i)s[4].setComponents(l,d,m,M).normalize(),s[5].setComponents(c-l,f-d,p-m,R-M).normalize();else if(s[4].setComponents(c-l,f-d,p-m,R-M).normalize(),t===Cn)s[5].setComponents(c+l,f+d,p+m,R+M).normalize();else if(t===Js)s[5].setComponents(l,d,m,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),as.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),as.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(as)}intersectsSprite(e){as.center.set(0,0,0);let t=M_.distanceTo(e.center);return as.radius=.7071067811865476+t,as.applyMatrix4(e.matrixWorld),this.intersectsSphere(as)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(Ia.x=s.normal.x>0?e.max.x:e.min.x,Ia.y=s.normal.y>0?e.max.y:e.min.y,Ia.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ia)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},up=new nt,Za=class n{constructor(){this.coordinateSystem=Cn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];up.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[s]===void 0&&(i[s]=new Li),i[s].setFromProjectionMatrix(up,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Li),t[s].copy(i[s]);return this._count=e._count,this}clone(){return new n().copy(this)}};var Yr=class extends fn{constructor(e=[],t=Mi,i,s,r,o,a,l,c,h){super(e,t,i,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Zr=class extends fn{constructor(e,t,i,s,r,o,a,l,c){super(e,t,i,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Si=class extends fn{constructor(e,t,i=Hn,s,r,o,a=At,l=At,c,h=Qn,u=1){if(h!==Qn&&h!==ri)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,s,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new er(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},$r=class extends Si{constructor(e,t=Hn,i=Mi,s,r,o=At,a=At,l,c=Qn){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,i,s,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Jr=class extends fn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Dt=class n extends Wt{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;_("z","y","x",-1,-1,i,t,e,o,r,0),_("z","y","x",1,-1,i,t,-e,o,r,1),_("x","z","y",1,1,e,i,t,s,o,2),_("x","z","y",1,-1,e,i,-t,s,o,3),_("x","y","z",1,-1,e,t,i,s,r,4),_("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new ct(c,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(u,2));function _(y,m,p,E,A,M,R,T,g,v,L){let w=M/g,k=R/v,B=M/2,C=R/2,N=T/2,W=g+1,J=v+1,V=0,ne=0,Y=new P;for(let Q=0;Q<J;Q++){let ye=Q*k-C;for(let ae=0;ae<W;ae++){let Je=ae*w-B;Y[y]=Je*E,Y[m]=ye*A,Y[p]=N,c.push(Y.x,Y.y,Y.z),Y[y]=0,Y[m]=0,Y[p]=T>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(ae/g),u.push(1-Q/v),V+=1}}for(let Q=0;Q<v;Q++)for(let ye=0;ye<g;ye++){let ae=d+ye+W*Q,Je=d+ye+W*(Q+1),K=d+(ye+1)+W*(Q+1),oe=d+(ye+1)+W*Q;l.push(ae,Je,oe),l.push(Je,K,oe),ne+=6}a.addGroup(f,ne,L),f+=ne,d+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var hs=class n extends Wt{constructor(e=1,t=1,i=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:i,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],d=[],f=[],_=0,y=[],m=i/2,p=0;E(),o===!1&&(e>0&&A(!0),t>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new ct(u,3)),this.setAttribute("normal",new ct(d,3)),this.setAttribute("uv",new ct(f,2));function E(){let M=new P,R=new P,T=0,g=(t-e)/i;for(let v=0;v<=r;v++){let L=[],w=v/r,k=w*(t-e)+e;for(let B=0;B<=s;B++){let C=B/s,N=C*l+a,W=Math.sin(N),J=Math.cos(N);R.x=k*W,R.y=-w*i+m,R.z=k*J,u.push(R.x,R.y,R.z),M.set(W,g,J).normalize(),d.push(M.x,M.y,M.z),f.push(C,1-w),L.push(_++)}y.push(L)}for(let v=0;v<s;v++)for(let L=0;L<r;L++){let w=y[L][v],k=y[L+1][v],B=y[L+1][v+1],C=y[L][v+1];(e>0||L!==0)&&(h.push(w,k,C),T+=3),(t>0||L!==r-1)&&(h.push(k,B,C),T+=3)}c.addGroup(p,T,0),p+=T}function A(M){let R=_,T=new ge,g=new P,v=0,L=M===!0?e:t,w=M===!0?1:-1;for(let B=1;B<=s;B++)u.push(0,m*w,0),d.push(0,w,0),f.push(.5,.5),_++;let k=_;for(let B=0;B<=s;B++){let N=B/s*l+a,W=Math.cos(N),J=Math.sin(N);g.x=L*J,g.y=m*w,g.z=L*W,u.push(g.x,g.y,g.z),d.push(0,w,0),T.x=W*.5+.5,T.y=J*.5*w+.5,f.push(T.x,T.y),_++}for(let B=0;B<s;B++){let C=R+B,N=k+B;M===!0?h.push(N,N+1,C):h.push(N+1,N,C),v+=3}c.addGroup(p,v,M===!0?1:2),p+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var $a=class n extends Wt{constructor(e=[],t=[],i=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:i,detail:s};let r=[],o=[];a(s),c(i),h(),this.setAttribute("position",new ct(r,3)),this.setAttribute("normal",new ct(r.slice(),3)),this.setAttribute("uv",new ct(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(E){let A=new P,M=new P,R=new P;for(let T=0;T<t.length;T+=3)f(t[T+0],A),f(t[T+1],M),f(t[T+2],R),l(A,M,R,E)}function l(E,A,M,R){let T=R+1,g=[];for(let v=0;v<=T;v++){g[v]=[];let L=E.clone().lerp(M,v/T),w=A.clone().lerp(M,v/T),k=T-v;for(let B=0;B<=k;B++)B===0&&v===T?g[v][B]=L:g[v][B]=L.clone().lerp(w,B/k)}for(let v=0;v<T;v++)for(let L=0;L<2*(T-v)-1;L++){let w=Math.floor(L/2);L%2===0?(d(g[v][w+1]),d(g[v+1][w]),d(g[v][w])):(d(g[v][w+1]),d(g[v+1][w+1]),d(g[v+1][w]))}}function c(E){let A=new P;for(let M=0;M<r.length;M+=3)A.x=r[M+0],A.y=r[M+1],A.z=r[M+2],A.normalize().multiplyScalar(E),r[M+0]=A.x,r[M+1]=A.y,r[M+2]=A.z}function h(){let E=new P;for(let A=0;A<r.length;A+=3){E.x=r[A+0],E.y=r[A+1],E.z=r[A+2];let M=m(E)/2/Math.PI+.5,R=p(E)/Math.PI+.5;o.push(M,1-R)}_(),u()}function u(){for(let E=0;E<o.length;E+=6){let A=o[E+0],M=o[E+2],R=o[E+4],T=Math.max(A,M,R),g=Math.min(A,M,R);T>.9&&g<.1&&(A<.2&&(o[E+0]+=1),M<.2&&(o[E+2]+=1),R<.2&&(o[E+4]+=1))}}function d(E){r.push(E.x,E.y,E.z)}function f(E,A){let M=E*3;A.x=e[M+0],A.y=e[M+1],A.z=e[M+2]}function _(){let E=new P,A=new P,M=new P,R=new P,T=new ge,g=new ge,v=new ge;for(let L=0,w=0;L<r.length;L+=9,w+=6){E.set(r[L+0],r[L+1],r[L+2]),A.set(r[L+3],r[L+4],r[L+5]),M.set(r[L+6],r[L+7],r[L+8]),T.set(o[w+0],o[w+1]),g.set(o[w+2],o[w+3]),v.set(o[w+4],o[w+5]),R.copy(E).add(A).add(M).divideScalar(3);let k=m(R);y(T,w+0,E,k),y(g,w+2,A,k),y(v,w+4,M,k)}}function y(E,A,M,R){R<0&&E.x===1&&(o[A]=E.x-1),M.x===0&&M.z===0&&(o[A]=R/2/Math.PI+.5)}function m(E){return Math.atan2(E.z,-E.x)}function p(E){return Math.atan2(-E.y,Math.sqrt(E.x*E.x+E.z*E.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.vertices,e.indices,e.radius,e.detail)}};var Ja=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){He("Curve: .getPoint() not implemented.")}getPointAt(e,t){let i=this.getUtoTmapping(e);return this.getPoint(i,t)}getPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPoint(i/e));return t}getSpacedPoints(e=5){let t=[];for(let i=0;i<=e;i++)t.push(this.getPointAt(i/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],i,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)i=this.getPoint(o/e),r+=i.distanceTo(s),t.push(r),s=i;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let i=this.getLengths(),s=0,r=i.length,o;t?o=t:o=e*i[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=i[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,i[s]===o)return s/(r-1);let h=i[s],d=i[s+1]-h,f=(o-h)/d;return(s+f)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new ge:new P);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let i=this.getUtoTmapping(e);return this.getTangent(i,t)}computeFrenetFrames(e,t=!1){let i=new P,s=[],r=[],o=[],a=new P,l=new nt;for(let f=0;f<=e;f++){let _=f/e;s[f]=this.getTangentAt(_,new P)}r[0]=new P,o[0]=new P;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),d<=c&&i.set(0,0,1),a.crossVectors(s[0],i).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(s[f-1],s[f]),a.length()>Number.EPSILON){a.normalize();let _=Math.acos($e(s[f-1].dot(s[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,_))}o[f].crossVectors(s[f],r[f])}if(t===!0){let f=Math.acos($e(r[0].dot(r[e]),-1,1));f/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let _=1;_<=e;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],f*_)),o[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function b_(n,e){let t=1-n;return t*t*e}function A_(n,e){return 2*(1-n)*n*e}function R_(n,e){return n*n*e}function eu(n,e,t,i){return b_(n,e)+A_(n,t)+R_(n,i)}var jr=class extends Ja{constructor(e=new P,t=new P,i=new P){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=i}getPoint(e,t=new P){let i=t,s=this.v0,r=this.v1,o=this.v2;return i.set(eu(e,s.x,r.x,o.x),eu(e,s.y,r.y,o.y),eu(e,s.z,r.z,o.z)),i}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}};var us=class n extends $a{constructor(e=1,t=0){let i=(1+Math.sqrt(5))/2,s=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new n(e.radius,e.detail)}};var rn=class n extends Wt{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,h=l+1,u=e/a,d=t/l,f=[],_=[],y=[],m=[];for(let p=0;p<h;p++){let E=p*d-o;for(let A=0;A<c;A++){let M=A*u-r;_.push(M,-E,0),y.push(0,0,1),m.push(A/a),m.push(1-p/l)}}for(let p=0;p<l;p++)for(let E=0;E<a;E++){let A=E+c*p,M=E+c*(p+1),R=E+1+c*(p+1),T=E+1+c*p;f.push(A,M,T),f.push(M,R,T)}this.setIndex(f),this.setAttribute("position",new ct(_,3)),this.setAttribute("normal",new ct(y,3)),this.setAttribute("uv",new ct(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}},Ei=class n extends Wt{constructor(e=.5,t=1,i=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:i,phiSegments:s,thetaStart:r,thetaLength:o},i=Math.max(3,i),s=Math.max(1,s);let a=[],l=[],c=[],h=[],u=e,d=(t-e)/s,f=new P,_=new ge;for(let y=0;y<=s;y++){for(let m=0;m<=i;m++){let p=r+m/i*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),_.x=(f.x/t+1)/2,_.y=(f.y/t+1)/2,h.push(_.x,_.y)}u+=d}for(let y=0;y<s;y++){let m=y*(i+1);for(let p=0;p<i;p++){let E=p+m,A=E,M=E+i+1,R=E+i+2,T=E+1;a.push(A,M,T),a.push(M,R,T)}}this.setIndex(a),this.setAttribute("position",new ct(l,3)),this.setAttribute("normal",new ct(c,3)),this.setAttribute("uv",new ct(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var yi=class n extends Wt{constructor(e=1,t=32,i=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:i,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new P,d=new P,f=[],_=[],y=[],m=[];for(let p=0;p<=i;p++){let E=[],A=p/i,M=o+A*a,R=e*Math.cos(M),T=Math.sqrt(e*e-R*R),g=0;p===0&&o===0?g=.5/t:p===i&&l===Math.PI&&(g=-.5/t);for(let v=0;v<=t;v++){let L=v/t,w=s+L*r;u.x=-T*Math.cos(w),u.y=R,u.z=T*Math.sin(w),_.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),m.push(L+g,1-A),E.push(c++)}h.push(E)}for(let p=0;p<i;p++)for(let E=0;E<t;E++){let A=h[p][E+1],M=h[p][E],R=h[p+1][E],T=h[p+1][E+1];(p!==0||o>0)&&f.push(A,M,T),(p!==i-1||l<Math.PI)&&f.push(M,R,T)}this.setIndex(f),this.setAttribute("position",new ct(_,3)),this.setAttribute("normal",new ct(y,3)),this.setAttribute("uv",new ct(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var lr=class n extends Wt{constructor(e=1,t=.4,i=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:i,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},i=Math.floor(i),s=Math.floor(s);let l=[],c=[],h=[],u=[],d=new P,f=new P,_=new P;for(let y=0;y<=i;y++){let m=o+y/i*a;for(let p=0;p<=s;p++){let E=p/s*r;f.x=(e+t*Math.cos(m))*Math.cos(E),f.y=(e+t*Math.cos(m))*Math.sin(E),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(E),d.y=e*Math.sin(E),_.subVectors(f,d).normalize(),h.push(_.x,_.y,_.z),u.push(p/s),u.push(y/i)}}for(let y=1;y<=i;y++)for(let m=1;m<=s;m++){let p=(s+1)*y+m-1,E=(s+1)*(y-1)+m-1,A=(s+1)*(y-1)+m,M=(s+1)*y+m;l.push(p,E,M),l.push(E,A,M)}this.setIndex(l),this.setAttribute("position",new ct(c,3)),this.setAttribute("normal",new ct(h,3)),this.setAttribute("uv",new ct(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};function Ss(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if(dp(s))s.isRenderTargetTexture?(He("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if(dp(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function on(n){let e={};for(let t=0;t<n.length;t++){let i=Ss(n[t]);for(let s in i)e[s]=i[s]}return e}function dp(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function w_(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Pu(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:tt.workingColorSpace}var bi={clone:Ss,merge:on},C_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,I_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Xt=class extends ni{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=C_,this.fragmentShader=I_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ss(e.uniforms),this.uniformsGroups=w_(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new Ae().setHex(s.value);break;case"v2":this.uniforms[i].value=new ge().fromArray(s.value);break;case"v3":this.uniforms[i].value=new P().fromArray(s.value);break;case"v4":this.uniforms[i].value=new xt().fromArray(s.value);break;case"m3":this.uniforms[i].value=new Ke().fromArray(s.value);break;case"m4":this.uniforms[i].value=new nt().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},cr=class extends Xt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},It=class extends ni{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ae(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};var Qr=class extends ni{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ae(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ae(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=vo,this.normalScale=new ge(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ei,this.combine=ul,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ja=class extends ni{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Xp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Qa=class extends ni{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Xs(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function Oa(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var Ui=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},el=class extends Ui{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:iu,endingEnd:iu}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case su:r=e,a=2*t-i;break;case ru:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case su:o=e,l=2*i-t;break;case ru:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,_=(i-t)/(s-t),y=_*_,m=y*_,p=-d*m+2*d*y-d*_,E=(1+d)*m+(-1.5-2*d)*y+(-.5+d)*_+1,A=(-1-f)*m+(1.5+f)*y+.5*_,M=f*m-f*y;for(let R=0;R!==a;++R)r[R]=p*o[h+R]+E*o[c+R]+A*o[l+R]+M*o[u+R];return r}},tl=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(i-t)/(s-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},nl=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},il=class extends Ui{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let _=(i-t)/(s-t),y=1-_;for(let m=0;m!==a;++m)r[m]=o[c+m]*y+o[l+m]*_;return r}let d=a*2,f=e-1;for(let _=0;_!==a;++_){let y=o[c+_],m=o[l+_],p=f*d+_*2,E=u[p],A=u[p+1],M=e*d+_*2,R=h[M],T=h[M+1],g=P_(i,t,E,R,s);r[_]=rm(g,y,A,T,m)}return r}};function rm(n,e,t,i,s){let r=1-n;return r*r*r*e+3*r*r*n*t+3*r*n*n*i+n*n*n*s}function O_(n,e,t,i,s){let r=1-n;return 3*r*r*(t-e)+6*r*n*(i-t)+3*n*n*(s-i)}function P_(n,e,t,i,s){let r=(n-e)/(s-e);for(let o=0;o<8;o++){let a=rm(r,e,t,i,s)-n;if(Math.abs(a)<1e-10)break;let l=O_(r,e,t,i,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var An=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Xs(t,this.TimeBufferType),this.values=Xs(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:Xs(e.times,Array),values:Xs(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s),Oa(e.settings)&&(i.settings={inTangents:Xs(e.settings.inTangents,Array),outTangents:Xs(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new nl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new tl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new el(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new il(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Gr:t=this.InterpolantFactoryMethodDiscrete;break;case Xa:t=this.InterpolantFactoryMethodLinear;break;case Ua:t=this.InterpolantFactoryMethodSmooth;break;case nu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return He("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Gr;case this.InterpolantFactoryMethodLinear:return Xa;case this.InterpolantFactoryMethodSmooth:return Ua;case this.InterpolantFactoryMethodBezier:return nu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e;Oa(this.settings)&&(fp(this.settings.inTangents,e),fp(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e;Oa(this.settings)&&(pp(this.settings.inTangents,e),pp(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Be("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Be("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Be("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Be("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Vg(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Be("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===Ua,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*i,d=u-i,f=u+i;for(let _=0;_!==i;++_){let y=t[u+_];if(y!==t[d+_]||y!==t[f+_]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*i,d=o*i;for(let f=0;f!==i;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,Oa(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function fp(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function pp(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}An.prototype.ValueTypeName="";An.prototype.TimeBufferType=Float32Array;An.prototype.ValueBufferType=Float32Array;An.prototype.DefaultInterpolation=Xa;var Di=class extends An{constructor(e,t,i){super(e,t,i)}};Di.prototype.ValueTypeName="bool";Di.prototype.ValueBufferType=Array;Di.prototype.DefaultInterpolation=Gr;Di.prototype.InterpolantFactoryMethodLinear=void 0;Di.prototype.InterpolantFactoryMethodSmooth=void 0;var sl=class extends An{constructor(e,t,i,s){super(e,t,i,s)}};sl.prototype.ValueTypeName="color";var rl=class extends An{constructor(e,t,i,s){super(e,t,i,s)}};rl.prototype.ValueTypeName="number";var ol=class extends Ui{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)bn.slerpFlat(r,0,o,c-a,o,c,l);return r}},eo=class extends An{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new ol(this.times,this.values,this.getValueSize(),e)}};eo.prototype.ValueTypeName="quaternion";eo.prototype.InterpolantFactoryMethodSmooth=void 0;var Fi=class extends An{constructor(e,t,i){super(e,t,i)}};Fi.prototype.ValueTypeName="string";Fi.prototype.ValueBufferType=Array;Fi.prototype.DefaultInterpolation=Gr;Fi.prototype.InterpolantFactoryMethodLinear=void 0;Fi.prototype.InterpolantFactoryMethodSmooth=void 0;var al=class extends An{constructor(e,t,i,s){super(e,t,i,s)}};al.prototype.ValueTypeName="vector";var ll=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],_=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},om=new ll,cl=class{constructor(e){this.manager=e!==void 0?e:om,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};cl.DEFAULT_MATERIAL_NAME="__DEFAULT";var hr=class extends qt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ae(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},to=class extends hr{constructor(e,t,i){super(e,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ae(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},tu=new nt,mp=new P,gp=new P,no=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ge(512,512),this.mapType=mn,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Li,this._frameExtents=new ge(1,1),this._viewportCount=1,this._viewports=[new xt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;mp.setFromMatrixPosition(e.matrixWorld),t.position.copy(mp),gp.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(gp),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,i,s){tu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),i.setFromProjectionMatrix(tu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;e.coordinateSystem===Js||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(tu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Pa=new P,Na=new bn,$n=new P,io=class extends qt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=Cn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Pa,Na,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Pa,Na,$n.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){let s=super.updateWorldMatrix(e,t,i);return this.matrixWorld.decompose(Pa,Na,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Pa,Na,$n.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},Oi=new P,_p=new ge,xp=new ge,nn=class extends io{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Qs*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(kr*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Qs*2*Math.atan(Math.tan(kr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Oi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z),Oi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Oi.x,Oi.y).multiplyScalar(-e/Oi.z)}getViewSize(e,t){return this.getViewBounds(e,_p,xp),t.subVectors(xp,_p)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(kr*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var ou=class extends no{constructor(){super(new nn(90,1,.5,500)),this.isPointLightShadow=!0}},ki=class extends hr{constructor(e,t,i=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=s,this.shadow=new ou}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},vi=class extends io{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},au=class extends no{constructor(){super(new vi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},so=class extends hr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(qt.DEFAULT_UP),this.updateMatrix(),this.target=new qt,this.shadow=new au}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ks=-90,qs=1,ur=class extends qt{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new nn(Ks,qs,e,t);s.layers=this.layers,this.add(s);let r=new nn(Ks,qs,e,t);r.layers=this.layers,this.add(r);let o=new nn(Ks,qs,e,t);o.layers=this.layers,this.add(o);let a=new nn(Ks,qs,e,t);a.layers=this.layers,this.add(a);let l=new nn(Ks,qs,e,t);l.layers=this.layers,this.add(l);let c=new nn(Ks,qs,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Cn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Js)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;e.isWebGLRenderer===!0?m=e.state.buffers.depth.getReversed():m=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=y,e.setRenderTarget(i,5,s),m&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=_,i.texture.needsPMREMUpdate=!0}},hl=class extends nn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ds=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=N_.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function N_(){this._document.hidden===!1&&this.reset()}var Nu="\\[\\]\\.:\\/",L_=new RegExp("["+Nu+"]","g"),Lu="[^"+Nu+"]",U_="[^"+Nu.replace("\\.","")+"]",D_=/((?:WC+[\/:])*)/.source.replace("WC",Lu),F_=/(WCOD+)?/.source.replace("WCOD",U_),k_=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Lu),B_=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Lu),G_=new RegExp("^"+D_+F_+k_+B_+"$"),H_=["material","materials","bones","map"],La=["__proto__","constructor","prototype"],lu=class{constructor(e,t,i){let s=i||vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},vt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(L_,"")}static parseTrackName(e){let t=G_.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);H_.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){He("PropertyBinding: No target node found for track: "+this.path+".");return}if(La.includes(i)||La.includes(t.objectIndex)||La.includes(s)||La.includes(r)){Be("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Be("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Be("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Be("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Be("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Be("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Be("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Be("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Be("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}if(o[r]===void 0){Be("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",e);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};vt.Composite=lu;vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};vt.prototype.GetterByBindingType=[vt.prototype._getValue_direct,vt.prototype._getValue_array,vt.prototype._getValue_arrayElement,vt.prototype._getValue_toArray];vt.prototype.SetterByBindingTypeAndVersioning=[[vt.prototype._setValue_direct,vt.prototype._setValue_direct_setNeedsUpdate,vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_array,vt.prototype._setValue_array_setNeedsUpdate,vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_arrayElement,vt.prototype._setValue_arrayElement_setNeedsUpdate,vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[vt.prototype._setValue_fromArray,vt.prototype._setValue_fromArray_setNeedsUpdate,vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var ZO=new Float32Array(1);var Sp=new nt,ro=class{constructor(e,t,i=0,s=1/0){this.ray=new cs(e,t),this.near=i,this.far=s,this.camera=null,this.layers=new tr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Be("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Sp.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Sp),this}intersectObject(e,t=!0,i=[]){return cu(e,this,i,t),i.sort(Ep),i}intersectObjects(e,t=!0,i=[]){for(let s=0,r=e.length;s<r;s++)cu(e[s],this,i,t);return i.sort(Ep),i}};function Ep(n,e){return n.distance-e.distance}function cu(n,e,t,i){let s=!0;if(n.layers.test(e.layers)&&n.raycast(e,t)===!1&&(s=!1),s===!0&&i===!0){let r=n.children;for(let o=0,a=r.length;o<a;o++)cu(r[o],e,t,!0)}}var Bi=class{constructor(e=1,t=0,i=0){this.radius=e,this.phi=t,this.theta=i}set(e,t,i){return this.radius=e,this.phi=t,this.theta=i,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=$e(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,i){return this.radius=Math.sqrt(e*e+t*t+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,i),this.phi=Math.acos($e(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var hu=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};var oo=class extends Gn{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Uu(n,e,t,i){let s=z_(i);switch(t){case vu:return n*e;case gl:return n*e/s.components*s.byteLength;case _l:return n*e/s.components*s.byteLength;case Wi:return n*e*2/s.components*s.byteLength;case xl:return n*e*2/s.components*s.byteLength;case Tu:return n*e*3/s.components*s.byteLength;case zn:return n*e*4/s.components*s.byteLength;case Sl:return n*e*4/s.components*s.byteLength;case go:case _o:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case xo:case So:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case yl:case Tl:return Math.max(n,16)*Math.max(e,8)/4;case El:case vl:return Math.max(n,8)*Math.max(e,8)/2;case Ml:case bl:case Rl:case wl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Al:case Eo:case Cl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Il:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Ol:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Pl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case Nl:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case Ll:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Ul:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Dl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case Fl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case kl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Bl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Gl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Hl:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case zl:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Vl:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case Wl:case Xl:case Kl:return Math.ceil(n/4)*Math.ceil(e/4)*16;case ql:case Yl:return Math.ceil(n/4)*Math.ceil(e/4)*8;case yo:case Zl:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function z_(n){switch(n){case mn:case xu:return{byteLength:1,components:1};case pr:case Su:case kt:return{byteLength:2,components:1};case pl:case ml:return{byteLength:2,components:4};case Hn:case fl:case pn:return{byteLength:4,components:1};case Eu:case yu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?He("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function wm(){let n=null,e=!1,t=null,i=null;function s(r,o){i=n.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function q_(n){let e=new WeakMap;function t(l,c){let h=l.array,u=l.usage,d=h.byteLength,f=n.createBuffer();n.bindBuffer(c,f),n.bufferData(c,h,u),l.onUploadCallback();let _;if(h instanceof Float32Array)_=n.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)_=n.HALF_FLOAT;else if(h instanceof Uint16Array)_=n.UNSIGNED_SHORT;else if(h instanceof Int16Array)_=n.SHORT;else if(h instanceof Uint32Array)_=n.UNSIGNED_INT;else if(h instanceof Int32Array)_=n.INT;else if(h instanceof Int8Array)_=n.BYTE;else if(h instanceof Uint8Array)_=n.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)_=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:f,type:_,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let u=c.array,d=c.updateRanges;if(n.bindBuffer(h,l),d.length===0)n.bufferSubData(h,0,u);else{d.sort(s);let f=0;for(let _=1;_<d.length;_++){let y=d[f],m=d[_];m.start<=y.start+y.count+1?y.count=Math.max(y.count,m.start+m.count-y.start):(++f,d[f]=m)}d.length=f+1;for(let _=0,y=d.length;_<y;_++){let m=d[_];n.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),e.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=e.get(l);c&&(n.deleteBuffer(c.buffer),e.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=e.get(l);(!u||u.version<l.version)&&e.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=e.get(l);if(h===void 0)e.set(l,t(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var Y_=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Z_=`#ifdef USE_ALPHAHASH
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
#endif`,$_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,J_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,j_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Q_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ex=`#ifdef USE_AOMAP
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
#endif`,tx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,nx=`#ifdef USE_BATCHING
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
#endif`,ix=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,sx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,rx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ox=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,ax=`#ifdef USE_IRIDESCENCE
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
#endif`,lx=`#ifdef USE_BUMPMAP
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
#endif`,cx=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,hx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,ux=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,dx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,fx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,px=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,mx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,gx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,_x=`#define PI 3.141592653589793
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
} // validated`,xx=`vec3 transformedNormal = objectNormal;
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
#endif`,Sx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ex=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,vx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Tx="gl_FragColor = linearToOutputTexel( gl_FragColor );",Mx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,bx=`#ifdef USE_ENVMAP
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
#endif`,Ax=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Rx=`#ifdef USE_ENVMAP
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
#endif`,wx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Cx=`#ifdef USE_ENVMAP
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
#endif`,Ix=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ox=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Px=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Nx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Lx=`#ifdef USE_GRADIENTMAP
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
}`,Ux=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Dx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,kx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,Bx=`#ifdef USE_ANISOTROPY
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
#endif`,Gx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Hx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,zx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Wx=`PhysicalMaterial material;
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
#endif`,Xx=`uniform sampler2D dfgLUT;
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
}`,Kx=`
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
#endif`,qx=`#if defined( RE_IndirectDiffuse )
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
#endif`,Yx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zx=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,$x=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Jx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,eS=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,tS=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,nS=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,iS=`#if defined( USE_POINTS_UV )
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
#endif`,sS=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,rS=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,oS=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,aS=`#if defined( USE_MORPHCOLORS )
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
#endif`,lS=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,cS=`#ifdef USE_MORPHTARGETS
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
#endif`,hS=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,uS=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,dS=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,fS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pS=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,mS=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,gS=`#ifdef USE_NORMALMAP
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
#endif`,_S=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,xS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,SS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ES=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,vS=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,TS=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,MS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,bS=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,AS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,RS=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,CS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,IS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,OS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,PS=`float getShadowMask() {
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
}`,NS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,LS=`#ifdef USE_SKINNING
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
#endif`,US=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,DS=`#ifdef USE_SKINNING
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
#endif`,FS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,kS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,BS=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,GS=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,HS=`#ifdef USE_TRANSMISSION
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
#endif`,zS=`#ifdef USE_TRANSMISSION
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
#endif`,VS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,WS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,XS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,KS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,YS=`uniform sampler2D t2D;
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
}`,ZS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$S=`uniform float backgroundBlurriness;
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
}`,JS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jS=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,QS=`#include <common>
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
}`,eE=`#if DEPTH_PACKING == 3200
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
}`,tE=`#define DISTANCE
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
}`,nE=`#define DISTANCE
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
}`,iE=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sE=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rE=`uniform float scale;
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
}`,oE=`uniform vec3 diffuse;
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
}`,aE=`#include <common>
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
}`,lE=`uniform vec3 diffuse;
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
}`,cE=`#define LAMBERT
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
}`,hE=`#define LAMBERT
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
}`,uE=`#define MATCAP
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
}`,dE=`#define MATCAP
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
}`,fE=`#define NORMAL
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
}`,pE=`#define NORMAL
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
}`,mE=`#define PHONG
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
}`,gE=`#define PHONG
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
}`,_E=`#define STANDARD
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
}`,xE=`#define STANDARD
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
}`,SE=`#define TOON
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
}`,EE=`#define TOON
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
}`,yE=`uniform float size;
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
}`,vE=`uniform vec3 diffuse;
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
}`,TE=`#include <common>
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
}`,ME=`uniform vec3 color;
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
}`,bE=`uniform float rotation;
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
}`,AE=`uniform vec3 diffuse;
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
}`,Qe={alphahash_fragment:Y_,alphahash_pars_fragment:Z_,alphamap_fragment:$_,alphamap_pars_fragment:J_,alphatest_fragment:j_,alphatest_pars_fragment:Q_,aomap_fragment:ex,aomap_pars_fragment:tx,batching_pars_vertex:nx,batching_vertex:ix,begin_vertex:sx,beginnormal_vertex:rx,bsdfs:ox,iridescence_fragment:ax,bumpmap_pars_fragment:lx,clipping_planes_fragment:cx,clipping_planes_pars_fragment:hx,clipping_planes_pars_vertex:ux,clipping_planes_vertex:dx,color_fragment:fx,color_pars_fragment:px,color_pars_vertex:mx,color_vertex:gx,common:_x,defaultnormal_vertex:xx,displacementmap_pars_vertex:Sx,displacementmap_vertex:Ex,emissivemap_fragment:yx,emissivemap_pars_fragment:vx,colorspace_fragment:Tx,colorspace_pars_fragment:Mx,envmap_fragment:bx,envmap_common_pars_fragment:Ax,envmap_pars_fragment:Rx,envmap_pars_vertex:wx,envmap_physical_pars_fragment:Bx,envmap_vertex:Cx,fog_vertex:Ix,fog_pars_vertex:Ox,fog_fragment:Px,fog_pars_fragment:Nx,gradientmap_pars_fragment:Lx,lightmap_pars_fragment:Ux,lights_lambert_fragment:Dx,lights_lambert_pars_fragment:Fx,lights_pars_begin:kx,lights_toon_fragment:Gx,lights_toon_pars_fragment:Hx,lights_phong_fragment:zx,lights_phong_pars_fragment:Vx,lights_physical_fragment:Wx,lights_physical_pars_fragment:Xx,lights_fragment_begin:Kx,lights_fragment_maps:qx,lights_fragment_end:Yx,lightprobes_pars_fragment:Zx,logdepthbuf_fragment:$x,logdepthbuf_pars_fragment:Jx,logdepthbuf_pars_vertex:jx,logdepthbuf_vertex:Qx,map_fragment:eS,map_pars_fragment:tS,map_particle_fragment:nS,map_particle_pars_fragment:iS,metalnessmap_fragment:sS,metalnessmap_pars_fragment:rS,morphinstance_vertex:oS,morphcolor_vertex:aS,morphnormal_vertex:lS,morphtarget_pars_vertex:cS,morphtarget_vertex:hS,normal_fragment_begin:uS,normal_fragment_maps:dS,normal_pars_fragment:fS,normal_pars_vertex:pS,normal_vertex:mS,normalmap_pars_fragment:gS,clearcoat_normal_fragment_begin:_S,clearcoat_normal_fragment_maps:xS,clearcoat_pars_fragment:SS,iridescence_pars_fragment:ES,opaque_fragment:yS,packing:vS,premultiplied_alpha_fragment:TS,project_vertex:MS,dithering_fragment:bS,dithering_pars_fragment:AS,roughnessmap_fragment:RS,roughnessmap_pars_fragment:wS,shadowmap_pars_fragment:CS,shadowmap_pars_vertex:IS,shadowmap_vertex:OS,shadowmask_pars_fragment:PS,skinbase_vertex:NS,skinning_pars_vertex:LS,skinning_vertex:US,skinnormal_vertex:DS,specularmap_fragment:FS,specularmap_pars_fragment:kS,tonemapping_fragment:BS,tonemapping_pars_fragment:GS,transmission_fragment:HS,transmission_pars_fragment:zS,uv_pars_fragment:VS,uv_pars_vertex:WS,uv_vertex:XS,worldpos_vertex:KS,background_vert:qS,background_frag:YS,backgroundCube_vert:ZS,backgroundCube_frag:$S,cube_vert:JS,cube_frag:jS,depth_vert:QS,depth_frag:eE,distance_vert:tE,distance_frag:nE,equirect_vert:iE,equirect_frag:sE,linedashed_vert:rE,linedashed_frag:oE,meshbasic_vert:aE,meshbasic_frag:lE,meshlambert_vert:cE,meshlambert_frag:hE,meshmatcap_vert:uE,meshmatcap_frag:dE,meshnormal_vert:fE,meshnormal_frag:pE,meshphong_vert:mE,meshphong_frag:gE,meshphysical_vert:_E,meshphysical_frag:xE,meshtoon_vert:SE,meshtoon_frag:EE,points_vert:yE,points_frag:vE,shadow_vert:TE,shadow_frag:ME,sprite_vert:bE,sprite_frag:AE},Ao=class extends Pt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new Yr(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Dt(5,5,5),r=new Xt({name:"CubemapFromEquirect",uniforms:Ss(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Yt,blending:Ti});r.uniforms.tEquirect.value=t;let o=new Le(s,r),a=t.minFilter;return t.minFilter===_s&&(t.minFilter=dn),new ur(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}},Ql=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new ur(1,10,null),this._boxMesh=new Le(new Dt(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let i;return e.mapping===Mi||e.mapping===Vi?(this._cubemapMaterial===null&&(this._cubemapMaterial=lm(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=am(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=e,this.render(t,0,i),t}render(e,t,i){let s=this._boxMesh,r=this._cubeCamera;s.material=i,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=lm(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=am(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ec(n,e,t){return new Ao(n,{minFilter:_s,generateMipmaps:e,type:kt,colorSpace:Hr,depthBuffer:t})}function _r(n,e,t){return new Xt({name:n,uniforms:e,vertexShader:Qe.cube_vert,fragmentShader:t,side:Yt,blending:Ti,depthTest:!1,depthWrite:!1})}function am(n){return _r(n+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function lm(n){return _r(n+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var RE=256,cm=256,wE=512,ku=class{constructor(e){this._cubeMapGenerator=new Ql(e,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,i=null){let s=t*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,o=Math.min(Math.max(To(6/r),16),RE),a=Math.min(2*o,cm),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=ec(o,!1,!1),i.texture.minFilter=dn);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=CE());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,s=e.mapping===Mi||e.mapping===Vi?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(To(s),cm),wE);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ec(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function CE(){return _r("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Te={common:{diffuse:{value:new Ae(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ke}},envmap:{envMap:{value:null},envMapRotation:{value:new Ke},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ke}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ke}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ke},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ke},normalScale:{value:new ge(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ke},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ke}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ke}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ke}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ae(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ae(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0},uvTransform:{value:new Ke}},sprite:{diffuse:{value:new Ae(16777215)},opacity:{value:1},center:{value:new ge(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ke},alphaMap:{value:null},alphaMapTransform:{value:new Ke},alphaTest:{value:0}}},ai={basic:{uniforms:on([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.fog]),vertexShader:Qe.meshbasic_vert,fragmentShader:Qe.meshbasic_frag},lambert:{uniforms:on([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)},envMapIntensity:{value:1}}]),vertexShader:Qe.meshlambert_vert,fragmentShader:Qe.meshlambert_frag},phong:{uniforms:on([Te.common,Te.specularmap,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)},specular:{value:new Ae(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphong_vert,fragmentShader:Qe.meshphong_frag},standard:{uniforms:on([Te.common,Te.envmap,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.roughnessmap,Te.metalnessmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag},toon:{uniforms:on([Te.common,Te.aomap,Te.lightmap,Te.emissivemap,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.gradientmap,Te.fog,Te.lights,{emissive:{value:new Ae(0)}}]),vertexShader:Qe.meshtoon_vert,fragmentShader:Qe.meshtoon_frag},matcap:{uniforms:on([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,Te.fog,{matcap:{value:null}}]),vertexShader:Qe.meshmatcap_vert,fragmentShader:Qe.meshmatcap_frag},points:{uniforms:on([Te.points,Te.fog]),vertexShader:Qe.points_vert,fragmentShader:Qe.points_frag},dashed:{uniforms:on([Te.common,Te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Qe.linedashed_vert,fragmentShader:Qe.linedashed_frag},depth:{uniforms:on([Te.common,Te.displacementmap]),vertexShader:Qe.depth_vert,fragmentShader:Qe.depth_frag},normal:{uniforms:on([Te.common,Te.bumpmap,Te.normalmap,Te.displacementmap,{opacity:{value:1}}]),vertexShader:Qe.meshnormal_vert,fragmentShader:Qe.meshnormal_frag},sprite:{uniforms:on([Te.sprite,Te.fog]),vertexShader:Qe.sprite_vert,fragmentShader:Qe.sprite_frag},background:{uniforms:{uvTransform:{value:new Ke},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Qe.background_vert,fragmentShader:Qe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ke}},vertexShader:Qe.backgroundCube_vert,fragmentShader:Qe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Qe.cube_vert,fragmentShader:Qe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Qe.equirect_vert,fragmentShader:Qe.equirect_frag},distance:{uniforms:on([Te.common,Te.displacementmap,{referencePosition:{value:new P},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Qe.distance_vert,fragmentShader:Qe.distance_frag},shadow:{uniforms:on([Te.lights,Te.fog,{color:{value:new Ae(0)},opacity:{value:1}}]),vertexShader:Qe.shadow_vert,fragmentShader:Qe.shadow_frag}};ai.physical={uniforms:on([ai.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ke},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ke},clearcoatNormalScale:{value:new ge(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ke},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ke},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ke},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ke},sheen:{value:0},sheenColor:{value:new Ae(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ke},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ke},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ke},transmissionSamplerSize:{value:new ge},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ke},attenuationDistance:{value:0},attenuationColor:{value:new Ae(0)},specularColor:{value:new Ae(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ke},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ke},anisotropyVector:{value:new ge},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ke}}]),vertexShader:Qe.meshphysical_vert,fragmentShader:Qe.meshphysical_frag};var Jl={r:0,b:0,g:0},IE=new nt,Cm=new Ke;Cm.set(-1,0,0,0,1,0,0,0,1);function OE(n,e,t,i,s,r){let o=new Ae(0),a=s===!0?0:1,l,c,h=null,u=0,d=null,f=new WeakMap,_=null;function y(R){let T=R.isScene===!0?R.background:null;if(T&&T.isTexture){let g=T.mapping;(g===Mi||g===Vi||g===po||g===mo)&&R.backgroundBlurriness>0&&T.isPMREMTexture===!1?T=m(R):T=e.get(T)}return T}function m(R){let T=R.background,g=f.get(R);g===void 0&&(g={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){g.texture.removeEventListener("dispose",g.onTextureDispose),g.texture=null,g.renderTarget.dispose(),g.renderTarget=null}},f.set(R,g));let v=R.backgroundBlurriness;if(g.texture!==T||g.version!==T.pmremVersion||g.blurriness!==v){let L=T.image;if(!(L&&(T.isCubeTexture===!0?L.length===6&&L.includes(void 0)===!1:L.height>0)))return null;_===null&&(_=new ku(n)),g.renderTarget=_.fromTexture(T,v,g.renderTarget),g.texture!==T&&(g.texture!==null&&g.texture.removeEventListener("dispose",g.onTextureDispose),T.addEventListener("dispose",g.onTextureDispose),g.texture=T),g.version=T.pmremVersion,g.blurriness=v}return g.renderTarget.texture}function p(R){let T=!1,g=y(R);g===null?A(o,a):g&&g.isColor&&(A(g,1),T=!0);let v=n.xr.getEnvironmentBlendMode();v==="additive"?t.buffers.color.setClear(0,0,0,1,r):v==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||T)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function E(R,T){let g=y(T);g&&g.isCubeTexture?(c===void 0&&(c=new Le(new Dt(1,1,1),new Xt({name:"BackgroundCubeMaterial",uniforms:Ss(ai.backgroundCube.uniforms),vertexShader:ai.backgroundCube.vertexShader,fragmentShader:ai.backgroundCube.fragmentShader,side:Yt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(v,L,w){this.matrixWorld.copyPosition(w.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=g,c.material.uniforms.backgroundBlurriness.value=T.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(IE.makeRotationFromEuler(T.backgroundRotation)).transpose(),g.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Cm),c.material.toneMapped=tt.getTransfer(g.colorSpace)!==at,(h!==g||u!==g.version||d!==n.toneMapping)&&(c.material.needsUpdate=!0,h=g,u=g.version,d=n.toneMapping),c.layers.enableAll(),R.unshift(c,c.geometry,c.material,0,0,null)):g&&g.isTexture&&(l===void 0&&(l=new Le(new rn(2,2),new Xt({name:"BackgroundMaterial",uniforms:Ss(ai.background.uniforms),vertexShader:ai.background.vertexShader,fragmentShader:ai.background.fragmentShader,side:zi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=g,l.material.uniforms.backgroundIntensity.value=T.backgroundIntensity,l.material.toneMapped=tt.getTransfer(g.colorSpace)!==at,g.matrixAutoUpdate===!0&&g.updateMatrix(),l.material.uniforms.uvTransform.value.copy(g.matrix),(h!==g||u!==g.version||d!==n.toneMapping)&&(l.material.needsUpdate=!0,h=g,u=g.version,d=n.toneMapping),l.layers.enableAll(),R.unshift(l,l.geometry,l.material,0,0,null))}function A(R,T){R.getRGB(Jl,Pu(n)),t.buffers.color.setClear(Jl.r,Jl.g,Jl.b,T,r)}function M(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),f=new WeakMap,_!==null&&(_.dispose(),_=null)}return{getClearColor:function(){return o},setClearColor:function(R,T=1){o.set(R),a=T,A(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(R){a=R,A(o,a)},render:p,addToRenderList:E,dispose:M}}function PE(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=d(null),r=s,o=!1;function a(k,B,C,N,W){let J=!1,V=u(k,N,C,B);r!==V&&(r=V,c(r.object)),J=f(k,N,C,W),J&&_(k,N,C,W),W!==null&&e.update(W,n.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,M(k,B,C,N),W!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function l(){return n.createVertexArray()}function c(k){return n.bindVertexArray(k)}function h(k){return n.deleteVertexArray(k)}function u(k,B,C,N){let W=N.wireframe===!0,J=i[B.id];J===void 0&&(J={},i[B.id]=J);let V=k.isInstancedMesh===!0?k.id:0,ne=J[V];ne===void 0&&(ne={},J[V]=ne);let Y=ne[C.id];Y===void 0&&(Y={},ne[C.id]=Y);let Q=Y[W];return Q===void 0&&(Q=d(l()),Y[W]=Q),Q}function d(k){let B=[],C=[],N=[];for(let W=0;W<t;W++)B[W]=0,C[W]=0,N[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:B,enabledAttributes:C,attributeDivisors:N,object:k,attributes:{},index:null}}function f(k,B,C,N){let W=r.attributes,J=B.attributes,V=0,ne=C.getAttributes();for(let Y in ne)if(ne[Y].location>=0){let ye=W[Y],ae=J[Y];if(ae===void 0&&(Y==="instanceMatrix"&&k.instanceMatrix&&(ae=k.instanceMatrix),Y==="instanceColor"&&k.instanceColor&&(ae=k.instanceColor)),ye===void 0||ye.attribute!==ae||ae&&ye.data!==ae.data)return!0;V++}return r.attributesNum!==V||r.index!==N}function _(k,B,C,N){let W={},J=B.attributes,V=0,ne=C.getAttributes();for(let Y in ne)if(ne[Y].location>=0){let ye=J[Y];ye===void 0&&(Y==="instanceMatrix"&&k.instanceMatrix&&(ye=k.instanceMatrix),Y==="instanceColor"&&k.instanceColor&&(ye=k.instanceColor));let ae={};ae.attribute=ye,ye&&ye.data&&(ae.data=ye.data),W[Y]=ae,V++}r.attributes=W,r.attributesNum=V,r.index=N}function y(){let k=r.newAttributes;for(let B=0,C=k.length;B<C;B++)k[B]=0}function m(k){p(k,0)}function p(k,B){let C=r.newAttributes,N=r.enabledAttributes,W=r.attributeDivisors;C[k]=1,N[k]===0&&(n.enableVertexAttribArray(k),N[k]=1),W[k]!==B&&(n.vertexAttribDivisor(k,B),W[k]=B)}function E(){let k=r.newAttributes,B=r.enabledAttributes;for(let C=0,N=B.length;C<N;C++)B[C]!==k[C]&&(n.disableVertexAttribArray(C),B[C]=0)}function A(k,B,C,N,W,J,V){V===!0?n.vertexAttribIPointer(k,B,C,W,J):n.vertexAttribPointer(k,B,C,N,W,J)}function M(k,B,C,N){y();let W=N.attributes,J=C.getAttributes(),V=B.defaultAttributeValues;for(let ne in J){let Y=J[ne];if(Y.location>=0){let Q=W[ne];if(Q===void 0&&(ne==="instanceMatrix"&&k.instanceMatrix&&(Q=k.instanceMatrix),ne==="instanceColor"&&k.instanceColor&&(Q=k.instanceColor)),Q!==void 0){let ye=Q.normalized,ae=Q.itemSize,Je=e.get(Q);if(Je===void 0)continue;let K=Je.buffer,oe=Je.type,ce=Je.bytesPerElement,Ne=oe===n.INT||oe===n.UNSIGNED_INT||Q.gpuType===fl;if(Q.isInterleavedBufferAttribute){let xe=Q.data,Xe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,Mt=Q.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let Fe=0;Fe<Y.locationSize;Fe++)p(Y.location+Fe,xe.meshPerAttribute);k.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let Fe=0;Fe<Y.locationSize;Fe++)m(Y.location+Fe);n.bindBuffer(n.ARRAY_BUFFER,K);for(let Fe=0;Fe<Y.locationSize;Fe++)A(Y.location+Fe,ae/Y.locationSize,oe,ye,Xe*ce,(Mt+ae/Y.locationSize*Fe)*ce,Ne)}else{if(Q.isInstancedBufferAttribute){for(let xe=0;xe<Y.locationSize;xe++)p(Y.location+xe,Q.meshPerAttribute);k.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let xe=0;xe<Y.locationSize;xe++)m(Y.location+xe);n.bindBuffer(n.ARRAY_BUFFER,K);for(let xe=0;xe<Y.locationSize;xe++)A(Y.location+xe,ae/Y.locationSize,oe,ye,ae*ce,ae/Y.locationSize*xe*ce,Ne)}}else if(V!==void 0){let ye=V[ne];if(ye!==void 0)switch(ye.length){case 2:n.vertexAttrib2fv(Y.location,ye);break;case 3:n.vertexAttrib3fv(Y.location,ye);break;case 4:n.vertexAttrib4fv(Y.location,ye);break;default:n.vertexAttrib1fv(Y.location,ye)}}}}E()}function R(){L();for(let k in i){let B=i[k];for(let C in B){let N=B[C];for(let W in N){let J=N[W];for(let V in J)h(J[V].object),delete J[V];delete N[W]}}delete i[k]}}function T(k){if(i[k.id]===void 0)return;let B=i[k.id];for(let C in B){let N=B[C];for(let W in N){let J=N[W];for(let V in J)h(J[V].object),delete J[V];delete N[W]}}delete i[k.id]}function g(k){for(let B in i){let C=i[B];for(let N in C){let W=C[N];if(W[k.id]===void 0)continue;let J=W[k.id];for(let V in J)h(J[V].object),delete J[V];delete W[k.id]}}}function v(k){for(let B in i){let C=i[B],N=k.isInstancedMesh===!0?k.id:0,W=C[N];if(W!==void 0){for(let J in W){let V=W[J];for(let ne in V)h(V[ne].object),delete V[ne];delete W[J]}delete C[N],Object.keys(C).length===0&&delete i[B]}}}function L(){w(),o=!0,r!==s&&(r=s,c(r.object))}function w(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:L,resetDefaultState:w,dispose:R,releaseStatesOfGeometry:T,releaseStatesOfObject:v,releaseStatesOfProgram:g,initAttributes:y,enableAttribute:m,disableUnusedAttributes:E}}function NE(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,h){h!==0&&(n.drawArraysInstanced(i,l,c,h),t.update(c,i,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function LE(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let g=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(g){return!(g!==zn&&i.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(g){let v=g===kt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(g!==mn&&g!==pn&&!v&&i.convert(g)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(g){if(g==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(He("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&He("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&He("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),_=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),m=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),p=n.getParameter(n.MAX_VERTEX_ATTRIBS),E=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),A=n.getParameter(n.MAX_VARYING_VECTORS),M=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),R=n.getParameter(n.MAX_SAMPLES),T=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:E,maxVaryings:A,maxFragmentUniforms:M,maxSamples:R,samples:T}}function UE(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Mn,a=new Ke,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||i!==0||s;return s=d,i=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let _=u.clippingPlanes,y=u.clipIntersection,m=u.clipShadows,p=n.get(u);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{let E=r?0:i,A=E*4,M=p.clippingState||null;l.value=M,M=h(_,d,A,f);for(let R=0;R!==A;++R)M[R]=t[R];p.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=E}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function h(u,d,f,_){let y=u!==null?u.length:0,m=null;if(y!==0){if(m=l.value,_!==!0||m===null){let p=f+y*4,E=d.matrixWorldInverse;a.getNormalMatrix(E),(m===null||m.length<p)&&(m=new Float32Array(p));for(let A=0,M=f;A!==y;++A,M+=4)o.copy(u[A]).applyMatrix4(E,a),o.normal.toArray(m,M),m[M+3]=o.constant}l.value=m,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,m}}var hm=256,DE=3,FE=20,Im=256,Om=16,kE=3,BE=new P,GE=new Ae,gr=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Ql(e,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=BE}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,_=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(GE));let m=new ur(i,s,h);return m.position.copy(a),m.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=_,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(hm,To(e))}_fromTexture(e,t){e.mapping===Mi||e.mapping===Vi?this._setSize(e.image.length===0?hm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=ec(e,!1,!1),i=Math.log2(e)-DE;for(let s=0;s<=i;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=ec(t,!0,e)),this._sourceTarget}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=HE(),this._integrationMaterial=zE());let t=this._cubeSize,i=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Om);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-kE)r.roughness.value=a,this._cubeMapGenerator.render(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Im*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=l,this._cubeMapGenerator.render(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=VE());let i=this._blurMaterial,s=i.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(e,0,i),s.envMap.value=e.texture,this._cubeMapGenerator.render(r,0,i)}};function HE(){return _r("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Im}u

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
	`)}function zE(){return _r("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Om}},`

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
	`)}function VE(){return _r("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${FE}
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
	`)}function WE(n){let e=new WeakMap,t=new WeakMap,i=null;function s(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===po||f===mo)if(e.has(d)){let _=e.get(d).texture;return a(_,d.mapping)}else{let _=d.image;if(_&&_.height>0){let y=new Ao(_.height);return y.fromEquirectangularTexture(n,d),e.set(d,y),d.addEventListener("dispose",c),a(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,_=f===po||f===mo,y=f===Mi||f===Vi;if(_||y){let m=t.get(d),p=m!==void 0?m.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return i===null&&(i=new gr(n)),m=_?i.fromEquirectangular(d,m):i.fromCubemap(d,m),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),m.texture;if(m!==void 0)return m.texture;{let E=d.image;return _&&E&&E.height>0||y&&E&&l(E)?(i===null&&(i=new gr(n)),m=_?i.fromEquirectangular(d):i.fromCubemap(d),m.texture.pmremVersion=d.pmremVersion,t.set(d,m),d.addEventListener("dispose",h),m.texture):null}}}return d}function a(d,f){return f===po?d.mapping=Mi:f===mo&&(d.mapping=Vi),d}function l(d){let f=0,_=6;for(let y=0;y<_;y++)d[y]!==void 0&&f++;return f===_}function c(d){let f=d.target;f.removeEventListener("dispose",c);let _=e.get(f);_!==void 0&&(e.delete(f),_.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let _=t.get(f);_!==void 0&&(t.delete(f),_.dispose())}function u(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:u}}function XE(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&jn("WebGLRenderer: "+i+" extension not supported."),s}}}function KE(n,e,t,i){let s={},r=new WeakMap,o=new FinalizationRegistry(_=>delete s[_]);function a(_){l(_.target)}function l(_){_.index!==null&&e.remove(_.index);for(let m in _.attributes)e.remove(_.attributes[m]);_.removeEventListener("dispose",a),delete s[_.id],o.unregister(_);let y=r.get(_);y&&(e.remove(y),r.delete(_)),i.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function c(_,y){return s[y.id]!==void 0||(y.addEventListener("dispose",a),s[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function h(_){let y=_.attributes;for(let m in y)e.update(y[m],n.ARRAY_BUFFER)}function u(_){let y=_.index,m=_.attributes.position,p=0;if(m===void 0)return;let E=y!==null?y.count:m.count-1,A=m.count>=65535?rr:sr,M=new A(Math.ceil(E/3)*6,1),R=M.array;if(y!==null){let g=y.array;p=y.version;for(let v=0,L=0;v<E;v+=3){let w=g[v+0],k=g[v+1],B=g[v+2];R[L++]=w,R[L++]=k,R[L++]=k,R[L++]=B,R[L++]=B,R[L++]=w}}else{p=m.version;for(let g=0,v=0;g<E;g+=3){let L=g+0,w=g+1,k=g+2;R[v++]=L,R[v++]=w,R[v++]=w,R[v++]=k,R[v++]=k,R[v++]=L}}M.version=p;let T=r.get(_);T&&e.remove(T),r.set(_,M)}function d(_){let y=r.get(_);if(y){let m=_.index;m!==null&&y.version<m.version&&u(_)}else u(_);return r.get(_)}function f(){for(let _ in s){let y=s[_].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function qE(n,e,t){let i;function s(u){i=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){n.drawElements(i,d,r,u*o),t.update(d,i,1)}function c(u,d,f){f!==0&&(n.drawElementsInstanced(i,d,r,u*o,f),t.update(d,i,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,u,0,f);let y=0;for(let m=0;m<f;m++)y+=d[m];t.update(y,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function YE(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:Be("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function ZE(n,e,t){let i=new WeakMap,s=new xt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==u){let L=function(){g.dispose(),i.delete(a),a.removeEventListener("dispose",L)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,_=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,m=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],E=a.morphAttributes.color||[],A=0;f===!0&&(A=1),_===!0&&(A=2),y===!0&&(A=3);let M=a.attributes.position.count*A,R=1;M>e.maxTextureSize&&(R=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let T=new Float32Array(M*R*4*u),g=new Xr(T,M,R,u);g.type=pn,g.needsUpdate=!0;let v=A*4;for(let w=0;w<u;w++){let k=m[w],B=p[w],C=E[w],N=M*R*4*w;for(let W=0;W<k.count;W++){let J=W*v;f===!0&&(s.fromBufferAttribute(k,W),T[N+J+0]=s.x,T[N+J+1]=s.y,T[N+J+2]=s.z,T[N+J+3]=0),_===!0&&(s.fromBufferAttribute(B,W),T[N+J+4]=s.x,T[N+J+5]=s.y,T[N+J+6]=s.z,T[N+J+7]=0),y===!0&&(s.fromBufferAttribute(C,W),T[N+J+8]=s.x,T[N+J+9]=s.y,T[N+J+10]=s.z,T[N+J+11]=C.itemSize===4?s.w:1)}}d={count:u,texture:g,size:new ge(M,R)},i.set(a,d),a.addEventListener("dispose",L)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let _=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",_),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",d.size)}return{update:r}}function $E(n,e,t,i,s){let r=new WeakMap;function o(c){let h=s.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var JE={[ao]:"LINEAR_TONE_MAPPING",[lo]:"REINHARD_TONE_MAPPING",[co]:"CINEON_TONE_MAPPING",[gs]:"ACES_FILMIC_TONE_MAPPING",[uo]:"AGX_TONE_MAPPING",[fo]:"NEUTRAL_TONE_MAPPING",[ho]:"CUSTOM_TONE_MAPPING"};function jE(n,e,t,i,s,r){let o=new Pt(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Wt;h.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ct([0,2,0,0,2,0],2));let u=new cr({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Le(h,u),f=new vi(-1,1,1,-1,0,1),_=null,y=null,m=!1,p,E=null,A=[],M=!1,R=performance.now();this.setSize=function(T,g){o.setSize(T,g),a!==null&&a.setSize(T,g),l!==null&&l.setSize(T,g);for(let v=0;v<A.length;v++){let L=A[v];L.setSize&&L.setSize(T,g)}},this.setEffects=function(T){A=T,M=A.length>0&&A[0].isRenderPass===!0;let g=o.width,v=o.height;A.length>0&&a===null&&(a=new Pt(g,v,{type:kt,depthBuffer:!1,stencilBuffer:!1}),l=new Pt(g,v,{type:kt,depthBuffer:!1,stencilBuffer:!1}));let L=s===!0&&A.some(w=>w.needsDepthTexture===!0);L!==(o.depthTexture!==null)&&(L===!0&&c===null&&(c=new Si(g,v),r===!0&&(c.format=ri,c.type=xs)),o.dispose(),o.depthTexture=L?c:null,o.resolveDepthBuffer=L,o.storeMultisampledDepthBuffer=L);for(let w=0;w<A.length;w++){let k=A[w];k.setSize&&k.setSize(g,v),L&&k.needsDepthTexture===!0&&k.setDepthTexture&&k.setDepthTexture(c)}},this.begin=function(T,g){if(m||T.toneMapping===si&&A.length===0)return!1;if(E=g,g!==null){let v=g.width,L=g.height;(o.width!==v||o.height!==L)&&this.setSize(v,L)}return M===!1&&T.setRenderTarget(o),p=T.toneMapping,T.toneMapping=si,!0},this.hasRenderPass=function(){return M},this.end=function(T){T.toneMapping=p,m=!0;let g=performance.now(),v=(g-R)/1e3;R=g;let L=o,w=a;for(let k=0;k<A.length;k++){let B=A[k];B.enabled!==!1&&(B.render(T,w,L,v),B.needsSwap!==!1&&(L=w,w=w===a?l:a))}if(_!==T.outputColorSpace||y!==T.toneMapping){_=T.outputColorSpace,y=T.toneMapping,u.defines={},tt.getTransfer(_)===at&&(u.defines.SRGB_TRANSFER="");let k=JE[y];k&&(u.defines[k]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=L.texture,T.setRenderTarget(E),T.render(d,f),E=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Pm=new fn,Nm=new Si(1,1),Lm=new $r(1),Um=new Xr,Dm=new Ya,Fm=new Yr,um=[],dm=[],fm=new Float32Array(16),pm=new Float32Array(9),mm=new Float32Array(4);function xr(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=um[s];if(r===void 0&&(r=new Float32Array(s),um[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function Bt(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function Gt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function nc(n,e){let t=dm[e];t===void 0&&(t=new Int32Array(e),dm[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function QE(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function ey(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2fv(this.addr,e),Gt(t,e)}}function ty(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Bt(t,e))return;n.uniform3fv(this.addr,e),Gt(t,e)}}function ny(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4fv(this.addr,e),Gt(t,e)}}function iy(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),Gt(t,e)}else{if(Bt(t,i))return;mm.set(i),n.uniformMatrix2fv(this.addr,!1,mm),Gt(t,i)}}function sy(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),Gt(t,e)}else{if(Bt(t,i))return;pm.set(i),n.uniformMatrix3fv(this.addr,!1,pm),Gt(t,i)}}function ry(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(Bt(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),Gt(t,e)}else{if(Bt(t,i))return;fm.set(i),n.uniformMatrix4fv(this.addr,!1,fm),Gt(t,i)}}function oy(n,e){let t=this.cache;e=Number(e),t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function ay(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2iv(this.addr,e),Gt(t,e)}}function ly(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;n.uniform3iv(this.addr,e),Gt(t,e)}}function cy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4iv(this.addr,e),Gt(t,e)}}function hy(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function uy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Bt(t,e))return;n.uniform2uiv(this.addr,e),Gt(t,e)}}function dy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Bt(t,e))return;n.uniform3uiv(this.addr,e),Gt(t,e)}}function fy(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Bt(t,e))return;n.uniform4uiv(this.addr,e),Gt(t,e)}}function ic(n){return n.version===0&&(n.compareFunction=Au,n.needsUpdate=!0),n}function py(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?r=ic(Nm):r=Pm,t.setTexture2D(e||r,s)}function my(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||Dm,s)}function gy(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_CUBE_SHADOW?r=ic(Lm):r=Fm,t.setTextureCube(e||r,s)}function _y(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||Um,s)}function xy(n){switch(n){case 5126:return QE;case 35664:return ey;case 35665:return ty;case 35666:return ny;case 35674:return iy;case 35675:return sy;case 35676:return ry;case 5124:case 35670:return oy;case 35667:case 35671:return ay;case 35668:case 35672:return ly;case 35669:case 35673:return cy;case 5125:return hy;case 36294:return uy;case 36295:return dy;case 36296:return fy;case 35678:case 36198:case 36298:case 36306:case 35682:return py;case 35679:case 36299:case 36307:return my;case 35680:case 36300:case 36308:case 36293:return gy;case 36289:case 36303:case 36311:case 36292:return _y}}function Sy(n,e){n.uniform1fv(this.addr,e)}function Ey(n,e){let t=xr(e,this.size,2);n.uniform2fv(this.addr,t)}function yy(n,e){let t=xr(e,this.size,3);n.uniform3fv(this.addr,t)}function vy(n,e){let t=xr(e,this.size,4);n.uniform4fv(this.addr,t)}function Ty(n,e){let t=xr(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function My(n,e){let t=xr(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function by(n,e){let t=xr(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function Ay(n,e){n.uniform1iv(this.addr,e)}function Ry(n,e){n.uniform2iv(this.addr,e)}function wy(n,e){n.uniform3iv(this.addr,e)}function Cy(n,e){n.uniform4iv(this.addr,e)}function Iy(n,e){n.uniform1uiv(this.addr,e)}function Oy(n,e){n.uniform2uiv(this.addr,e)}function Py(n,e){n.uniform3uiv(this.addr,e)}function Ny(n,e){n.uniform4uiv(this.addr,e)}function Ly(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);Bt(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=ic(Nm):o=Pm;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function Uy(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);Bt(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Dm,r[o])}function Dy(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);Bt(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=ic(Lm):o=Fm;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function Fy(n,e,t){let i=this.cache,s=e.length,r=nc(t,s);Bt(i,r)||(n.uniform1iv(this.addr,r),Gt(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Um,r[o])}function ky(n){switch(n){case 5126:return Sy;case 35664:return Ey;case 35665:return yy;case 35666:return vy;case 35674:return Ty;case 35675:return My;case 35676:return by;case 5124:case 35670:return Ay;case 35667:case 35671:return Ry;case 35668:case 35672:return wy;case 35669:case 35673:return Cy;case 5125:return Iy;case 36294:return Oy;case 36295:return Py;case 36296:return Ny;case 35678:case 36198:case 36298:case 36306:case 35682:return Ly;case 35679:case 36299:case 36307:return Uy;case 35680:case 36300:case 36308:case 36293:return Dy;case 36289:case 36303:case 36311:case 36292:return Fy}}var Bu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=xy(t.type)}},Gu=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ky(t.type)}},Hu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Du=/(\w+)(\])?(\[|\.)?/g;function gm(n,e){n.seq.push(e),n.map[e.id]=e}function By(n,e,t){let i=n.name,s=i.length;for(Du.lastIndex=0;;){let r=Du.exec(i),o=Du.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){gm(t,c===void 0?new Bu(a,n,e):new Gu(a,n,e));break}else{let u=t.map[a];u===void 0&&(u=new Hu(a),gm(t,u)),t=u}}}var mr=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);By(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};function _m(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var Gy=37297,Hy=0;function zy(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var xm=new Ke;function Vy(n){tt._getMatrix(xm,tt.workingColorSpace,n);let e=`mat3( ${xm.elements.map(t=>t.toFixed(4))} )`;switch(tt.getTransfer(n)){case zr:return[e,"LinearTransferOETF"];case at:return[e,"sRGBTransferOETF"];default:return He("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function Sm(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+zy(n.getShaderSource(e),a)}else return r}function Wy(n,e){let t=Vy(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Xy={[ao]:"Linear",[lo]:"Reinhard",[co]:"Cineon",[gs]:"ACESFilmic",[uo]:"AgX",[fo]:"Neutral",[ho]:"Custom"};function Ky(n,e){let t=Xy[e];return t===void 0?(He("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var jl=new P;function qy(){tt.getLuminanceCoefficients(jl);let n=jl.x.toFixed(4),e=jl.y.toFixed(4),t=jl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Yy(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(bo).join(`
`)}function Zy(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function $y(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function bo(n){return n!==""}function Em(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function ym(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Jy=/^[ \t]*#include +<([\w\d./]+)>/gm;function zu(n){return n.replace(Jy,jy)}function jy(n,e){let t=Qe[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return zu(t)}var Qy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function vm(n){return n.replace(Qy,ev)}function ev(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Tm(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var tv={[fs]:"SHADOWMAP_TYPE_PCF",[dr]:"SHADOWMAP_TYPE_VSM"};function nv(n){return tv[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var iv={[Vi]:"ENVMAP_MODE_REFRACTION"};function sv(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":iv[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var rv={[ul]:"ENVMAP_BLENDING_MULTIPLY",[zp]:"ENVMAP_BLENDING_MIX",[Vp]:"ENVMAP_BLENDING_ADD"};function ov(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":rv[n.combine]||"ENVMAP_BLENDING_NONE"}function av(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=nv(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=sv(t),u=ov(t),d=Yy(t),f=Zy(r),_=s.createProgram(),y,m,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(bo).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(bo).join(`
`),m.length>0&&(m+=`
`)):(y=[Tm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bo).join(`
`),m=[Tm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==si?"#define TONE_MAPPING":"",t.toneMapping!==si?Qe.tonemapping_pars_fragment:"",t.toneMapping!==si?Ky("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Qe.colorspace_pars_fragment,Wy("linearToOutputTexel",t.outputColorSpace),qy(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(bo).join(`
`)),o=zu(o),o=Em(o,t),o=ym(o,t),a=zu(a),a=Em(a,t),a=ym(a,t),o=vm(o),a=vm(a),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",t.glslVersion===wu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===wu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let E=p+y+o,A=p+m+a,M=_m(s,s.VERTEX_SHADER,E),R=_m(s,s.FRAGMENT_SHADER,A);s.attachShader(_,M),s.attachShader(_,R),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function T(w){if(n.debug.checkShaderErrors){let k=s.getProgramInfoLog(_)||"",B=s.getShaderInfoLog(M)||"",C=s.getShaderInfoLog(R)||"",N=k.trim(),W=B.trim(),J=C.trim(),V=!0,ne=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,_,M,R);else{let Y=Sm(s,M,"vertex"),Q=Sm(s,R,"fragment");Be("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+N+`
`+Y+`
`+Q)}else N!==""?He("WebGLProgram: Program Info Log:",N):(W===""||J==="")&&(ne=!1);ne&&(w.diagnostics={runnable:V,programLog:N,vertexShader:{log:W,prefix:y},fragmentShader:{log:J,prefix:m}})}s.deleteShader(M),s.deleteShader(R),g=new mr(s,_),v=$y(s,_)}let g;this.getUniforms=function(){return g===void 0&&T(this),g};let v;this.getAttributes=function(){return v===void 0&&T(this),v};let L=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return L===!1&&(L=s.getProgramParameter(_,Gy)),L},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Hy++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=M,this.fragmentShader=R,this}var lv=0,Vu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new Wu(e),t.set(e,i)),i}},Wu=class{constructor(e){this.id=lv++,this.code=e,this.usedTimes=0}};function cv(n){return n===Wi||n===Eo||n===yo}function hv(n,e,t,i,s,r){let o=new tr,a=new Vu,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(g){return l.add(g),g===0?"uv":`uv${g}`}function _(g,v,L,w,k,B){let C=w.fog,N=k.geometry,W=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?w.environment:null,J=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,V=e.get(g.envMap||W,J),ne=d[g.type],Y=i.precision;g.precision!==null&&(Y=i.getMaxPrecision(g.precision),Y!==g.precision&&He("WebGLProgram.getParameters:",g.precision,"not supported, using",Y,"instead."));let Q=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ye=Q!==void 0?Q.length:0,ae=0;N.morphAttributes.position!==void 0&&(ae=1),N.morphAttributes.normal!==void 0&&(ae=2),N.morphAttributes.color!==void 0&&(ae=3);let Je,K,oe,ce;if(ne){let Ee=ai[ne];Je=Ee.vertexShader,K=Ee.fragmentShader}else{Je=g.vertexShader,K=g.fragmentShader;let Ee=a.getVertexShaderStage(g),je=a.getFragmentShaderStage(g);a.update(g,Ee,je),oe=Ee.id,ce=je.id}let Ne=n.getRenderTarget(),xe=n.state.buffers.depth.getReversed(),Xe=k.isInstancedMesh===!0,Mt=k.isBatchedMesh===!0,Fe=!!g.map,ot=!!g.matcap,pt=!!V,Ye=pt&&V.isPMREMTexture===!0,Nt=!!g.aoMap,Et=!!g.lightMap,an=!!g.bumpMap&&g.wireframe===!1,gt=!!g.normalMap,yn=!!g.displacementMap,wt=!!g.emissiveMap,Zt=!!g.metalnessMap,ln=!!g.roughnessMap,$t=g.anisotropy>0,F=g.clearcoat>0,I=g.diffuseRoughness>0,D=g.dispersion>0,de=g.retroreflectivity>0,q=g.iridescence>0,qe=g.sheen>0,ve=g.transmission>0,Re=$t&&!!g.anisotropyMap,b=F&&!!g.clearcoatMap,x=F&&!!g.clearcoatNormalMap,G=F&&!!g.clearcoatRoughnessMap,ie=I&&!!g.diffuseRoughnessMap,ee=q&&!!g.iridescenceMap,he=q&&!!g.iridescenceThicknessMap,fe=qe&&!!g.sheenColorMap,$=qe&&!!g.sheenRoughnessMap,j=!!g.specularMap,ue=!!g.specularColorMap,we=!!g.specularIntensityMap,O=ve&&!!g.transmissionMap,Z=ve&&!!g.thicknessMap,se=!!g.gradientMap,le=!!g.alphaMap,_e=g.alphaTest>0,Se=!!g.alphaHash,ze=!!g.extensions,re=si;g.toneMapped&&(Ne===null||Ne.isXRRenderTarget===!0)&&(re=n.toneMapping);let Ze=Ye?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Pe={shaderID:ne,shaderType:g.type,shaderName:g.name,vertexShader:Je,fragmentShader:K,defines:g.defines,customVertexShaderID:oe,customFragmentShaderID:ce,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:Y,batching:Mt,batchingColor:Mt&&k._colorsTexture!==null,instancing:Xe,instancingColor:Xe&&k.instanceColor!==null,instancingMorph:Xe&&k.morphTexture!==null,outputColorSpace:Ne===null?n.outputColorSpace:Ne.isXRRenderTarget===!0?Ne.texture.colorSpace:tt.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Fe,matcap:ot,envMap:pt,envMapMode:pt&&V.mapping,envMapPMREM:Ye,envMapMaxLod:Ye?Ze.length-1:null,envMapSize:Ye?Ze[0].width:null,aoMap:Nt,lightMap:Et,bumpMap:an,normalMap:gt,displacementMap:yn,emissiveMap:wt,normalMapObjectSpace:gt&&g.normalMapType===Kp,normalMapTangentSpace:gt&&g.normalMapType===vo,packedNormalMap:gt&&g.normalMapType===vo&&cv(g.normalMap.format),metalnessMap:Zt,roughnessMap:ln,anisotropy:$t,anisotropyMap:Re,clearcoat:F,clearcoatMap:b,clearcoatNormalMap:x,clearcoatRoughnessMap:G,diffuseRoughness:I,diffuseRoughnessMap:ie,dispersion:D,retroreflection:de,iridescence:q,iridescenceMap:ee,iridescenceThicknessMap:he,sheen:qe,sheenColorMap:fe,sheenRoughnessMap:$,specularMap:j,specularColorMap:ue,specularIntensityMap:we,transmission:ve,transmissionMap:O,thicknessMap:Z,gradientMap:se,opaque:g.transparent===!1&&g.blending===fr&&g.alphaToCoverage===!1,alphaMap:le,alphaTest:_e,alphaHash:Se,combine:g.combine,mapUv:Fe&&f(g.map.channel),aoMapUv:Nt&&f(g.aoMap.channel),lightMapUv:Et&&f(g.lightMap.channel),bumpMapUv:an&&f(g.bumpMap.channel),normalMapUv:gt&&f(g.normalMap.channel),displacementMapUv:yn&&f(g.displacementMap.channel),emissiveMapUv:wt&&f(g.emissiveMap.channel),metalnessMapUv:Zt&&f(g.metalnessMap.channel),roughnessMapUv:ln&&f(g.roughnessMap.channel),anisotropyMapUv:Re&&f(g.anisotropyMap.channel),clearcoatMapUv:b&&f(g.clearcoatMap.channel),clearcoatNormalMapUv:x&&f(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&f(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ie&&f(g.diffuseRoughnessMap.channel),iridescenceMapUv:ee&&f(g.iridescenceMap.channel),iridescenceThicknessMapUv:he&&f(g.iridescenceThicknessMap.channel),sheenColorMapUv:fe&&f(g.sheenColorMap.channel),sheenRoughnessMapUv:$&&f(g.sheenRoughnessMap.channel),specularMapUv:j&&f(g.specularMap.channel),specularColorMapUv:ue&&f(g.specularColorMap.channel),specularIntensityMapUv:we&&f(g.specularIntensityMap.channel),transmissionMapUv:O&&f(g.transmissionMap.channel),thicknessMapUv:Z&&f(g.thicknessMap.channel),alphaMapUv:le&&f(g.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(gt||$t),vertexNormals:!!N.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!N.attributes.uv&&(Fe||le),fog:!!C,useFog:g.fog===!0,fogExp2:!!C&&C.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||N.attributes.normal===void 0&&gt===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xe,skinning:k.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ye,morphTextureStride:ae,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbeGrids:B.filter(Ee=>Ee.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:n.shadowMap.enabled&&L.length>0,shadowMapType:n.shadowMap.type,toneMapping:re,decodeVideoTexture:Fe&&g.map.isVideoTexture===!0&&tt.getTransfer(g.map.colorSpace)===at,decodeVideoTextureEmissive:wt&&g.emissiveMap.isVideoTexture===!0&&tt.getTransfer(g.emissiveMap.colorSpace)===at,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===In,flipSided:g.side===Yt,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:ze&&g.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ze&&g.extensions.multiDraw===!0||Mt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Pe.vertexUv1s=l.has(1),Pe.vertexUv2s=l.has(2),Pe.vertexUv3s=l.has(3),l.clear(),Pe}function y(g){let v=[];if(g.shaderID?v.push(g.shaderID):(v.push(g.customVertexShaderID),v.push(g.customFragmentShaderID)),g.defines!==void 0)for(let L in g.defines)v.push(L),v.push(g.defines[L]);return g.isRawShaderMaterial===!1&&(m(v,g),p(v,g)),v.push(g.customProgramCacheKey),v.join()}function m(g,v){g.push(v.precision),g.push(v.outputColorSpace),g.push(v.envMapMode),g.push(v.envMapPMREM),g.push(v.envMapMaxLod),g.push(v.envMapSize),g.push(v.mapUv),g.push(v.alphaMapUv),g.push(v.lightMapUv),g.push(v.aoMapUv),g.push(v.bumpMapUv),g.push(v.normalMapUv),g.push(v.displacementMapUv),g.push(v.emissiveMapUv),g.push(v.metalnessMapUv),g.push(v.roughnessMapUv),g.push(v.anisotropyMapUv),g.push(v.clearcoatMapUv),g.push(v.clearcoatNormalMapUv),g.push(v.clearcoatRoughnessMapUv),g.push(v.diffuseRoughnessMapUv),g.push(v.iridescenceMapUv),g.push(v.iridescenceThicknessMapUv),g.push(v.sheenColorMapUv),g.push(v.sheenRoughnessMapUv),g.push(v.specularMapUv),g.push(v.specularColorMapUv),g.push(v.specularIntensityMapUv),g.push(v.transmissionMapUv),g.push(v.thicknessMapUv),g.push(v.combine),g.push(v.fogExp2),g.push(v.sizeAttenuation),g.push(v.morphTargetsCount),g.push(v.numSunLights),g.push(v.numDirLights),g.push(v.numPointLights),g.push(v.numSpotLights),g.push(v.numSpotLightMaps),g.push(v.numHemiLights),g.push(v.numRectAreaLights),g.push(v.numSunLightShadows),g.push(v.numDirLightShadows),g.push(v.numPointLightShadows),g.push(v.numSpotLightShadows),g.push(v.numSpotLightShadowsWithMaps),g.push(v.numLightProbeGrids),g.push(v.shadowMapType),g.push(v.toneMapping),g.push(v.numClippingPlanes),g.push(v.numClipIntersection),g.push(v.depthPacking)}function p(g,v){o.disableAll(),v.instancing&&o.enable(0),v.instancingColor&&o.enable(1),v.instancingMorph&&o.enable(2),v.matcap&&o.enable(3),v.envMap&&o.enable(4),v.normalMapObjectSpace&&o.enable(5),v.normalMapTangentSpace&&o.enable(6),v.clearcoat&&o.enable(7),v.iridescence&&o.enable(8),v.alphaTest&&o.enable(9),v.vertexColors&&o.enable(10),v.vertexAlphas&&o.enable(11),v.vertexUv1s&&o.enable(12),v.vertexUv2s&&o.enable(13),v.vertexUv3s&&o.enable(14),v.vertexTangents&&o.enable(15),v.anisotropy&&o.enable(16),v.alphaHash&&o.enable(17),v.batching&&o.enable(18),v.dispersion&&o.enable(19),v.retroreflection&&o.enable(24),v.diffuseRoughness&&o.enable(25),v.batchingColor&&o.enable(20),v.gradientMap&&o.enable(21),v.packedNormalMap&&o.enable(22),v.vertexNormals&&o.enable(23),g.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),v.numLightProbeGrids>0&&o.enable(22),v.hasPositionAttribute&&o.enable(23),g.push(o.mask)}function E(g){let v=d[g.type],L;if(v){let w=ai[v];L=bi.clone(w.uniforms)}else L=g.uniforms;return L}function A(g,v){let L=h.get(v);return L!==void 0?++L.usedTimes:(L=new av(n,v,g,s),c.push(L),h.set(v,L)),L}function M(g){if(--g.usedTimes===0){let v=c.indexOf(g);c[v]=c[c.length-1],c.pop(),h.delete(g.cacheKey),g.destroy()}}function R(g){a.remove(g)}function T(){a.dispose()}return{getParameters:_,getProgramCacheKey:y,getUniforms:E,acquireProgram:A,releaseProgram:M,releaseShaderCache:R,programs:c,dispose:T}}function uv(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function dv(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function Mm(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function bm(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,_,y,m,p){let E=n[e];return E===void 0?(E={id:d.id,object:d,geometry:f,material:_,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:m,group:p},n[e]=E):(E.id=d.id,E.object=d,E.geometry=f,E.material=_,E.materialVariant=o(d),E.groupOrder=y,E.renderOrder=d.renderOrder,E.z=m,E.group=p),e++,E}function l(d,f,_,y,m,p,E){E.reversedDepth===!0&&(m=-m);let A=a(d,f,_,y,m,p);_.transmission>0?i.push(A):_.transparent===!0?s.push(A):t.push(A)}function c(d,f,_,y,m,p){let E=a(d,f,_,y,m,p);_.transmission>0?i.unshift(E):_.transparent===!0?s.unshift(E):t.unshift(E)}function h(d,f){t.length>1&&t.sort(d||dv),i.length>1&&i.sort(f||Mm),s.length>1&&s.sort(f||Mm)}function u(){for(let d=e,f=n.length;d<f;d++){let _=n[d];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function fv(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new bm,n.set(i,[o])):s>=r.length?(o=new bm,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function pv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new P,color:new Ae};break;case"SpotLight":t={position:new P,direction:new P,color:new Ae,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new P,color:new Ae,distance:0,decay:0};break;case"HemisphereLight":t={direction:new P,skyColor:new Ae,groundColor:new Ae};break;case"RectAreaLight":t={color:new Ae,position:new P,halfWidth:new P,halfHeight:new P};break}return n[e.id]=t,t}}}function mv(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ge,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var gv=0;function _v(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function xv(n){let e=new pv,t=mv(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new P,r=new nt,o=new nt;function a(c){let h=0,u=0,d=0,f=0,_=0,y=0,m=0,p=0,E=0,A=0,M=0,R=0,T=0,g=0,v=0,L=0;c.sort(_v);for(let k=0,B=c.length;k<B;k++){let C=c[k],N=C.color,W=C.intensity,J=C.distance,V=null;if(C.shadow&&C.shadow.map&&(C.shadow.map.texture.format===Wi?V=C.shadow.map.texture:V=C.shadow.map.depthTexture||C.shadow.map.texture),C.isAmbientLight)h+=N.r*W,u+=N.g*W,d+=N.b*W;else if(C.isSunLight){let ne=e.get(C);if(ne.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Y=C.shadow,Q=t.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize.copy(Y.mapSize).multiply(Y.getFrameExtents()),i.sunShadow[_]=Q,i.sunShadowMap[_]=V;let ye=Y.getViewportCount();for(let ae=0;ae<ye;ae++)i.sunShadowMatrix[y+ae]=Y.getMatrix(ae),i.sunShadowCascade[y+ae]=Y._cascadeData[ae];y+=ye,_++}i.sun[f]=ne,f++}else if(C.isDirectionalLight){let ne=e.get(C);if(ne.color.copy(C.color).multiplyScalar(C.intensity),C.castShadow){let Y=C.shadow,Q=t.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,i.directionalShadow[m]=Q,i.directionalShadowMap[m]=V,i.directionalShadowMatrix[m]=C.shadow.matrix,R++}i.directional[m]=ne,m++}else if(C.isSpotLight){let ne=e.get(C);ne.position.setFromMatrixPosition(C.matrixWorld),ne.color.copy(N).multiplyScalar(W),ne.distance=J,ne.coneCos=Math.cos(C.angle),ne.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),ne.decay=C.decay,i.spot[E]=ne;let Y=C.shadow;if(C.map&&(i.spotLightMap[v]=C.map,v++,Y.updateMatrices(C),C.castShadow&&L++),i.spotLightMatrix[E]=Y.matrix,C.castShadow){let Q=t.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,i.spotShadow[E]=Q,i.spotShadowMap[E]=V,g++}E++}else if(C.isRectAreaLight){let ne=e.get(C);ne.color.copy(N).multiplyScalar(W),ne.halfWidth.set(C.width*.5,0,0),ne.halfHeight.set(0,C.height*.5,0),i.rectArea[A]=ne,A++}else if(C.isPointLight){let ne=e.get(C);if(ne.color.copy(C.color).multiplyScalar(C.intensity),ne.distance=C.distance,ne.decay=C.decay,C.castShadow){let Y=C.shadow,Q=t.get(C);Q.shadowIntensity=Y.intensity,Q.shadowBias=Y.bias,Q.shadowNormalBias=Y.normalBias,Q.shadowRadius=Y.radius,Q.shadowMapSize=Y.mapSize,Q.shadowCameraNear=Y.camera.near,Q.shadowCameraFar=Y.camera.far,i.pointShadow[p]=Q,i.pointShadowMap[p]=V,i.pointShadowMatrix[p]=C.shadow.matrix,T++}i.point[p]=ne,p++}else if(C.isHemisphereLight){let ne=e.get(C);ne.skyColor.copy(C.color).multiplyScalar(W),ne.groundColor.copy(C.groundColor).multiplyScalar(W),i.hemi[M]=ne,M++}}A>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Te.LTC_FLOAT_1,i.rectAreaLTC2=Te.LTC_FLOAT_2):(i.rectAreaLTC1=Te.LTC_HALF_1,i.rectAreaLTC2=Te.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=d;let w=i.hash;(w.sunLength!==f||w.directionalLength!==m||w.pointLength!==p||w.spotLength!==E||w.rectAreaLength!==A||w.hemiLength!==M||w.numSunShadows!==_||w.numDirectionalShadows!==R||w.numPointShadows!==T||w.numSpotShadows!==g||w.numSpotMaps!==v)&&(i.sun.length=f,i.directional.length=m,i.spot.length=E,i.rectArea.length=A,i.point.length=p,i.hemi.length=M,i.sunShadow.length=_,i.sunShadowMap.length=_,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=R,i.directionalShadowMap.length=R,i.directionalShadowMatrix.length=R,i.pointShadow.length=T,i.pointShadowMap.length=T,i.pointShadowMatrix.length=T,i.spotShadow.length=g,i.spotShadowMap.length=g,i.spotLightMatrix.length=g+v-L,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=L,w.sunLength=f,w.directionalLength=m,w.pointLength=p,w.spotLength=E,w.rectAreaLength=A,w.hemiLength=M,w.numSunShadows=_,w.numDirectionalShadows=R,w.numPointShadows=T,w.numSpotShadows=g,w.numSpotMaps=v,i.version=gv++)}function l(c,h){let u=0,d=0,f=0,_=0,y=0,m=0,p=h.matrixWorldInverse;for(let E=0,A=c.length;E<A;E++){let M=c[E];if(M.isSunLight){let R=i.sun[u];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(p),u++}else if(M.isDirectionalLight){let R=i.directional[d];R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),d++}else if(M.isSpotLight){let R=i.spot[_];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),R.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),R.direction.sub(s),R.direction.transformDirection(p),_++}else if(M.isRectAreaLight){let R=i.rectArea[y];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),R.halfWidth.set(M.width*.5,0,0),R.halfHeight.set(0,M.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),y++}else if(M.isPointLight){let R=i.point[f];R.position.setFromMatrixPosition(M.matrixWorld),R.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let R=i.hemi[m];R.direction.setFromMatrixPosition(M.matrixWorld),R.direction.transformDirection(p),m++}}}return{setup:a,setupView:l,state:i}}function Am(n){let e=new xv(n),t=[],i=[],s=[];function r(u){h.camera=u,t.length=0,i.length=0,s.length=0}function o(u){u.isLightProbeGrid?s.push(u):t.push(u)}function a(u){i.push(u)}function l(){e.setup(t),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Sv(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Am(n),e.set(s,[a])):r>=o.length?(a=new Am(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var Ev=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yv=`uniform sampler2D shadow_pass;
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
}`,vv=[new P(1,0,0),new P(-1,0,0),new P(0,1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1)],Tv=[new P(0,-1,0),new P(0,-1,0),new P(0,0,1),new P(0,0,-1),new P(0,-1,0),new P(0,-1,0)],Rm=new nt,Mo=new P,Fu=new P;function Mv(n,e,t){let i=new Li,s=new ge,r=new ge,o=new xt,a=new ja,l=new Qa,c={},h=t.maxTextureSize,u={[zi]:Yt,[Yt]:zi,[In]:In},d=new Xt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ge},radius:{value:4}},vertexShader:Ev,fragmentShader:yv}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let _=new Wt;_.setAttribute("position",new sn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Le(_,d),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=fs;let p=this.type;this.render=function(T,g,v){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;this.type===Tp&&(He("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=fs);let L=n.getRenderTarget(),w=n.getActiveCubeFace(),k=n.getActiveMipmapLevel(),B=n.state;B.setBlending(Ti),B.buffers.depth.getReversed()===!0?B.buffers.color.setClear(0,0,0,0):B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let C=p!==this.type;C&&g.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(W=>W.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,W=T.length;N<W;N++){let J=T[N],V=J.shadow;if(V===void 0){He("WebGLShadowMap:",J,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let ne=V.getFrameExtents();s.multiply(ne),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/ne.x),s.x=r.x*ne.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/ne.y),s.y=r.y*ne.y,V.mapSize.y=r.y));let Y=n.state.buffers.depth.getReversed();if(V.camera._reversedDepth=Y,V.map===null||C===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===dr){if(J.isPointLight){He("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Pt(s.x,s.y,{format:Wi,type:kt,minFilter:dn,magFilter:dn,generateMipmaps:!1}),V.map.texture.name=J.name+".shadowMap",V.map.depthTexture=new Si(s.x,s.y,pn),V.map.depthTexture.name=J.name+".shadowMapDepth",V.map.depthTexture.format=Qn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=At,V.map.depthTexture.magFilter=At}else J.isPointLight?(V.map=new Ao(s.x),V.map.depthTexture=new $r(s.x,Hn)):(V.map=new Pt(s.x,s.y),V.map.depthTexture=new Si(s.x,s.y,Hn)),V.map.depthTexture.name=J.name+".shadowMap",V.map.depthTexture.format=Qn,this.type===fs?(V.map.depthTexture.compareFunction=Y?bu:Mu,V.map.depthTexture.minFilter=dn,V.map.depthTexture.magFilter=dn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=At,V.map.depthTexture.magFilter=At);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let Q=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();J.isPointLight!==!0&&V.updateMatrices(J,v);let ye=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:v.layers;for(let ae=0;ae<Q;ae++){let Je=V.getCamera(ae);if(J.isPointLight){let K=V.camera,oe=V.matrix,ce=J.distance||K.far;ce!==K.far&&(K.far=ce,K.updateProjectionMatrix()),Mo.setFromMatrixPosition(J.matrixWorld),K.position.copy(Mo),Fu.copy(K.position),Fu.add(vv[ae]),K.up.copy(Tv[ae]),K.lookAt(Fu),K.updateMatrixWorld(),oe.makeTranslation(-Mo.x,-Mo.y,-Mo.z),Rm.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),V._frustum.setFromProjectionMatrix(Rm,K.coordinateSystem,K.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)n.setRenderTarget(V.map,ae),n.clear();else{ae===0&&(n.setRenderTarget(V.map),n.clear());let K=V.getViewport(ae);o.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),B.viewport(o)}i=V.getFrustum(ae),M(g,v,Je,J,ye,this.type)}V.isPointLightShadow!==!0&&this.type===dr&&E(V,v),V.needsUpdate=!1}p=this.type,m.needsUpdate=!1,n.setRenderTarget(L,w,k)};function E(T,g){let v=e.update(y);d.defines.VSM_SAMPLES!==T.blurSamples&&(d.defines.VSM_SAMPLES=T.blurSamples,f.defines.VSM_SAMPLES=T.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),T.mapPass===null?T.mapPass=new Pt(s.x,s.y,{format:Wi,type:kt}):(T.mapPass.width!==T.map.width||T.mapPass.height!==T.map.height)&&T.mapPass.setSize(T.map.width,T.map.height),d.uniforms.shadow_pass.value=T.map.depthTexture,d.uniforms.resolution.value.set(T.map.width,T.map.height),d.uniforms.radius.value=T.radius,n.setRenderTarget(T.mapPass),n.clear(),n.renderBufferDirect(g,null,v,d,y,null),f.uniforms.shadow_pass.value=T.mapPass.texture,f.uniforms.resolution.value.set(T.map.width,T.map.height),f.uniforms.radius.value=T.radius,n.setRenderTarget(T.map),n.clear(),n.renderBufferDirect(g,null,v,f,y,null)}function A(T,g,v,L){let w=null,k=v.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(k!==void 0)w=k;else if(w=v.isPointLight===!0?l:a,n.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let B=w.uuid,C=g.uuid,N=c[B];N===void 0&&(N={},c[B]=N);let W=N[C];W===void 0&&(W=w.clone(),N[C]=W,g.addEventListener("dispose",R)),w=W}if(w.visible=g.visible,w.wireframe=g.wireframe,L===dr?w.side=g.shadowSide!==null?g.shadowSide:g.side:w.side=g.shadowSide!==null?g.shadowSide:u[g.side],w.alphaMap=g.alphaMap,w.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,w.map=g.map,w.clipShadows=g.clipShadows,w.clippingPlanes=g.clippingPlanes,w.clipIntersection=g.clipIntersection,w.displacementMap=g.displacementMap,w.displacementScale=g.displacementScale,w.displacementBias=g.displacementBias,w.wireframeLinewidth=g.wireframeLinewidth,w.linewidth=g.linewidth,v.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let B=n.properties.get(w);B.light=v}return w}function M(T,g,v,L,w,k){if(T.visible===!1)return;if(T.layers.test(w)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&k===dr)&&(!T.frustumCulled||T.intersectsFrustum(i))){T.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,T.matrixWorld);let N=e.update(T),W=T.material;if(Array.isArray(W)){let J=N.groups;for(let V=0,ne=J.length;V<ne;V++){let Y=J[V],Q=W[Y.materialIndex];if(Q&&Q.visible){let ye=A(T,Q,L,k);T.onBeforeShadow(n,T,g,v,N,ye,Y),n.renderBufferDirect(v,null,N,ye,T,Y),T.onAfterShadow(n,T,g,v,N,ye,Y)}}}else if(W.visible){let J=A(T,W,L,k);T.onBeforeShadow(n,T,g,v,N,J,null),n.renderBufferDirect(v,null,N,J,T,null),T.onAfterShadow(n,T,g,v,N,J,null)}}let C=T.children;for(let N=0,W=C.length;N<W;N++)M(C[N],g,v,L,w,k)}function R(T){T.target.removeEventListener("dispose",R);for(let v in c){let L=c[v],w=T.target.uuid;w in L&&(L[w].dispose(),delete L[w])}}}function bv(n,e){function t(){let O=!1,Z=new xt,se=null,le=new xt(0,0,0,0);return{setMask:function(_e){se!==_e&&!O&&(n.colorMask(_e,_e,_e,_e),se=_e)},setLocked:function(_e){O=_e},setClear:function(_e,Se,ze,re,Ze){Ze===!0&&(_e*=re,Se*=re,ze*=re),Z.set(_e,Se,ze,re),le.equals(Z)===!1&&(n.clearColor(_e,Se,ze,re),le.copy(Z))},reset:function(){O=!1,se=null,le.set(-1,0,0,0)}}}function i(){let O=!1,Z=!1,se=null,le=null,_e=null;return{setReversed:function(Se){if(Z!==Se){let ze=e.get("EXT_clip_control");Se?ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.ZERO_TO_ONE_EXT):ze.clipControlEXT(ze.LOWER_LEFT_EXT,ze.NEGATIVE_ONE_TO_ONE_EXT),Z=Se;let re=_e;_e=null,this.setClear(re)}},getReversed:function(){return Z},setTest:function(Se){Se?xe(n.DEPTH_TEST):Xe(n.DEPTH_TEST)},setMask:function(Se){se!==Se&&!O&&(n.depthMask(Se),se=Se)},setFunc:function(Se){if(Z&&(Se=nm[Se]),le!==Se){switch(Se){case Fa:n.depthFunc(n.NEVER);break;case ka:n.depthFunc(n.ALWAYS);break;case Ba:n.depthFunc(n.LESS);break;case Zs:n.depthFunc(n.LEQUAL);break;case Ga:n.depthFunc(n.EQUAL);break;case Ha:n.depthFunc(n.GEQUAL);break;case za:n.depthFunc(n.GREATER);break;case Va:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}le=Se}},setLocked:function(Se){O=Se},setClear:function(Se){_e!==Se&&(_e=Se,Z&&(Se=1-Se),n.clearDepth(Se))},reset:function(){O=!1,se=null,le=null,_e=null,Z=!1}}}function s(){let O=!1,Z=null,se=null,le=null,_e=null,Se=null,ze=null,re=null,Ze=null;return{setTest:function(Pe){O||(Pe?xe(n.STENCIL_TEST):Xe(n.STENCIL_TEST))},setMask:function(Pe){Z!==Pe&&!O&&(n.stencilMask(Pe),Z=Pe)},setFunc:function(Pe,Ee,je){(se!==Pe||le!==Ee||_e!==je)&&(n.stencilFunc(Pe,Ee,je),se=Pe,le=Ee,_e=je)},setOp:function(Pe,Ee,je){(Se!==Pe||ze!==Ee||re!==je)&&(n.stencilOp(Pe,Ee,je),Se=Pe,ze=Ee,re=je)},setLocked:function(Pe){O=Pe},setClear:function(Pe){Ze!==Pe&&(n.clearStencil(Pe),Ze=Pe)},reset:function(){O=!1,Z=null,se=null,le=null,_e=null,Se=null,ze=null,re=null,Ze=null}}}let r=new t,o=new i,a=new s,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,_=[],y=null,m=!1,p=null,E=null,A=null,M=null,R=null,T=null,g=null,v=new Ae(0,0,0),L=0,w=!1,k=null,B=null,C=null,N=null,W=null,J=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ne=0,Y=n.getParameter(n.VERSION);Y.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(Y)[1]),V=ne>=1):Y.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),V=ne>=2);let Q=null,ye={},ae=n.getParameter(n.SCISSOR_BOX),Je=n.getParameter(n.VIEWPORT),K=new xt().fromArray(ae),oe=new xt().fromArray(Je);function ce(O,Z,se,le){let _e=new Uint8Array(4),Se=n.createTexture();n.bindTexture(O,Se),n.texParameteri(O,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(O,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let ze=0;ze<se;ze++)O===n.TEXTURE_3D||O===n.TEXTURE_2D_ARRAY?n.texImage3D(Z,0,n.RGBA,1,1,le,0,n.RGBA,n.UNSIGNED_BYTE,_e):n.texImage2D(Z+ze,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,_e);return Se}let Ne={};Ne[n.TEXTURE_2D]=ce(n.TEXTURE_2D,n.TEXTURE_2D,1),Ne[n.TEXTURE_CUBE_MAP]=ce(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ne[n.TEXTURE_2D_ARRAY]=ce(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ne[n.TEXTURE_3D]=ce(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xe(n.DEPTH_TEST),o.setFunc(Zs),gt(!1),yn(uu),xe(n.CULL_FACE),Et(Ti);function xe(O){h[O]!==!0&&(n.enable(O),h[O]=!0)}function Xe(O){h[O]!==!1&&(n.disable(O),h[O]=!1)}function Mt(O,Z){return O===n.FRAMEBUFFER?d[n.DRAW_FRAMEBUFFER]===Z&&d[n.READ_FRAMEBUFFER]===Z?!1:(n.bindFramebuffer(n.FRAMEBUFFER,Z),d[n.DRAW_FRAMEBUFFER]=Z,d[n.READ_FRAMEBUFFER]=Z,!0):d[O]===Z?!1:(n.bindFramebuffer(O,Z),d[O]=Z,!0)}function Fe(O){return O===n.FRAMEBUFFER&&(O=n.DRAW_FRAMEBUFFER),d[O]||null}function ot(O,Z){let se=_,le=!1;if(O){se=f.get(Z),se===void 0&&(se=[],f.set(Z,se));let _e=O.textures;if(se.length!==_e.length||se[0]!==n.COLOR_ATTACHMENT0){for(let Se=0,ze=_e.length;Se<ze;Se++)se[Se]=n.COLOR_ATTACHMENT0+Se;se.length=_e.length,le=!0}}else se[0]!==n.BACK&&(se[0]=n.BACK,le=!0);le&&n.drawBuffers(se)}function pt(O){return y!==O?(n.useProgram(O),y=O,!0):!1}let Ye={[ms]:n.FUNC_ADD,[bp]:n.FUNC_SUBTRACT,[Ap]:n.FUNC_REVERSE_SUBTRACT};Ye[Rp]=n.MIN,Ye[wp]=n.MAX;let Nt={[Cp]:n.ZERO,[Ip]:n.ONE,[Op]:n.SRC_COLOR,[pu]:n.SRC_ALPHA,[Fp]:n.SRC_ALPHA_SATURATE,[Up]:n.DST_COLOR,[Np]:n.DST_ALPHA,[Pp]:n.ONE_MINUS_SRC_COLOR,[mu]:n.ONE_MINUS_SRC_ALPHA,[Dp]:n.ONE_MINUS_DST_COLOR,[Lp]:n.ONE_MINUS_DST_ALPHA,[kp]:n.CONSTANT_COLOR,[Bp]:n.ONE_MINUS_CONSTANT_COLOR,[Gp]:n.CONSTANT_ALPHA,[Hp]:n.ONE_MINUS_CONSTANT_ALPHA};function Et(O,Z,se,le,_e,Se,ze,re,Ze,Pe){if(O===Ti){m===!0&&(Xe(n.BLEND),m=!1);return}if(m===!1&&(xe(n.BLEND),m=!0),O!==Mp){if(O!==p||Pe!==w){if((E!==ms||R!==ms)&&(n.blendEquation(n.FUNC_ADD),E=ms,R=ms),Pe)switch(O){case fr:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ps:n.blendFunc(n.ONE,n.ONE);break;case du:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case fu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Be("WebGLState: Invalid blending: ",O);break}else switch(O){case fr:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case ps:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case du:Be("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case fu:Be("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Be("WebGLState: Invalid blending: ",O);break}A=null,M=null,T=null,g=null,v.set(0,0,0),L=0,p=O,w=Pe}return}_e=_e||Z,Se=Se||se,ze=ze||le,(Z!==E||_e!==R)&&(n.blendEquationSeparate(Ye[Z],Ye[_e]),E=Z,R=_e),(se!==A||le!==M||Se!==T||ze!==g)&&(n.blendFuncSeparate(Nt[se],Nt[le],Nt[Se],Nt[ze]),A=se,M=le,T=Se,g=ze),(re.equals(v)===!1||Ze!==L)&&(n.blendColor(re.r,re.g,re.b,Ze),v.copy(re),L=Ze),p=O,w=!1}function an(O,Z){O.side===In?Xe(n.CULL_FACE):xe(n.CULL_FACE);let se=O.side===Yt;Z&&(se=!se),gt(se),O.blending===fr&&O.transparent===!1?Et(Ti):Et(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),o.setFunc(O.depthFunc),o.setTest(O.depthTest),o.setMask(O.depthWrite),r.setMask(O.colorWrite);let le=O.stencilWrite;a.setTest(le),le&&(a.setMask(O.stencilWriteMask),a.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),a.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),Zt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?xe(n.SAMPLE_ALPHA_TO_COVERAGE):Xe(n.SAMPLE_ALPHA_TO_COVERAGE)}function gt(O){k!==O&&(O?n.frontFace(n.CW):n.frontFace(n.CCW),k=O)}function yn(O){O!==yp?(xe(n.CULL_FACE),O!==B&&(O===uu?n.cullFace(n.BACK):O===vp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Xe(n.CULL_FACE),B=O}function wt(O){O!==C&&(V&&n.lineWidth(O),C=O)}function Zt(O,Z,se){O?(xe(n.POLYGON_OFFSET_FILL),(N!==Z||W!==se)&&(N=Z,W=se,o.getReversed()&&(Z=-Z,se=-se),n.polygonOffset(Z,se))):Xe(n.POLYGON_OFFSET_FILL)}function ln(O){O?xe(n.SCISSOR_TEST):Xe(n.SCISSOR_TEST)}function $t(O){O===void 0&&(O=n.TEXTURE0+J-1),Q!==O&&(n.activeTexture(O),Q=O)}function F(O,Z,se){se===void 0&&(Q===null?se=n.TEXTURE0+J-1:se=Q);let le=ye[se];le===void 0&&(le={type:void 0,texture:void 0},ye[se]=le),(le.type!==O||le.texture!==Z)&&(Q!==se&&(n.activeTexture(se),Q=se),n.bindTexture(O,Z||Ne[O]),le.type=O,le.texture=Z)}function I(){let O=ye[Q];O!==void 0&&O.type!==void 0&&(n.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function D(){try{n.compressedTexImage2D(...arguments)}catch(O){Be("WebGLState:",O)}}function de(){try{n.compressedTexImage3D(...arguments)}catch(O){Be("WebGLState:",O)}}function q(){try{n.texSubImage2D(...arguments)}catch(O){Be("WebGLState:",O)}}function qe(){try{n.texSubImage3D(...arguments)}catch(O){Be("WebGLState:",O)}}function ve(){try{n.compressedTexSubImage2D(...arguments)}catch(O){Be("WebGLState:",O)}}function Re(){try{n.compressedTexSubImage3D(...arguments)}catch(O){Be("WebGLState:",O)}}function b(){try{n.texStorage2D(...arguments)}catch(O){Be("WebGLState:",O)}}function x(){try{n.texStorage3D(...arguments)}catch(O){Be("WebGLState:",O)}}function G(){try{n.texImage2D(...arguments)}catch(O){Be("WebGLState:",O)}}function ie(){try{n.texImage3D(...arguments)}catch(O){Be("WebGLState:",O)}}function ee(O){return u[O]!==void 0?u[O]:n.getParameter(O)}function he(O,Z){u[O]!==Z&&(n.pixelStorei(O,Z),u[O]=Z)}function fe(O){K.equals(O)===!1&&(n.scissor(O.x,O.y,O.z,O.w),K.copy(O))}function $(O){oe.equals(O)===!1&&(n.viewport(O.x,O.y,O.z,O.w),oe.copy(O))}function j(O,Z){let se=c.get(Z);se===void 0&&(se=new WeakMap,c.set(Z,se));let le=se.get(O);le===void 0&&(le=n.getUniformBlockIndex(Z,O.name),n.uniformBlockBinding(Z,le,le),se.set(O,le))}function ue(O,Z,se){let _e=c.get(Z).get(O);l[_e]!==se&&(n.bindBufferBase(n.UNIFORM_BUFFER,_e,se),l[_e]=se)}function we(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),h={},u={},Q=null,ye={},d={},l={},f=new WeakMap,_=[],y=null,m=!1,p=null,E=null,A=null,M=null,R=null,T=null,g=null,v=new Ae(0,0,0),L=0,w=!1,k=null,B=null,C=null,N=null,W=null,K.set(0,0,n.canvas.width,n.canvas.height),oe.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:xe,disable:Xe,bindFramebuffer:Mt,getBoundFramebuffer:Fe,drawBuffers:ot,useProgram:pt,setBlending:Et,setMaterial:an,setFlipSided:gt,setCullFace:yn,setLineWidth:wt,setPolygonOffset:Zt,setScissorTest:ln,activeTexture:$t,bindTexture:F,unbindTexture:I,compressedTexImage2D:D,compressedTexImage3D:de,texImage2D:G,texImage3D:ie,pixelStorei:he,getParameter:ee,updateUBOMapping:j,uniformBlockBinding:ue,texStorage2D:b,texStorage3D:x,texSubImage2D:q,texSubImage3D:qe,compressedTexSubImage2D:ve,compressedTexSubImage3D:Re,scissor:fe,viewport:$,reset:we}}function Av(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new ge,h=new WeakMap,u=new Set,d,f=new WeakMap,_=new Set,y=new FinalizationRegistry(b=>_.delete(b)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(b,x){return m?new OffscreenCanvas(b,x):Vr("canvas")}function E(b,x,G){let ie=1,ee=Re(b);if((ee.width>G||ee.height>G)&&(ie=G/Math.max(ee.width,ee.height)),ie<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){let he=Math.floor(ie*ee.width),fe=Math.floor(ie*ee.height);d===void 0&&(d=p(he,fe));let $=x?p(he,fe):d;return $.width=he,$.height=fe,$.getContext("2d").drawImage(b,0,0,he,fe),He("WebGLRenderer: Texture has been resized from ("+ee.width+"x"+ee.height+") to ("+he+"x"+fe+")."),$}else return"data"in b&&He("WebGLRenderer: Image in DataTexture is too big ("+ee.width+"x"+ee.height+")."),b;return b}function A(b){return b.type===pn&&(e.has("OES_texture_float_linear")===!1||e.has("EXT_color_buffer_float")===!1)?!1:b.generateMipmaps}function M(b){n.generateMipmap(b)}function R(b){return b.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?n.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function T(b,x,G,ie,ee,he=!1){if(b!==null){if(n[b]!==void 0)return n[b];He("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let fe;ie&&(fe=e.get("EXT_texture_norm16"),fe||He("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=x;if(x===n.RED&&(G===n.FLOAT&&($=n.R32F),G===n.HALF_FLOAT&&($=n.R16F),G===n.UNSIGNED_BYTE&&($=n.R8),G===n.UNSIGNED_SHORT&&fe&&($=fe.R16_EXT),G===n.SHORT&&fe&&($=fe.R16_SNORM_EXT)),x===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&($=n.R8UI),G===n.UNSIGNED_SHORT&&($=n.R16UI),G===n.UNSIGNED_INT&&($=n.R32UI),G===n.BYTE&&($=n.R8I),G===n.SHORT&&($=n.R16I),G===n.INT&&($=n.R32I)),x===n.RG&&(G===n.FLOAT&&($=n.RG32F),G===n.HALF_FLOAT&&($=n.RG16F),G===n.UNSIGNED_BYTE&&($=n.RG8),G===n.UNSIGNED_SHORT&&fe&&($=fe.RG16_EXT),G===n.SHORT&&fe&&($=fe.RG16_SNORM_EXT)),x===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&($=n.RG8UI),G===n.UNSIGNED_SHORT&&($=n.RG16UI),G===n.UNSIGNED_INT&&($=n.RG32UI),G===n.BYTE&&($=n.RG8I),G===n.SHORT&&($=n.RG16I),G===n.INT&&($=n.RG32I)),x===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&($=n.RGB8UI),G===n.UNSIGNED_SHORT&&($=n.RGB16UI),G===n.UNSIGNED_INT&&($=n.RGB32UI),G===n.BYTE&&($=n.RGB8I),G===n.SHORT&&($=n.RGB16I),G===n.INT&&($=n.RGB32I)),x===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&($=n.RGBA8UI),G===n.UNSIGNED_SHORT&&($=n.RGBA16UI),G===n.UNSIGNED_INT&&($=n.RGBA32UI),G===n.BYTE&&($=n.RGBA8I),G===n.SHORT&&($=n.RGBA16I),G===n.INT&&($=n.RGBA32I)),x===n.RGB&&(G===n.UNSIGNED_SHORT&&fe&&($=fe.RGB16_EXT),G===n.SHORT&&fe&&($=fe.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&($=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&($=n.R11F_G11F_B10F)),x===n.RGBA){let j=he?zr:tt.getTransfer(ee);G===n.FLOAT&&($=n.RGBA32F),G===n.HALF_FLOAT&&($=n.RGBA16F),G===n.UNSIGNED_BYTE&&($=j===at?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&fe&&($=fe.RGBA16_EXT),G===n.SHORT&&fe&&($=fe.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&($=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&($=n.RGB5_A1)}return($===n.R16F||$===n.R32F||$===n.RG16F||$===n.RG32F||$===n.RGBA16F||$===n.RGBA32F)&&e.get("EXT_color_buffer_float"),$}function g(b,x){let G;return b?x===null||x===Hn||x===xs?G=n.DEPTH24_STENCIL8:x===pn?G=n.DEPTH32F_STENCIL8:x===pr&&(G=n.DEPTH24_STENCIL8,He("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===Hn||x===xs?G=n.DEPTH_COMPONENT24:x===pn?G=n.DEPTH_COMPONENT32F:x===pr&&(G=n.DEPTH_COMPONENT16),G}function v(b,x){return A(b)===!0||b.isFramebufferTexture&&b.minFilter!==At&&b.minFilter!==dn?Math.log2(Math.max(x.width,x.height))+1:b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?x.mipmaps.length:1}function L(b){let x=new WeakRef(b);i.get(b).__ref=x,_.add(x),y.register(b,x,x)}function w(b){let x=i.get(b).__ref;x!==void 0&&(_.delete(x),y.unregister(x))}function k(b){C(b.target)}function B(b){N(b.target)}function C(b){b.removeEventListener("dispose",k),w(b),J(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&u.delete(b)}function N(b){b.removeEventListener("dispose",B),w(b),ne(b)}function W(){for(let b of _){let x=b.deref();x!==void 0&&(x.isRenderTarget===!0?N(x):C(x))}_.clear(),u.clear()}function J(b){let x=i.get(b);if(x.__webglInit===void 0)return;let G=b.source,ie=f.get(G);if(ie){let ee=ie[x.__cacheKey];ee.usedTimes--,ee.usedTimes===0&&V(b),Object.keys(ie).length===0&&f.delete(G)}i.remove(b)}function V(b){let x=i.get(b);n.deleteTexture(x.__webglTexture);let G=b.source,ie=f.get(G);delete ie[x.__cacheKey],o.memory.textures--}function ne(b){let x=i.get(b);x.__depthDisposeCallback&&x.__depthDisposeCallback();let G=b.depthTexture;if(G&&G.renderTarget===b&&C(G),b.isWebGLCubeRenderTarget)for(let ee=0;ee<6;ee++){if(Array.isArray(x.__webglFramebuffer[ee]))for(let he=0;he<x.__webglFramebuffer[ee].length;he++)n.deleteFramebuffer(x.__webglFramebuffer[ee][he]);else n.deleteFramebuffer(x.__webglFramebuffer[ee]);x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer[ee])}else{if(Array.isArray(x.__webglFramebuffer))for(let ee=0;ee<x.__webglFramebuffer.length;ee++)n.deleteFramebuffer(x.__webglFramebuffer[ee]);else n.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&n.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&n.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let ee=0;ee<x.__webglColorRenderbuffer.length;ee++)x.__webglColorRenderbuffer[ee]&&n.deleteRenderbuffer(x.__webglColorRenderbuffer[ee]);x.__webglDepthRenderbuffer&&n.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let ie=b.textures;for(let ee=0,he=ie.length;ee<he;ee++){let fe=i.get(ie[ee]);fe.__webglTexture&&(n.deleteTexture(fe.__webglTexture),o.memory.textures--),i.remove(ie[ee])}i.remove(b)}let Y=0;function Q(){Y=0}function ye(){return Y}function ae(b){Y=b}function Je(){let b=Y;return b>=s.maxTextures&&He("WebGLTextures: Trying to use "+(b+1)+" texture units while this GPU supports only "+s.maxTextures),Y+=1,b}function K(b){let x=[];return x.push(b.wrapS),x.push(b.wrapT),x.push(b.wrapR||0),x.push(b.magFilter),x.push(b.minFilter),x.push(b.anisotropy),x.push(b.internalFormat),x.push(b.format),x.push(b.type),x.push(b.generateMipmaps),x.push(b.mipmapsAutoUpdate),x.push(b.premultiplyAlpha),x.push(b.flipY),x.push(b.unpackAlignment),x.push(b.colorSpace),x.join()}function oe(b,x){let G=i.get(b);if(b.isVideoTexture&&qe(b),b.isRenderTargetTexture===!1&&b.isExternalTexture!==!0&&b.version>0&&G.__version!==b.version){let ie=b.image;if(ie===null)He("WebGLRenderer: Texture marked for update but no image data found.");else if(ie.complete===!1)He("WebGLRenderer: Texture marked for update but image is incomplete");else{Et(G,b,x);return}}else b.isExternalTexture&&(G.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+x)}function ce(b,x){let G=i.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&G.__version!==b.version){Et(G,b,x);return}else b.isExternalTexture&&(G.__webglTexture=b.sourceTexture?b.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+x)}function Ne(b,x){let G=i.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&G.__version!==b.version){Et(G,b,x);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+x)}function xe(b,x){let G=i.get(b);if(b.version>0&&G.__version!==b.version){an(G,b,x);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+x)}let Xe={[$s]:n.REPEAT,[Jn]:n.CLAMP_TO_EDGE,[Wa]:n.MIRRORED_REPEAT},Mt={[At]:n.NEAREST,[dl]:n.NEAREST_MIPMAP_NEAREST,[_u]:n.NEAREST_MIPMAP_LINEAR,[dn]:n.LINEAR,[Wp]:n.LINEAR_MIPMAP_NEAREST,[_s]:n.LINEAR_MIPMAP_LINEAR},Fe={[Yp]:n.NEVER,[Au]:n.ALWAYS,[Zp]:n.LESS,[Mu]:n.LEQUAL,[$p]:n.EQUAL,[bu]:n.GEQUAL,[Jp]:n.GREATER,[jp]:n.NOTEQUAL};function ot(b,x){let G=x.magFilter,ie=x.minFilter;if(x.type===pn&&x.format!==Qn&&x.format!==ri&&e.has("OES_texture_float_linear")===!1&&((G!==At||ie!==At&&ie!==dl)&&jn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=At,ie=ie!==At&&ie!==dn&&x.mipmaps.length>0?dl:At),n.texParameteri(b,n.TEXTURE_WRAP_S,Xe[x.wrapS]),n.texParameteri(b,n.TEXTURE_WRAP_T,Xe[x.wrapT]),(b===n.TEXTURE_3D||b===n.TEXTURE_2D_ARRAY)&&n.texParameteri(b,n.TEXTURE_WRAP_R,Xe[x.wrapR]),n.texParameteri(b,n.TEXTURE_MAG_FILTER,Mt[G]),n.texParameteri(b,n.TEXTURE_MIN_FILTER,Mt[ie]),x.compareFunction&&(n.texParameteri(b,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(b,n.TEXTURE_COMPARE_FUNC,Fe[x.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===At||x.minFilter!==_u&&x.minFilter!==_s||x.type===pn&&e.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||i.get(x).__currentAnisotropy){let ee=e.get("EXT_texture_filter_anisotropic");n.texParameterf(b,ee.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),i.get(x).__currentAnisotropy=x.anisotropy}}}function pt(b,x){let G=!1;b.__webglInit===void 0&&(b.__webglInit=!0,x.addEventListener("dispose",k),L(x));let ie=x.source,ee=f.get(ie);ee===void 0&&(ee={},f.set(ie,ee));let he=K(x);if(he!==b.__cacheKey){ee[he]===void 0&&(ee[he]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ee[he].usedTimes++;let fe=ee[b.__cacheKey];fe!==void 0&&(ee[b.__cacheKey].usedTimes--,fe.usedTimes===0&&V(x)),b.__cacheKey=he,b.__webglTexture=ee[he].texture}return G}function Ye(b,x,G){return Math.floor(Math.floor(b/G)/x)}function Nt(b,x,G,ie){let he=b.updateRanges;if(he.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,x.width,x.height,G,ie,x.data);else{he.sort((we,O)=>we.start-O.start);let fe=0;for(let we=1;we<he.length;we++){let O=he[fe],Z=he[we],se=O.start+O.count,le=Ye(Z.start,x.width,4),_e=Ye(O.start,x.width,4);Z.start<=se+1&&le===_e&&Ye(Z.start+Z.count-1,x.width,4)===le?O.count=Math.max(O.count,Z.start+Z.count-O.start):(++fe,he[fe]=Z)}he.length=fe+1;let $=t.getParameter(n.UNPACK_ROW_LENGTH),j=t.getParameter(n.UNPACK_SKIP_PIXELS),ue=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,x.width);for(let we=0,O=he.length;we<O;we++){let Z=he[we],se=Math.floor(Z.start/4),le=Math.ceil(Z.count/4),_e=se%x.width,Se=Math.floor(se/x.width),ze=le,re=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,_e),t.pixelStorei(n.UNPACK_SKIP_ROWS,Se),t.texSubImage2D(n.TEXTURE_2D,0,_e,Se,ze,re,G,ie,x.data)}b.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,$),t.pixelStorei(n.UNPACK_SKIP_PIXELS,j),t.pixelStorei(n.UNPACK_SKIP_ROWS,ue)}}function Et(b,x,G){let ie=n.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(ie=n.TEXTURE_2D_ARRAY),x.isData3DTexture&&(ie=n.TEXTURE_3D);let ee=pt(b,x),he=x.source;t.bindTexture(ie,b.__webglTexture,n.TEXTURE0+G);let fe=i.get(he);if(he.version!==fe.__version||ee===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let re=tt.getPrimaries(tt.workingColorSpace),Ze=x.colorSpace===Vn?null:tt.getPrimaries(x.colorSpace),Pe=x.colorSpace===Vn||re===Ze?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Pe)}t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment);let j=E(x.image,!1,s.maxTextureSize);j=ve(x,j);let ue=r.convert(x.format,x.colorSpace),we=r.convert(x.type),O=T(x.internalFormat,ue,we,x.normalized,x.colorSpace,x.isVideoTexture);ot(ie,x);let Z,se=x.mipmaps,le=x.isVideoTexture!==!0,_e=fe.__version===void 0||ee===!0,Se=he.dataReady,ze=v(x,j);if(x.isDepthTexture)O=g(x.format===ri,x.type),_e&&(le?t.texStorage2D(n.TEXTURE_2D,1,O,j.width,j.height):t.texImage2D(n.TEXTURE_2D,0,O,j.width,j.height,0,ue,we,null));else if(x.isDataTexture)if(se.length>0){le&&_e&&t.texStorage2D(n.TEXTURE_2D,ze,O,se[0].width,se[0].height);for(let re=0,Ze=se.length;re<Ze;re++)Z=se[re],le?Se&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,Z.width,Z.height,ue,we,Z.data):t.texImage2D(n.TEXTURE_2D,re,O,Z.width,Z.height,0,ue,we,Z.data);x.generateMipmaps=!1}else le?(_e&&t.texStorage2D(n.TEXTURE_2D,ze,O,j.width,j.height),Se&&Nt(x,j,ue,we)):t.texImage2D(n.TEXTURE_2D,0,O,j.width,j.height,0,ue,we,j.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){le&&_e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,O,se[0].width,se[0].height,j.depth);for(let re=0,Ze=se.length;re<Ze;re++)if(Z=se[re],x.format!==zn)if(ue!==null)if(le){if(Se)if(x.layerUpdates.size>0){let Pe=Uu(Z.width,Z.height,x.format,x.type);for(let Ee of x.layerUpdates){let je=Z.data.subarray(Ee*Pe/Z.data.BYTES_PER_ELEMENT,(Ee+1)*Pe/Z.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,Ee,Z.width,Z.height,1,ue,je)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,Z.width,Z.height,j.depth,ue,Z.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,re,O,Z.width,Z.height,j.depth,0,Z.data,0,0);else He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else le?Se&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,re,0,0,0,Z.width,Z.height,j.depth,ue,we,Z.data):t.texImage3D(n.TEXTURE_2D_ARRAY,re,O,Z.width,Z.height,j.depth,0,ue,we,Z.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{le&&_e&&t.texStorage2D(n.TEXTURE_2D,ze,O,se[0].width,se[0].height);for(let re=0,Ze=se.length;re<Ze;re++)Z=se[re],x.format!==zn?ue!==null?le?Se&&t.compressedTexSubImage2D(n.TEXTURE_2D,re,0,0,Z.width,Z.height,ue,Z.data):t.compressedTexImage2D(n.TEXTURE_2D,re,O,Z.width,Z.height,0,Z.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):le?Se&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,Z.width,Z.height,ue,we,Z.data):t.texImage2D(n.TEXTURE_2D,re,O,Z.width,Z.height,0,ue,we,Z.data)}else if(x.isDataArrayTexture)if(le){if(_e&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ze,O,j.width,j.height,j.depth),Se)if(x.layerUpdates.size>0){let re=Uu(j.width,j.height,x.format,x.type);for(let Ze of x.layerUpdates){let Pe=j.data.subarray(Ze*re/j.data.BYTES_PER_ELEMENT,(Ze+1)*re/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ze,j.width,j.height,1,ue,we,Pe)}x.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,ue,we,j.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,O,j.width,j.height,j.depth,0,ue,we,j.data);else if(x.isData3DTexture)le?(_e&&t.texStorage3D(n.TEXTURE_3D,ze,O,j.width,j.height,j.depth),Se&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,ue,we,j.data)):t.texImage3D(n.TEXTURE_3D,0,O,j.width,j.height,j.depth,0,ue,we,j.data);else if(x.isFramebufferTexture){if(_e)if(le)t.texStorage2D(n.TEXTURE_2D,ze,O,j.width,j.height);else{let re=j.width,Ze=j.height;for(let Pe=0;Pe<ze;Pe++)t.texImage2D(n.TEXTURE_2D,Pe,O,re,Ze,0,ue,we,null),re>>=1,Ze>>=1}}else if(x.isHTMLTexture){if(typeof n.texElementSubImage2D=="function"){let re=n.canvas;if(re.getAttribute("content")!=="drawable"&&re.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==re){re.appendChild(j),u.add(x),re.onpaint=je=>{let Lt=je.changedElements;for(let Ln of u)Lt.includes(Ln.image)&&(Ln.needsUpdate=!0)},re.requestPaint();return}let Ze;try{Ze=re.getElementImageDefaultSize(j)}catch(je){if(je.name!=="InvalidStateError")throw je;re.requestPaint();return}let Pe=Math.ceil(Ze.width),Ee=Math.ceil(Ze.height);if(Pe===0||Ee===0)return;(_e||b.__width!==Pe||b.__height!==Ee)&&(t.texImage2D(n.TEXTURE_2D,0,n.RGBA8,Pe,Ee,0,n.RGBA,n.UNSIGNED_BYTE,null),b.__width=Pe,b.__height=Ee),n.texElementSubImage2D(n.TEXTURE_2D,0,0,0,j,{width:Pe,height:Ee}),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(se.length>0){if(le&&_e){let re=Re(se[0]);t.texStorage2D(n.TEXTURE_2D,ze,O,re.width,re.height)}for(let re=0,Ze=se.length;re<Ze;re++)Z=se[re],le?Se&&t.texSubImage2D(n.TEXTURE_2D,re,0,0,ue,we,Z):t.texImage2D(n.TEXTURE_2D,re,O,ue,we,Z);x.generateMipmaps=!1}else if(le){if(_e){let re=Re(j);t.texStorage2D(n.TEXTURE_2D,ze,O,re.width,re.height)}Se&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,ue,we,j)}else t.texImage2D(n.TEXTURE_2D,0,O,ue,we,j);A(x)&&x.mipmapsAutoUpdate===!0&&M(ie),fe.__version=he.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function an(b,x,G){if(x.image.length!==6)return;let ie=pt(b,x),ee=x.source;t.bindTexture(n.TEXTURE_CUBE_MAP,b.__webglTexture,n.TEXTURE0+G);let he=i.get(ee);if(ee.version!==he.__version||ie===!0){t.activeTexture(n.TEXTURE0+G);let fe=tt.getPrimaries(tt.workingColorSpace),$=x.colorSpace===Vn?null:tt.getPrimaries(x.colorSpace),j=x.colorSpace===Vn||fe===$?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,x.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,x.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let ue=x.isCompressedTexture||x.image[0].isCompressedTexture,we=x.image[0]&&x.image[0].isDataTexture,O=[];for(let Ee=0;Ee<6;Ee++)!ue&&!we?O[Ee]=E(x.image[Ee],!0,s.maxCubemapSize):O[Ee]=we?x.image[Ee].image:x.image[Ee],O[Ee]=ve(x,O[Ee]);let Z=O[0],se=r.convert(x.format,x.colorSpace),le=r.convert(x.type),_e=T(x.internalFormat,se,le,x.normalized,x.colorSpace),Se=x.isVideoTexture!==!0,ze=he.__version===void 0||ie===!0,re=ee.dataReady,Ze=v(x,Z);ot(n.TEXTURE_CUBE_MAP,x);let Pe;if(x.isDepthTexture){if(_e=g(x.format===ri,x.type),ze)if(Se)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,_e,Z.width,Z.height);else for(let Ee=0;Ee<6;Ee++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,_e,Z.width,Z.height,0,se,le,null)}else if(ue){Se&&ze&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ze,_e,Z.width,Z.height);for(let Ee=0;Ee<6;Ee++){Pe=O[Ee].mipmaps;for(let je=0;je<Pe.length;je++){let Lt=Pe[je];x.format!==zn?se!==null?Se?re&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je,0,0,Lt.width,Lt.height,se,Lt.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je,_e,Lt.width,Lt.height,0,Lt.data):He("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Se?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je,0,0,Lt.width,Lt.height,se,le,Lt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je,_e,Lt.width,Lt.height,0,se,le,Lt.data)}}}else{if(Pe=x.mipmaps,Se&&ze){Pe.length>0&&Ze++;let Ee=Re(O[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ze,_e,Ee.width,Ee.height)}for(let Ee=0;Ee<6;Ee++)if(we){Se?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,O[Ee].width,O[Ee].height,se,le,O[Ee].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,_e,O[Ee].width,O[Ee].height,0,se,le,O[Ee].data);for(let je=0;je<Pe.length;je++){let Ln=Pe[je].image[Ee].image;Se?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je+1,0,0,Ln.width,Ln.height,se,le,Ln.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je+1,_e,Ln.width,Ln.height,0,se,le,Ln.data)}}else{Se?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,0,0,se,le,O[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,0,_e,se,le,O[Ee]);for(let je=0;je<Pe.length;je++){let Lt=Pe[je];Se?re&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je+1,0,0,se,le,Lt.image[Ee]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Ee,je+1,_e,se,le,Lt.image[Ee])}}}A(x)&&x.mipmapsAutoUpdate===!0&&M(n.TEXTURE_CUBE_MAP),he.__version=ee.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function gt(b,x,G,ie,ee,he){let fe=r.convert(G.format,G.colorSpace),$=r.convert(G.type),j=T(G.internalFormat,fe,$,G.normalized,G.colorSpace),ue=i.get(x),we=i.get(G);if(we.__renderTarget=x,!ue.__hasExternalTextures){let O=Math.max(1,x.width>>he),Z=Math.max(1,x.height>>he);ee===n.TEXTURE_3D||ee===n.TEXTURE_2D_ARRAY?t.texImage3D(ee,he,j,O,Z,x.depth,0,fe,$,null):t.texImage2D(ee,he,j,O,Z,0,fe,$,null)}t.bindFramebuffer(n.FRAMEBUFFER,b),q(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ie,ee,we.__webglTexture,0,de(x)):(ee===n.TEXTURE_2D||ee>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ee<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,ie,ee,we.__webglTexture,he),t.bindFramebuffer(n.FRAMEBUFFER,null)}function yn(b,x,G){if(n.bindRenderbuffer(n.RENDERBUFFER,b),x.depthBuffer){let ie=x.depthTexture,ee=ie&&ie.isDepthTexture?ie.type:null,he=g(x.stencilBuffer,ee),fe=x.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;q(x)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,de(x),he,x.width,x.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,de(x),he,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,he,x.width,x.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,fe,n.RENDERBUFFER,b)}else{let ie=x.textures;for(let ee=0;ee<ie.length;ee++){let he=ie[ee],fe=r.convert(he.format,he.colorSpace),$=r.convert(he.type),j=T(he.internalFormat,fe,$,he.normalized,he.colorSpace);q(x)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,de(x),j,x.width,x.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,de(x),j,x.width,x.height):n.renderbufferStorage(n.RENDERBUFFER,j,x.width,x.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function wt(b,x,G){let ie=x.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,b),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ee=i.get(x.depthTexture);ee.__renderTarget=x;let he=ie?x.depthTexture.image[0]:x.depthTexture.image;(!ee.__webglTexture||he.width!==x.width||he.height!==x.height)&&(he.width=x.width,he.height=x.height,x.depthTexture.needsUpdate=!0),ie?xe(x.depthTexture,0):oe(x.depthTexture,0);let fe=ee.__webglTexture,$=de(x),j=ie?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,ue=x.depthTexture.format===ri?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(x.depthTexture.format===Qn)q(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ue,j,fe,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,ue,j,fe,0);else if(x.depthTexture.format===ri)q(x)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,ue,j,fe,0,$):n.framebufferTexture2D(n.FRAMEBUFFER,ue,j,fe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Zt(b){let x=i.get(b),G=b.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==b.depthTexture){let ie=b.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),ie){let ee=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,ie.removeEventListener("dispose",ee)};ie.addEventListener("dispose",ee),x.__depthDisposeCallback=ee}x.__boundDepthTexture=ie}if(b.depthTexture&&!x.__autoAllocateDepthBuffer)if(G)for(let ie=0;ie<6;ie++)wt(x.__webglFramebuffer[ie],b,ie);else b.texture.mipmaps.length>0?wt(x.__webglFramebuffer[0],b,0):wt(x.__webglFramebuffer,b,0);else if(G){x.__webglDepthbuffer=[];for(let ie=0;ie<6;ie++)if(t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[ie]),x.__webglDepthbuffer[ie]===void 0)x.__webglDepthbuffer[ie]=n.createRenderbuffer(),yn(x.__webglDepthbuffer[ie],b,!1);else{let ee=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=x.__webglDepthbuffer[ie];n.bindRenderbuffer(n.RENDERBUFFER,he),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,he)}}else if(b.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=n.createRenderbuffer(),yn(x.__webglDepthbuffer,b,!1);else{let ee=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=x.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,he),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,he)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function ln(b,x,G){let ie=i.get(b);x!==void 0&&gt(ie.__webglFramebuffer,b,b.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&Zt(b)}function $t(b){let x=b.texture,G=i.get(b),ie=i.get(x);b.addEventListener("dispose",B),L(b);let ee=b.textures,he=b.isWebGLCubeRenderTarget===!0,fe=ee.length>1;if(fe||(ie.__webglTexture===void 0&&(ie.__webglTexture=n.createTexture()),ie.__version=x.version,o.memory.textures++),he){G.__webglFramebuffer=[];for(let $=0;$<6;$++)if(x.mipmaps.length>0){G.__webglFramebuffer[$]=[];for(let j=0;j<x.mipmaps.length;j++)G.__webglFramebuffer[$][j]=n.createFramebuffer()}else G.__webglFramebuffer[$]=n.createFramebuffer()}else{if(x.mipmaps.length>0){G.__webglFramebuffer=[];for(let $=0;$<x.mipmaps.length;$++)G.__webglFramebuffer[$]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(fe)for(let $=0,j=ee.length;$<j;$++){let ue=i.get(ee[$]);ue.__webglTexture===void 0&&(ue.__webglTexture=n.createTexture(),o.memory.textures++)}if(b.samples>0&&q(b)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let $=0;$<ee.length;$++){let j=ee[$];G.__webglColorRenderbuffer[$]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[$]);let ue=r.convert(j.format,j.colorSpace),we=r.convert(j.type),O=T(j.internalFormat,ue,we,j.normalized,j.colorSpace,b.isXRRenderTarget===!0),Z=de(b);n.renderbufferStorageMultisample(n.RENDERBUFFER,Z,O,b.width,b.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+$,n.RENDERBUFFER,G.__webglColorRenderbuffer[$])}n.bindRenderbuffer(n.RENDERBUFFER,null),b.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),yn(G.__webglDepthRenderbuffer,b,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(he){t.bindTexture(n.TEXTURE_CUBE_MAP,ie.__webglTexture),ot(n.TEXTURE_CUBE_MAP,x);for(let $=0;$<6;$++)if(x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)gt(G.__webglFramebuffer[$][j],b,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,j);else gt(G.__webglFramebuffer[$],b,x,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);A(x)?M(n.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}else if(fe){for(let $=0,j=ee.length;$<j;$++){let ue=ee[$],we=i.get(ue),O=n.TEXTURE_2D;(b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(O=b.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(O,we.__webglTexture),ot(O,ue),gt(G.__webglFramebuffer,b,ue,n.COLOR_ATTACHMENT0+$,O,0),A(ue)&&M(O)}t.unbindTexture()}else{let $=n.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&($=b.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture($,ie.__webglTexture),ot($,x),x.mipmaps.length>0)for(let j=0;j<x.mipmaps.length;j++)gt(G.__webglFramebuffer[j],b,x,n.COLOR_ATTACHMENT0,$,j);else gt(G.__webglFramebuffer,b,x,n.COLOR_ATTACHMENT0,$,0);A(x)?M($):x.mipmaps.length>0&&n.texParameteri($,n.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),t.unbindTexture()}b.depthBuffer&&Zt(b)}function F(b){let x=b.textures;for(let G=0,ie=x.length;G<ie;G++){let ee=x[G];if(A(ee)&&ee.mipmapsAutoUpdate===!0){let he=R(b),fe=i.get(ee).__webglTexture;t.bindTexture(he,fe),M(he),t.unbindTexture()}}}let I=[];function D(b){if(b.samples>0){if(q(b)===!1){let x=b.textures,G=b.width,ie=b.height,ee=n.COLOR_BUFFER_BIT,he=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,fe=i.get(b),$=x.length>1;if($)for(let ue=0;ue<x.length;ue++)t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,fe.__webglMultisampledFramebuffer),b.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglFramebuffer);for(let ue=0;ue<x.length;ue++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(ee|=n.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(ee|=n.STENCIL_BUFFER_BIT)),$){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,fe.__webglColorRenderbuffer[ue]);let we=i.get(x[ue]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,we,0)}n.blitFramebuffer(0,0,G,ie,0,0,G,ie,ee,n.NEAREST),l===!0&&(I.length=0,I.push(n.COLOR_ATTACHMENT0+ue),b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&I.push(he),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,I))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),$)for(let ue=0;ue<x.length;ue++){t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.RENDERBUFFER,fe.__webglColorRenderbuffer[ue]);let we=i.get(x[ue]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,fe.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+ue,n.TEXTURE_2D,we,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,fe.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&l){let x=b.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[x])}}}function de(b){return Math.min(s.maxSamples,b.samples)}function q(b){let x=i.get(b);return b.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function qe(b){let x=o.render.frame;h.get(b)!==x&&(h.set(b,x),b.update())}function ve(b,x){let G=b.colorSpace,ie=b.format,ee=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||G!==Hr&&G!==Vn&&(tt.getTransfer(G)===at?(ie!==zn||ee!==mn)&&He("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Be("WebGLTextures: Unsupported texture color space:",G)),x}function Re(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(c.width=b.naturalWidth||b.width,c.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(c.width=b.displayWidth,c.height=b.displayHeight):(c.width=b.width,c.height=b.height),c}this.allocateTextureUnit=Je,this.resetTextureUnits=Q,this.getTextureUnits=ye,this.setTextureUnits=ae,this.setTexture2D=oe,this.setTexture2DArray=ce,this.setTexture3D=Ne,this.setTextureCube=xe,this.rebindTextures=ln,this.setupRenderTarget=$t,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=D,this.setupDepthRenderbuffer=Zt,this.setupFrameBufferTexture=gt,this.useMultisampledRTT=q,this.dispose=W}function Rv(n,e){function t(i,s=Vn){let r,o=tt.getTransfer(s);if(i===mn)return n.UNSIGNED_BYTE;if(i===pl)return n.UNSIGNED_SHORT_4_4_4_4;if(i===ml)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Eu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===yu)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===xu)return n.BYTE;if(i===Su)return n.SHORT;if(i===pr)return n.UNSIGNED_SHORT;if(i===fl)return n.INT;if(i===Hn)return n.UNSIGNED_INT;if(i===pn)return n.FLOAT;if(i===kt)return n.HALF_FLOAT;if(i===vu)return n.ALPHA;if(i===Tu)return n.RGB;if(i===zn)return n.RGBA;if(i===Qn)return n.DEPTH_COMPONENT;if(i===ri)return n.DEPTH_STENCIL;if(i===gl)return n.RED;if(i===_l)return n.RED_INTEGER;if(i===Wi)return n.RG;if(i===xl)return n.RG_INTEGER;if(i===Sl)return n.RGBA_INTEGER;if(i===go||i===_o||i===xo||i===So)if(o===at)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===go)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===_o)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===So)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===go)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===_o)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===xo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===So)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===El||i===yl||i===vl||i===Tl)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===El)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===yl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===vl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Tl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ml||i===bl||i===Al||i===Rl||i===wl||i===Eo||i===Cl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ml||i===bl)return o===at?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Al)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Rl)return r.COMPRESSED_R11_EAC;if(i===wl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===Eo)return r.COMPRESSED_RG11_EAC;if(i===Cl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Il||i===Ol||i===Pl||i===Nl||i===Ll||i===Ul||i===Dl||i===Fl||i===kl||i===Bl||i===Gl||i===Hl||i===zl||i===Vl)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Il)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ol)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Pl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Nl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===Ll)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Ul)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Dl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Fl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===kl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Bl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Gl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Hl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===zl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Vl)return o===at?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Wl||i===Xl||i===Kl)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===Wl)return o===at?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Xl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===ql||i===Yl||i===yo||i===Zl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===ql)return r.COMPRESSED_RED_RGTC1_EXT;if(i===Yl)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===yo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Zl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===xs?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var wv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Cv=`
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

}`,Xu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new Jr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Xt({vertexShader:wv,fragmentShader:Cv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Le(new rn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ku=class extends Gn{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,_=null,y=typeof XRWebGLBinding<"u",m=new Xu,p={},E=t.getContextAttributes(),A=null,M=null,R=[],T=[],g=new ge,v=null,L=null,w=new nn;w.viewport=new xt;let k=new nn;k.viewport=new xt;let B=[w,k],C=new hl,N=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let oe=R[K];return oe===void 0&&(oe=new nr,R[K]=oe),oe.getTargetRaySpace()},this.getControllerGrip=function(K){let oe=R[K];return oe===void 0&&(oe=new nr,R[K]=oe),oe.getGripSpace()},this.getHand=function(K){let oe=R[K];return oe===void 0&&(oe=new nr,R[K]=oe),oe.getHandSpace()};function J(K){let oe=T.indexOf(K.inputSource);if(oe===-1)return;let ce=R[oe];ce!==void 0&&(ce.update(K.inputSource,K.frame,c||o),ce.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){s.removeEventListener("select",J),s.removeEventListener("selectstart",J),s.removeEventListener("selectend",J),s.removeEventListener("squeeze",J),s.removeEventListener("squeezestart",J),s.removeEventListener("squeezeend",J),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",ne);for(let K=0;K<R.length;K++){let oe=T[K];oe!==null&&(T[K]=null,R[K].disconnect(oe))}N=null,W=null,m.reset();for(let K in p)delete p[K];if(e.setRenderTarget(A),f=null,d=null,u=null,s=null,M=null,Je.stop(),i.isPresenting=!1,e.setPixelRatio(v),e.setSize(g.width,g.height,!1),L!==null){let K=L.camera;K.fov=L.fov,K.zoom=L.zoom,K.updateProjectionMatrix(),L=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,i.isPresenting===!0&&He("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){a=K,i.isPresenting===!0&&He("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(A=e.getRenderTarget(),s.addEventListener("select",J),s.addEventListener("selectstart",J),s.addEventListener("selectend",J),s.addEventListener("squeeze",J),s.addEventListener("squeezestart",J),s.addEventListener("squeezeend",J),s.addEventListener("end",V),s.addEventListener("inputsourceschange",ne),E.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(g),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let ce=null,Ne=null,xe=null;E.depth&&(xe=E.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ce=E.stencil?ri:Qn,Ne=E.stencil?xs:Hn);let Xe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Xe),s.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new Pt(d.textureWidth,d.textureHeight,{format:zn,type:mn,depthTexture:new Si(d.textureWidth,d.textureHeight,Ne,void 0,void 0,void 0,void 0,void 0,void 0,ce),stencilBuffer:E.stencil,colorSpace:e.outputColorSpace,samples:E.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let ce={antialias:E.antialias,alpha:!0,depth:E.depth,stencil:E.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,ce),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new Pt(f.framebufferWidth,f.framebufferHeight,{format:zn,type:mn,colorSpace:e.outputColorSpace,stencilBuffer:E.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),Je.setContext(s),Je.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function ne(K){for(let oe=0;oe<K.removed.length;oe++){let ce=K.removed[oe],Ne=T.indexOf(ce);Ne>=0&&(T[Ne]=null,R[Ne].disconnect(ce))}for(let oe=0;oe<K.added.length;oe++){let ce=K.added[oe],Ne=T.indexOf(ce);if(Ne===-1){for(let Xe=0;Xe<R.length;Xe++)if(Xe>=T.length){T.push(ce),Ne=Xe;break}else if(T[Xe]===null){T[Xe]=ce,Ne=Xe;break}if(Ne===-1)break}let xe=R[Ne];xe&&xe.connect(ce)}}function Y(K,oe){oe===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(oe.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let oe=K.near,ce=K.far;m.texture!==null&&(m.depthNear>0&&(oe=m.depthNear),m.depthFar>0&&(ce=m.depthFar)),C.near=k.near=w.near=oe,C.far=k.far=w.far=ce,(N!==C.near||W!==C.far)&&(s.updateRenderState({depthNear:C.near,depthFar:C.far}),N=C.near,W=C.far),C.layers.mask=K.layers.mask|6,w.layers.mask=C.layers.mask&-5,k.layers.mask=C.layers.mask&-3;let Ne=K.parent,xe=C.cameras;Y(C,Ne);for(let Xe=0;Xe<xe.length;Xe++)Y(xe[Xe],Ne);C.projectionMatrix.copy(w.projectionMatrix),C.projectionMatrixInverse.copy(w.projectionMatrixInverse),L===null&&K.isPerspectiveCamera&&(L={camera:K,fov:K.fov,zoom:K.zoom}),Q(K,C,Ne)};function Q(K,oe,ce){ce===null?K.matrix.copy(oe.matrixWorld):(K.matrix.copy(ce.matrixWorld),K.matrix.invert(),K.matrix.multiply(oe.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(oe.projectionMatrix),K.projectionMatrixInverse.copy(oe.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=Qs*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=K)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(C)},this.getCameraTexture=function(K){return p[K]};let ye=null;function ae(K,oe){if(h=oe.getViewerPose(c||o),_=oe,h!==null){let ce=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let Ne=!1;ce.length!==C.cameras.length&&(C.cameras.length=0,Ne=!0);for(let Fe=0;Fe<ce.length;Fe++){let ot=ce[Fe],pt=null;if(f!==null)pt=f.getViewport(ot);else{let Nt=u.getViewSubImage(d,ot);pt=Nt.viewport,Fe===0&&(e.setRenderTargetTextures(M,Nt.colorTexture,Nt.depthStencilTexture),e.setRenderTarget(M))}let Ye=B[Fe];Ye===void 0&&(Ye=new nn,Ye.layers.enable(Fe),Ye.viewport=new xt,B[Fe]=Ye),Ye.matrix.fromArray(ot.transform.matrix),Ye.matrix.decompose(Ye.position,Ye.quaternion,Ye.scale),Ye.projectionMatrix.fromArray(ot.projectionMatrix),Ye.projectionMatrixInverse.copy(Ye.projectionMatrix).invert(),Ye.viewport.set(pt.x,pt.y,pt.width,pt.height),Fe===0&&(C.matrix.copy(Ye.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),Ne===!0&&C.cameras.push(Ye)}let xe=s.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){u=i.getBinding();let Fe=u.getDepthInformation(ce[0]);Fe&&Fe.isValid&&Fe.texture&&m.init(Fe,s.renderState)}if(xe&&xe.includes("camera-access")&&y){e.state.unbindTexture(),u=i.getBinding();for(let Fe=0;Fe<ce.length;Fe++){let ot=ce[Fe].camera;if(ot){let pt=p[ot];pt||(pt=new Jr,p[ot]=pt);let Ye=u.getCameraImage(ot);pt.sourceTexture=Ye}}}}for(let ce=0;ce<R.length;ce++){let Ne=T[ce],xe=R[ce];Ne!==null&&xe!==void 0&&xe.update(Ne,oe,c||o)}ye&&ye(K,oe),oe.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:oe}),_=null}let Je=new wm;Je.setAnimationLoop(ae),this.setAnimationLoop=function(K){ye=K},this.dispose=function(){}}},Iv=new nt,km=new Ke;km.set(-1,0,0,0,1,0,0,0,1);function Ov(n,e){function t(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function i(m,p){p.color.getRGB(m.fogColor.value,Pu(n)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function s(m,p,E,A,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(m,p):p.isMeshLambertMaterial?(r(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(m,p),u(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(m,p),d(m,p),p.isMeshPhysicalMaterial&&f(m,p,M)):p.isMeshMatcapMaterial?(r(m,p),_(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),y(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(o(m,p),p.isLineDashedMaterial&&a(m,p)):p.isPointsMaterial?l(m,p,E,A):p.isSpriteMaterial?c(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,t(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Yt&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,t(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Yt&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,t(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,t(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);let E=e.get(p),A=E.envMap,M=E.envMapRotation;A&&(m.envMap.value=A,m.envMapRotation.value.setFromMatrix4(Iv.makeRotationFromEuler(M)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(km),m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,m.aoMapTransform))}function o(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform))}function a(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function l(m,p,E,A){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*E,m.scale.value=A*.5,p.map&&(m.map.value=p.map,t(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function c(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,t(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,t(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function u(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function d(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,E){m.ior.value=p.ior,p.diffuseRoughness>0&&(m.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Yt&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.retroreflectivity>0&&(m.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=E.texture,m.transmissionSamplerSize.value.set(E.width,E.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,p){p.matcap&&(m.matcap.value=p.matcap)}function y(m,p){let E=e.get(p).light;m.referencePosition.value.setFromMatrixPosition(E.matrixWorld),m.nearDistance.value=E.shadow.camera.near,m.farDistance.value=E.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function Pv(n,e,t,i){let s={},r={};function o(E,A){let M=A.program;i.uniformBlockBinding(E,M,s[E.id])}function a(E,A){let M=s[E.id];M===void 0&&(_(E),M=l(E),s[E.id]=M,E.addEventListener("dispose",m));let R=A.program;i.updateUBOMapping(E,R);let T=e.render.frame;r[E.id]!==T&&(c(E),r[E.id]=T)}function l(E){let A=n.createBuffer(),M=E.__size,R=E.usage;return n.bindBuffer(n.UNIFORM_BUFFER,A),n.bufferData(n.UNIFORM_BUFFER,M,R),n.bindBuffer(n.UNIFORM_BUFFER,null),A}function c(E){let A=s[E.id],M=E.uniforms,R=E.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let T=0,g=M.length;T<g;T++){let v=M[T];if(Array.isArray(v))for(let L=0,w=v.length;L<w;L++)h(v[L],T,L,R);else h(v,T,0,R)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function h(E,A,M,R){if(d(E,A,M,R)===!0){let T=E.__offset,g=E.value;if(Array.isArray(g)){let v=0;for(let L=0;L<g.length;L++){let w=g[L],k=y(w,!0);u(w,E.__data,v),v+=k.storage/Float32Array.BYTES_PER_ELEMENT}}else u(g,E.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,T,E.__data)}}function u(E,A,M){typeof E=="number"||typeof E=="boolean"?A[M]=E:E.isMatrix3?(A[M]=E.elements[0],A[M+1]=E.elements[1],A[M+2]=E.elements[2],A[M+3]=0,A[M+4]=E.elements[3],A[M+5]=E.elements[4],A[M+6]=E.elements[5],A[M+7]=0,A[M+8]=E.elements[6],A[M+9]=E.elements[7],A[M+10]=E.elements[8],A[M+11]=0):ArrayBuffer.isView(E)?A.set(E.subarray(0,A.length-M),M):E.toArray(A,M)}function d(E,A,M,R){let T=E.value,g=A+"_"+M;if(Array.isArray(T)){R[g]===void 0&&(R[g]=[]);let v=R[g],L=!1;for(let w=0;w<T.length;w++)f(T[w],v,w)===!0&&(L=!0);return L}return f(T,R,g)}function f(E,A,M){if(A[M]===void 0)return typeof E=="number"||typeof E=="boolean"?A[M]=E:ArrayBuffer.isView(E)?A[M]=E.slice():A[M]=E.clone(),!0;{let R=A[M];if(typeof E=="number"||typeof E=="boolean"){if(R!==E)return A[M]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(R.equals(E)===!1)return R.copy(E),!0}}return!1}function _(E){let A=E.uniforms,M=0,R=16;for(let g=0,v=A.length;g<v;g++){let L=Array.isArray(A[g])?A[g]:[A[g]];for(let w=0,k=L.length;w<k;w++){let B=L[w],C=Array.isArray(B.value)?B.value:[B.value],N=Array.isArray(A[g])||Array.isArray(B.value),W=M;for(let V=0,ne=C.length;V<ne;V++){let Y=C[V],Q=y(Y,N),ye=M%R,ae=ye%Q.boundary,Je=ye+ae;M+=ae,Je!==0&&R-Je<Q.storage&&(M+=R-Je),V===0&&(W=M),M+=Q.storage}let J=B.type==="int"?Int32Array:B.type==="uint"?Uint32Array:Float32Array;B.__data=new J((M-W)/Float32Array.BYTES_PER_ELEMENT),B.__offset=W}}let T=M%R;return T>0&&(M+=R-T),E.__size=M,E.__cache={},this}function y(E,A){let M={boundary:0,storage:0};return typeof E=="number"||typeof E=="boolean"?(M.boundary=4,M.storage=4):E.isVector2?(M.boundary=8,M.storage=8):E.isVector3||E.isColor?(M.boundary=16,M.storage=12):E.isVector4?(M.boundary=16,M.storage=16):E.isMatrix3?(M.boundary=16,M.storage=48):E.isMatrix4?(M.boundary=16,M.storage=64):E.isTexture?He("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(E)?(M.boundary=16,M.storage=E.byteLength):He("WebGLRenderer: Unsupported uniform value type.",E),A===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function m(E){let A=E.target;A.removeEventListener("dispose",m),n.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function p(){for(let E in s)n.deleteBuffer(s[E]);s={},r={}}return{bind:o,update:a,dispose:p}}var Nv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),oi=null;function Lv(){return oi===null&&(oi=new qr(Nv,16,16,Wi,kt),oi.name="DFG_LUT",oi.minFilter=dn,oi.magFilter=dn,oi.wrapS=Jn,oi.wrapT=Jn,oi.generateMipmaps=!1,oi.needsUpdate=!0),oi}var tc=class{constructor(e={}){let{canvas:t=Qp(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=mn}=e;this.isWebGLRenderer=!0;let _;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=i.getContextAttributes().alpha}else _=o;let y=f,m=new Set([Sl,xl,_l]),p=new Set([mn,Hn,pr,xs,pl,ml]),E=new Uint32Array(4),A=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[],intensity:[]},R=null,T=null,g=[],v=[],L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=si,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let w=this,k=!1,B=null,C=null,N=null,W=null;this._outputColorSpace=un;let J=0,V=0,ne=null,Y=-1,Q=null,ye=new xt,ae=new xt,Je=null,K=new Ae(0),oe=0,ce=t.width,Ne=t.height,xe=1,Xe=null,Mt=null,Fe=new xt(0,0,ce,Ne),ot=new xt(0,0,ce,Ne),pt=!1,Ye=new Li,Nt=new Za,Et=!1,an=!1,gt=new nt,yn=new P,wt=new xt,Zt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ln=!1;function $t(){return ne===null?xe:1}let F=i;function I(S,U){return t.getContext(S,U)}let D,de,q,qe,ve,Re,b,x,G,ie,ee,he,fe,$,j,ue,we,O,Z,se,le,_e,Se;try{let S={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"188"}`),t.addEventListener("webglcontextlost",Ze,!1),t.addEventListener("webglcontextrestored",Pe,!1),t.addEventListener("webglcontextcreationerror",Ee,!1),F===null){let U="webgl2";if(F=I(U,S),F===null)throw I(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ze()}catch(S){throw t.removeEventListener("webglcontextlost",Ze,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),Be("WebGLRenderer: "+S.message),S}function ze(){D=new XE(F),D.init(),le=new Rv(F,D),de=new LE(F,D,e,le),q=new bv(F,D),de.reversedDepthBuffer&&d&&q.buffers.depth.setReversed(!0),C=F.createFramebuffer(),N=F.createFramebuffer(),W=F.createFramebuffer(),qe=new YE(F),ve=new uv,Re=new Av(F,D,q,ve,de,le,qe),b=new WE(w),x=new q_(F),_e=new PE(F,x),G=new KE(F,x,qe,_e),ie=new $E(F,G,x,_e,qe),O=new ZE(F,de,Re),j=new UE(ve),ee=new hv(w,b,D,de,_e,j),he=new Ov(w,ve),fe=new fv,$=new Sv(D),we=new OE(w,b,q,ie,_,l),ue=new Mv(w,ie,de),Se=new Pv(F,qe,de,q),Z=new NE(F,D,qe),se=new qE(F,D,qe),qe.programs=ee.programs,w.capabilities=de,w.extensions=D,w.properties=ve,w.renderLists=fe,w.shadowMap=ue,w.state=q,w.info=qe}y!==mn&&(L=new jE(y,t.width,t.height,a,s,r));let re=new Ku(w,F);this.xr=re,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let S=D.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){let S=D.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(S){S===void 0||S===xe||(xe=S,this.setSize(ce,Ne,!1))},this.getSize=function(S){return S.set(ce,Ne)},this.setSize=function(S,U,X=!0){if(re.isPresenting){He("WebGLRenderer: Can't change size while VR device is presenting.");return}ce=S,Ne=U,t.width=Math.floor(S*xe),t.height=Math.floor(U*xe),X===!0&&(t.style.width=S+"px",t.style.height=U+"px"),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(ce*xe,Ne*xe).floor()},this.setDrawingBufferSize=function(S,U,X){ce=S,Ne=U,xe=X,t.width=Math.floor(S*X),t.height=Math.floor(U*X),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,S,U)},this.setEffects=function(S){if(y===mn){Be("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(S){for(let U=0;U<S.length;U++)if(S[U].isOutputPass===!0){He("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}L.setEffects(S||[])},this.getCurrentViewport=function(S){return S.copy(ye)},this.getViewport=function(S){return S.copy(Fe)},this.setViewport=function(S,U,X,H){S.isVector4?Fe.set(S.x,S.y,S.z,S.w):Fe.set(S,U,X,H),q.viewport(ye.copy(Fe).multiplyScalar($t()).round())},this.getScissor=function(S){return S.copy(ot)},this.setScissor=function(S,U,X,H){S.isVector4?ot.set(S.x,S.y,S.z,S.w):ot.set(S,U,X,H),q.scissor(ae.copy(ot).multiplyScalar($t()).round())},this.getScissorTest=function(){return pt},this.setScissorTest=function(S){q.setScissorTest(pt=S)},this.setOpaqueSort=function(S){Xe=S},this.setTransparentSort=function(S){Mt=S},this.getClearColor=function(S){return S.copy(we.getClearColor())},this.setClearColor=function(){we.setClearColor(...arguments)},this.getClearAlpha=function(){return we.getClearAlpha()},this.setClearAlpha=function(){we.setClearAlpha(...arguments)},this.clear=function(S=!0,U=!0,X=!0){let H=0;if(S){let z=!1;if(ne!==null){let pe=ne.texture.format;z=m.has(pe)}if(z){let pe=ne.texture.type,Ce=p.has(pe),me=we.getClearColor(),be=we.getClearAlpha(),Ue=me.r,We=me.g,it=me.b;Ce?(E[0]=Ue,E[1]=We,E[2]=it,E[3]=be,F.clearBufferuiv(F.COLOR,0,E)):(A[0]=Ue,A[1]=We,A[2]=it,A[3]=be,F.clearBufferiv(F.COLOR,0,A))}else H|=F.COLOR_BUFFER_BIT}U&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),X&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(S){S.setRenderer(this),B=S},this.dispose=function(){t.removeEventListener("webglcontextlost",Ze,!1),t.removeEventListener("webglcontextrestored",Pe,!1),t.removeEventListener("webglcontextcreationerror",Ee,!1),L!==null&&L.dispose(),we.dispose(),fe.dispose(),$.dispose(),Re.dispose(),ve.dispose(),b.dispose(),ie.dispose(),G.dispose(),_e.dispose(),Se.dispose(),ee.dispose(),re.dispose(),re.removeEventListener("sessionstart",pd),re.removeEventListener("sessionend",md),ji.stop()};function Ze(S){S.preventDefault(),Wr("WebGLRenderer: Context Lost."),k=!0}function Pe(){Wr("WebGLRenderer: Context Restored."),k=!1;let S=qe.autoReset,U=ue.enabled,X=ue.autoUpdate,H=ue.needsUpdate,z=ue.type;ze(),qe.autoReset=S,ue.enabled=U,ue.autoUpdate=X,ue.needsUpdate=H,ue.type=z}function Ee(S){Be("WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function je(S){let U=S.target;U.removeEventListener("dispose",je),Lt(U)}function Lt(S){Ln(S),ve.remove(S)}function Ln(S){let U=ve.get(S).programs;U!==void 0&&(U.forEach(function(X){ee.releaseProgram(X)}),(S.isShaderMaterial||S.isNodeMaterial)&&ee.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,X,H,z,pe){U===null&&(U=Zt);let Ce=z.isMesh&&z.matrixWorld.determinantAffine()<0,me=U0(S,U,X,H,z);q.setMaterial(H,Ce);let be=X.index,Ue=1;if(H.wireframe===!0){if(be=G.getWireframeAttribute(X),be===void 0)return;Ue=2}let We=X.drawRange,it=X.attributes.position,Oe=We.start*Ue,et=(We.start+We.count)*Ue;pe!==null&&(Oe=Math.max(Oe,pe.start*Ue),et=Math.min(et,(pe.start+pe.count)*Ue)),be!==null?(Oe=Math.max(Oe,0),et=Math.min(et,be.count)):it!=null&&(Oe=Math.max(Oe,0),et=Math.min(et,it.count));let Ct=et-Oe;if(Ct<0||Ct===1/0)return;_e.setup(z,H,me,X,be);let St,_t=Z;if(be!==null&&(St=x.get(be),_t=se,_t.setIndex(St)),z.isMesh)H.wireframe===!0?(q.setLineWidth(H.wireframeLinewidth*$t()),_t.setMode(F.LINES)):_t.setMode(F.TRIANGLES);else if(z.isLine){let Jt=H.linewidth;Jt===void 0&&(Jt=1),q.setLineWidth(Jt*$t()),z.isLineSegments?_t.setMode(F.LINES):z.isLineLoop?_t.setMode(F.LINE_LOOP):_t.setMode(F.LINE_STRIP)}else z.isPoints?_t.setMode(F.POINTS):z.isSprite&&_t.setMode(F.TRIANGLES);if(z.isBatchedMesh)if(D.get("WEBGL_multi_draw"))_t.renderMultiDraw(z._multiDrawStarts,z._multiDrawCounts,z._multiDrawCount);else{let Jt=z._multiDrawStarts,Ie=z._multiDrawCounts,cn=z._multiDrawCount,lt=be?x.get(be).bytesPerElement:1,Qi=ve.get(H).currentProgram.getUniforms();for(let jt=0;jt<cn;jt++)Qi.setValue(F,"_gl_DrawID",jt),_t.render(Jt[jt]/lt,Ie[jt])}else if(z.isInstancedMesh)_t.renderInstances(Oe,Ct,z.count);else if(X.isInstancedBufferGeometry){let Jt=X._maxInstanceCount!==void 0?X._maxInstanceCount:1/0,Ie=Math.min(X.instanceCount,Jt);_t.renderInstances(Oe,Ct,Ie)}else _t.render(Oe,Ct)};function fd(S,U,X,H){B!==null&&S.isNodeMaterial&&B.setObject(H,S),Et===!0&&j.setState(S,X,!1),S.transparent===!0&&S.side===In&&S.forceSinglePass===!1?(S.side=Yt,S.needsUpdate=!0,Mr(S,U,H),S.side=zi,S.needsUpdate=!0,Mr(S,U,H),S.side=In):Mr(S,U,H)}this.compile=function(S,U,X=null){X===null&&(X=S),B!==null&&B.renderStart(S,U,X),T=$.get(X),T.init(U),v.push(T),X.traverseVisible(function(z){z.isLight&&z.layers.test(U.layers)&&(T.pushLight(z),z.castShadow&&T.pushShadow(z))}),S!==X&&S.traverseVisible(function(z){z.isLight&&z.layers.test(U.layers)&&(T.pushLight(z),z.castShadow&&T.pushShadow(z))}),T.setupLights(),B!==null&&B.updateLights(T.state.lightsArray),an=this.localClippingEnabled,Et=j.init(this.clippingPlanes,an),Et===!0&&j.setGlobalState(this.clippingPlanes,U),B!==null&&ue.render(T.state.shadowsArray,X,U);let H=new Set;return S.traverse(function(z){if(!(z.isMesh||z.isPoints||z.isLine||z.isSprite))return;let pe=z.material;if(pe)if(Array.isArray(pe))for(let Ce=0;Ce<pe.length;Ce++){let me=pe[Ce];fd(me,X,U,z),H.add(me)}else fd(pe,X,U,z),H.add(pe)}),T=v.pop(),B!==null&&B.renderEnd(),H},this.compileAsync=function(S,U,X=null){let H=this.compile(S,U,X);return new Promise(z=>{function pe(){if(H.forEach(function(Ce){let be=ve.get(Ce).currentProgram;(be===void 0||be.isReady())&&H.delete(Ce)}),H.size===0){z(S);return}setTimeout(pe,10)}D.get("KHR_parallel_shader_compile")!==null?pe():setTimeout(pe,10)})};let Vc=null;function N0(S){Vc&&Vc(S)}function pd(){ji.stop()}function md(){ji.start()}let ji=new wm;ji.setAnimationLoop(N0),typeof self<"u"&&ji.setContext(self),this.setAnimationLoop=function(S){Vc=S,re.setAnimationLoop(S),S===null?ji.stop():ji.start()},re.addEventListener("sessionstart",pd),re.addEventListener("sessionend",md),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){Be("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(k===!0)return;B!==null&&B.renderStart(S,U);let X=re.enabled===!0&&re.isPresenting===!0,H=L!==null&&(ne===null||X)&&L.begin(w,ne);if(S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),re.enabled===!0&&re.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(re.cameraAutoUpdate===!0&&re.updateCamera(U),U=re.getCamera()),S.isScene===!0&&S.onBeforeRender(w,S,U,ne),T=$.get(S,v.length),T.init(U),T.state.textureUnits=Re.getTextureUnits(),v.push(T),gt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?Nt.setFromArrayCamera(U):Ye.setFromProjectionMatrix(gt,Cn,U.reversedDepth),an=this.localClippingEnabled,Et=j.init(this.clippingPlanes,an),R=fe.get(S,g.length),R.init(),g.push(R),this.info.render.frame++,re.enabled===!0&&re.isPresenting===!0){let Ce=w.xr.getDepthSensingMesh();Ce!==null&&Wc(Ce,U,-1/0,w.sortObjects)}Wc(S,U,0,w.sortObjects),R.finish(),B!==null&&B.updateLights(T.state.lightsArray),w.sortObjects===!0&&R.sort(Xe,Mt),ln=re.enabled===!1||re.isPresenting===!1||re.hasDepthSensing()===!1,ln&&we.addToRenderList(R,S),this.info.autoReset===!0&&this.info.reset(),Et===!0&&j.beginShadows();let z=T.state.shadowsArray;if(ue.render(z,S,U),Et===!0&&j.endShadows(),(H&&L.hasRenderPass())===!1){let Ce=R.opaque,me=R.transmissive;if(T.setupLights(),U.isArrayCamera){let be=U.cameras;if(me.length>0)for(let Ue=0,We=be.length;Ue<We;Ue++){let it=be[Ue];_d(Ce,me,S,it)}ln&&we.render(S);for(let Ue=0,We=be.length;Ue<We;Ue++){let it=be[Ue];gd(R,S,it,it.viewport)}}else me.length>0&&_d(Ce,me,S,U),ln&&we.render(S),gd(R,S,U)}ne!==null&&V===0&&(Re.updateMultisampleRenderTarget(ne),Re.updateRenderTargetMipmap(ne)),H&&L.end(w),S.isScene===!0&&S.onAfterRender(w,S,U),_e.resetDefaultState(),Y=-1,Q=null,v.pop(),v.length>0?(T=v[v.length-1],Re.setTextureUnits(T.state.textureUnits),Et===!0&&j.setGlobalState(w.clippingPlanes,T.state.camera)):T=null,g.pop(),g.length>0?R=g[g.length-1]:R=null,B!==null&&B.renderEnd()};function Wc(S,U,X,H){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)X=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)T.pushLight(S),S.castShadow&&T.pushShadow(S);else if(S.isSprite){let Ce=U.isArrayCamera?Nt:Ye;if(!S.frustumCulled||S.intersectsFrustum(Ce)){H&&wt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(gt);let me=ie.update(S),be=S.material;be.visible&&R.push(S,me,be,X,wt.z,null,U)}}else if(S.isMesh||S.isLine||S.isPoints){let Ce=U.isArrayCamera?Nt:Ye;if(!S.frustumCulled||S.intersectsFrustum(Ce)){let me=ie.update(S),be=S.material;if(H&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),wt.copy(S.boundingSphere.center)):(me.boundingSphere===null&&me.computeBoundingSphere(),wt.copy(me.boundingSphere.center)),wt.applyMatrix4(S.matrixWorld).applyMatrix4(gt)),Array.isArray(be)){let Ue=me.groups;for(let We=0,it=Ue.length;We<it;We++){let Oe=Ue[We],et=be[Oe.materialIndex];et&&et.visible&&R.push(S,me,et,X,wt.z,Oe,U)}}else be.visible&&R.push(S,me,be,X,wt.z,null,U)}}}let pe=S.children;for(let Ce=0,me=pe.length;Ce<me;Ce++)Wc(pe[Ce],U,X,H)}function gd(S,U,X,H){let{opaque:z,transmissive:pe,transparent:Ce}=S;T.setupLightsView(X),Et===!0&&j.setGlobalState(w.clippingPlanes,X),H&&q.viewport(ye.copy(H)),z.length>0&&Go(z,U,X),pe.length>0&&Go(pe,U,X),Ce.length>0&&Go(Ce,U,X),q.buffers.depth.setTest(!0),q.buffers.depth.setMask(!0),q.buffers.color.setMask(!0),q.setPolygonOffset(!1)}function _d(S,U,X,H){if((X.isScene===!0?X.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[H.id]===void 0){let Oe=D.has("EXT_color_buffer_half_float")||D.has("EXT_color_buffer_float");T.state.transmissionRenderTarget[H.id]=new Pt(1,1,{generateMipmaps:!0,type:Oe?kt:mn,minFilter:_s,samples:Math.max(4,de.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:tt.workingColorSpace})}let pe=T.state.transmissionRenderTarget[H.id],Ce=H.viewport||ye;pe.setSize(Ce.z*w.transmissionResolutionScale,Ce.w*w.transmissionResolutionScale);let me=w.getRenderTarget(),be=w.getActiveCubeFace(),Ue=w.getActiveMipmapLevel();w.setRenderTarget(pe),w.getClearColor(K),oe=w.getClearAlpha(),oe<1&&w.setClearColor(16777215,.5),w.clear(),ln&&we.render(X);let We=w.toneMapping;w.toneMapping=si;let it=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),T.setupLightsView(H),Et===!0&&j.setGlobalState(w.clippingPlanes,H),Go(S,X,H),Re.updateMultisampleRenderTarget(pe),Re.updateRenderTargetMipmap(pe),D.has("WEBGL_multisampled_render_to_texture")===!1){let Oe=!1;for(let et=0,Ct=U.length;et<Ct;et++){let St=U[et],{object:_t,geometry:Jt,material:Ie,group:cn}=St;if(Ie.side===In&&_t.layers.test(H.layers)){let lt=Ie.side;Ie.side=Yt,Ie.needsUpdate=!0,xd(_t,X,H,Jt,Ie,cn),Ie.side=lt,Ie.needsUpdate=!0,Oe=!0}}Oe===!0&&(Re.updateMultisampleRenderTarget(pe),Re.updateRenderTargetMipmap(pe))}w.setRenderTarget(me,be,Ue),w.setClearColor(K,oe),it!==void 0&&(H.viewport=it),w.toneMapping=We}function Go(S,U,X){let H=U.isScene===!0?U.overrideMaterial:null;for(let z=0,pe=S.length;z<pe;z++){let Ce=S[z],{object:me,geometry:be,group:Ue}=Ce,We=Ce.material;We.allowOverride===!0&&H!==null&&(We=H),me.layers.test(X.layers)&&xd(me,U,X,be,We,Ue)}}function xd(S,U,X,H,z,pe){B!==null&&z.isNodeMaterial&&B.setObject(S,z),S.onBeforeRender(w,U,X,H,z,pe),S.modelViewMatrix.multiplyMatrices(X.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),z.onBeforeRender(w,U,X,H,S,pe),z.transparent===!0&&z.side===In&&z.forceSinglePass===!1?(z.side=Yt,z.needsUpdate=!0,w.renderBufferDirect(X,U,H,z,S,pe),z.side=zi,z.needsUpdate=!0,w.renderBufferDirect(X,U,H,z,S,pe),z.side=In):w.renderBufferDirect(X,U,H,z,S,pe),S.onAfterRender(w,U,X,H,z,pe)}function Sd(S){let U=0;for(let X of S)X.texture!==null&&U++;return U}function Mr(S,U,X){U.isScene!==!0&&(U=Zt);let H=ve.get(S),z=T.state.lights,pe=T.state.shadowsArray,Ce=z.state.version,me=ee.getParameters(S,z.state,pe,U,X,T.state.lightProbeGridArray),be=ee.getProgramCacheKey(me),Ue=H.programs;H.environment=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?U.environment:null,H.fog=U.fog;let We=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap;H.envMap=b.get(S.envMap||H.environment,We),H.envMapRotation=H.environment!==null&&S.envMap===null?U.environmentRotation:S.envMapRotation,Ue===void 0&&(S.addEventListener("dispose",je),Ue=new Map,H.programs=Ue,H.programVariants=new Map);let it=Ue.get(be);if(it!==void 0){if(H.currentProgram===it&&H.lightsStateVersion===Ce)return yd(S,me),it}else me.uniforms=ee.getUniforms(S),B!==null&&S.isNodeMaterial&&B.build(S,X,me),S.onBeforeCompile(me,w),it=ee.acquireProgram(me,be),Ue.set(be,it),H.uniforms=me.uniforms;let Oe=H.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Oe.clippingPlanes=j.uniform),yd(S,me),H.needsLights=F0(S),H.lightsStateVersion=Ce,H.needsLights&&(Oe.ambientLightColor.value=z.state.ambient,Oe.sunLights.value=z.state.sun,Oe.sunLightShadows.value=z.state.sunShadow,Oe.directionalLights.value=z.state.directional,Oe.directionalLightShadows.value=z.state.directionalShadow,Oe.spotLights.value=z.state.spot,Oe.spotLightShadows.value=z.state.spotShadow,Oe.rectAreaLights.value=z.state.rectArea,Oe.ltc_1.value=z.state.rectAreaLTC1,Oe.ltc_2.value=z.state.rectAreaLTC2,Oe.pointLights.value=z.state.point,Oe.pointLightShadows.value=z.state.pointShadow,Oe.hemisphereLights.value=z.state.hemi,Oe.sunShadowMatrix.value=z.state.sunShadowMatrix,Oe.sunShadowCascade.value=z.state.sunShadowCascade,Oe.directionalShadowMatrix.value=z.state.directionalShadowMatrix,Oe.spotLightMatrix.value=z.state.spotLightMatrix,Oe.spotLightMap.value=z.state.spotLightMap,Oe.pointShadowMatrix.value=z.state.pointShadowMatrix),H.numLightProbeGrids=Sd(T.state.lightProbeGridArray),H.currentProgram=it,H.uniformsList=null,it}function L0(S,U,X,H,z){let pe=ve.get(S),Ce=pe.currentProgram.id+","+H+","+z,me=pe.programVariants.get(Ce);return me===void 0?(me=Mr(S,U,X),pe.programVariants.set(Ce,me)):(pe.currentProgram=me,pe.uniformsList=null,pe.outputColorSpace=H,pe.toneMapping=z),me}function Ed(S){if(S.uniformsList===null){let U=S.currentProgram.getUniforms();S.uniformsList=mr.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function yd(S,U){let X=ve.get(S);X.outputColorSpace=U.outputColorSpace,X.batching=U.batching,X.batchingColor=U.batchingColor,X.instancing=U.instancing,X.instancingColor=U.instancingColor,X.instancingMorph=U.instancingMorph,X.skinning=U.skinning,X.morphTargets=U.morphTargets,X.morphNormals=U.morphNormals,X.morphColors=U.morphColors,X.morphTargetsCount=U.morphTargetsCount,X.numClippingPlanes=U.numClippingPlanes,X.numIntersection=U.numClipIntersection,X.vertexAlphas=U.vertexAlphas,X.vertexTangents=U.vertexTangents,X.toneMapping=U.toneMapping}function U0(S,U,X,H,z){U.isScene!==!0&&(U=Zt),Re.resetTextureUnits();let pe=U.fog,Ce=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?U.environment:null,me=ne===null?w.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:tt.workingColorSpace,be=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Ue=b.get(H.envMap||Ce,be),We=H.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,it=!!X.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Oe=!!X.morphAttributes.position,et=!!X.morphAttributes.normal,Ct=!!X.morphAttributes.color,St=si;H.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(St=w.toneMapping);let _t=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,Jt=_t!==void 0?_t.length:0,Ie=ve.get(H),cn=T.state.lights;if(Et===!0&&(an===!0||S!==Q)){let yt=S===Q&&H.id===Y;j.setState(H,S,yt)}let lt=!1,Qi=!1;H.version===Ie.__version?Ie.needsLights&&Ie.lightsStateVersion!==cn.state.version||z.isBatchedMesh&&Ie.batching===!1||!z.isBatchedMesh&&Ie.batching===!0||z.isBatchedMesh&&Ie.batchingColor===!0&&z._colorsTexture===null||z.isBatchedMesh&&Ie.batchingColor===!1&&z._colorsTexture!==null||z.isInstancedMesh&&Ie.instancing===!1||!z.isInstancedMesh&&Ie.instancing===!0||z.isSkinnedMesh&&Ie.skinning===!1||!z.isSkinnedMesh&&Ie.skinning===!0||z.isInstancedMesh&&Ie.instancingColor===!0&&z.instanceColor===null||z.isInstancedMesh&&Ie.instancingColor===!1&&z.instanceColor!==null||z.isInstancedMesh&&Ie.instancingMorph===!0&&z.morphTexture===null||z.isInstancedMesh&&Ie.instancingMorph===!1&&z.morphTexture!==null||Ie.envMap!==Ue||H.fog===!0&&Ie.fog!==pe||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==j.numPlanes||Ie.numIntersection!==j.numIntersection)||Ie.vertexAlphas!==We||Ie.vertexTangents!==it||Ie.morphTargets!==Oe||Ie.morphNormals!==et||Ie.morphColors!==Ct||Ie.morphTargetsCount!==Jt||Ie.numLightProbeGrids!==Sd(T.state.lightProbeGridArray)?lt=!0:(Ie.outputColorSpace!==me||Ie.toneMapping!==St)&&(Qi=!0):(lt=!0,Ie.__version=H.version);let jt=Ie.currentProgram;(lt===!0||Qi===!0)&&(jt=Qi===!0?L0(H,U,z,me,St):Mr(H,U,z),B&&H.isNodeMaterial&&B.onUpdateProgram(H,jt,Ie));let Ho=!1,Ri=!1,es=!1,rt=jt.getUniforms(),Vt=Ie.uniforms;if(q.useProgram(jt.program)&&(Ho=!0,Ri=!0,es=!0),H.id!==Y&&(Y=H.id,Ri=!0),Ho||Q!==S){q.buffers.depth.getReversed()&&S.reversedDepth!==!0&&(S._reversedDepth=!0,S.updateProjectionMatrix()),rt.setValue(F,"projectionMatrix",S.projectionMatrix),rt.setValue(F,"viewMatrix",S.matrixWorldInverse);let Ft=rt.map.cameraPosition;Ft!==void 0&&Ft.setValue(F,yn.setFromMatrixPosition(S.matrixWorld)),de.logarithmicDepthBuffer&&rt.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&rt.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),Q!==S&&(Q=S,Ri=!0,es=!0)}if(Ie.needsLights&&(cn.state.sunShadowMap.length>0&&rt.setValue(F,"sunShadowMap",cn.state.sunShadowMap,Re),cn.state.directionalShadowMap.length>0&&rt.setValue(F,"directionalShadowMap",cn.state.directionalShadowMap,Re),cn.state.spotShadowMap.length>0&&rt.setValue(F,"spotShadowMap",cn.state.spotShadowMap,Re),cn.state.pointShadowMap.length>0&&rt.setValue(F,"pointShadowMap",cn.state.pointShadowMap,Re)),z.isSkinnedMesh){rt.setOptional(F,z,"bindMatrix"),rt.setOptional(F,z,"bindMatrixInverse");let yt=z.skeleton;yt&&(yt.boneTexture===null&&yt.computeBoneTexture(),rt.setValue(F,"boneTexture",yt.boneTexture,Re))}z.isBatchedMesh&&(rt.setOptional(F,z,"batchingTexture"),rt.setValue(F,"batchingTexture",z._matricesTexture,Re),rt.setOptional(F,z,"batchingIdTexture"),rt.setValue(F,"batchingIdTexture",z._indirectTexture,Re),rt.setOptional(F,z,"batchingColorTexture"),z._colorsTexture!==null&&rt.setValue(F,"batchingColorTexture",z._colorsTexture,Re));let Un=X.morphAttributes;if((Un.position!==void 0||Un.normal!==void 0||Un.color!==void 0)&&O.update(z,X,jt),(Ri||Ie.receiveShadow!==z.receiveShadow)&&(Ie.receiveShadow=z.receiveShadow,rt.setValue(F,"receiveShadow",z.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&U.environment!==null&&(Vt.envMapIntensity.value=U.environmentIntensity),Vt.dfgLUT!==void 0&&(Vt.dfgLUT.value=Lv()),Ri){if(rt.setValue(F,"toneMappingExposure",w.toneMappingExposure),Ie.needsLights&&D0(Vt,es),pe&&H.fog===!0&&he.refreshFogUniforms(Vt,pe),he.refreshMaterialUniforms(Vt,H,xe,Ne,T.state.transmissionRenderTarget[S.id]),Ie.needsLights&&Ie.numLightProbeGrids>0){let yt=M,Ft=0;for(let Yn of T.state.lightProbeGridArray)Yn.texture!==null&&(yt.textures[Ft]=Yn.texture,yt.min[Ft]=Yn.boundingBox.min,yt.max[Ft]=Yn.boundingBox.max,yt.resolution[Ft]=Yn.resolution,yt.intensity[Ft]=Yn.intensity,Ft++);for(let Yn in yt)yt[Yn].length=Ft;Vt.probesSH.value=yt.textures,Vt.probesMin.value=yt.min,Vt.probesMax.value=yt.max,Vt.probesResolution.value=yt.resolution,Vt.probesIntensity.value=yt.intensity}mr.upload(F,Ed(Ie),Vt,Re)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(mr.upload(F,Ed(Ie),Vt,Re),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&rt.setValue(F,"center",z.center),rt.setValue(F,"modelViewMatrix",z.modelViewMatrix),rt.setValue(F,"normalMatrix",z.normalMatrix),rt.setValue(F,"modelMatrix",z.matrixWorld),H.uniformsGroups!==void 0){let yt=H.uniformsGroups;for(let Ft=0,Yn=yt.length;Ft<Yn;Ft++){let Td=yt[Ft];Se.update(Td,jt),Se.bind(Td,jt)}}return jt}function D0(S,U){S.ambientLightColor.needsUpdate=U,S.sunLights.needsUpdate=U,S.sunLightShadows.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function F0(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(S,U,X){let H=ve.get(S);H.__autoAllocateDepthBuffer=S.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),ve.get(S.texture).__webglTexture=U,ve.get(S.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:X,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(S,U){let X=ve.get(S);X.__webglFramebuffer=U,X.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,X=0){ne=S,J=U,V=X;let H=null,z=!1,pe=!1;if(S){let me=ve.get(S);if(me.__useDefaultFramebuffer!==void 0){q.bindFramebuffer(F.FRAMEBUFFER,me.__webglFramebuffer),ye.copy(S.viewport),ae.copy(S.scissor),Je=S.scissorTest,q.viewport(ye),q.scissor(ae),q.setScissorTest(Je),Y=-1;return}else if(me.__webglFramebuffer===void 0)Re.setupRenderTarget(S);else if(me.__hasExternalTextures)Re.rebindTextures(S,ve.get(S.texture).__webglTexture,ve.get(S.depthTexture).__webglTexture);else if(S.depthBuffer){let We=S.depthTexture;if(me.__boundDepthTexture!==We){if(We!==null&&ve.has(We)&&(S.width!==We.image.width||S.height!==We.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Re.setupDepthRenderbuffer(S)}}let be=S.texture;(be.isData3DTexture||be.isDataArrayTexture||be.isCompressedArrayTexture)&&(pe=!0);let Ue=ve.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(Ue[U])?H=Ue[U][X]:H=Ue[U],z=!0):S.samples>0&&Re.useMultisampledRTT(S)===!1?H=ve.get(S).__webglMultisampledFramebuffer:Array.isArray(Ue)?H=Ue[X]:H=Ue,ye.copy(S.viewport),ae.copy(S.scissor),Je=S.scissorTest}else ye.copy(Fe).multiplyScalar(xe).round(),ae.copy(ot).multiplyScalar(xe).round(),Je=pt;if(X!==0&&(H=C),q.bindFramebuffer(F.FRAMEBUFFER,H)&&q.drawBuffers(S,H),q.viewport(ye),q.scissor(ae),q.setScissorTest(Je),z){let me=ve.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,me.__webglTexture,X)}else if(pe){let me=U;for(let be=0;be<S.textures.length;be++){let Ue=ve.get(S.textures[be]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+be,Ue.__webglTexture,X,me)}}else if(S!==null&&X!==0){let me=ve.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,me.__webglTexture,X)}Y=-1};function vd(S){let U=ve.get(S);return(U.__readFormat!==S.format||U.__readType!==S.type)&&(U.__readFormat=S.format,U.__readType=S.type,U.__formatReadable=de.textureFormatReadable(S.format),U.__typeReadable=de.textureTypeReadable(S.type)),U}this.readRenderTargetPixels=function(S,U,X,H,z,pe,Ce,me=0){if(!(S&&S.isWebGLRenderTarget)){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let be=ve.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ce!==void 0&&(be=be[Ce]),Array.isArray(be)&&(be=be[0]),be){let Ue=q.getBoundFramebuffer(F.READ_FRAMEBUFFER);q.bindFramebuffer(F.READ_FRAMEBUFFER,be);try{let We=S.textures[me],it=We.format,Oe=We.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+me);let et=vd(We);if(et.__formatReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(et.__typeReadable===!1){Be("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-H&&X>=0&&X<=S.height-z&&F.readPixels(U,X,H,z,le.convert(it),le.convert(Oe),pe)}finally{q.bindFramebuffer(F.READ_FRAMEBUFFER,Ue)}}},this.readRenderTargetPixelsAsync=async function(S,U,X,H,z,pe,Ce,me=0){if(!(S&&S.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=ve.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&Ce!==void 0&&(be=be[Ce]),Array.isArray(be)&&(be=be[0]),be)if(U>=0&&U<=S.width-H&&X>=0&&X<=S.height-z){let Ue=q.getBoundFramebuffer(F.READ_FRAMEBUFFER);q.bindFramebuffer(F.READ_FRAMEBUFFER,be);let We=S.textures[me],it=We.format,Oe=We.type;S.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+me);let et=vd(We);if(et.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(et.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ct=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Ct),F.bufferData(F.PIXEL_PACK_BUFFER,pe.byteLength,F.STREAM_READ),F.readPixels(U,X,H,z,le.convert(it),le.convert(Oe),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),q.bindFramebuffer(F.READ_FRAMEBUFFER,Ue);let St=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await tm(F,St,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Ct),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,pe),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Ct),F.deleteSync(St),pe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(S,U=null,X=0){let H=Math.pow(2,-X),z=Math.floor(S.image.width*H),pe=Math.floor(S.image.height*H),Ce=U!==null?U.x:0,me=U!==null?U.y:0;Re.setTexture2D(S,0),q.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,X,0,0,Ce,me,z,pe),q.unbindTexture()},this.copyTextureToTexture=function(S,U,X=null,H=null,z=0,pe=0){let Ce,me,be,Ue,We,it,Oe,et,Ct,St=S.isCompressedTexture?S.mipmaps[pe]:S.image;if(X!==null)Ce=X.max.x-X.min.x,me=X.max.y-X.min.y,be=X.isBox3?X.max.z-X.min.z:1,Ue=X.min.x,We=X.min.y,it=X.isBox3?X.min.z:0;else{let rt=Math.pow(2,-z);Ce=Math.floor(S.width*rt),me=Math.floor(S.height*rt),S.isDataArrayTexture?be=St.depth:S.isData3DTexture?be=Math.floor(St.depth*rt):be=1,Ue=0,We=0,it=0}H!==null?(Oe=H.x,et=H.y,Ct=H.z):(Oe=0,et=0,Ct=0);let _t=le.convert(U.format),Jt=le.convert(U.type),Ie;U.isData3DTexture?(Re.setTexture3D(U,0),Ie=F.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(Re.setTexture2DArray(U,0),Ie=F.TEXTURE_2D_ARRAY):(Re.setTexture2D(U,0),Ie=F.TEXTURE_2D),q.activeTexture(F.TEXTURE0),q.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,U.flipY),q.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),q.pixelStorei(F.UNPACK_ALIGNMENT,U.unpackAlignment);let cn=q.getParameter(F.UNPACK_ROW_LENGTH),lt=q.getParameter(F.UNPACK_IMAGE_HEIGHT),Qi=q.getParameter(F.UNPACK_SKIP_PIXELS),jt=q.getParameter(F.UNPACK_SKIP_ROWS),Ho=q.getParameter(F.UNPACK_SKIP_IMAGES);q.pixelStorei(F.UNPACK_ROW_LENGTH,St.width),q.pixelStorei(F.UNPACK_IMAGE_HEIGHT,St.height),q.pixelStorei(F.UNPACK_SKIP_PIXELS,Ue),q.pixelStorei(F.UNPACK_SKIP_ROWS,We),q.pixelStorei(F.UNPACK_SKIP_IMAGES,it);let Ri=S.isDataArrayTexture||S.isData3DTexture,es=U.isDataArrayTexture||U.isData3DTexture;if(S.isDepthTexture){let rt=ve.get(S),Vt=ve.get(U),Un=ve.get(rt.__renderTarget),yt=ve.get(Vt.__renderTarget);q.bindFramebuffer(F.READ_FRAMEBUFFER,Un.__webglFramebuffer),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,yt.__webglFramebuffer);for(let Ft=0;Ft<be;Ft++)Ri&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ve.get(S).__webglTexture,z,it+Ft),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,ve.get(U).__webglTexture,pe,Ct+Ft)),F.blitFramebuffer(Ue,We,Ue+Ce,We+me,Oe,et,Oe+Ce,et+me,F.DEPTH_BUFFER_BIT,F.NEAREST);q.bindFramebuffer(F.READ_FRAMEBUFFER,null),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(z!==0||S.isRenderTargetTexture||ve.has(S)){let rt=ve.get(S),Vt=ve.get(U);q.bindFramebuffer(F.READ_FRAMEBUFFER,N),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,W);for(let Un=0;Un<be;Un++)Ri?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,rt.__webglTexture,z,it+Un):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,rt.__webglTexture,z),es?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Vt.__webglTexture,pe,Ct+Un):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Vt.__webglTexture,pe),z!==0?F.blitFramebuffer(Ue,We,Ue+Ce,We+me,Oe,et,Oe+Ce,et+me,F.COLOR_BUFFER_BIT,F.NEAREST):es?F.copyTexSubImage3D(Ie,pe,Oe,et,Ct+Un,Ue,We,Ce,me):F.copyTexSubImage2D(Ie,pe,Oe,et,Ue,We,Ce,me);q.bindFramebuffer(F.READ_FRAMEBUFFER,null),q.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else es?S.isDataTexture||S.isData3DTexture?F.texSubImage3D(Ie,pe,Oe,et,Ct,Ce,me,be,_t,Jt,St.data):U.isCompressedArrayTexture?F.compressedTexSubImage3D(Ie,pe,Oe,et,Ct,St.width,St.height,be,_t,St.data):F.texSubImage3D(Ie,pe,Oe,et,Ct,Ce,me,be,_t,Jt,St):S.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,pe,Oe,et,Ce,me,_t,Jt,St.data):S.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,pe,Oe,et,St.width,St.height,_t,St.data):F.texSubImage2D(F.TEXTURE_2D,pe,Oe,et,Ce,me,_t,Jt,St);q.pixelStorei(F.UNPACK_ROW_LENGTH,cn),q.pixelStorei(F.UNPACK_IMAGE_HEIGHT,lt),q.pixelStorei(F.UNPACK_SKIP_PIXELS,Qi),q.pixelStorei(F.UNPACK_SKIP_ROWS,jt),q.pixelStorei(F.UNPACK_SKIP_IMAGES,Ho),pe===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&F.generateMipmap(Ie),q.unbindTexture()},this.initRenderTarget=function(S){ve.get(S).__webglFramebuffer===void 0&&Re.setupRenderTarget(S)},this.initTexture=function(S){S.isCubeTexture?Re.setTextureCube(S,0):S.isData3DTexture?Re.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?Re.setTexture2DArray(S,0):Re.setTexture2D(S,0),q.unbindTexture()},this.resetState=function(){J=0,V=0,ne=null,q.reset(),_e.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Cn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=tt._getDrawingBufferColorSpace(e),t.unpackColorSpace=tt._getUnpackColorSpace()}};var Rt={x0:-16,z0:-11,x1:16,z1:11},Ro=2.3,Ki=4,li=5,mt={manager:{id:"manager",title:"M\xDCD\xDCR",rect:{x0:-16,z0:-11,x1:-8.5,z1:-4},color:14721852},research:{id:"research",title:"ARA\u015ETIRMA & PLANLAMA",rect:{x0:-8.5,z0:-11,x1:0,z1:-4},color:4163288},dev:{id:"dev",title:"GEL\u0130\u015ET\u0130RME",rect:{x0:0,z0:-11,x1:8.5,z1:-4},color:2859887},design:{id:"design",title:"TASARIM & \u0130\xC7ER\u0130K",rect:{x0:-8.5,z0:-1.5,x1:-1,z1:5.5},color:14705022},qa:{id:"qa",title:"QA & DENET\u0130M",rect:{x0:1,z0:-1.5,x1:8.5,z1:5.5},color:9071574},tech:{id:"tech",title:"TEKN\u0130K DEPARTMAN",rect:{x0:8.5,z0:-11,x1:16,z1:2},color:2605272},coffee:{id:"coffee",title:"KAHVE MOLASI",rect:{x0:-16,z0:-1.5,x1:-8.5,z1:11},color:14256718},library:{id:"library",title:"K\xDCT\xDCPHANE & AR\u015E\u0130V",rect:{x0:8.5,z0:2,x1:16,z1:11},color:13209402},lobby:{id:"lobby",title:"AI OF\u0130S",rect:{x0:-8.5,z0:5.5,x1:8.5,z1:11},color:9280168}},wo=["research","dev","design","qa"],sc={research:"Ara\u015Ft\u0131rma",dev:"Geli\u015Ftirme",design:"Tasar\u0131m",qa:"QA"},Co=[{axis:"z",at:-8.5,from:-11,to:-4,doors:[]},{axis:"x",at:-4,from:-16,to:-8.5,doors:[{at:-10.4,width:1.6}]},{axis:"z",at:0,from:-11,to:-4,doors:[]},{axis:"x",at:-4,from:-8.5,to:0,doors:[{at:-5.5,width:1.6}]},{axis:"x",at:-4,from:0,to:8.5,doors:[{at:3,width:1.6}]},{axis:"x",at:-1.5,from:-8.5,to:-1,doors:[{at:-3.6,width:1.6}]},{axis:"x",at:5.5,from:-8.5,to:-1,doors:[{at:-3.6,width:1.6}]},{axis:"z",at:-1,from:-1.5,to:5.5,doors:[]},{axis:"x",at:-1.5,from:1,to:8.5,doors:[{at:2.7,width:1.6}]},{axis:"x",at:5.5,from:1,to:8.5,doors:[{at:2.7,width:1.6}]},{axis:"z",at:1,from:-1.5,to:5.5,doors:[]},{axis:"z",at:8.5,from:-11,to:2,doors:[{at:-2.75,width:1.7}]},{axis:"x",at:2,from:8.5,to:16,doors:[{at:10.1,width:1.7}]},{axis:"z",at:8.5,from:2,to:11,doors:[{at:8.2,width:1.7}]},{axis:"x",at:-1.5,from:-16,to:-8.5,doors:[{at:-11.4,width:2}]},{axis:"z",at:-8.5,from:-1.5,to:11,doors:[{at:8.2,width:1.7}]}],Ht=Math.PI/2,gn=[],qi=new Map;function st(n,e,t,i,s,r,o=0,a){let l={kind:n,zone:e,x:t,z:i,w:s,d:r,rot:o,ref:a,index:gn.filter(c=>c.kind===n).length};return gn.push(l),l}function Ot(n,e,t,i,s,r,o=0,a={x:i,z:s}){qi.set(n,{id:n,kind:e,zone:t,x:i,z:s,facing:r,seat:o,approach:a})}function Bm(n,e,t){let i=Math.cos(n.rot),s=Math.sin(n.rot);return{x:n.x+e*i+t*s,z:n.z-e*s+t*i}}function rc(n,e,t,i,s,r,o,a,l,c=0){let h=st(n,s,r,o,a,l,c,t),u=Bm(h,0,l/2+.34);st(e,s,u.x,u.z,.56,.56,c+Math.PI,t),Ot(t,i,s,u.x,u.z,c+Math.PI,.42,Bm(h,0,l/2+1.1))}rc("execDesk","execChair","mgr-desk","managerDesk","manager",-12.5,-7.2,2.6,1.05,Math.PI);Ot("mgr-board","managerBoard","manager",-14.3,-9.9,1.9);Ot("mgr-front","managerFront","manager",-10.3,-5.9,.5);st("guestChair","manager",-13.3,-5.7,.6,.6,Math.PI);st("guestChair","manager",-12,-5.7,.6,.6,Math.PI);st("cabinet","manager",-15.6,-7.4,2.2,.5,Ht);st("bigPlant","manager",-15.4,-4.8,.7,.7);st("bigPlant","manager",-9.2,-10.3,.7,.7);var Gm={research:[-6.9,-4.25,-1.6],dev:[1.6,4.25,6.9],design:[-7.2,-4.75,-2.3],qa:[4.9,7.25]};for(let n of wo){let e=mt[n].rect.z0;[1.5,4.15].forEach((t,i)=>Gm[n].forEach((s,r)=>{rc("desk","chair",`${n}-${i*Gm[n].length+r+1}`,"desk",n,s,e+t,1.5,.75)}))}st("plant","research",-8.05,-4.45,.45,.45);st("plant","dev",8.05,-4.45,.45,.45);st("plant","design",-8.05,5.05,.45,.45);st("plant","qa",8.05,5.05,.45,.45);for(let[n,e]of[.7,2,3.3].entries())Ot(`review-${n+1}`,"review","qa",2.35,e,-Ht);for(let n=0;n<Ki;n++){let e=9.75+n*1.4;st("rack","tech",e,-10.25,1.15,.95,0,String(n)),Ot(`rack-${n+1}`,"rack","tech",e,-8.95,Math.PI)}st("cooling","tech",15.35,-10.25,.95,.95);[[12.35,-6.7],[14.65,-6.7],[12.35,-3.5],[14.65,-3.5]].forEach(([n,e],t)=>{rc("bashDesk","chair",`bash-${t+1}`,"bash","tech",n,e,1.55,.8)});rc("analysisDesk","chair","analysis","analysis","tech",9.35,-6.4,1.7,.6,Ht);st("elevator","tech",15.25,1.15,1.3,1.3,-Ht);Ot("service","service","tech",14.1,1.15,-Ht);st("counter","coffee",-15.5,2.3,4.4,.85,Ht);st("fridge","coffee",-15.5,-.75,.85,.8,Ht);Ot("machine-1","machine","coffee",-14.55,1.5,-Ht);Ot("machine-2","machine","coffee",-14.55,2.7,-Ht);[[-12.1,1.3],[-10.4,3.7]].forEach(([n,e],t)=>{st("bistro","coffee",n,e,.8,.8);for(let[i,s]of[-1,1].entries())st("stool","coffee",n+s*.78,e,.36,.36),Ot(`bistro-${t*2+i+1}`,"coffeeSeat","coffee",n+s*.78,e,-s*Ht,.6,{x:n+s*.85,z:e+.6})});st("sofa","coffee",-15.35,7.6,2.8,.95,Ht);Ot("sofa-1","coffeeSeat","coffee",-15.2,6.95,Ht,.38,{x:-14.4,z:6.95});Ot("sofa-2","coffeeSeat","coffee",-15.2,8.25,Ht,.38,{x:-14.4,z:8.25});st("coffeeTable","coffee",-13.3,7.6,1.5,.8,Ht);[6.8,8.6].forEach((n,e)=>{st("armchair","coffee",-11.4,n,.9,.9,-Ht),Ot(`armchair-${e+1}`,"coffeeSeat","coffee",-11.5,n,-Ht,.38,{x:-12.25,z:n})});Ot("stand-1","coffeeStand","coffee",-13.6,4.4,2.2);Ot("stand-2","coffeeStand","coffee",-12.7,4.9,-1.2);Ot("stand-3","coffeeStand","coffee",-13.2,3.7,.2);st("water","coffee",-9.1,-.85,.45,.45);st("bigPlant","coffee",-15.4,10.3,.7,.7);st("bigPlant","coffee",-9.2,10.3,.7,.7);st("shelf","library",12.5,2.4,2.1,.5,0);st("shelf","library",14.75,2.4,2.1,.5,0);st("shelf","library",8.9,4.9,2.6,.5,Ht);Ot("shelf-1","shelf","library",12.5,3.15,Math.PI);Ot("shelf-2","shelf","library",14.75,3.15,Math.PI);Ot("shelf-3","shelf","library",9.65,4.4,-Ht);Ot("shelf-4","shelf","library",9.65,5.4,-Ht);[[12.2,5.9],[13.9,8.9]].forEach(([n,e],t)=>{st("readTable","library",n,e,2,.95);for(let[i,s]of[-1,1].entries()){let r=n+s*.45,o=e+s*.83,a=s>0?Math.PI:0;st("chair","library",r,o,.56,.56,a),Ot(`read-${t*2+i+1}`,"read","library",r,o,a,.42,{x:r-s*.75,z:e+s*.95})}});st("plant","library",15.5,10.5,.45,.45);st("plant","library",9,10.5,.45,.45);st("reception","lobby",-5.3,8,2.6,.9);st("bench","lobby",5.4,9.9,2.6,.7,Math.PI);st("bigPlant","lobby",3.5,10.2,.7,.7);st("bigPlant","lobby",7.7,10.2,.7,.7);st("bigPlant","lobby",-7.8,10.2,.7,.7);Ot("entrance","entrance","lobby",0,10.4,Math.PI);for(let n=0;n<8;n++)Ot(`overflow-${n+1}`,"overflow","lobby",3.2+n%4*1.15,6.9+Math.floor(n/4)*1.3,.6);function oc(n){let e=Math.abs(Math.sin(n.rot))>.5,t=(e?n.d:n.w)/2,i=(e?n.w:n.d)/2;return{x0:n.x-t,z0:n.z-i,x1:n.x+t,z1:n.z+i}}function Io(n){let e=[],t=n.from;for(let i of[...n.doors].sort((s,r)=>s.at-r.at))e.push([t,i.at-i.width/2]),t=i.at+i.width/2;return e.push([t,n.to]),e}function Es(n,e){return[...qi.values()].filter(t=>t.kind===n&&(!e||t.zone===e))}function ys(n){let e=qi.get(n);if(!e)throw new Error(`Bilinmeyen durak: ${n}`);return e}var Oo=new P;function Pn(n,e,t,i,s,r){let o=2*Math.PI*s/4,a=Math.max(r-2*s,0),l=Math.PI/4;Oo.copy(e),Oo[i]=0,Oo.normalize();let c=.5*o/(o+a),h=1-Oo.angleTo(n)/l;return Math.sign(Oo[t])===1?h*c:a/(o+a)+c+c*(1-h)}var ac=class n extends Dt{constructor(e=1,t=1,i=1,s=2,r=.1){let o=s*2+1;if(r=Math.min(e/2,t/2,i/2,r),super(1,1,1,o,o,o),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:s,radius:r},o===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let l=new P,c=new P,h=new P(e,t,i).divideScalar(2).subScalar(r),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,_=u.length/6,y=new P,m=.5/o;for(let p=0,E=0;p<u.length;p+=3,E+=2)switch(l.fromArray(u,p),c.copy(l),c.x-=Math.sign(c.x)*m,c.y-=Math.sign(c.y)*m,c.z-=Math.sign(c.z)*m,c.normalize(),u[p+0]=h.x*Math.sign(l.x)+c.x*r,u[p+1]=h.y*Math.sign(l.y)+c.y*r,u[p+2]=h.z*Math.sign(l.z)+c.z*r,d[p+0]=c.x,d[p+1]=c.y,d[p+2]=c.z,Math.floor(p/_)){case 0:y.set(1,0,0),f[E+0]=Pn(y,c,"z","y",r,i),f[E+1]=1-Pn(y,c,"y","z",r,t);break;case 1:y.set(-1,0,0),f[E+0]=1-Pn(y,c,"z","y",r,i),f[E+1]=1-Pn(y,c,"y","z",r,t);break;case 2:y.set(0,1,0),f[E+0]=1-Pn(y,c,"x","z",r,e),f[E+1]=Pn(y,c,"z","x",r,i);break;case 3:y.set(0,-1,0),f[E+0]=1-Pn(y,c,"x","z",r,e),f[E+1]=1-Pn(y,c,"z","x",r,i);break;case 4:y.set(0,0,1),f[E+0]=1-Pn(y,c,"x","y",r,e),f[E+1]=1-Pn(y,c,"y","x",r,t);break;case 5:y.set(0,0,-1),f[E+0]=Pn(y,c,"x","y",r,e),f[E+1]=1-Pn(y,c,"y","x",r,t);break}}static fromJSON(e){return new n(e.width,e.height,e.depth,e.segments,e.radius)}};function zm(n,e=!1){let t=n[0].index!==null,i=new Set(Object.keys(n[0].attributes)),s=new Set(Object.keys(n[0].morphAttributes)),r={},o={},a=n[0].morphTargetsRelative,l=new Wt;l.morphTargetsRelative=a;let c=0;for(let h=0;h<n.length;++h){let u=n[h],d=0,f=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let _ in u.attributes){if(!i.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have compatible attributes; make sure "'+_+'" attribute exists among all geometries, or in none of them.'),null;r[_]===void 0&&(r[_]=[]),r[_].push(u.attributes[_]),d++}if(d!==i.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of attributes."),null;if(a!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let _ in u.morphAttributes){if(!s.has(_))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+".  .morphAttributes must be consistent throughout all geometries."),null;if(u.morphAttributes[_].length!==n[0].morphAttributes[_].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+'. All geometries must have the same number of morph targets for the "'+_+'" morph attribute.'),null;o[_]===void 0&&(o[_]=[]),o[_].push(u.morphAttributes[_]),f++}if(f!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". Make sure all geometries have the same number of morph attributes."),null;if(e){let _;if(t)_=u.index.count;else if(u.attributes.position!==void 0)_=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+h+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,_,h),c+=_}}if(t){let h=0,u=[];for(let d=0;d<n.length;++d){let f=n[d].index;for(let _=0;_<f.count;++_)u.push(f.getX(_)+h);h+=n[d].attributes.position.count}l.setIndex(u)}for(let h in r){let u=Hm(r[h]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" attribute."),null;l.setAttribute(h,u)}for(let h in o){let u=o[h][0].length;if(u!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[h]=[];for(let d=0;d<u;++d){let f=[];for(let y=0;y<o[h].length;++y)f.push(o[h][y][d]);let _=Hm(f);if(!_)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+h+" morphAttribute."),null;l.morphAttributes[h].push(_)}}}return l}function Hm(n){let e,t,i,s=-1,r=0;for(let c=0;c<n.length;++c){let h=n[c];if(e===void 0&&(e=h.array.constructor),e!==h.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=h.itemSize),t!==h.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(i===void 0&&(i=h.normalized),i!==h.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;let u=h.isInterleavedBufferAttribute?pn:h.gpuType;if(s===-1&&(s=u),s!==u)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=h.count*t}let o=new e(r),a=new sn(o,t,i),l=0;for(let c=0;c<n.length;++c){let h=n[c];if(h.isInterleavedBufferAttribute){let u=l/t;for(let d=0,f=h.count;d<f;d++)for(let _=0;_<t;_++){let y=h.getComponent(d,_);a.setComponent(d+u,_,y)}}else o.set(h.array,l);l+=h.count*t}return s!==void 0&&(a.gpuType=s),a}var Uv=new Float64Array(1),uL=new Int32Array(Uv.buffer);var ci=class{parts=new Map;matrix=new nt;at(e,t,i,s,r){let o=this.matrix.clone();this.matrix.multiply(new nt().makeRotationY(s).setPosition(e,t,i)),r(),this.matrix=o}box(e,t,i,s,r,o,a,l,c=.02,h=0){let u=Math.min(c,i/2.01,s/2.01,r/2.01),d=u>.004&&Math.min(i,s,r)>.035?new ac(i,s,r,u>.06?3:1,u):new Dt(i,s,r);h&&d.rotateX(h),this.add(e,t,d,o,a+s/2,l)}cyl(e,t,i,s,r,o,a,l,c=16){this.add(e,t,new hs(i,s,r,c),o,a+r/2,l)}ball(e,t,i,s,r,o,a=1,l=1){this.add(e,t,new us(i,a).scale(1,l,1),s,r,o)}add(e,t,i,s=0,r=0,o=0){let a=i.index?i.toNonIndexed():i;a.translate(s,r,o).applyMatrix4(this.matrix);let l=a.attributes.position.count,c=new Ae(t),h=new Float32Array(l*3);for(let d=0;d<l;d++)c.toArray(h,d*3);a.setAttribute("color",new sn(h,3));let u=this.parts.get(e);u?u.push(a):this.parts.set(e,[a])}geometry(e){let t=this.parts.get(e);return t?zm(t):null}build(e,t=()=>!0){let i=new dt;for(let s of this.parts.keys()){let r=new Le(this.geometry(s),e[s]);r.castShadow=r.receiveShadow=t(s),i.add(r)}return i}};function Dv(n,e){let t=new ci;e(t);let i=new Le(t.geometry("matte"),n);return i.castShadow=!0,i}var Vm=new Map;function lc(n,e,t){let i=Vm.get(n);if(i){let r=new Le(i,e);return r.castShadow=!0,r}let s=Dv(e,t);return Vm.set(n,s.geometry),s}function Wm(n){return lc("mug",n,e=>{e.cyl("matte",16774888,.05,.043,.11,0,-.05,0,12),e.cyl("matte",14247727,.0515,.049,.035,0,-.02,0,12),e.cyl("matte",4138006,.043,.043,.004,0,.058,0,12),e.box("matte",16774888,.02,.06,.045,.06,-.03,0,.008)})}function Xm(n){return lc("book",n,e=>{e.box("matte",11028539,.055,.24,.19,0,-.12,0,.006),e.box("matte",15985366,.04,.22,.185,0,-.11,.008,0),e.box("matte",15188319,.058,.02,.192,0,.05,-.001,0)})}function Km(n){return lc("open",n,e=>{e.box("matte",4157068,.4,.012,.25,0,-.012,0,0);for(let t of[-1,1])e.at(t*.095,.008,0,0,()=>e.box("matte",16446434,.185,.02,.23,0,0,0,.006));for(let t of[-1,1])for(let i=0;i<4;i++)e.box("matte",11116428,.13,.002,.012,t*.095,.029,-.075+i*.045,0)})}function qm(n){return lc("clip",n,e=>{e.box("matte",9067066,.24,.31,.015,0,-.15,0,.004),e.box("matte",16447730,.2,.26,.006,0,-.14,.01,0),e.box("matte",10134701,.09,.03,.02,0,.13,.005,0);for(let t=0;t<4;t++)e.box("matte",t<3?3843434:12170408,.12,.014,.004,0,-.08+t*.05,.014,0)})}var qu=.44,Fv=.36,Yu=.21,Zu=.18,Ym={lift:0,lean:0,headX:0,headY:0,armLX:0,armLZ:.12,elbowL:-.15,armRX:0,armRZ:.12,elbowR:-.15,hipL:0,kneeL:0,hipR:0,kneeR:0},Zm=[15978414,14855555,13011551,10249794,7620397,15778716],$m=[2826265,5518367,9067052,13212235,3817290,10766382];function Jm(n){let e=2166136261;for(let t=0;t<n.length;t++)e=Math.imul(e^n.charCodeAt(t),16777619);return e>>>0}function kv(n){let e=Jm(n.id+n.name),t={skin:Zm[e%Zm.length],hair:$m[(e>>>5)%$m.length],style:(e>>>9)%3,shoes:2830134};switch(n.kind){case"manager":return{...t,skin:14855555,hair:3881794,style:0,top:2372687,bottom:1911360};case"technician":return{...t,top:3104670,bottom:3358797,shoes:6112038};case"analyst":return{...t,top:15922420,bottom:4148570,style:1};case"archivist":return{...t,top:9067066,bottom:4997944,style:1};case"subagent":return{...t,top:mt[n.dept??"dev"].color,bottom:[4015959,5917246,3095110][(e>>>12)%3]}}}var cc=class{root=new dt;pick;body=new dt;head=new dt;armL=new dt;armR=new dt;foreL=new dt;foreR=new dt;legL=new dt;legR=new dt;shinL=new dt;shinR=new dt;mug;book;page;clip;owned=[];now={...Ym};seat=0;phase;constructor(e,t){this.phase=Jm(e.id)%100/10;let i=kv(e),s=o=>{let a=new ci;o(a);let l=a.geometry("matte");this.owned.push(l);let c=new Le(l,t);return c.castShadow=c.receiveShadow=!0,c};this.root.add(this.body),this.body.position.y=qu,this.body.add(s(o=>this.torso(o,e,i)),this.head),this.head.position.y=.42,this.head.add(s(o=>this.face(o,e,i)));let r=e.kind==="subagent"&&i.style===2;for(let[o,a,l]of[[1,this.armL,this.foreL],[-1,this.armR,this.foreR]])a.position.set(o*.215,Fv,0),a.add(s(c=>c.box("matte",i.top,.115,Zu+.06,.125,0,-Zu-.02,0,.05)),l),l.position.y=-Zu,l.add(s(c=>{c.box("matte",r?i.skin:i.top,.1,.17,.11,0,-.15,0,.045),c.ball("matte",i.skin,.058,0,-.185,0,1)})),this.body.add(a);for(let[o,a,l]of[[1,this.legL,this.shinL],[-1,this.legR,this.shinR]])a.position.set(o*.09,.02,0),a.add(s(c=>c.box("matte",i.bottom,.15,Yu+.07,.16,0,-Yu-.03,0,.055)),l),l.position.y=-Yu,l.add(s(c=>{c.box("matte",i.bottom,.13,.2,.14,0,-.19,0,.045),c.box("matte",i.shoes,.145,.09,.23,0,-.25,.035,.035)})),this.body.add(a);this.mug=Wm(t),this.mug.position.set(0,-.2,.07),this.mug.rotation.x=1.45,this.book=Xm(t),this.book.position.set(0,-.2,.05),this.page=Km(t),this.page.position.set(0,.29,.36),this.page.rotation.x=.35,this.clip=qm(t),this.clip.position.set(.05,-.2,.09),this.clip.rotation.set(1.1,Math.PI,0),this.foreR.add(this.mug,this.book),this.foreL.add(this.clip),this.body.add(this.page),this.pick=new Le(new Dt(.75,1.55,.75)),this.owned.push(this.pick.geometry),this.pick.position.y=.75,this.pick.visible=!1,this.pick.userData.pick={type:"actor",id:e.id},this.root.add(this.pick)}update(e,t,i){let s=e.presence*e.presence*(3-2*e.presence),r=(e.kind==="manager"?1.1:1)*Math.max(.001,s);this.root.position.set(e.x,0,e.z),this.root.rotation.y=e.heading,this.root.scale.setScalar(r);let o=i+this.phase,a=e.visiblePose,l=this.target(a,o,e),c=1-Math.exp(-t*(a==="walk"?18:10));for(let u of Object.keys(l))this.now[u]+=(l[u]-this.now[u])*c;this.seat+=((e.seat>0?e.seat-qu+.08:0)-this.seat)*c;let h=this.now;this.body.position.y=qu+this.seat+h.lift,this.body.rotation.x=h.lean,this.head.rotation.set(h.headX-h.lean*.5,h.headY,0),this.armL.rotation.set(h.armLX,0,h.armLZ),this.armR.rotation.set(h.armRX,0,-h.armRZ),this.foreL.rotation.x=h.elbowL,this.foreR.rotation.x=h.elbowR,this.legL.rotation.x=h.hipL-h.lean,this.legR.rotation.x=h.hipR-h.lean,this.shinL.rotation.x=h.kneeL,this.shinR.rotation.x=h.kneeR,this.mug.visible=e.carry==="mug",this.page.visible=a==="read",this.book.visible=e.carry==="book"&&a!=="read"&&!(a==="shelve"&&o*.5%1>.55),this.clip.visible=a==="review"}dispose(){this.root.removeFromParent();for(let e of this.owned)e.dispose()}target(e,t,i){let s=Math.sin(t*1.9)*.006,r={...Ym,lift:s},o=Math.sin;if(i.seat>0){let l=i.seat>.5;r.hipL=r.hipR=-1.5,r.kneeL=l?1.15:1.4,r.kneeR=l?1.3:1.4}let a=Math.max(0,o(t*.9))**6;switch(e){case"walk":{let l=i.gait*6.6,c=o(l);r.lift=Math.abs(Math.cos(l))*.035,r.lean=.06,r.hipL=c*.62,r.hipR=-c*.62,r.kneeL=Math.max(0,o(l+1.4))*.85,r.kneeR=Math.max(0,-o(l+1.4))*.85,r.armLX=-c*.55,r.elbowL=-.4,i.carry==="none"?(r.armRX=c*.55,r.elbowR=-.4):(r.armRX=-.35,r.elbowR=-1.25);break}case"type":r.lean=.08,r.headX=.1,r.headY=o(t*.6)*.1,r.armLX=-.75+o(t*11)*.05,r.armRX=-.75+o(t*13+2)*.05,r.elbowL=-.75+o(t*12+1)*.08,r.elbowR=-.75+o(t*10)*.08,r.armLZ=r.armRZ=-.06;break;case"think":r.lean=-.04,r.headX=-.18,r.headY=.25+o(t*.7)*.18,r.armRX=-.75,r.elbowR=-2.05,r.armRZ=-.25,r.armLX=-.55,r.elbowL=-1.1,r.armLZ=-.15;break;case"sitIdle":r.lean=-.08,r.headY=o(t*.4)*.4,r.armLX=r.armRX=-.45,r.elbowL=r.elbowR=-.6;break;case"sitSip":case"standSip":r.headY=o(t*.43)*.35*(1-a),r.headX=-a*.18,r.armRX=-.5-a*.75,r.elbowR=-1.05-a*.95,r.armRZ=-.05-a*.2,i.seat>0&&(r.armLX=-.4,r.elbowL=-.6);break;case"brew":r.armRX=-1.25+o(t*3)*.08,r.elbowR=-.35,r.headX=.15,r.armLX=-.9,r.elbowL=-.5;break;case"shelve":{let l=.5+.5*o(t*Math.PI);r.armRX=-1.1-l*1.35,r.elbowR=-.45+l*.3,r.headX=-.12-l*.25,r.lift=l*.03;break}case"read":r.headX=.32,r.lean=.05,r.headY=o(t*.8)*.12,r.armLX=r.armRX=-.85,r.elbowL=r.elbowR=-.6,r.armLZ=r.armRZ=-.02;break;case"install":r.lean=.1,r.headX=o(t*1.3)*.15,r.armLX=-1.35+o(t*4)*.15,r.armRX=-1.35-o(t*4)*.15,r.elbowL=r.elbowR=-.3;break;case"review":r.headX=.22+o(t*.9)*.2,r.headY=o(t*.5)*.15,r.armLX=-.6,r.elbowL=-1.1,r.armRX=-.7+o(t*5)*.06,r.elbowR=-1.25,r.armRZ=-.25;break;case"present":r.headY=.5*o(t*.7),r.armLX=-1.35+o(t*1.7)*.25,r.elbowL=-.2,r.armLZ=.35,r.armRX=-.4,r.elbowR=-1.2;break;case"direct":r.lean=.05,r.headY=o(t*1.1)*.45,r.armRX=-1.3+o(t*2.2)*.22,r.elbowR=-.15,r.armRZ=.2+o(t*1.1)*.25,r.armLX=-.7,r.elbowL=-.8;break;case"alert":r.headY=o(t*.9)*.25,r.armRX=-2.55+o(t*3.4)*.12,r.armRZ=.25+o(t*3.4)*.18,r.elbowR=-.2,r.armLX=-.2,r.elbowL=-.5;break;case"stand":r.headY=o(t*.5)*.3;break}return r}torso(e,t,i){let s="matte";switch(e.box(s,i.bottom,.32,.13,.2,0,-.05,0,.05),e.box(s,i.top,.36,.38,.23,0,.03,0,.08),e.cyl(s,i.skin,.06,.065,.08,0,.38,0,10),t.kind){case"manager":e.box(s,16184300,.13,.3,.02,0,.1,.108,.005),e.box(s,14263361,.045,.25,.02,0,.11,.12,.005);for(let r of[-1,1])e.box(s,1713984,.05,.24,.02,r*.085,.15,.115,.005);e.box(s,16184300,.17,.05,.17,0,.385,0,.02),e.box(s,14263361,.05,.025,.012,.13,.27,.115,0);break;case"technician":{e.box(s,15761450,.385,.34,.255,0,.055,0,.07),e.box(s,16052424,.392,.035,.262,0,.13,0,.012);for(let r of[-1,1])e.box(s,16052424,.04,.3,.262,r*.11,.08,0,.01);e.box(s,6112038,.35,.05,.225,0,0,0,.015),e.box(s,9279134,.05,.1,.05,-.18,-.06,.05,.01);break}case"analyst":e.box(s,3844548,.1,.3,.02,0,.1,.108,.005),e.box(s,i.top,.35,.16,.22,0,-.12,0,.04);break;case"archivist":e.box(s,15786692,.12,.3,.02,0,.1,.108,.005);break;case"subagent":e.box(s,i.top,.25,.09,.2,0,.36,-.03,.04),e.box(s,16777215,.07,.09,.012,.08,.2,.115,.004);for(let r of[-1,1])e.box(s,16052714,.012,.1,.012,r*.045,.27,.115,0);break}}face(e,t,i){let s="matte";e.box(s,i.skin,.35,.33,.32,0,0,0,.12);for(let a of[-1,1])e.ball(s,2303531,.024,a*.075,.165,.153,1,1.3),e.ball(s,i.skin,.04,a*.178,.155,0,1);e.box(s,12148814,.06,.012,.01,0,.088,.157,0);let r=t.kind==="technician";r||(e.box(s,i.hair,.37,.13,.34,0,.225,-.012,.06),e.box(s,i.hair,.37,.24,.12,0,.1,-.12,.05),i.style===1&&e.ball(s,i.hair,.085,0,.38,-.09,1),i.style===2&&e.box(s,i.hair,.3,.2,.09,0,-.03,-.15,.04),e.box(s,i.hair,.2,.06,.06,i.style===0?.06:-.05,.255,.145,.025));let o=a=>{for(let l of[-1,1])e.add(s,a,new lr(.046,.009,6,14),l*.078,.165,.172),e.box(s,a,.01,.012,.16,l*.168,.16,.09,0);e.box(s,a,.05,.01,.01,0,.165,.172,0)};if(r){let a=new yi(.215,18,9,0,Math.PI*2,0,Math.PI/2).scale(1,.95,1);e.add(s,16171565,a,0,.215,-.005),e.cyl(s,16171565,.235,.24,.022,0,.205,.012,20),e.box(s,14723608,.05,.04,.3,0,.395,-.005,.015),e.box(s,i.hair,.34,.12,.08,0,.09,-.135,.03)}else if(t.kind==="manager")o(2830134);else if(t.kind==="archivist")o(11568442);else if(t.kind==="analyst")e.box(s,3130590,.3,.07,.03,0,.13,.16,.015);else if(t.dept==="research")o(3104670);else if(t.dept==="dev"){e.add(s,2830134,new lr(.2,.018,6,20,Math.PI),0,.19,0);for(let a of[-1,1])e.box(s,2830134,.05,.12,.11,a*.19,.1,0,.022)}else if(t.dept==="design"){let a=new yi(.2,16,8).scale(1.08,.36,1.02);e.add(s,9318220,a,.035,.36,-.02),e.ball(s,9318220,.022,.035,.44,-.02,0)}else t.dept==="qa"&&(e.box(s,6243752,.38,.09,.35,0,.295,-.01,.04),e.box(s,6243752,.28,.022,.15,0,.295,.2,.01))}};var $u=22,jm=14,hc=class{group=new dt;packets=[];rings=[];orbs=new Map;steam=[];glow;time=0;dot=new us(1,2);ringGeometry=new Ei(.82,1,48).rotateX(-Math.PI/2);coreMaterial=new ht({color:13219583,transparent:!0,opacity:.92});dotMaterial=new ht({color:9399295});matrix=new nt;night=0;constructor(e,t){this.glow=e;for(let i=0;i<jm;i++){let s=new Ni(new xi({map:e,color:16777215,transparent:!0,depthWrite:!1}));s.position.copy(t),s.renderOrder=6,this.group.add(s),this.steam.push({sprite:s,age:i/jm,x:i})}this.steamAt=t}steamAt;setNight(e){this.night=e,this.coreMaterial.color.set(11111423).multiplyScalar(1+e*.9),this.dotMaterial.color.set(8017392).multiplyScalar(1+e*1.6)}packet(e,t,i){let s=e==="task",r=new P(t.x,1.15,t.z),o=new P(i.x,.95,i.z),a=r.distanceTo(o),l=r.clone().lerp(o,.5);l.y+=(s?2.6:1.7)+a*.16;let c=new Ae(s?1026272:2078822).multiplyScalar(1+this.night*1.8),h=new ii(this.dot,new ht({color:c}),$u);h.frustumCulled=!1,h.renderOrder=7;let u=new Le(this.ringGeometry,new ht({color:c,transparent:!0,depthWrite:!1}));u.position.set(i.x,.04,i.z),u.visible=!1,this.group.add(h,u),this.packets.push({mesh:h,ring:u,curve:new jr(r,l,o),t:0,duration:.9+a*.045,size:s?.13:.06})}pulse(e,t,i=1){let s=new Le(this.ringGeometry,new ht({color:t,transparent:!0,depthWrite:!1}));s.position.set(e.x,.05,e.z+.5),this.group.add(s),this.rings.push({mesh:s,t:0,size:i})}update(e,t,i){this.time+=e,this.updatePackets(e),this.rings=this.rings.filter(s=>(s.t+=e/.9,s.mesh.scale.setScalar(.2+s.t*s.size),s.mesh.material.opacity=Math.max(0,1-s.t)*.8,s.t<1?!0:(s.mesh.removeFromParent(),s.mesh.material.dispose(),!1))),this.updateOrbs(e,t,i);for(let s of this.steam){s.age=(s.age+e/2.6)%1;let r=s.x%2?1:-1;s.sprite.position.set(this.steamAt.x+Math.sin(this.time*1.2+s.x)*.06*s.age,this.steamAt.y+s.age*.85,this.steamAt.z+r*.18+Math.cos(this.time+s.x*2)*.07*s.age),s.sprite.scale.setScalar(.16+s.age*.36),s.sprite.material.opacity=Math.sin(s.age*Math.PI)*(.5-this.night*.22)}}clear(){for(let e of this.packets)this.drop(e);this.packets=[]}updatePackets(e){let t=new P;this.packets=this.packets.filter(i=>{i.t+=e/i.duration;for(let s=0;s<$u;s++){let r=i.t-s*.012,o=r>0&&r<1;o&&i.curve.getPoint(r,t);let a=o?i.size*(s===0?1:.75*(1-s/$u)):0;this.matrix.makeScale(a,a,a).setPosition(t),i.mesh.setMatrixAt(s,this.matrix)}if(i.mesh.instanceMatrix.needsUpdate=!0,i.t>=1){let s=(i.t-1)*i.duration/.7;if(i.ring.visible=!0,i.ring.scale.setScalar(.2+s*(i.size*9)),i.ring.material.opacity=Math.max(0,1-s),s>=1)return this.drop(i),!1}return!0})}drop(e){e.mesh.removeFromParent(),e.ring.removeFromParent(),e.mesh.material.dispose(),e.ring.material.dispose(),e.mesh.dispose()}updateOrbs(e,t,i){let s=new Set;for(let r of t){s.add(r.id);let o=this.orbs.get(r.id),a=r.thinking&&r.presence>=1;if(!o){if(!a)continue;o=this.makeOrb(),this.orbs.set(r.id,o)}if(o.level+=((a?1:0)-o.level)*(1-Math.exp(-e*6)),o.root.visible=o.level>.02,!o.root.visible)continue;let l=(r.seat>0?r.seat+.08:.44)+1.18+(r.kind==="manager"?.1:0);o.root.position.set(r.x,l+Math.sin(this.time*2)*.03,r.z),o.root.quaternion.copy(i.quaternion),o.root.scale.setScalar(o.level);let c=.5+.5*Math.sin(this.time*2.6);o.core.scale.setScalar(.1+c*.018),o.halo.scale.setScalar(.72+c*.14),o.halo.material.opacity=.5+c*.25,o.dots.children.forEach((h,u)=>{let d=this.time*2.1+u/6*Math.PI*2;h.position.set(Math.cos(d)*.24,Math.sin(d)*.24,0),h.scale.setScalar(.022+.018*(.5+.5*Math.sin(d*1+this.time)))})}for(let[r,o]of this.orbs)s.has(r)||(o.root.removeFromParent(),this.orbs.delete(r))}makeOrb(){let e=new dt,t=new dt,i=new Le(this.dot,this.coreMaterial),s=new Ni(new xi({map:this.glow,color:10452479,transparent:!0,depthWrite:!1}));for(let r=0;r<6;r++)t.add(new Le(this.dot,this.dotMaterial));return e.add(s,i,t),e.traverse(r=>{r.renderOrder=9}),this.group.add(e),{root:e,dots:t,core:i,halo:s,level:0}}};var uc=7,Yi=10,Bv=.165,Gv=.385,Hv=n=>1-(1-n)**3,dc=class{group=new dt;units=new Map;departing=[];leds;gauge;body;material;racks=gn.filter(e=>e.kind==="rack");time=0;matrix=new nt;color=new Ae;constructor(e){this.material=e;let t=new ci;t.box("metal",9279909,.98,.28,.76,0,0,0,.012),t.box("metal",2963008,.94,.24,.02,0,.02,.38,.006);for(let s=0;s<4;s++)t.box("metal",5858671,.105,.17,.014,-.38+s*.125,.055,.392,.004),t.box("metal",11187389,.05,.012,.012,-.38+s*.125,.19,.4,0);for(let s of[-1,1])t.box("metal",12831955,.02,.14,.04,s*.465,.07,.41,.006);this.body=t.geometry("metal");let i=new ht;this.leds=new ii(new Dt(.036,.036,.012),i,Ki*li*uc*2),this.gauge=new ii(new Dt(.035,.15,.02),i,Ki*Yi),this.leds.frustumCulled=this.gauge.frustumCulled=!1,this.leds.count=0,this.racks.forEach((s,r)=>{for(let o=0;o<Yi;o++)this.matrix.makeTranslation(s.x+s.w/2-.035,.2+o*.185,s.z+s.d/2+.005),this.gauge.setMatrixAt(r*Yi+o,this.matrix),this.gauge.setColorAt(r*Yi+o,this.color.set(0))}),this.group.add(this.leds,this.gauge)}update(e,t,i,s){this.time+=e;for(let l of t.units.values()){if(l.slot===null)continue;let c=this.units.get(l.id);c?c.unit=l:this.mount(l,l.slot,s)}for(let[l,c]of this.units)t.units.get(l)&&t.units.get(l).slot===c.slot||(this.units.delete(l),c.leaving=0,c.root.children.forEach(h=>s.delete(h)),this.departing.push(c));let r=0,o=1+i*1.6;for(let l of this.units.values()){l.born+=e;let c=Hv(Math.min(1,l.born/1.1));this.place(l,1-c),c>.98&&(r=this.lights(l,r,o,t.heat))}this.departing=this.departing.filter(l=>(l.leaving+=e/.9,l.leaving>=1?(l.root.removeFromParent(),!1):(this.place(l,l.leaving**2),!0))),this.leds.count=r,this.leds.instanceMatrix.needsUpdate=!0,this.leds.instanceColor&&(this.leds.instanceColor.needsUpdate=!0);let a=t.heat*Yi;for(let l=0;l<Ki*Yi;l++){let c=l%Yi,h=Kt.clamp(a-c,0,1);this.color.setHSL(.52-Math.min(1,c/(Yi-1))*.5,.85,.5).multiplyScalar(h*o),this.color.r+=.03,this.color.g+=.045,this.color.b+=.06,this.gauge.setColorAt(l,this.color)}this.gauge.instanceColor.needsUpdate=!0}locate(e){let t=this.units.get(e);return t?t.root.position.clone().add(new P(0,.15,.4)):null}mount(e,t,i){let s=new dt,r=new Le(this.body,this.material);r.castShadow=r.receiveShadow=!0,r.userData.pick={type:"server",id:e.id},s.add(r),i.add(r),this.group.add(s);let o={root:s,slot:t,born:0,leaving:null,unit:e};this.units.set(e.id,o),this.place(o,1)}place(e,t){let i=this.racks[Math.floor(e.slot/li)],s=Bv+e.slot%li*Gv,r=Math.max(0,t-.4)/.6,o=Math.min(1,t/.4);e.root.position.set(i.x,s+r*1.6,i.z+.03+o*.95),e.root.scale.setScalar(1-r*.6)}lights(e,t,i,s){let{x:r,y:o,z:a}=e.root.position,l=e.unit.activity,c=e.slot*7.31;for(let h=0;h<uc*2;h++){let u=h%uc,d=Math.floor(h/uc);this.matrix.makeTranslation(r+.12+u*.05,o+.09+d*.09,a+.396),this.leds.setMatrixAt(t,this.matrix);let f=1.3+(h*2.7+c)%2.1+l*5+s*2,_=Math.sin(this.time*f+h*1.9+c)>(l>.05?-.2:.15)?1:.16;u===0?this.color.setRGB(.16,.95,.45):l>.05?this.color.setRGB(1,.72,.2).multiplyScalar(_):s>.6&&u>4?this.color.setRGB(1,.32,.18).multiplyScalar(_):this.color.setRGB(.2,.75,1).multiplyScalar(_),this.leds.setColorAt(t,this.color.multiplyScalar(i)),t++}return t}};var Ju={"Genel Bak\u0131\u015F":"Overview",M\u00FCd\u00FCr:"Manager",Departmanlar:"Departments","Teknik Oda":"Tech Room",K\u00FCt\u00FCphane:"Library","Kahve K\xF6\u015Fesi":"Coffee Corner","A\xE7\u0131k oturum yok":"No open session","Hen\xFCz olay yok. Oturumda bir \u015Fey oldu\u011Funda burada g\xF6r\xFCn\xFCr.":"No events yet. Activity in your session will appear here.","Demoyu durdur":"Stop demo","H\u0131z {0}x":"Speed {0}x","\u0130sim etiketleri":"Name labels",sunucu:"servers","aktif ajan":"active agents",Kontroller:"Controls","Kamera k\u0131sayollar\u0131":"Camera shortcuts","Olay ak\u0131\u015F\u0131n\u0131 a\xE7 ya da kapat":"Show or hide the event feed","Olay ak\u0131\u015F\u0131":"Event feed","B\xFCy\xFCk karar bekleniyor":"Big decision pending","Kart\u0131 kapat":"Dismiss card","Se\xE7imi kapat":"Close selection","Gece mesaisi":"Night shift",G\u00FCnd\u00FCz:"Day","{0} temas\u0131na ge\xE7":"Switch to {0} theme",\u0130zometrik:"Isometric",Perspektif:"Perspective","{0} kamera. De\u011Fi\u015Ftirmek i\xE7in t\u0131klay\u0131n.":"{0} camera. Click to change.",Canl\u0131:"Live","Canl\u0131: {0}":"Live: {0}","K\xF6pr\xFC aran\u0131yor\u2026":"Looking for the bridge\u2026","Canl\u0131 k\xF6pr\xFCye ba\u011Flan":"Connect to live bridge","AI Ofis a\xE7\u0131lamad\u0131":"AI Ofis could not open",Duraklat\u0131ld\u0131:"Paused","OpenCode bekleniyor\u2026":"Waiting for OpenCode\u2026","Servis HTTP {0} d\xF6nd\xFC":"The service returned HTTP {0}","Settings \u2192 Extensions i\xE7inden izin verin":"Allow it in Settings \u2192 Extensions","Servise ula\u015F\u0131lam\u0131yor, yeniden deneniyor":"Cannot reach the service, retrying",M\u00DCD\u00DCR:"MANAGER","ARA\u015ETIRMA & PLANLAMA":"RESEARCH & PLANNING",GEL\u0130\u015ET\u0130RME:"DEVELOPMENT","TASARIM & \u0130\xC7ER\u0130K":"DESIGN & CONTENT","QA & DENET\u0130M":"QA & REVIEW","TEKN\u0130K DEPARTMAN":"TECH DEPARTMENT","KAHVE MOLASI":"COFFEE BREAK","K\xDCT\xDCPHANE & AR\u015E\u0130V":"LIBRARY & ARCHIVE","AI OF\u0130S":"AI OFIS",Ara\u015Ft\u0131rma:"Research",Geli\u015Ftirme:"Development",Tasar\u0131m:"Design",QA:"QA",BO\u015ETA:"IDLE",PLANLIYOR:"PLANNING","G\xD6REV DA\u011EITIYOR":"DELEGATING","KARAR BEKL\u0130YOR":"DECISION NEEDED","ANAL\u0130Z S\xDCR\xDCYOR":"ANALYZING","ANAL\u0130Z PANOSU":"ANALYSIS BOARD","\xE7\xF6z\xFCmleniyor\u2026":"resolving\u2026","okunuyor: src/":"reading: src/","yaz\u0131l\u0131yor: dist/":"writing: dist/","ba\u011Flant\u0131 kuruldu":"connected","\xF6nbellek g\xFCncel":"cache up to date","paketler denetleniyor":"auditing packages","128 mod\xFCl i\u015Flendi":"128 modules transformed","denetim s\xFCr\xFCyor\u2026":"checks running\u2026","\u2713 tamamland\u0131":"\u2713 done","\u2717 hata ile \xE7\u0131kt\u0131":"\u2717 exited with an error",Geliyor:"Arriving","Masas\u0131na y\xFCr\xFCyor":"Walking to desk",\u00C7al\u0131\u015F\u0131yor:"Working",D\u00FC\u015F\u00FCn\u00FCyor:"Thinking","Denetime gidiyor":"Going to review",Denetimde:"In review","Kahveye gidiyor":"Going for coffee","Kahve molas\u0131nda":"On a coffee break","K\xFCt\xFCphaneye gidiyor":"Going to the library",Ar\u015Fivliyor:"Archiving",Y\u00FCr\u00FCyor:"Walking",Bo\u015Fta:"Idle",Ayr\u0131l\u0131yor:"Leaving",Planl\u0131yor:"Planning","G\xF6rev da\u011F\u0131t\u0131yor":"Delegating","B\xFCy\xFCk karar bekliyor":"Waiting for a big decision",ads\u0131z:"untitled","Oturum ba\u015Flad\u0131: {0}":"Session started: {0}","Oturum ad\u0131: {0}":"Session name: {0}","Oturum bitti":"Session ended","M\xFCd\xFCr planl\u0131yor":"Manager is planning","M\xFCd\xFCr g\xF6rev da\u011F\u0131t\u0131yor":"Manager is delegating","M\xFCd\xFCr karar bekliyor":"Manager is waiting for a decision","M\xFCd\xFCr bo\u015Fta":"Manager is idle","{0} kat\u0131ld\u0131 ({1})":"{0} joined ({1})",\u00E7al\u0131\u015F\u0131yor:"working",d\u00FC\u015F\u00FCn\u00FCyor:"thinking",denetimde:"in review","kahve molas\u0131nda":"on a coffee break","k\xFCt\xFCphaneye gidiyor":"going to the library","i\u015Fini bitirdi":"finished","{0} g\xF6revi ald\u0131: {1}":"{0} took the task: {1}","Karar gerekli: {0}":"Decision needed: {0}","{0} tamamland\u0131":"{0} finished","{0} hata verdi":"{0} failed","{0} rafa eklendi":"{0} added to the rack","{0} tetiklendi":"{0} triggered","{0} raftan \xE7\u0131kar\u0131ld\u0131":"{0} removed from the rack","{0} d\xFC\u015F\xFCnmeyi bitirdi":"{0} finished thinking","Ar\u015Five: {0}":"To the archive: {0}","Aktif g\xF6rev":"Current task","Atanm\u0131\u015F g\xF6rev yok":"No task assigned","Son olay":"Last event","Hen\xFCz olay yok":"No events yet","Son komut":"Last command","Raf y\xFCk\xFC":"Rack load","Raf {0}, yuva {1}":"Rack {0}, slot {1}","%{0}":"{0}%",Yo\u011Fun:"Busy",Bo\u015F:"Empty","M\xFCd\xFCr masas\u0131":"Manager\u2019s desk","Terminal masas\u0131":"Terminal desk","Analiz istasyonu":"Analysis station","Masa {0}":"Desk {0}","Oturum y\xF6neticisi":"Session manager","Yeni oturum":"New session","Oturum ba\u015Flad\u0131":"Session started","G\xF6rev al\u0131nd\u0131: {0}":"Task received: {0}","Bash teknisyeni":"Bash technician","Analiz uzman\u0131":"Analysis specialist","Ar\u015Fiv g\xF6revlisi":"Archive clerk",Teknisyen:"Technician",Analist:"Analyst",Ar\u015Fivci:"Archivist","Sunucu kurulumu: {0}":"Server setup: {0}","Sisteme eklendi: {0}":"Added to the system: {0}","Ak\u0131l y\xFCr\xFCtme":"Reasoning","Ar\u015Fivlendi: {0}":"Archived: {0}","Ar\u015Fivleme: {0}":"Archiving: {0}","Yeniden yap\u0131land\u0131r\u0131ld\u0131":"Reconfigured","Kapasite dolu: y\xFCk payla\u015Ft\u0131r\u0131ld\u0131":"At capacity: load shared","Rafa tak\u0131ld\u0131":"Mounted in the rack","Bo\u015Falan yuvaya tak\u0131ld\u0131":"Mounted in a freed slot","Oturum kapand\u0131":"Session closed","Oturum silindi":"Session deleted","Yeni istek":"New request","\u0130stek de\u011Ferlendiriliyor":"Considering the request","Yan\u0131t haz\u0131r":"Reply ready","API hatas\u0131":"API error",Durduruldu:"Stopped","Hata ile durdu":"Stopped with an error",Bitti:"Finished","Yar\u0131da kald\u0131":"Interrupted","Ba\u011Flam s\u0131k\u0131\u015Ft\u0131r\u0131l\u0131yor":"Compacting context","G\xF6rev bitti, mola":"Task done, taking a break","G\xF6rev da\u011F\u0131t\u0131l\u0131yor":"Handing out tasks","Plan onay bekliyor":"Plan awaiting approval","Yan\u0131t bekleniyor":"Waiting for an answer","Reddedildi, devam":"Denied, continuing","Yan\u0131t al\u0131nd\u0131, devam":"Answered, continuing","Soru kapat\u0131ld\u0131, devam":"Question closed, continuing",ara\u00E7:"tool",Ara\u00E7:"Tool","Plan \xE7\u0131kar\u0131l\u0131yor":"Drawing up a plan","\u0130\u015F par\xE7alara ayr\u0131l\u0131yor":"Breaking the work down","Ekip kuruluyor":"Building the team","Ara\u015Ft\u0131rma tamam, mola":"Research done, taking a break","Karar verildi, devam":"Decision made, continuing","De\u011Fi\u015Fiklik denetime g\xF6nderildi":"Change sent for review","Ekran teslim edildi, mola":"Screen delivered, taking a break","Denetimden ge\xE7ti, mola":"Passed review, taking a break","Test raporu ar\u015Five":"Test report to the archive","Notlar ar\u015Five":"Notes to the archive","T\xFCm g\xF6revler tamam":"All tasks complete","Oturum tamamland\u0131":"Session complete",Ara\u015Ft\u0131rmac\u0131:"Researcher",Geli\u015Ftirici:"Developer",Tasar\u0131mc\u0131:"Designer",Denet\u00E7i:"Reviewer",Planlay\u0131c\u0131:"Planner","\xD6deme ak\u0131\u015F\u0131n\u0131 yenile":"Rework the payment flow","Mevcut \xF6deme ak\u0131\u015F\u0131n\u0131 haritala":"Map the current payment flow","U\xE7 noktalar taran\u0131yor":"Scanning endpoints","Hangi ak\u0131\u015F \xF6nce ta\u015F\u0131nmal\u0131?":"Which flow should move first?","Yeni \xF6deme servisini yaz":"Write the new payment service","checkout.ts d\xFCzenleniyor":"Editing checkout.ts","Tekrar denemede \xE7ift \xE7ekim nas\u0131l \xF6nlenir?":"How do we avoid double charges on retry?","\xD6deme ekran\u0131n\u0131 sadele\u015Ftir":"Simplify the payment screen","Form d\xFCzeni haz\u0131rlan\u0131yor":"Laying out the form","\u0130ki ad\u0131m tek ekrana s\u0131\u011Far m\u0131?":"Do two steps fit on one screen?","Kabul testlerini haz\u0131rla":"Prepare the acceptance tests","Senaryolar yaz\u0131l\u0131yor":"Writing scenarios","K\u0131smi iade durumu kapsand\u0131 m\u0131?":"Are partial refunds covered?","Ba\u011F\u0131ml\u0131l\u0131k grafi\u011Fi inceleniyor":"Studying the dependency graph","Eski \xF6deme API\u2019si kapat\u0131ls\u0131n m\u0131?":"Shut down the old payment API?","Yeni servis haz\u0131r. Eski u\xE7 noktay\u0131 h\xE2l\xE2 iki istemci kullan\u0131yor; kapatmak onlar\u0131 etkiler.":"The new service is ready. Two clients still use the old endpoint; shutting it down affects them.","\xD6deme mimarisi notlar\u0131":"Payment architecture notes","Test raporu":"Test report","Arama deneyimini h\u0131zland\u0131r":"Speed up search","Yava\u015F sorgular\u0131 listele":"List the slow queries","G\xFCnl\xFCkler okunuyor":"Reading logs","Gecikme a\u011Fdan m\u0131, dizinden mi?":"Is the delay the network or the index?","Arama dizinini yeniden kur":"Rebuild the search index","indexer.ts yaz\u0131l\u0131yor":"Writing indexer.ts","Art\u0131ml\u0131 dizin yeterli mi?":"Is an incremental index enough?","\xD6nbellek katman\u0131n\u0131 ekle":"Add a cache layer","cache.ts yaz\u0131l\u0131yor":"Writing cache.ts","\xD6nbellek ne zaman ge\xE7ersiz olmal\u0131?":"When should the cache expire?","Yan\u0131t s\xFCrelerini \xF6l\xE7":"Measure response times","\xD6l\xE7\xFCm beti\u011Fi haz\u0131rlan\u0131yor":"Preparing the benchmark script","So\u011Fuk ba\u015Flang\u0131\xE7 ayr\u0131 \xF6l\xE7\xFClmeli mi?":"Should cold starts be measured separately?","Sorgu planlar\u0131 kar\u015F\u0131la\u015Ft\u0131r\u0131l\u0131yor":"Comparing query plans","Dizin gece mi yeniden kurulsun?":"Rebuild the index overnight?","Yeniden kurulum 20 dakika s\xFCr\xFCyor ve bu s\u0131rada arama sonu\xE7lar\u0131 eksik g\xF6r\xFCnebilir.":"The rebuild takes 20 minutes, and search results may be incomplete meanwhile.","Dizin tasar\u0131m\u0131 karar\u0131":"Index design decision","Performans \xF6l\xE7\xFCmleri":"Performance measurements"},Qm={"\u0130zin gerekli:":"Permission needed:","Okuyor:":"Reading:","Yaz\u0131yor:":"Writing:","D\xFCzenliyor:":"Editing:","Ar\u0131yor:":"Searching:","Dosya ar\u0131yor:":"Finding files:","Sayfa okuyor:":"Reading page:","Web aramas\u0131:":"Web search:","Beceri:":"Skill:","Betik \xE7al\u0131\u015Ft\u0131r\u0131yor:":"Running script:"},Po="tr";function e0(n){Po=n}function hi(){return Po}function t0(n){return/^tr\b/i.test(n??"")?"tr":"en"}function te(n,...e){return(Po==="en"?Ju[n]:n).replace(/\{(\d)\}/g,(i,s)=>String(e[Number(s)]))}function zv(n){if(Po==="tr")return n;if(Object.hasOwn(Ju,n))return Ju[n];let e=Object.keys(Qm).find(t=>n===t||n.startsWith(`${t} `));return e?Qm[e]+n.slice(e.length):n}function ju(n){if(Po==="tr")return n;let e={...n};for(let t of["title","summary","label","role","command"])typeof e[t]=="string"&&(e[t]=zv(e[t]));return e}var No='system-ui, "Segoe UI", Roboto, sans-serif',Vv='Consolas, Menlo, "DejaVu Sans Mono", monospace';function Zi(n){let e=n%2147483647||1;return()=>(e=e*16807%2147483647)/2147483647}function Wn(n,e){let t=document.createElement("canvas");return t.width=n,t.height=e,t.getContext("2d")}function Xn(n,e=!1){let t=new Zr(n.canvas);return t.colorSpace=un,t.anisotropy=8,e&&(t.wrapS=t.wrapT=$s),t}var Wv=(n,e)=>`rgb(${n.map(t=>Math.round(Math.min(255,t*e))).join()})`;function Qu(n,e,t=.12){let i=Wn(512,512),s=Zi(e),r=8,o=512/r;for(let a=0;a<r;a++){let l=-s()*256,c=[];for(;l<512;){let h=170+s()*90;c.push([l,h,Wv(n,1-t/2+s()*t)]),l+=h}for(let[h,u,d]of c){i.fillStyle=d,i.fillRect(h,a*o,u,o),i.strokeStyle="rgba(60,35,15,.07)";for(let f=0;f<4;f++){let _=a*o+6+s()*(o-12);i.beginPath(),i.moveTo(h,_),i.bezierCurveTo(h+u/3,_+s()*6-3,h+u*2/3,_+s()*6-3,h+u,_),i.stroke()}i.fillStyle="rgba(40,22,8,.28)",i.fillRect(h,a*o,1.5,o)}i.fillStyle="rgba(40,22,8,.28)",i.fillRect(0,a*o,512,1.5)}return Xn(i,!0)}function r0(){let n=Wn(512,512),e=Zi(11);n.fillStyle="#d9d5cc",n.fillRect(0,0,512,512);let t=["#bdb6a8","#c9c2b6","#a9a89f","#e8e4db","#c4ad93","#b3bbbd"];for(let i=0;i<620;i++)n.fillStyle=t[Math.floor(e()*t.length)],n.save(),n.translate(e()*512,e()*512),n.rotate(e()*6),n.fillRect(0,0,3+e()*8,2+e()*5),n.restore();return n.strokeStyle="rgba(90,84,74,.25)",n.lineWidth=2,n.strokeRect(0,0,512,512),Xn(n,!0)}function o0(n,e,t){let i=Wn(256,256);for(let s=0;s<4;s++)i.fillStyle=(s+Math.floor(s/2))%2?n:e,i.fillRect(s%2*128,Math.floor(s/2)*128,128,128);i.strokeStyle=t,i.lineWidth=3;for(let s=0;s<=2;s++)i.strokeRect(s*128,-4,.01,264),i.strokeRect(-4,s*128,264,.01);return Xn(i,!0)}function a0(){let n=Wn(256,256);n.fillStyle="#39434f",n.fillRect(0,0,256,256),n.strokeStyle="#232b35",n.lineWidth=4,n.strokeRect(0,0,256,256),n.strokeStyle="rgba(150,175,200,.16)",n.lineWidth=1.5,n.strokeRect(5,5,246,246),n.fillStyle="#2b343f";for(let e=0;e<5;e++)for(let t=0;t<5;t++)n.beginPath(),n.arc(48+t*40,48+e*40,4,0,7),n.fill();return Xn(n,!0)}function l0(){let n=Wn(256,256);n.fillStyle="rgb(105,105,105)",n.fillRect(0,0,256,256);for(let[t,i,s]of[[20,34,.55],[70,10,.4],[170,18,.35]])for(let r of[-256,0,256])n.fillStyle=`rgba(255,255,255,${s})`,n.beginPath(),n.moveTo(t+r,256),n.lineTo(t+r+256,0),n.lineTo(t+r+256+i,0),n.lineTo(t+r+i,256),n.fill();let e=Xn(n,!0);return e.colorSpace=Vn,e}function gc(){let n=Wn(128,128),e=n.createRadialGradient(64,64,0,64,64,64);return e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.3,"rgba(255,255,255,.42)"),e.addColorStop(.65,"rgba(255,255,255,.1)"),e.addColorStop(1,"rgba(255,255,255,0)"),n.fillStyle=e,n.fillRect(0,0,128,128),Xn(n)}function c0(n,e=!1){let t=Wn(1024,128);t.fillStyle="#fff",t.textAlign="center",t.textBaseline="middle",t.letterSpacing=e?"18px":"6px";let i=e?112:78;do t.font=`700 ${i}px ${No}`;while(t.measureText(n).width>1e3&&--i>20);return t.fillText(n,512,68),Xn(t)}var Xv={research:["#0f2238",["#7ab8ff","#cfe4ff","#4d86c6","#f0c674"]],dev:["#0f1f1b",["#7ee2a8","#c5cdd3","#e3b56a","#7fb7f0","#d48bd0"]],design:["#fdf3f4",["#e0617e","#f2a65a","#5aa9e6","#7fc8a9"]],qa:["#1c1730",["#b49bf5","#6fdc9f","#d9d3ee","#f08a8a"]]};function h0(n){let e=Wn(256,256),[t,i]=Xv[n],s=Zi(n.length*97);e.fillStyle=t,e.fillRect(0,0,256,256);let r=()=>i[Math.floor(s()*i.length)];if(n==="design")for(let a=0;a<4;a++){let l=a*64;e.fillStyle=r(),e.fillRect(12,l+8,92,48),e.fillStyle=r(),e.beginPath(),e.arc(142,l+32,22,0,7),e.fill(),e.fillStyle="#d8c7cb",e.fillRect(176,l+14,66,9),e.fillRect(176,l+30,50,7),e.fillRect(176,l+43,58,7)}else for(let a=0;a<16;a++){let l=a*16+5,c=12;n==="qa"?(e.fillStyle=s()<.85?i[1]:i[3],e.fillRect(c,l,9,8),c+=18):n==="dev"&&(c+=Math.floor(s()*4)*14);let h=1+Math.floor(s()*4);for(let u=0;u<h&&c<225;u++){let d=Math.min(240-c,18+s()*48);e.fillStyle=r(),e.fillRect(c,l,d,7),c+=d+8}}let o=Xn(e,!0);return o.repeat.set(1,.62),o}var n0={command:"#e8f4ff",output:"#7f93a6",ok:"#58e08f",error:"#ff7b72"},i0=["\xE7\xF6z\xFCmleniyor\u2026","okunuyor: src/","yaz\u0131l\u0131yor: dist/","ba\u011Flant\u0131 kuruldu","\xF6nbellek g\xFCncel","paketler denetleniyor","128 mod\xFCl i\u015Flendi","denetim s\xFCr\xFCyor\u2026"],fc=class{texture;ctx=Wn(384,224);extra=[];clock=0;spinner=0;wasBusy=!0;seen=0;constructor(){this.texture=Xn(this.ctx),this.draw([],!1)}update(e,t,i){let s=t.length!==this.seen;this.clock+=e,!(!s&&i===this.wasBusy&&!(i&&this.clock>.16))&&(t.length<this.seen&&(this.extra=[]),this.seen=t.length,this.wasBusy=i,this.clock=0,this.spinner++,i&&this.spinner%5===0&&(this.extra.push({text:te(i0[this.spinner/5%i0.length]),after:t.length}),this.extra.length>10&&this.extra.shift()),this.draw(t,i))}draw(e,t){let{ctx:i}=this;i.fillStyle="#0a1017",i.fillRect(0,0,384,224),i.fillStyle="#16212c",i.fillRect(0,0,384,24),["#ff6b61","#f5bf4f","#61c554"].forEach((o,a)=>{i.fillStyle=o,i.beginPath(),i.arc(16+a*18,12,5,0,7),i.fill()});let s=[];for(let o=0;o<=e.length;o++){for(let a of this.extra)a.after===o&&s.push({text:"  "+a.text,color:n0.output});o<e.length&&s.push({text:e[o].text,color:n0[e[o].tone]})}i.font=`19px ${Vv}`,i.textBaseline="top";let r=s.slice(-7);r.forEach((o,a)=>{i.fillStyle=o.color,i.fillText(o.text.slice(0,34),12,34+a*25)}),t?(i.fillStyle="#58e08f",i.fillRect(12+this.spinner%14*26,215,26,4)):(i.fillStyle="#4b5d6e",r.length<7&&i.fillText("$ _",12,34+r.length*25)),this.texture.needsUpdate=!0}},pc=class{texture;ctx=Wn(512,256);nodes=[];clock=1;time=0;level=0;drawn=-1;constructor(){this.texture=Xn(this.ctx);let e=Zi(23);for(let t=0;t<15;t++)this.nodes.push({x:40+t%5*108+e()*34-17,y:74+Math.floor(t/5)*62+e()*26-13,links:[]}),t%5<4&&this.nodes[t].links.push(t+1),t<10&&this.nodes[t].links.push(t+5-(e()<.4&&t%5>0?1:0))}update(e,t){this.level+=((t?1:0)-this.level)*(1-Math.exp(-e*4)),this.time+=e,this.clock+=e;let i=this.level<.01;return this.clock>.08&&!(i&&this.drawn===0)&&(this.clock=0,this.draw(),this.drawn=i?0:1),this.level}draw(){let{ctx:e,level:t}=this;e.fillStyle="#0d1a26",e.fillRect(0,0,512,256),e.fillStyle=`rgba(120,225,245,${.35+t*.65})`,e.font=`600 24px ${No}`,e.textBaseline="middle",e.fillText(t>.4?te("ANAL\u0130Z S\xDCR\xDCYOR"):te("ANAL\u0130Z PANOSU"),22,28);let i=this.time*.45%1;for(let[s,r]of this.nodes.entries())for(let o of r.links){let a=this.nodes[o];if(e.strokeStyle=`rgba(90,190,220,${.16+t*.34})`,e.lineWidth=2,e.beginPath(),e.moveTo(r.x,r.y),e.lineTo(a.x,a.y),e.stroke(),t>.1){let l=(i+s*.137)%1;e.fillStyle=`rgba(255,214,120,${t})`,e.beginPath(),e.arc(r.x+(a.x-r.x)*l,r.y+(a.y-r.y)*l,4,0,7),e.fill()}}for(let[s,r]of this.nodes.entries()){let o=.5+.5*Math.sin(this.time*3+s*1.7);e.fillStyle=`rgba(130,235,250,${.3+t*(.35+o*.35)})`,e.beginPath(),e.arc(r.x,r.y,8+t*o*4,0,7),e.fill()}this.texture.needsUpdate=!0}},mc=class{texture;ctx=Wn(640,320);key="";constructor(){this.texture=Xn(this.ctx)}update(e,t,i,s){let r=[e,t,i,s].join("|");if(r===this.key)return;this.key=r;let{ctx:o}=this;o.fillStyle="#111c2b",o.fillRect(0,0,640,320),o.fillStyle=s,o.fillRect(0,0,14,320),o.textBaseline="alphabetic",o.fillStyle="#9fb2c8",o.font=`500 34px ${No}`,o.fillText(s0(o,e,570),44,68),o.fillStyle=s;let a=78;do o.font=`700 ${a}px ${No}`;while(o.measureText(t).width>570&&--a>30);o.fillText(t,42,168),o.fillStyle="#e6edf5",o.font=`500 36px ${No}`,o.fillText(s0(o,i,570),44,244),this.texture.needsUpdate=!0}};function s0(n,e,t){if(n.measureText(e).width<=t)return e;let i=e;for(;i&&n.measureText(i+"\u2026").width>t;)i=i.slice(0,-1);return i.trimEnd()+"\u2026"}var _c=class{t=0;name="day";listeners=[];onChange(e){this.listeners.push(e),e(this.t)}set(e,t=!1){this.name=e,t&&this.apply(e==="night"?1:0)}update(e){let t=this.name==="night"?1:0;if(this.t===t)return;let i=e/.9;this.apply(t>this.t?Math.min(t,this.t+i):Math.max(t,this.t-i))}apply(e){this.t=e;for(let t of this.listeners)t(e)}},Tt=(n,e,t)=>n+(e-n)*t;var xc=class{matte=new It({vertexColors:!0,roughness:.82});metal=new It({vertexColors:!0,roughness:.34,metalness:.7});gloss=new It({vertexColors:!0,roughness:.28,metalness:.1});glass=new It({color:13625066,roughness:.06,metalness:.1,transparent:!0,opacity:.34,alphaMap:l0(),depthWrite:!1,side:In});warm=new It({vertexColors:!0,roughness:.7,emissive:16754253});edge=new ht;led;screenOff=new It({color:1844011,roughness:.22,metalness:.2});screenOn;glow=gc();level;night=0;constructor(e){let t=Object.keys(mt);this.led=Object.fromEntries(t.map(i=>[i,new ht])),this.level=Object.fromEntries(t.map(i=>[i,0])),this.screenOn=Object.fromEntries(wo.map(i=>[i,new ht({map:h0(i)})])),e.onChange(i=>{this.night=i,this.warm.emissiveIntensity=Tt(.05,2.4,i),this.edge.color.setRGB(Tt(.72,.5,i),Tt(.78,1.15,i),Tt(.8,1.5,i)),this.glass.opacity=Tt(.36,.3,i),this.glass.color.set(13625066).lerp(new Ae(8365784),i);for(let s of Object.values(this.screenOn))s.color.setScalar(Tt(1,1.25,i))})}get static(){let e={matte:this.matte,metal:this.metal,gloss:this.gloss,glass:this.glass,warm:this.warm,edge:this.edge};for(let[t,i]of Object.entries(this.led))e[`led-${t}`]=i;return e}update(e,t){let i=1-Math.exp(-e*3),s=new Ae,r=new Ae;for(let o of Object.keys(this.led)){this.level[o]+=(t(o)-this.level[o])*i;let a=this.level[o];s.set(10134699).multiplyScalar(Tt(1,.22,this.night)),r.set(mt[o].color).multiplyScalar(Tt(1.1,2.6,this.night)),this.led[o].color.copy(s).lerp(r,a)}for(let o of Object.values(this.screenOn))o.map.offset.y-=e*.045;this.screenOn.design.map.offset.y+=e*.03}};var Lo=13146982,Uo=8016439,Ts=6044969,Sc=12173510,_n=5858157,u0=3423044,Kn=15855335,Kv=15327181,td=5212759,qv=3829577,ft=.68;function Sr(n,e,t,i,s=_n){for(let r of[-1,1])for(let o of[-1,1])n.box("metal",s,.05,i,.05,r*(e/2-.07),0,o*(t/2-.07),0)}function Do(n,e,t,i,s,r,o=0){n.at(i,s,r,o,()=>{n.box("matte",9279134,.24,.015,.16,0,0,-.02,0),n.box("metal",Sc,.04,.16,.03,0,0,-.05,0),n.box("gloss",2106925,e+.04,t+.04,.035,0,.1,0,.012)})}function ed(n,e,t,i=ft){n.box("matte",14672870,.36,.02,.13,e,i,t,.008),n.box("matte",4475989,.32,.012,.095,e,i+.015,t,0),n.box("matte",14672870,.06,.025,.09,e+.27,i,t,.012)}function vs(n,e,t,i,s){n.cyl("gloss",e,.036,.032,.085,t,i,s,10),n.cyl("matte",4138006,.03,.03,.004,t,i+.083,s,10)}function d0(n,e,t,i,s,r){let o=Zi(e*31+5);for(let a=0;a<s;a++){let l=a/s*Math.PI*2+o(),c=i*(.35+o()*.65);n.ball("matte",o()<.5?td:qv,r*(.7+o()*.5),Math.cos(l)*c,t+o()*i*1.5,Math.sin(l)*c,0,1.15)}}function f0(n,e,t,i,s,r){let o=Zi(e),a=[11028539,4157068,13803839,5012053,8149638,14931645,3098712,12151103],l=-t/2+.03;for(;l<t/2-.06;){let c=.045+o()*.045;o()<.86&&n.box("matte",a[Math.floor(o()*a.length)],c-.006,r*(.68+o()*.28),.22+o()*.06,l+c/2,i,s,0),l+=c}}function p0(n,e,t,i,s,r){n.box("matte",e,t,s,i,0,.08,0,.07),n.box("matte",e,t,r,.24,0,.12,-i/2+.12,.09);for(let o of[-1,1])n.box("matte",e,.18,s+.18,i,o*(t/2-.09),.08,0,.07);for(let o of[-1,1])for(let a of[-1,1])n.box("matte",Ts,.06,.1,.06,o*(t/2-.12),0,a*(i/2-.12),0)}var m0={desk(n,e){let t=Zi(e.index*13+3);n.box("matte",14266754,e.w,.05,e.d,0,ft-.05,0,.018),Sr(n,e.w,e.d,ft-.05,9279134),n.box("matte",mt[e.zone].color,e.w,.26,.03,0,ft-.02,-e.d/2+.02,.012),n.box("matte",Kn,.36,.46,.5,e.w/2-.26,.08,0,.02),Do(n,.62,.38,0,ft,-.14),ed(n,-.04,.17),t()<.6&&vs(n,[14705022,4163288,15855335,2859887][e.index%4],.5,ft,.12),t()<.65&&(n.box("matte",16447730,.2,.012,.27,-.52,ft,.12,0),n.box("matte",15979386,.09,.016,.09,-.5,ft,.14,0)),n.cyl("metal",_n,.06,.07,.02,-.55,ft,-.2,12),n.cyl("metal",_n,.011,.011,.3,-.55,ft,-.2,6)},chair(n,e){let t=e.zone==="library"?9132602:e.zone==="tech"?3951192:4871263;n.cyl("metal",_n,.03,.03,.3,0,.05,0,8),n.cyl("metal",_n,.05,.24,.05,0,.02,0,5),n.box("matte",t,.42,.07,.4,0,.34,0,.03),n.box("matte",t,.38,.4,.06,0,.46,-.2,.03)},execChair(n){n.cyl("metal",_n,.035,.035,.3,0,.05,0,8),n.cyl("metal",_n,.06,.28,.05,0,.02,0,5),n.box("gloss",3877410,.52,.09,.46,0,.33,0,.04),n.box("gloss",3877410,.5,.72,.09,0,.42,-.25,.04);for(let e of[-1,1])n.box("gloss",2957338,.06,.05,.32,e*.27,.56,-.02,.02)},guestChair(n){n.box("matte",5599370,.5,.1,.48,0,.32,0,.04),n.box("matte",5599370,.5,.4,.08,0,.4,-.22,.04),Sr(n,.5,.48,.33,Ts)},stool(n){n.cyl("metal",_n,.02,.02,.55,0,.02,0,8),n.cyl("metal",_n,.16,.17,.02,0,0,0,16),n.cyl("matte",12085308,.17,.16,.05,0,.54,0,16)},execDesk(n,e){n.box("matte",Uo,e.w,.07,e.d,0,.67,0,.025),n.box("matte",Ts,e.w-.16,.56,.06,0,.1,-e.d/2+.12,.01);for(let t of[-1,1])n.box("matte",Ts,.46,.67,e.d-.14,t*(e.w/2-.3),0,0,.02);n.box("metal",14266972,e.w-.1,.02,.02,0,.655,-e.d/2+.01,0),Do(n,.66,.4,-.4,.74,-.16,.16),Do(n,.66,.4,.34,.74,-.16,-.16),ed(n,-.05,.24,.74),vs(n,Kn,.42,.74,.3),n.box("metal",14266972,.62,.13,.035,0,.74,-e.d/2+.1,.01,.25),n.box("matte",16447730,.3,.02,.22,-.95,.74,.2,0)},bashDesk(n,e){n.box("matte",4871779,e.w,.05,e.d,0,ft-.05,0,.015),Sr(n,e.w,e.d,ft-.05,2962750),n.box("metal",14715438,e.w,.02,.02,0,ft-.035,e.d/2,0),n.box("matte",u0,.26,.48,.52,-e.w/2+.2,.03,0,.02),Do(n,.98,.58,0,ft,-.18),n.box("matte",2106925,.44,.025,.15,0,ft,.18,.01)},analysisDesk(n,e){n.box("matte",4871779,e.w,.05,e.d,0,ft-.05,0,.015),n.box("matte",u0,e.w-.2,.6,.08,0,.02,-.1,.01),n.box("led-tech",16777215,e.w,.018,.02,0,ft-.035,e.d/2,0),ed(n,0,.12),n.box("gloss",2106925,.3,.02,.22,-.55,ft,.08,.008),n.box("metal",2765371,2.5,1.28,.05,0,.92,-.62,.015);for(let t of[-1,1])n.box("metal",2765371,.05,.95,.05,t*1.05,0,-.62,0)},rack(n,e){for(let i of[-1,1])n.box("metal",2501942,.07,2.18,e.d,i*(e.w/2-.035),0,0,.01);n.box("metal",2501942,e.w,.1,e.d,0,0,0,.01),n.box("metal",2501942,e.w,.08,e.d,0,2.18-.08,0,.01),n.box("matte",1514530,e.w-.1,2.18-.1,.04,0,.06,-e.d/2+.04,0);for(let i=0;i<5;i++)n.box("matte",3752782,e.w-.12,.012,e.d-.1,0,.145+i*.385,0,0);n.box("metal",5858157,.2,.05,.6,0,2.18,-.1,0)},cooling(n,e){n.box("metal",14015198,e.w,1.7,e.d,0,0,0,.03);for(let t=0;t<7;t++)n.box("matte",7174016,e.w-.2,.04,.02,0,.9+t*.09,e.d/2,0);n.box("led-tech",16777215,.3,.05,.02,0,.7,e.d/2,0)},elevator(n,e){n.box("metal",599e4,e.w,2.1,e.d,0,0,0,.03),n.box("gloss",3752781,.92,1.75,.03,0,.04,e.d/2,0),n.box("metal",9279650,.42,1.7,.03,-.22,.05,e.d/2+.01,0),n.box("metal",9279650,.42,1.7,.03,.22,.05,e.d/2+.01,0),n.box("led-tech",16777215,.5,.05,.03,0,1.88,e.d/2,0)},shelf(n,e){n.box("matte",Ts,e.w,2,.04,0,0,-e.d/2+.03,0);for(let i of[-1,0,1])n.box("matte",Uo,.05,2,e.d,i*(e.w/2-.025),0,0,.008);for(let i=0;i<=5;i++)n.box("matte",Uo,e.w,.045,e.d,0,i*.391,0,.008);for(let i=0;i<5;i++)for(let s of[-1,1])n.at(s*(e.w/4-.005),0,0,0,()=>f0(n,e.index*100+i*10+s+2,e.w/2-.08,i*.391+.045,.02,.33));n.box("warm",16769712,e.w-.2,.025,.04,0,2+.02,e.d/2-.05,0)},readTable(n,e){n.box("matte",Uo,e.w,.06,e.d,0,ft-.06,0,.02),Sr(n,e.w,e.d,ft-.06,Ts),n.cyl("metal",13081157,.09,.1,.025,0,ft,0,16),n.cyl("metal",13081157,.014,.014,.3,0,ft,0,8),n.cyl("warm",15912842,.09,.2,.13,0,ft+.27,0,20),n.box("matte",11028539,.24,.045,.17,-.7,ft,.05,.005),n.box("matte",4157068,.22,.04,.16,-.69,ft+.045,.05,.005)},counter(n,e){n.box("matte",7031349,e.w,.82,e.d-.1,0,0,-.03,.015),n.box("gloss",Kv,e.w+.06,.06,e.d,0,.82,0,.015);for(let t=0;t<5;t++)n.box("matte",8214592,e.w/5-.05,.68,.02,-e.w/2+(t+.5)*(e.w/5),.08,e.d/2-.08,0);n.at(.8,.88,-.05,0,()=>{n.box("gloss",12073263,.78,.2,.44,0,.34,0,.04),n.box("metal",Sc,.74,.36,.16,0,0,-.13,.01),n.box("metal",Sc,.78,.05,.44,0,0,0,.01),n.box("metal",9279134,.7,.03,.36,0,.54,0,.01);for(let t of[-.18,.18])n.cyl("metal",_n,.045,.045,.08,t,.27,.08,12),n.box("matte",2825236,.03,.03,.18,t,.28,.2,.01),vs(n,Kn,t,.05,.08);for(let t=0;t<4;t++)vs(n,[Kn,14721852,4163288,Kn][t],-.24+t*.16,.57,0)}),n.cyl("gloss",3752781,.09,.1,.3,-.35,.88,-.1,14),n.cyl("glass",16777215,.11,.07,.18,-.35,1.18,-.1,14);for(let t=0;t<3;t++)vs(n,[2859887,Kn,14705022][t],-.85-t*.13,.88,.1);n.box("matte",14201732,.4,.03,.26,-1.5,.88,0,.01);for(let t=0;t<3;t++)n.ball("matte",13208133,.06,-1.62+t*.12,.94,0,1,.7)},fridge(n,e){n.box("gloss",14673636,e.w,1.75,e.d,0,0,0,.05),n.box("matte",10463656,e.w-.06,.012,.01,0,1.15,e.d/2,0);for(let t of[.7,1.25])n.box("metal",Sc,.03,.3,.04,-e.w/2+.1,t,e.d/2+.02,.01)},bistro(n,e){n.cyl("metal",_n,.03,.03,.82,0,.02,0,8),n.cyl("metal",_n,.22,.24,.025,0,0,0,20),n.cyl("matte",Lo,.4,.4,.045,0,.84,0,24),e.index%2===0&&vs(n,14721852,.05,.885,.2),n.cyl("matte",Kn,.04,.05,.1,0,.885,0,10),n.ball("matte",td,.07,0,1.02,0,0)},sofa(n,e){p0(n,5209990,e.w,e.d,.28,.66);for(let t of[-1,1])n.box("matte",6066586,e.w/2-.22,.12,e.d-.32,t*(e.w/4-.09),.3,.1,.05);n.box("matte",15183950,.36,.34,.12,-e.w/2+.42,.42,-.12,.05,-.3)},armchair(n,e){p0(n,13201727,e.w,e.d,.28,.6),n.box("matte",14255186,e.w-.36,.12,e.d-.28,0,.3,.1,.05)},coffeeTable(n,e){n.box("matte",Lo,e.w,.05,e.d,0,.32,0,.02),Sr(n,e.w,e.d,.32,Ts),n.box("matte",14705022,.24,.02,.3,-.35,.37,.05,0),n.box("matte",16052196,.24,.02,.3,-.31,.39,.02,0),vs(n,Kn,.3,.37,.12)},plant(n,e){n.cyl("matte",15196371,.17,.13,.26,0,0,0,14),d0(n,e.index+40,.36,.17,9,.12)},bigPlant(n,e){n.cyl("matte",e.index%2?13201727:4937313,.27,.2,.42,0,0,0,16),n.cyl("matte",7031349,.03,.045,.6,0,.4,0,7),d0(n,e.index+3,.86,.36,15,.2)},cabinet(n,e){n.box("matte",Uo,e.w,.8,e.d,0,0,0,.015);for(let t of[-1,0,1])n.box("matte",9068611,e.w/3-.05,.66,.02,t*(e.w/3),.07,e.d/2,0),n.box("metal",14266972,.12,.02,.03,t*(e.w/3),.56,e.d/2+.02,0);n.at(-.6,.8,0,0,()=>f0(n,77,.7,0,0,.3)),n.cyl("metal",14266972,.05,.08,.05,.35,.8,0,12),n.cyl("metal",14266972,.1,.03,.18,.35,.85,0,12),n.cyl("metal",_n,.07,.08,.02,.8,.8,0,12),n.cyl("metal",_n,.012,.012,.28,.8,.8,0,6),n.cyl("warm",15912842,.09,.16,.18,.8,1.05,0,18)},reception(n,e){n.box("matte",Kn,e.w,.86,.3,0,0,e.d/2-.15,.03),n.box("matte",Lo,e.w+.08,.05,.4,0,.86,e.d/2-.17,.02),n.box("matte",Lo,e.w,.05,e.d-.3,0,.62,-.15,.015);for(let t of[-1,1])n.box("matte",Kn,.08,.62,e.d-.1,t*(e.w/2-.04),0,-.05,.02);n.box("led-lobby",16777215,e.w-.1,.02,.02,0,.1,e.d/2+.01,0),Do(n,.5,.32,-.5,.67,0,Math.PI),n.cyl("matte",15196371,.07,.06,.12,.95,.91,e.d/2-.17,12),n.ball("matte",td,.13,.95,1.12,e.d/2-.17,0)},bench(n,e){n.box("matte",Lo,e.w,.08,e.d,0,.34,0,.03),n.box("matte",5599370,e.w-.1,.09,e.d-.08,0,.41,0,.04),Sr(n,e.w-.2,e.d,.34)},water(n){n.box("matte",Kn,.34,.85,.34,0,0,0,.03),n.cyl("gloss",10473702,.13,.13,.32,0,.88,0,16)}};var Yv={idle:{text:"BO\u015ETA",color:8360870},planning:{text:"PLANLIYOR",color:4891647},delegating:{text:"G\xD6REV DA\u011EITIYOR",color:4116366},waiting_decision:{text:"KARAR BEKL\u0130YOR",color:16751150}},Ec=class{group=new dt;picks=[];lights=[];desks=new Map;terminals=new Map;board=new pc;boardMaterial=new ht({map:this.board.texture});status=new mc;lamp;halo;alertRing;alertLight;bulbOn=new ht;bulbOff=new It({color:4937055,roughness:.5});rugs=[];labels=[];mats;theme;time=0;constructor(e,t){this.mats=e,this.theme=t,this.buildFloors();let i=new ci;this.buildShell(i),this.buildGlass(i);for(let r of gn)i.at(r.x,0,r.z,r.rot,()=>m0[r.kind](i,r));let s=i.build(e.static,r=>r==="matte"||r==="metal"||r==="gloss");s.children.forEach(r=>{r.material===e.glass&&(r.renderOrder=5)}),this.group.add(s),this.buildDesks(),this.buildTech(),this.lamp=new It({color:2238513,roughness:.3}),this.halo=new Ni(new xi({map:e.glow,transparent:!0,depthWrite:!1})),this.alertRing=new Le(new Ei(.9,1,64).rotateX(-Math.PI/2),new ht({color:16751150,transparent:!0,depthWrite:!1})),this.alertLight=new ki(16751150,0,7,1.6),this.buildManager(),this.buildLights(),t.onChange(r=>{this.bulbOn.color.setRGB(Tt(1,2.2,r),Tt(.86,1.5,r),Tt(.6,.75,r))})}update(e,t){this.time+=e;let i=this.theme.t,s=t.activeDepartments(),r=t.thinkingActive;this.mats.update(e,l=>{switch(l){case"manager":return t.managerState==="idle"?.25:1;case"tech":return r||[...this.terminals.keys()].some(c=>t.terminalBusy(c))?1:.5;case"coffee":case"library":return .35+.35*i;case"lobby":return .4;default:return s.has(l)?1:.06}});for(let l of this.rugs){let c=this.mats.level[l.zone];l.mat.color.set(12039083).lerp(new Ae(mt[l.zone].color),.22+c*.55),l.mat.emissive.set(mt[l.zone].color),l.mat.emissiveIntensity=c*Tt(.05,.12,i)}for(let l of this.labels){let c=l.zone==="tech"?.8:.42+this.mats.level[l.zone]*.4;l.mat.opacity=Tt(c,c*.85,i)}let o=new Set;for(let l of t.actors.values())l.desk&&(l.state==="WORKING"||l.state==="THINKING")&&o.add(l.desk);for(let[l,c]of this.desks){let h=o.has(l);c.screen.material=h?this.mats.screenOn[c.dept]:this.mats.screenOff,c.bulb.material=h?this.bulbOn:this.bulbOff;let u=c.pool.material;u.opacity+=((h?.5*i:0)-u.opacity)*Math.min(1,e*5),c.pool.visible=u.opacity>.01}for(let[l,c]of this.terminals)c.update(e,t.terminals.get(l)??[],t.terminalBusy(l));let a=this.board.update(e,r);this.boardMaterial.color.setScalar(Tt(.85,1.1,i)*(.8+a*.45)),this.updateManager(e,t);for(let l of this.lights){let c=this.mats.level[l.zone],h=l.zone==="research"||l.zone==="dev"||l.zone==="design"||l.zone==="qa";l.light.visible=i>0,l.light.intensity=l.night*i*(h?.25+c*.75:1)}}updateManager(e,t){let i=Yv[t.managerState],s=new Ae(i.color),r=t.managerState==="waiting_decision",o=r?.5+.5*Math.sin(this.time*5.2):1,a=t.managerState==="idle"?.35:r?.7+o*1.5:1.1;if(this.lamp.emissive.lerp(s,Math.min(1,e*8)),this.lamp.emissiveIntensity=a*Tt(1,1.6,this.theme.t),this.halo.material.color.copy(s),this.halo.material.opacity=t.managerState==="idle"?0:r?.35+o*.55:.35,this.halo.scale.setScalar(r?1.1+o*.6:.8),this.alertRing.visible=r,r){let l=this.time*.6%1;this.alertRing.scale.setScalar(.6+l*2.4),this.alertRing.material.opacity=(1-l)*.75}this.alertLight.intensity=r?Tt(3,14,this.theme.t)*(.4+o*.6):0,this.status.update(t.session.active?t.session.title:te("A\xE7\u0131k oturum yok"),te(i.text),t.decision?.title??t.managerLabel,`#${s.getHexString()}`)}plane(e,t,i,s=0){let r=e.x1-e.x0,o=e.z1-e.z0,a=new rn(r,o).rotateX(-Math.PI/2);if(s){let c=a.attributes.uv,h=a.attributes.position;for(let u=0;u<c.count;u++)c.setXY(u,(h.getX(u)+(e.x0+e.x1)/2)/s,-(h.getZ(u)+(e.z0+e.z1)/2)/s)}let l=new Le(a,i);return l.position.set((e.x0+e.x1)/2,t,(e.z0+e.z1)/2),l.receiveShadow=!0,this.group.add(l),l}buildFloors(){let e=(o,a=.7)=>new It({map:o,roughness:a}),t=e(Qu([214,178,134],5)),i=e(Qu([142,98,66],9,.18),.55);this.plane(Rt,.002,e(r0(),.5),3),this.plane(mt.manager.rect,.006,i,3);for(let o of["research","dev","design","qa"]){this.plane(mt[o].rect,.006,t,3.4);let a=new It({roughness:.95}),l=mt[o].rect;this.plane({x0:l.x0+.6,x1:l.x1-.6,z0:l.z0+.75,z1:l.z1-1.25},.012,a),this.rugs.push({mat:a,zone:o})}this.plane(mt.coffee.rect,.006,e(o0("#d9b79a","#eee2d0","#c9b39c"),.55),1.5),this.plane(mt.tech.rect,.006,e(a0(),.45),1.25),this.plane(mt.library.rect,.006,i,3);let s=(o,a,l)=>{this.plane(o,.011,new It({color:l,roughness:1})),this.plane({x0:o.x0+.14,z0:o.z0+.14,x1:o.x1-.14,z1:o.z1-.14},.015,new It({color:a,roughness:1}))};s({x0:-14.5,z0:-9.2,x1:-10.4,z1:-5},3099235,13873258),s({x0:-14.7,z0:5.9,x1:-10.8,z1:9.4},14459479,15786953),s({x0:10.6,z0:4.4,x1:15.6,z1:10.2},8208181,14069868);let r={manager:[-14,-4.55,3],research:[-2.3,-4.6,4.4],dev:[6,-4.6,3.4],design:[-6.4,4.9,3.7],qa:[6,4.9,3.6],tech:[10.75,-1.15,3.6],coffee:[-12.3,10.3,4.2],library:[12.4,10.55,5.2],lobby:[0,8.1,5.6]};for(let o of Object.keys(r)){let[a,l,c]=r[o],h=o==="tech"||o==="manager"||o==="library",u=new ht({map:c0(te(mt[o].title),o==="lobby"),color:h?15985369:4867648,transparent:!0,depthWrite:!1}),d=c/8,f=this.plane({x0:a-c/2,x1:a+c/2,z0:l-d/2,z1:l+d/2},.02,u);f.receiveShadow=!1,this.labels.push({mat:u,zone:o});let _=u.color.clone(),y=new Ae(h?15985369:12174550);this.theme.onChange(m=>u.color.copy(_).lerp(y,m))}}buildShell(e){let t=Rt;e.box("matte",14999250,33.4,.34,23.4,0,-.342,0,.1),e.box("matte",11106636,33.1,.26,23.1,0,-.6,0,.05),e.box("matte",3948871,32.4,.3,22.4,0,-.9,0,.05);let i=(r,o,a,l)=>{let c=l-a,h=(a+l)/2;e.at(r==="x"?h:o,0,r==="x"?o:h,r==="x"?0:Math.PI/2,()=>{e.box("matte",15789025,c+.16,.5,.16,0,0,0,.02),e.box("metal",11186872,c+.16,.08,.16,0,Ro+.1,0,.01);let u=Math.round(c/2.15);for(let d=0;d<=u;d++)e.box("metal",11186872,.07,Ro-.35,.1,-c/2+d*c/u,.47,0,0);this.pane(e,c,Ro-.4,0,.5,0)})};i("x",t.z0-.09,t.x0,t.x1),i("z",t.x0-.09,t.z0,t.z1);let s=(r,o,a,l)=>{let c=l-a,h=(a+l)/2;e.at(r==="x"?h:o,0,r==="x"?o:h,r==="x"?0:Math.PI/2,()=>{this.pane(e,c,.6,0,.06,0),e.box("metal",11186872,c,.04,.06,0,.66,0,.01),e.box("metal",11186872,c,.06,.08,0,0,0,0)})};s("x",t.z1+.08,t.x0,-1.4),s("x",t.z1+.08,1.4,t.x1),s("z",t.x1+.08,t.z0,t.z1);for(let r of[-1,1])e.box("metal",7174016,.12,1.1,.12,r*1.4,0,t.z1+.08,.02),e.box("led-lobby",16777215,.13,.05,.13,r*1.4,1.1,t.z1+.08,0);e.box("matte",5858157,2.2,.025,1.1,0,0,10.4,.01);for(let r of[-8.35,-2.05])e.box("led-tech",16777215,6.9,.012,.05,12.25,.008,r,0),e.box("matte",2107183,6.9,.008,.28,12.25,.008,r,0)}pane(e,t,i,s,r,o){let a=new rn(t,i),l=a.attributes.uv;for(let c=0;c<l.count;c++)l.setXY(c,l.getX(c)*t/4.6,l.getY(c)*i/4.6);e.add("glass",16777215,a,s,r+i/2,o)}buildGlass(e){let t=Ro;for(let i of Co){let s=(r,o)=>i.axis==="x"?e.at(r,0,i.at,0,o):e.at(i.at,0,r,-Math.PI/2,o);for(let[r,o]of Io(i)){let a=o-r;a<.05||s((r+o)/2,()=>{this.pane(e,a,t-.1,0,.06,0),e.box("metal",nd,a,.07,.09,0,0,0,0),e.box("metal",nd,a,.05,.08,0,t-.05,0,0),e.box("edge",16777215,a,.014,.03,0,t,0,0);let l=Math.max(1,Math.round(a/1.9));for(let c=0;c<=l;c++)e.box("metal",nd,.05,t,.07,-a/2+c*a/l,0,0,0)})}for(let r of i.doors)s(r.at,()=>{for(let o of[-1,1])e.box("metal",7174016,.08,t,.12,o*r.width/2,0,0,.01);e.box("metal",7174016,r.width,.1,.12,0,t-.1,0,.01),e.at(r.width*.82,0,.09,0,()=>{this.pane(e,r.width*.6,t-.25,0,.05,0),e.box("metal",7174016,.03,.5,.05,-r.width*.26,.85,0,0)})})}for(let i of Object.values(mt)){if(i.id==="lobby")continue;let{x0:s,x1:r,z0:o,z1:a}=i.rect,l=`led-${i.id}`,c=(h,u,d,f,_)=>{let y=Co.filter(m=>m.axis===h&&m.at===u).flatMap(m=>m.doors).filter(m=>m.at>d&&m.at<f);for(let[m,p]of Io({axis:h,at:u,from:d+.12,to:f-.12,doors:y})){let E=(m+p)/2,A=p-m;h==="x"?e.box(l,16777215,A,.02,.045,E,.006,u+_,0):e.box(l,16777215,.045,.02,A,u+_,.006,E,0)}};c("x",o,s,r,.12),c("x",a,s,r,-.12),c("z",s,o,a,.12),c("z",r,o,a,-.12)}}pickBox(e,t,i,s,r,o,a){let l=new Le(new Dt(t,i,s));l.position.set(r,o+i/2,a),l.visible=!1,l.userData.pick=e,this.group.add(l),this.picks.push(l)}buildDesks(){let e=new rn(.62,.38),t=new yi(.06,12,8),i=new rn(2.6,2.2).rotateX(-Math.PI/2);for(let s of gn){if(s.kind!=="desk"||!s.ref)continue;let r=new Le(e,this.mats.screenOff);r.position.set(s.x,ft+.31,s.z-.14+.02);let o=new Le(t,this.bulbOff);o.position.set(s.x-.55,ft+.33,s.z-.2),o.castShadow=!0;let a=new Le(i,new ht({map:this.mats.glow,color:16758629,transparent:!0,opacity:0,depthWrite:!1,blending:ps}));a.position.set(s.x-.3,ft+.004,s.z),a.scale.set(.55,1,.33),a.renderOrder=2,this.group.add(r,o,a),this.desks.set(s.ref,{dept:s.zone,screen:r,bulb:o,pool:a});let l=oc(s);this.pickBox({type:"desk",id:s.ref},l.x1-l.x0,1.15,l.z1-l.z0,s.x,0,s.z)}}buildTech(){for(let e of gn){if(e.kind==="bashDesk"&&e.ref){let t=new fc,i=new ht({map:t.texture});this.theme.onChange(r=>i.color.setScalar(Tt(1.05,1.3,r)));let s=new Le(new rn(.98,.58),i);s.position.set(e.x,ft+.41,e.z-.16),this.group.add(s),this.terminals.set(e.ref,t),this.pickBox({type:"desk",id:e.ref},e.w,1.4,e.d,e.x,0,e.z)}if(e.kind==="analysisDesk"){let t=new Le(new rn(2.4,1.18),this.boardMaterial);t.position.set(e.x-.62+.03,1.56,e.z),t.rotation.y=e.rot,this.group.add(t),this.pickBox({type:"desk",id:"analysis"},.9,2.2,2.4,e.x-.25,0,e.z)}}}buildManager(){let e=gn.find(a=>a.kind==="execDesk"),t=new Le(new yi(.1,20,14),this.lamp);t.position.set(e.x+1.05,.98,e.z+.25);let i=new Le(new hs(.05,.08,.16,14),new It({color:14266972,metalness:.7,roughness:.35}));i.position.set(t.position.x,.82,t.position.z),this.halo.position.copy(t.position),this.halo.renderOrder=8,this.alertRing.position.set(-10.3,.03,-5.9),this.alertLight.position.set(e.x+1,1.7,e.z+.8);let s=new ht({map:this.mats.screenOn.research.map,color:16777215});for(let[a,l]of[[.4,Math.PI+.16],[-.34,Math.PI-.16]]){let c=new Le(new rn(.66,.4),s);c.position.set(e.x+a,1.06,e.z+.16),c.rotation.y=l,c.translateZ(.021),this.group.add(c)}let r=new Le(new rn(3.1,1.55),new ht({map:this.status.texture}));r.position.set(-12,1.42,-10.86);let o=new Le(new Dt(3.2,1.65,.05),new It({color:2106925,roughness:.4}));o.position.set(-12,1.42,-10.89),this.group.add(t,i,this.halo,this.alertRing,this.alertLight,r,o),this.pickBox({type:"desk",id:"mgr-desk"},e.w,1.2,e.d,e.x,0,e.z)}buildLights(){let e=(t,i,s,r,o,a,l=9)=>{let c=new ki(i,0,l,1.7);c.position.set(r,o,a),this.group.add(c),this.lights.push({light:c,night:s,zone:t})};e("manager",16760952,13,-12.5,2.4,-7.4),e("research",16764826,13,-4.25,2.6,-7.6),e("dev",16764826,13,4.25,2.6,-7.6),e("design",16764826,12,-4.75,2.6,1.6),e("qa",16764826,12,5,2.6,1.6),e("tech",5818623,18,12.4,2.8,-6.2,11),e("coffee",16754524,17,-12.6,2.6,3.8,11),e("library",16757864,18,12.8,2.4,6.6,10)}},nd=12173510;var yc=class extends ls{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new Dt;e.deleteAttribute("uv");let t=new It({side:Yt}),i=new It,s=new ki(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new Le(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new ii(e,i,6),a=new qt;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let l=new Le(e,Er(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let c=new Le(e,Er(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let h=new Le(e,Er(17));h.position.set(14.904,12.198,-1.832),h.scale.set(.15,4.265,6.331),this.add(h);let u=new Le(e,Er(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Le(e,Er(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Le(e,Er(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Er(n){return new Qr({color:0,emissive:16777215,emissiveIntensity:n})}var yr={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var Rn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},Zv=new vi(-1,1,1,-1,0,1),id=class extends Wt{constructor(){super(),this.setAttribute("position",new ct([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ct([0,2,0,0,2,0],2))}},$v=new id,$i=class{constructor(e){this._mesh=new Le($v,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Zv)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var vc=class extends Rn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Xt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=bi.clone(e.uniforms),this.material=new Xt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new $i(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Fo=class extends Rn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},Tc=class extends Rn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var Mc=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let i=e.getSize(new ge);this._width=i.width,this._height=i.height,t=new Pt(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:kt}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new vc(yr),this.copyPass.material.blending=Ti,this.timer=new ds}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),i=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),o.needsSwap){if(i){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Fo!==void 0&&(o instanceof Fo?i=!0:o instanceof Tc&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new ge);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let i=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(i,s),this.renderTarget2.setSize(i,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ko={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var bc=class extends Rn{constructor(){super(),this.isOutputPass=!0,this.uniforms=bi.clone(ko.uniforms),this.material=new cr({name:ko.name,uniforms:this.uniforms,vertexShader:ko.vertexShader,fragmentShader:ko.fragmentShader}),this._fsQuad=new $i(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},tt.getTransfer(this._outputColorSpace)===at&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ao?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===lo?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===co?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===gs?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===uo?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===fo?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ho&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ac=class extends Rn{constructor(e,t,i=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new Ae}render(e,t,i){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var g0={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Ae(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var vr=class n extends Rn{constructor(e,t=1,i,s){super(),this.strength=t,this.radius=i,this.threshold=s,this.resolution=e!==void 0?new ge(e.x,e.y):new ge(256,256),this.clearColor=new Ae(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new Pt(r,o,{type:kt,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new Pt(r,o,{type:kt,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new Pt(r,o,{type:kt,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}let a=g0;this.highPassUniforms=bi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Xt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new ge(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1),new P(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=bi.clone(yr.uniforms),this.blendMaterial=new Xt({uniforms:this.copyUniforms,vertexShader:yr.vertexShader,fragmentShader:yr.fragmentShader,premultipliedAlpha:!0,blending:ps,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new Ae,this._oldClearAlpha=1,this._basic=new ht,this._fsQuad=new $i(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(i,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,s),this.renderTargetsVertical[r].setSize(i,s),this.separableBlurMaterials[r].uniforms.invSize.value=new ge(1/i,1/s),i=Math.round(i/2),s=Math.round(s/2)}render(e,t,i,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=n.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],i=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(i*i))/i);let s=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],l=o+1<e?t[o+1]:0,c=a+l;s.push((o*a+(o+1)*l)/c),r.push(c)}return new Xt({defines:{KERNEL_PAIRS:s.length},uniforms:{colorTexture:{value:null},invSize:{value:new ge(.5,.5)},direction:{value:new ge(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:s},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new Xt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};vr.BlurDirectionX=new ge(1,0);vr.BlurDirectionY=new ge(0,1);var _0={type:"change"},rd={type:"start"},S0={type:"end"},Rc=new cs,x0=new Mn,Jv=Math.cos(70*Kt.DEG2RAD),zt=new P,xn=2*Math.PI,ut={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},sd=1e-6,wc=class extends oo{constructor(e,t=null){super(e,t),this.state=ut.NONE,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Gi.ROTATE,MIDDLE:Gi.DOLLY,RIGHT:Gi.PAN},this.touches={ONE:Hi.ROTATE,TWO:Hi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new bn,this._lastTargetPosition=new P,this._quat=new bn().setFromUnitVectors(e.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new Bi,this._sphericalDelta=new Bi,this._scale=1,this._panOffset=new P,this._rotateStart=new ge,this._rotateEnd=new ge,this._rotateDelta=new ge,this._panStart=new ge,this._panEnd=new ge,this._panDelta=new ge,this._dollyStart=new ge,this._dollyEnd=new ge,this._dollyDelta=new ge,this._dollyDirection=new P,this._mouse=new ge,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Qv.bind(this),this._onPointerDown=jv.bind(this),this._onPointerUp=eT.bind(this),this._onContextMenu=aT.bind(this),this._onMouseWheel=iT.bind(this),this._onKeyDown=sT.bind(this),this._onTouchStart=rT.bind(this),this._onTouchMove=oT.bind(this),this._onMouseDown=tT.bind(this),this._onMouseMove=nT.bind(this),this._interceptControlDown=lT.bind(this),this._interceptControlUp=cT.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ut.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(_0),this.update(),this.state=ut.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;zt.copy(t).sub(this.target),zt.applyQuaternion(this._quat),this._spherical.setFromVector3(zt),this.autoRotate&&this.state===ut.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(i)&&isFinite(s)&&(i<-Math.PI?i+=xn:i>Math.PI&&(i-=xn),s<-Math.PI?s+=xn:s>Math.PI&&(s-=xn),i<=s?this._spherical.theta=Math.max(i,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+s)/2?Math.max(i,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(zt.setFromSpherical(this._spherical),zt.applyQuaternion(this._quatInverse),t.copy(this.target).add(zt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=zt.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new P(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=zt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Rc.origin.copy(this.object.position),Rc.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Rc.direction))<Jv?this.object.lookAt(this.target):(x0.setFromNormalAndCoplanarPoint(this.object.up,this.target),Rc.intersectPlane(x0,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>sd||8*(1-this._lastQuaternion.dot(this.object.quaternion))>sd||this._lastTargetPosition.distanceToSquared(this.target)>sd?(this.dispatchEvent(_0),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?xn/60*this.autoRotateSpeed*e:xn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){zt.setFromMatrixColumn(t,0),zt.multiplyScalar(-e),this._panOffset.add(zt)}_panUp(e,t){this.screenSpacePanning===!0?zt.setFromMatrixColumn(t,1):(zt.setFromMatrixColumn(t,0),zt.crossVectors(this.object.up,zt)),zt.multiplyScalar(e),this._panOffset.add(zt)}_pan(e,t){let i=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;zt.copy(s).sub(this.target);let r=zt.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/i.clientHeight,this.object.matrix),this._panUp(2*t*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),s=e-i.left,r=t-i.top,o=i.width,a=i.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(xn*this._rotateDelta.x/t.clientHeight),this._rotateUp(xn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(xn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-xn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(xn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-xn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(i,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(i,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let i=this._getSecondPointerPosition(e),s=.5*(e.pageX+i.x),r=.5*(e.pageY+i.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(xn*this._rotateDelta.x/t.clientHeight),this._rotateUp(xn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),i=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(i,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),i=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(i*i+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new ge,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,i={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function jv(n){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(n.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(n)&&(this._addPointer(n),n.pointerType==="touch"?this._onTouchStart(n):this._onMouseDown(n),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Qv(n){this.enabled!==!1&&(n.pointerType==="touch"?this._onTouchMove(n):this._onMouseMove(n))}function eT(n){switch(this._removePointer(n),this._pointers.length){case 0:this.domElement.releasePointerCapture(n.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(S0),this.state=ut.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function tT(n){let e;switch(n.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Gi.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(n),this.state=ut.DOLLY;break;case Gi.ROTATE:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=ut.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=ut.ROTATE}break;case Gi.PAN:if(n.ctrlKey||n.metaKey||n.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(n),this.state=ut.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(n),this.state=ut.PAN}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(rd)}function nT(n){switch(this.state){case ut.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(n);break;case ut.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(n);break;case ut.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(n);break}}function iT(n){this.enabled===!1||this.enableZoom===!1||this.state!==ut.NONE||(n.preventDefault(),this.dispatchEvent(rd),this._handleMouseWheel(this._customWheelEvent(n)),this.dispatchEvent(S0))}function sT(n){this.enabled!==!1&&this._handleKeyDown(n)}function rT(n){switch(this._trackPointer(n),this._pointers.length){case 1:switch(this.touches.ONE){case Hi.ROTATE:if(this.enableRotate===!1){this.state=ut.NONE;break}this._handleTouchStartRotate(n),this.state=ut.TOUCH_ROTATE;break;case Hi.PAN:if(this.enablePan===!1){this.state=ut.NONE;break}this._handleTouchStartPan(n),this.state=ut.TOUCH_PAN;break;default:this.state=ut.NONE}break;case 2:switch(this.touches.TWO){case Hi.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(n),this.state=ut.TOUCH_DOLLY_PAN;break;case Hi.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(n),this.state=ut.TOUCH_DOLLY_ROTATE;break;default:this.state=ut.NONE}break;default:this.state=ut.NONE}this.state!==ut.NONE&&this.dispatchEvent(rd)}function oT(n){switch(this._trackPointer(n),this.state){case ut.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(n),this.update();break;case ut.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(n),this.update();break;case ut.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(n),this.update();break;case ut.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(n),this.update();break;default:this.state=ut.NONE}}function aT(n){this.enabled!==!1&&n.preventDefault()}function lT(n){n.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function cT(n){n.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var E0=28,Ji=10,hT=60,uT=.96,dT=1.38,od=2,ad=34,Cc=Math.tan(Kt.degToRad(E0/2)),fT={overview:{rect:Rt,azimuth:Math.PI/4,margin:1.02},manager:{rect:mt.manager.rect,azimuth:.62,margin:1.12},departments:{rect:{x0:-8.5,z0:-11,x1:8.5,z1:5.5},azimuth:.6,margin:1.02},tech:{rect:mt.tech.rect,azimuth:.66,margin:1.08},library:{rect:mt.library.rect,azimuth:.7,margin:1.1},coffee:{rect:mt.coffee.rect,azimuth:.8,margin:1.06}},Ic=class{camera;projection="iso";view="overview";onViewChange=()=>{};insets=()=>({top:0,bottom:0});ortho=new vi(-1,1,1,-1,1,200);persp=new nn(E0,1,1,400);controls;flight=null;aspect=1;height=1;calm=matchMedia("(prefers-reduced-motion: reduce)");constructor(e){this.camera=this.ortho;let t=new wc(this.ortho,e);t.enableDamping=!0,t.dampingFactor=.09,t.maxPolarAngle=dT,t.minPolarAngle=.05,t.screenSpacePanning=!1,t.minZoom=Ji/ad,t.maxZoom=Ji/od,t.minDistance=od/Cc,t.maxDistance=ad/Cc,t.zoomToCursor=!0,t.addEventListener("start",()=>this.release()),e.addEventListener("wheel",()=>this.release(),{passive:!0}),this.controls=t,this.apply(this.framed("overview"))}resize(e,t){this.aspect=e/Math.max(1,t),this.height=Math.max(1,t),this.persp.aspect=this.aspect,this.persp.updateProjectionMatrix(),this.ortho.top=Ji,this.ortho.bottom=-Ji,this.ortho.left=-Ji*this.aspect,this.ortho.right=Ji*this.aspect,this.ortho.updateProjectionMatrix(),this.view&&(this.flight=null,this.apply(this.framed(this.view)))}fly(e){this.view=e,this.onViewChange(e);let t=this.framed(e);if(this.calm.matches){this.flight=null,this.apply(t);return}let i=this.current();t.azimuth=i.azimuth+Kt.euclideanModulo(t.azimuth-i.azimuth+Math.PI,Math.PI*2)-Math.PI,this.flight={from:i,to:t,t:0}}setProjection(e){if(e===this.projection)return;let t=this.current();this.projection=e,this.camera=e==="iso"?this.ortho:this.persp,this.controls.object=this.camera,this.apply(t)}update(e){let t=this.flight;if(t){t.t=Math.min(1,t.t+e/1.1);let a=t.t<.5?4*t.t**3:1-(-2*t.t+2)**3/2;this.apply({target:t.from.target.clone().lerp(t.to.target,a),azimuth:Kt.lerp(t.from.azimuth,t.to.azimuth,a),polar:Kt.lerp(t.from.polar,t.to.polar,a),half:Math.exp(Kt.lerp(Math.log(t.from.half),Math.log(t.to.half),a))}),t.t===1&&(this.flight=null);return}this.controls.update();let i=this.controls.target,s=Kt.clamp(i.x,Rt.x0,Rt.x1),r=Kt.clamp(i.z,Rt.z0,Rt.z1),o=Kt.clamp(i.y,0,1.5);this.camera.position.add(new P(s-i.x,o-i.y,r-i.z)),i.set(s,o,r)}release(){this.flight=null,this.view!==null&&(this.view=null,this.onViewChange(null))}current(){let e=this.camera.position.clone().sub(this.controls.target),t=new Bi().setFromVector3(e);return{target:this.controls.target.clone(),azimuth:t.theta,polar:t.phi,half:this.projection==="iso"?Ji/this.ortho.zoom:t.radius*Cc}}apply(e){let t=this.projection==="iso"?hT:e.half/Cc;this.camera.position.setFromSphericalCoords(t,e.polar,e.azimuth).add(e.target),this.controls.target.copy(e.target),this.camera.lookAt(e.target),this.projection==="iso"&&(this.ortho.zoom=Ji/e.half,this.ortho.updateProjectionMatrix()),this.camera.updateMatrixWorld()}framed(e){let{rect:t,azimuth:i,polar:s=uT,margin:r}=fT[e],o=new P(Math.cos(i),0,-Math.sin(i)),a=new P().setFromSphericalCoords(1,s,i),l=new P().crossVectors(a,o),c=1/0,h=-1/0,u=1/0,d=-1/0;for(let M of[t.x0,t.x1])for(let R of[t.z0,t.z1])for(let T of[-.6,2.4]){let g=new P(M,T,R),v=g.dot(o),L=g.dot(l);c=Math.min(c,v),h=Math.max(h,v),u=Math.min(u,L),d=Math.max(d,L)}let f=new P((t.x0+t.x1)/2,.6,(t.z0+t.z1)/2),{top:_,bottom:y}=this.insets(),m=Math.max(.4,1-(_+y)/this.height),p=Kt.clamp(Math.max((d-u)/2/m,(h-c)/2/this.aspect)*r,od,ad),E=(u+d)/2-f.dot(l)+(_-y)/this.height*p,A=new P(-Math.sin(i),0,-Math.cos(i));return f.addScaledVector(o,(c+h)/2-f.dot(o)).addScaledVector(A,E/Math.cos(s)),{target:f,azimuth:i,polar:s,half:p}}};var pT=new Ae(14673382),y0=new Ae(2174023),Oc=class{renderer;scene=new ls;rig;host;observer;composer;renderPass;bloom;theme;ratio=Math.min(window.devicePixelRatio,1.5);bloomAllowed=!0;slow=0;frames=0;constructor(e,t){this.host=e,this.theme=t;let i=new tc({antialias:!0,powerPreference:"high-performance"});i.toneMapping=gs,i.shadowMap.enabled=!0,i.shadowMap.type=fs,i.shadowMap.autoUpdate=!1,e.append(i.domElement),this.renderer=i,this.rig=new Ic(i.domElement);let s=y0.clone();this.scene.background=s;let r=new gr(i);this.scene.environment=r.fromScene(new yc,.04).texture,r.dispose();let o=new to(16777215,12035469,1),a=new so(16777215,3);a.position.set(-9,22,13),a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.radius=3,a.shadow.bias=-4e-4,a.shadow.normalBias=.03,Object.assign(a.shadow.camera,{left:-20,right:20,top:17,bottom:-17,near:4,far:50}),this.scene.add(o,a);let l=new Le(new rn(58,46).rotateX(-Math.PI/2),new ht({map:gc(),color:0,transparent:!0,depthWrite:!1}));l.position.y=-.95,this.scene.add(l),this.composer=new Mc(i,new Pt(1,1,{type:kt,samples:2})),this.renderPass=new Ac(this.scene,this.rig.camera),this.bloom=new vr(new ge(1,1),.5,.55,.95),this.composer.addPass(this.renderPass),this.composer.addPass(this.bloom),this.composer.addPass(new bc);let c=new Ae(16773596),h=new Ae(9415144),u=new Ae(16054527),d=new Ae(5400988);t.onChange(f=>{s.copy(pT).lerp(y0,f),a.color.copy(c).lerp(h,f),a.intensity=Tt(2.7,.55,f),o.color.copy(u).lerp(d,f),o.intensity=Tt(.75,.55,f),this.scene.environmentIntensity=Tt(.5,.13,f),i.toneMappingExposure=Tt(.98,1.1,f),l.material.opacity=Tt(.3,.6,f),this.bloom.strength=.55*f}),this.observer=new ResizeObserver(()=>this.resize()),this.observer.observe(e),this.resize()}dispose(){this.observer.disconnect(),this.renderer.setAnimationLoop(null),this.renderer.dispose(),this.renderer.forceContextLoss()}render(e){this.rig.update(e),this.renderer.shadowMap.needsUpdate=this.frames%2===0,this.theme.t>.02&&this.bloomAllowed?(this.renderPass.camera=this.rig.camera,this.composer.render(e)):this.renderer.render(this.scene,this.rig.camera),this.adapt(e)}resize(){let e=Math.max(1,this.host.clientWidth),t=Math.max(1,this.host.clientHeight);this.renderer.setPixelRatio(this.ratio),this.renderer.setSize(e,t),this.composer.setPixelRatio(this.ratio),this.composer.setSize(e,t),this.bloom.setSize(e*this.ratio/2,t*this.ratio/2),this.rig.resize(e,t)}adapt(e){if(!(document.hidden||++this.frames<90)&&(this.slow=e>1/32?this.slow+1:Math.max(0,this.slow-2),!(this.slow<=60))){if(this.slow=0,this.frames=0,this.ratio>1)this.ratio=Math.max(1,this.ratio*.8);else if(this.bloomAllowed&&this.theme.t>.02){this.bloomAllowed=!1;return}else if(this.ratio===1)this.ratio=.85;else return;this.resize()}}};var v0=[{title:"\xD6deme ak\u0131\u015F\u0131n\u0131 yenile",crew:[{name:"Ada",role:"Ara\u015Ft\u0131rmac\u0131",department:"research",task:"Mevcut \xF6deme ak\u0131\u015F\u0131n\u0131 haritala",focus:"U\xE7 noktalar taran\u0131yor",thought:"Hangi ak\u0131\u015F \xF6nce ta\u015F\u0131nmal\u0131?"},{name:"Kerem",role:"Geli\u015Ftirici",department:"dev",task:"Yeni \xF6deme servisini yaz",focus:"checkout.ts d\xFCzenleniyor",thought:"Tekrar denemede \xE7ift \xE7ekim nas\u0131l \xF6nlenir?"},{name:"Lale",role:"Tasar\u0131mc\u0131",department:"design",task:"\xD6deme ekran\u0131n\u0131 sadele\u015Ftir",focus:"Form d\xFCzeni haz\u0131rlan\u0131yor",thought:"\u0130ki ad\u0131m tek ekrana s\u0131\u011Far m\u0131?"},{name:"Deniz",role:"Denet\xE7i",department:"qa",task:"Kabul testlerini haz\u0131rla",focus:"Senaryolar yaz\u0131l\u0131yor",thought:"K\u0131smi iade durumu kapsand\u0131 m\u0131?"}],commands:["npm install","npm run build","npm test -- payments","git diff --stat"],servers:["postgres","redis","api-gateway","worker","webhook"],analysis:"Ba\u011F\u0131ml\u0131l\u0131k grafi\u011Fi inceleniyor",decision:{title:"Eski \xF6deme API\u2019si kapat\u0131ls\u0131n m\u0131?",summary:"Yeni servis haz\u0131r. Eski u\xE7 noktay\u0131 h\xE2l\xE2 iki istemci kullan\u0131yor; kapatmak onlar\u0131 etkiler."},archive:["\xD6deme mimarisi notlar\u0131","Test raporu"]},{title:"Arama deneyimini h\u0131zland\u0131r",crew:[{name:"Mert",role:"Planlay\u0131c\u0131",department:"research",task:"Yava\u015F sorgular\u0131 listele",focus:"G\xFCnl\xFCkler okunuyor",thought:"Gecikme a\u011Fdan m\u0131, dizinden mi?"},{name:"Selin",role:"Geli\u015Ftirici",department:"dev",task:"Arama dizinini yeniden kur",focus:"indexer.ts yaz\u0131l\u0131yor",thought:"Art\u0131ml\u0131 dizin yeterli mi?"},{name:"Can",role:"Geli\u015Ftirici",department:"dev",task:"\xD6nbellek katman\u0131n\u0131 ekle",focus:"cache.ts yaz\u0131l\u0131yor",thought:"\xD6nbellek ne zaman ge\xE7ersiz olmal\u0131?"},{name:"Naz",role:"Denet\xE7i",department:"qa",task:"Yan\u0131t s\xFCrelerini \xF6l\xE7",focus:"\xD6l\xE7\xFCm beti\u011Fi haz\u0131rlan\u0131yor",thought:"So\u011Fuk ba\u015Flang\u0131\xE7 ayr\u0131 \xF6l\xE7\xFClmeli mi?"}],commands:["docker compose up -d","node scripts/reindex.js","npm run bench","git log --oneline -5"],servers:["search-1","search-2","cache","queue","metrics","proxy"],analysis:"Sorgu planlar\u0131 kar\u015F\u0131la\u015Ft\u0131r\u0131l\u0131yor",decision:{title:"Dizin gece mi yeniden kurulsun?",summary:"Yeniden kurulum 20 dakika s\xFCr\xFCyor ve bu s\u0131rada arama sonu\xE7lar\u0131 eksik g\xF6r\xFCnebilir."},archive:["Dizin tasar\u0131m\u0131 karar\u0131","Performans \xF6l\xE7\xFCmleri"]}],mT=104;function gT(n){let e=v0[n%v0.length],t=l=>`demo-${n}-a${l}`,i=[],s=(l,c)=>{i.push([l,c])},r=(l,c,h,u="done")=>{let d={type:"tool_bash",id:`demo-${n}-b${c}`,command:e.commands[l]};s(c,{...d,status:"running"}),s(c+h,{...d,status:u})},o=(l,c,h,u)=>{s(c,{type:"thinking",targetId:l,active:!0,summary:u}),s(c+h,{type:"thinking",targetId:l,active:!1})},a=(l,c,h)=>{s(c,{type:"tool_system",id:`demo-${n}-s${l}`,label:e.servers[l],action:h})};return s(0,{type:"session_start",title:e.title}),s(.8,{type:"manager_state",state:"planning",label:"Plan \xE7\u0131kar\u0131l\u0131yor"}),o("manager",2.5,5,"\u0130\u015F par\xE7alara ayr\u0131l\u0131yor"),s(8,{type:"manager_state",state:"delegating",label:"Ekip kuruluyor"}),e.crew.forEach((l,c)=>{s(8.5+c*1.6,{type:"agent_spawn",id:t(c),name:l.name,role:l.role,department:l.department}),s(13.5+c*1.5,{type:"task_delegate",fromId:"manager",toId:t(c),title:l.task}),s(20+c*1.3,{type:"agent_state",id:t(c),state:"working",label:l.focus})}),a(0,17,"add_server"),r(0,21,9),a(1,24,"add_server"),o(t(1),28,7,e.crew[1].thought),a(2,30,"add_server"),r(1,32,9),o("tech",34,12,e.analysis),o(t(0),37,6,e.crew[0].thought),a(3,39,"add_server"),s(40,{type:"knowledge_archive",id:`demo-${n}-k0`,title:e.archive[0]}),r(2,43,6,"error"),o(t(2),44,6,e.crew[2].thought),a(0,46,"pulse"),s(50,{type:"decision_required",...e.decision}),s(51,{type:"agent_state",id:t(0),state:"coffee_break",label:"Ara\u015Ft\u0131rma tamam, mola"}),r(2,53,8),a(4,55,"add_server"),o(t(3),56,6,e.crew[3].thought),s(62,{type:"manager_state",state:"delegating",label:"Karar verildi, devam"}),s(64,{type:"agent_state",id:t(1),state:"qa_review",label:"De\u011Fi\u015Fiklik denetime g\xF6nderildi"}),s(66,{type:"agent_state",id:t(2),state:"coffee_break",label:"Ekran teslim edildi, mola"}),r(3,68,6),e.servers.forEach((l,c)=>{c<4&&a(c,70+c*.6,"pulse")}),e.servers[5]&&a(5,72,"add_server"),s(76,{type:"agent_state",id:t(1),state:"coffee_break",label:"Denetimden ge\xE7ti, mola"}),s(78,{type:"agent_state",id:t(3),state:"library",label:"Test raporu ar\u015Five"}),s(79,{type:"agent_state",id:t(0),state:"library",label:"Notlar ar\u015Five"}),s(81,{type:"knowledge_archive",id:`demo-${n}-k1`,title:e.archive[1]}),a(3,84,"remove_server"),s(86,{type:"manager_state",state:"idle",label:"T\xFCm g\xF6revler tamam"}),s(94,{type:"session_end",summary:"Oturum tamamland\u0131"}),i.sort((l,c)=>l[0]-c[0])}var Pc=class{running=!1;round=0;time=0;cues=[];emit;constructor(e){this.emit=e}start(){this.running=!0,this.load()}stop(){this.running=!1,this.cues=[]}update(e){if(this.running){for(this.time+=e;this.running&&this.cues.length&&this.cues[0][0]<=this.time;)this.emit(this.cues.shift()[1]);this.time>=mT&&(this.round++,this.load())}}load(){this.time=0,this.cues=gT(this.round)}};var Bo="manager";var _T=2.3,T0=.6,Tr=class{id;kind;name;role;dept;task="";lastEvent="";desk=null;x;z;heading;seat=0;presence=0;gait=0;pose="stand";carry="none";thinking=!1;gone=!1;nav;base="SPAWNING";plan=[];path=[];docking=!1;spot;arrived=!1;timer=0;onDone=null;constructor(e,t,i){this.id=e.id,this.kind=e.kind,this.name=e.name,this.role=e.role,this.dept=e.dept,this.nav=i;let s=ys(t);this.spot=s,this.x=s.x,this.z=s.z,this.heading=s.facing}get state(){return this.base==="WORKING"&&this.thinking?"THINKING":this.base}get visiblePose(){return this.pose==="type"&&this.thinking?"think":this.pose}get walking(){return this.path.length>0}claims(e){return this.desk===e||this.spot?.id===e||this.plan.some(t=>t.spot===e)}run(e,t=null){this.plan=[...e],this.onDone=t,this.begin()}settle(){this.presence=1;let e=this.plan[0];if(!e)return;let t=ys(e.spot);this.x=t.x,this.z=t.z,this.heading=t.facing,this.path=[],this.arrive(e,t)}leave(e){this.desk=null,this.thinking=!1,this.run([{spot:e,walkState:"DESPAWNING",state:"DESPAWNING",pose:"stand"}])}get leaving(){return this.base==="DESPAWNING"}update(e,t){if(this.base==="DESPAWNING"&&this.arrived){this.presence-=e/T0,this.presence<=0&&(this.presence=0,this.gone=!0);return}if(this.presence<1&&(this.presence=Math.min(1,this.presence+e/T0),this.presence<1))return;if(this.path.length){this.walk(e,t);return}let i=this.plan[0];if(i){if(!this.arrived){this.depart(i);return}if(this.spot&&this.turn(this.spot.facing,e),this.timer+=e,i.duration!==void 0&&this.timer>=i.duration)if(this.plan.shift(),this.plan.length)this.begin();else{let s=this.onDone;this.onDone=null,s?.()}}}begin(){this.arrived=!1,this.timer=0,this.path=[];let e=this.plan[0];e&&this.presence>=1&&this.depart(e)}depart(e){let t=ys(e.spot);if(this.spot?.id===t.id&&Math.hypot(this.x-t.x,this.z-t.z)<.02){this.arrive(e,t);return}let i=this.spot&&this.seat>0?this.spot.approach:this,s=this.nav.findPath(i,t.approach);if(!s)throw new Error(`${this.id}: ${t.id} dura\u011F\u0131na yol yok.`);this.path=i===this?s:[{x:i.x,z:i.z},...s],this.docking=t.approach.x!==t.x||t.approach.z!==t.z,this.docking&&this.path.push({x:t.x,z:t.z}),this.spot=null,this.seat=0,this.base=e.walkState,this.pose="walk",this.carry=e.walkCarry??"none"}arrive(e,t){this.arrived=!0,this.timer=0,this.spot=t,this.seat=t.seat,this.base=e.state,this.pose=e.pose,this.carry=e.carry??"none",e.onArrive?.()}walk(e,t){let i=_T*e;for(;i>0&&this.path.length;){let r=this.path[0],o=r.x-this.x,a=r.z-this.z,l=Math.hypot(o,a);l>.001&&this.turn(Math.atan2(o,a),e);let c=Math.min(i,l);if(l>.001&&(this.x+=o/l*c,this.z+=a/l*c),this.gait+=c,i-=c,c>=l-1e-6)this.path.shift();else break}if(this.path.length){this.sidestep(e,t);return}let s=this.plan[0];s&&this.arrive(s,ys(s.spot))}sidestep(e,t){if(this.docking&&this.path.length<2)return;let i=this.path[0];for(let s of t){if(s===this||!s.walking)continue;let r=s.x-this.x,o=s.z-this.z,a=Math.hypot(r,o),l=r*Math.sin(this.heading)+o*Math.cos(this.heading)>0;if(a>.75||!l)continue;let c=(.75-a)*2.2*e,h={x:this.x-Math.cos(this.heading)*c,z:this.z+Math.sin(this.heading)*c};this.nav.clear(h,i)&&this.nav.isFree(h.x,h.z)&&(this.x=h.x,this.z=h.z)}}turn(e,t){let i=(e-this.heading)%(Math.PI*2);i>Math.PI&&(i-=Math.PI*2),i<-Math.PI&&(i+=Math.PI*2),this.heading+=i*(1-Math.exp(-t*11))}};var qn=.2,M0=.2,Nc=.06,b0=Math.SQRT2,Lc=class{cols=Math.round((Rt.x1-Rt.x0)/qn);rows=Math.round((Rt.z1-Rt.z0)/qn);blocked=new Uint8Array(this.cols*this.rows);g=new Float32Array(this.cols*this.rows);parent=new Int32Array(this.cols*this.rows);closed=new Uint8Array(this.cols*this.rows);constructor(){for(let t of gn)this.block(oc(t));for(let t of Co)for(let[i,s]of Io(t))this.block(t.axis==="x"?{x0:i,x1:s,z0:t.at-Nc,z1:t.at+Nc}:{z0:i,z1:s,x0:t.at-Nc,x1:t.at+Nc});let e=Rt;this.block({x0:e.x0,x1:e.x1,z0:e.z0,z1:e.z0+.1}),this.block({x0:e.x0,x1:e.x1,z0:e.z1-.1,z1:e.z1}),this.block({x0:e.x0,x1:e.x0+.1,z0:e.z0,z1:e.z1}),this.block({x0:e.x1-.1,x1:e.x1,z0:e.z0,z1:e.z1})}isFree(e,t){let i=Math.floor((e-Rt.x0)/qn),s=Math.floor((t-Rt.z0)/qn);return i>=0&&s>=0&&i<this.cols&&s<this.rows&&!this.blocked[s*this.cols+i]}findPath(e,t){let i=this.nearestFree(e),s=this.nearestFree(t);if(i<0||s<0)return null;let r=this.search(i,s);if(!r)return null;let o=r.map(a=>this.center(a));return this.isFree(e.x,e.z)&&(o[0]={x:e.x,z:e.z}),this.isFree(t.x,t.z)&&(o[o.length-1]={x:t.x,z:t.z}),this.simplify(o)}block(e){let t=(i,s,r)=>i>s-M0&&i<r+M0;for(let i=0;i<this.rows;i++){let s=Rt.z0+(i+.5)*qn;if(t(s,e.z0,e.z1))for(let r=0;r<this.cols;r++)t(Rt.x0+(r+.5)*qn,e.x0,e.x1)&&(this.blocked[i*this.cols+r]=1)}}center(e){return{x:Rt.x0+(e%this.cols+.5)*qn,z:Rt.z0+(Math.floor(e/this.cols)+.5)*qn}}nearestFree(e){let t=Math.min(this.cols-1,Math.max(0,Math.floor((e.x-Rt.x0)/qn))),i=Math.min(this.rows-1,Math.max(0,Math.floor((e.z-Rt.z0)/qn))),s=-1,r=1/0;for(let o=0;o<=8;o++){for(let a=i-o;a<=i+o;a++)for(let l=t-o;l<=t+o;l++){if(Math.max(Math.abs(a-i),Math.abs(l-t))!==o||a<0||l<0||a>=this.rows||l>=this.cols)continue;let c=a*this.cols+l;if(this.blocked[c])continue;let h=this.center(c),u=Math.hypot(h.x-e.x,h.z-e.z);u<r&&(r=u,s=c)}if(s>=0)return s}return-1}search(e,t){let{cols:i,rows:s,blocked:r,g:o,parent:a,closed:l}=this;o.fill(1/0),l.fill(0);let c=t%i,h=Math.floor(t/i),u=f=>{let _=Math.abs(f%i-c),y=Math.abs(Math.floor(f/i)-h);return Math.max(_,y)+(b0-1)*Math.min(_,y)},d=new ld;for(o[e]=0,a[e]=-1,d.push(e,u(e));d.size;){let f=d.pop();if(l[f])continue;if(f===t){let m=[];for(let p=t;p!==-1;p=a[p])m.push(p);return m.reverse()}l[f]=1;let _=f%i,y=Math.floor(f/i);for(let m=-1;m<=1;m++)for(let p=-1;p<=1;p++){if(!m&&!p)continue;let E=_+p,A=y+m;if(E<0||A<0||E>=i||A>=s)continue;let M=A*i+E;if(r[M]||l[M]||m&&p&&(r[y*i+E]||r[A*i+_]))continue;let R=o[f]+(m&&p?b0:1);R<o[M]&&(o[M]=R,a[M]=f,d.push(M,R+u(M)))}}return null}simplify(e){let t=[],i=0;for(;i<e.length-1;){let s=e.length-1;for(;s>i+1&&!this.clear(e[i],e[s]);)s--;t.push(e[s]),i=s}return t}clear(e,t){let i=Math.ceil(Math.hypot(t.x-e.x,t.z-e.z)/(qn/4));for(let s=1;s<i;s++){let r=s/i;if(!this.isFree(e.x+(t.x-e.x)*r,e.z+(t.z-e.z)*r))return!1}return!0}},ld=class{items=[];keys=[];get size(){return this.items.length}push(e,t){let{items:i,keys:s}=this,r=i.length;for(i.push(e),s.push(t);r>0;){let o=r-1>>1;if(s[o]<=t)break;i[r]=i[o],s[r]=s[o],r=o}i[r]=e,s[r]=t}pop(){let{items:e,keys:t}=this,i=e[0],s=e.pop(),r=t.pop(),o=e.length;if(o){let a=0;for(;;){let l=2*a+1;if(l>=o||(l+1<o&&t[l+1]<t[l]&&l++,t[l]>=r))break;e[a]=e[l],t[a]=t[l],a=l}e[a]=s,t[a]=r}return i}};var xT=[3,2,4,1,0],ST=Ki*li,Uc=class{units=new Map;heat=0;add(e,t){let i=this.units.get(e);if(i)return i.label=t,this.touch(i,te("Yeniden yap\u0131land\u0131r\u0131ld\u0131"));let s={id:e,label:t,slot:this.freeSlot(),activity:0,lastEvent:""};return this.units.set(e,s),this.touch(s,s.slot===null?te("Kapasite dolu: y\xFCk payla\u015Ft\u0131r\u0131ld\u0131"):te("Rafa tak\u0131ld\u0131"))}pulse(e,t){let i=this.units.get(e);return i?this.touch(i,t):null}remove(e){let t=this.units.get(e);if(!t)return null;if(this.units.delete(e),t.slot!==null){let i=[...this.units.values()].find(s=>s.slot===null);i&&(i.slot=t.slot,this.touch(i,te("Bo\u015Falan yuvaya tak\u0131ld\u0131")))}return t}get overflow(){let e=0;for(let t of this.units.values())t.slot===null&&e++;return e}update(e){let t=0;for(let r of this.units.values())r.activity=Math.max(0,r.activity-e/4),t+=r.activity;let i=this.units.size-this.overflow,s=Math.min(1,i/ST*.45+this.overflow*.12+Math.min(.2,t*.05));this.heat+=(s-this.heat)*(1-Math.exp(-e*1.5))}clear(){this.units.clear(),this.heat=0}touch(e,t){return e.activity=1,e.lastEvent=t,e}freeSlot(){let e=new Set([...this.units.values()].map(s=>s.slot)),t=null,i=li;for(let s=0;s<Ki;s++){let r=xT.map(a=>s*li+a),o=r.filter(a=>e.has(a)).length;o<i&&(i=o,t=r.find(a=>!e.has(a)))}return t}};var A0=Es("bash").length,ET=4,yT=2.5,vT=40,TT=10,MT=["Tekin","Usta","Volkan","Demir"],Dc=class{nav=new Lc;actors=new Map;servers=new Uc;terminals=new Map(Es("bash").map(e=>[e.id,[]]));manager;managerState="idle";managerLabel="";session={active:!1,title:""};decision=null;onFx=()=>{};known=new Map;delegators=new Map;workers=[];jobs=new Map;analystTargets=new Set;serial=0;instant=!1;constructor(){this.manager=new Tr({id:Bo,kind:"manager",name:te("M\xFCd\xFCr"),role:te("Oturum y\xF6neticisi"),dept:null},"mgr-desk",this.nav),this.actors.set(Bo,this.manager),this.setManager("idle"),this.manager.settle()}get activeAgents(){let e=0;for(let t of this.actors.values())t.kind==="subagent"&&!t.leaving&&e++;return e}get thinkingActive(){for(let e of this.actors.values())if(e.thinking)return!0;return!1}activeDepartments(){let e=new Set;for(let t of this.actors.values())t.kind!=="subagent"||!t.dept||(["WORKING","THINKING","WALKING_TO_DESK","SPAWNING"].includes(t.state)&&e.add(t.dept),t.state==="QA_REVIEW"&&e.add("qa"));return e}restore(e){this.reset(),this.instant=!0;try{for(let t of e)this.apply(t)}finally{this.instant=!1}}reset(){for(let[e,t]of this.actors)t!==this.manager&&this.actors.delete(e);this.workers=[],this.jobs.clear(),this.known.clear(),this.delegators.clear(),this.analystTargets.clear(),this.servers.clear();for(let e of this.terminals.values())e.length=0;this.decision=null,this.session={active:!1,title:""},this.manager.thinking=!1,this.manager.task="",this.manager.lastEvent="",this.setManager("idle"),this.manager.settle()}apply(e){switch(e.type){case"session_start":{this.endSession();for(let t of[...this.servers.units.keys()])this.removeServer(t);this.session={active:!0,title:e.title??te("Yeni oturum")},this.manager.task=this.session.title,this.manager.lastEvent=te("Oturum ba\u015Flad\u0131");break}case"session_title":if(!this.session.active)break;this.manager.task===this.session.title&&(this.manager.task=e.title),this.session.title=e.title;break;case"session_end":this.endSession(),this.manager.lastEvent=e.summary??te("Oturum bitti");break;case"manager_state":e.state!=="waiting_decision"&&(this.decision=null),this.setManager(e.state,e.label);break;case"agent_spawn":this.known.set(e.id,{name:e.name,role:e.role,dept:e.department}),this.toDesk(this.ensureAgent(e.id));break;case"agent_state":this.agentState(e);break;case"task_delegate":{let t=e.toId===Bo?this.manager:this.ensureAgent(e.toId),i=this.actors.get(e.fromId)??this.manager;t.task=e.title,t.lastEvent=te("G\xF6rev al\u0131nd\u0131: {0}",e.title),this.delegators.set(t.id,i.id),this.fx({type:"packet",kind:"task",from:this.anchor(i),to:this.anchor(t)});break}case"decision_required":this.decision={title:e.title,summary:e.summary},this.setManager("waiting_decision",e.title);break;case"tool_bash":this.bash(e);break;case"tool_system":this.system(e);break;case"thinking":this.think(e.targetId,e.active,e.summary);break;case"knowledge_archive":this.archive(e.id,e.title);break}}update(e){this.servers.update(e);for(let t of this.actors.values())t.update(e,this.actors.values()),t.gone&&this.forget(t);for(let t of this.workers)t.actor.state!=="WORKING"||t.actor.kind!=="technician"||(t.worked+=e,t.jobs.size===0&&t.worked>=yT&&(t.desk=null,t.actor.run(this.archivePlan(),()=>t.actor.leave("service"))))}terminalBusy(e){return this.workers.some(t=>t.desk===e&&t.jobs.size>0)}setManager(e,t=""){this.managerState=e,this.managerLabel=t,t&&(this.manager.lastEvent=t);let i={idle:{spot:"mgr-desk",walkState:"WALKING",state:"IDLE",pose:"sitSip",carry:"mug"},planning:{spot:"mgr-board",walkState:"WALKING",state:"WORKING",pose:"present"},delegating:{spot:"mgr-desk",walkState:"WALKING",state:"WORKING",pose:"direct"},waiting_decision:{spot:"mgr-front",walkState:"WALKING",state:"IDLE",pose:"alert"}};this.go(this.manager,[i[e]])}ensureAgent(e){let t=this.known.get(e)??{name:e,role:"Subagent",dept:"dev"};this.known.set(e,t);let i=this.actors.get(e);if(i)return i.name=t.name,i.role=t.role,i.dept!==t.dept&&(i.dept=t.dept,i.desk=null),i.leaving&&this.toDesk(i),i;let s=new Tr({id:e,kind:"subagent",...t},"entrance",this.nav);return this.actors.set(e,s),this.toDesk(s),s}toDesk(e){e.desk??=this.freeDesk(e.dept??"dev"),this.go(e,[this.deskStep(e)])}deskStep(e){e.desk??=this.freeDesk(e.dept??"dev");let t=ys(e.desk).seat>0;return{spot:e.desk,walkState:"WALKING_TO_DESK",state:"WORKING",pose:t?"type":"review"}}freeDesk(e){let t=[e,...wo.filter(i=>i!==e)];for(let i of t){let s=Es("desk",i).find(r=>!this.claimed(r.id));if(s)return s.id}return this.pick("overflow")}agentState(e){if(e.state==="idle"&&!this.actors.has(e.id))return;let t=this.ensureAgent(e.id);if(t.kind!=="subagent")return;let i=t.state==="WORKING"||t.state==="THINKING"||t.state==="QA_REVIEW";switch(t.thinking=e.state==="thinking",e.label&&(t.lastEvent=e.label,e.state==="working"&&!t.task&&(t.task=e.label)),e.state){case"working":case"thinking":this.toDesk(t);break;case"qa_review":this.confirm(t),this.go(t,[{spot:this.pick("review",t),walkState:"WALKING_TO_QA",state:"QA_REVIEW",pose:"review"}]);break;case"coffee_break":i&&this.confirm(t),this.go(t,[{spot:this.pick("machine",t),walkState:"WALKING_TO_COFFEE",state:"WALKING_TO_COFFEE",pose:"brew",duration:2.2},this.coffeeStep(t)],()=>t.leave("entrance"));break;case"library":i&&this.confirm(t),this.go(t,this.archivePlan(t),()=>t.leave("entrance"));break;case"idle":i&&this.confirm(t),t.desk&&i&&t.state!=="QA_REVIEW"?this.go(t,[{spot:t.desk,walkState:"WALKING",state:"IDLE",pose:"sitIdle",duration:TT}],()=>t.leave("entrance")):t.leave("entrance");break}}coffeeStep(e){let t=this.free("coffeeSeat",e);return{spot:t??this.pick("coffeeStand",e),walkState:"WALKING_TO_COFFEE",walkCarry:"mug",state:"COFFEE_BREAK",pose:t?"sitSip":"standSip",carry:"mug",duration:vT}}confirm(e){let t=this.actors.get(this.delegators.get(e.id)??Bo)??this.manager;this.fx({type:"packet",kind:"confirm",from:this.anchor(e),to:this.anchor(t)})}bash(e){let t=this.jobs.get(e.id);if(!t){let r=e.command||e.id,o=this.bashWorker();t={command:r,worker:o},this.jobs.set(e.id,t),o.jobs.add(e.id),o.actor.task=r,this.print(o,{text:`$ ${r}`,tone:"command"})}let{worker:i,command:s}=t;i.actor.lastEvent=`${{running:"$",done:"\u2713",error:"\u2717"}[e.status]} ${s}`,e.status!=="running"&&(this.print(i,e.status==="done"?{text:te("\u2713 tamamland\u0131"),tone:"ok"}:{text:te("\u2717 hata ile \xE7\u0131kt\u0131"),tone:"error"}),i.jobs.delete(e.id),this.jobs.delete(e.id))}bashWorker(){let t=this.workers.find(i=>i.actor.kind==="technician"&&!i.desk)??(this.workers.filter(i=>i.actor.kind==="technician").length<A0?this.hire("technician"):null)??this.workers.filter(i=>i.actor.kind==="technician").sort((i,s)=>i.jobs.size-s.jobs.size)[0];return t.desk||(t.desk=Es("bash").find(i=>!this.workers.some(s=>s.desk===i.id)).id,t.worked=0,this.terminals.get(t.desk).length=0,this.go(t.actor,[{spot:t.desk,walkState:"WALKING_TO_DESK",state:"WORKING",pose:"type"}])),t}print(e,t){let i=e.desk?this.terminals.get(e.desk):void 0;i&&(i.push(t),i.length>12&&i.shift())}hire(e){let t=this.serial++,i=new Set(this.workers.map(l=>l.actor.name)),s={technician:te("Bash teknisyeni"),analyst:te("Analiz uzman\u0131"),archivist:te("Ar\u015Fiv g\xF6revlisi")},r={technician:MT.find(l=>!i.has(l))??te("Teknisyen"),analyst:te("Analist"),archivist:te("Ar\u015Fivci")},o=new Tr({id:`~${e}-${t}`,kind:e,name:r[e],role:s[e],dept:null},"service",this.nav);this.actors.set(o.id,o);let a={actor:o,desk:null,jobs:new Set,worked:0};return this.workers.push(a),a}system(e){if(e.action==="remove_server"){this.removeServer(e.id);return}if(e.action==="pulse"&&this.servers.pulse(e.id,e.label)){this.fx({type:"server",action:"pulse",id:e.id});return}let t=this.servers.add(e.id,e.label);if(this.fx({type:"server",action:"add",id:e.id}),t.slot===null||this.instant)return;let i=this.workers.filter(o=>o.actor.kind==="technician"),s=i.find(o=>!o.desk&&o.actor.state!=="WORKING")??(i.length<A0?this.hire("technician"):null);if(!s)return;s.actor.task=te("Sunucu kurulumu: {0}",e.label),s.actor.lastEvent=te("Sisteme eklendi: {0}",e.label);let r=`rack-${Math.floor(t.slot/li)+1}`;s.actor.run([{spot:r,walkState:"WALKING",state:"WORKING",pose:"install",duration:3.2},...this.archivePlan(s.actor)],()=>s.actor.leave("service"))}removeServer(e){this.servers.remove(e)&&this.fx({type:"server",action:"remove",id:e})}think(e,t,i){let s=this.actors.get(e)??this.jobs.get(e)?.worker.actor;if(s){s.thinking=t,i&&(s.lastEvent=i);return}if(t)this.analystTargets.add(e);else if(!this.analystTargets.delete(e))return;let r=this.workers.find(o=>o.actor.kind==="analyst");if(this.analystTargets.size)r??=this.hire("analyst"),r.actor.thinking=!0,r.actor.task=i??te("Ak\u0131l y\xFCr\xFCtme"),r.actor.lastEvent=r.actor.task,this.go(r.actor,[{spot:"analysis",walkState:"WALKING_TO_DESK",state:"WORKING",pose:"type"}]);else if(r){let{actor:o}=r;o.thinking=!1,o.run(this.archivePlan(o),()=>o.leave("service"))}}archive(e,t){if(this.instant)return;let i=this.actors.get(e);if(i?.kind==="subagent"){let r=i.state==="WORKING"||i.state==="THINKING"||i.state==="WALKING_TO_DESK";i.lastEvent=te("Ar\u015Fivlendi: {0}",t),i.thinking=!1,i.run([...this.archivePlan(i),...r?[this.deskStep(i)]:[]],()=>i.leave("entrance"));return}if(this.workers.filter(r=>r.actor.kind==="archivist").length>=ET)return;let{actor:s}=this.hire("archivist");s.task=te("Ar\u015Fivleme: {0}",t),s.lastEvent=t,s.run(this.archivePlan(s),()=>s.leave("service"))}archivePlan(e){let t=[{spot:this.pick("shelf",e),walkState:"WALKING_TO_LIBRARY",walkCarry:"book",state:"ARCHIVING",pose:"shelve",carry:"book",duration:4}],i=this.free("read",e);return this.serial++%2===0&&i&&t.push({spot:i,walkState:"WALKING_TO_LIBRARY",walkCarry:"book",state:"ARCHIVING",pose:"read",carry:"book",duration:8}),t}endSession(){this.session.active=!1,this.decision=null,this.manager.thinking=!1,this.manager.task="",this.analystTargets.clear(),this.jobs.clear();for(let e of this.workers)e.jobs.clear(),e.actor.kind==="analyst"&&e.actor.thinking&&(e.actor.thinking=!1,e.actor.run(this.archivePlan(e.actor),()=>e.actor.leave("service")));for(let e of this.actors.values())e.kind==="subagent"&&!e.leaving&&e.leave("entrance");this.setManager("idle")}go(e,t,i=null){e.run(t,i),this.instant&&e.settle()}claimed(e,t){for(let i of this.actors.values())if(i!==t&&i.claims(e))return!0;return!1}free(e,t){let i=Es(e).filter(s=>!this.claimed(s.id,t));return i.length?i[this.serial++%i.length].id:null}pick(e,t){let i=Es(e);return this.free(e,t)??i[this.serial++%i.length].id}anchor(e){let t=e===this.manager?qi.get("mgr-desk"):e.desk?qi.get(e.desk):void 0;return t?{x:t.x,z:t.z}:{x:e.x,z:e.z}}fx(e){this.instant||this.onFx(e)}forget(e){this.actors.delete(e.id),this.delegators.delete(e.id),this.workers=this.workers.filter(t=>t.actor!==e)}};var cd={SPAWNING:"Geliyor",WALKING_TO_DESK:"Masas\u0131na y\xFCr\xFCyor",WORKING:"\xC7al\u0131\u015F\u0131yor",THINKING:"D\xFC\u015F\xFCn\xFCyor",WALKING_TO_QA:"Denetime gidiyor",QA_REVIEW:"Denetimde",WALKING_TO_COFFEE:"Kahveye gidiyor",COFFEE_BREAK:"Kahve molas\u0131nda",WALKING_TO_LIBRARY:"K\xFCt\xFCphaneye gidiyor",ARCHIVING:"Ar\u015Fivliyor",WALKING:"Y\xFCr\xFCyor",IDLE:"Bo\u015Fta",DESPAWNING:"Ayr\u0131l\u0131yor"};function R0(n,e){let t=(i,s,r="")=>({icon:i,text:s,tone:r});switch(n.type){case"session_start":return t("flag",te("Oturum ba\u015Flad\u0131: {0}",n.title??te("ads\u0131z")));case"session_title":return t("flag",te("Oturum ad\u0131: {0}",n.title));case"session_end":return t("flag",n.summary??te("Oturum bitti"));case"manager_state":return t("agent",te({planning:"M\xFCd\xFCr planl\u0131yor",delegating:"M\xFCd\xFCr g\xF6rev da\u011F\u0131t\u0131yor",waiting_decision:"M\xFCd\xFCr karar bekliyor",idle:"M\xFCd\xFCr bo\u015Fta"}[n.state]),n.state==="waiting_decision"?"warn":"");case"agent_spawn":return t("agent",te("{0} kat\u0131ld\u0131 ({1})",n.name,te(sc[n.department])));case"agent_state":{let i={working:"desk",thinking:"bulb",qa_review:"check",coffee_break:"cup",library:"book",idle:"agent"},s={working:"\xE7al\u0131\u015F\u0131yor",thinking:"d\xFC\u015F\xFCn\xFCyor",qa_review:"denetimde",coffee_break:"kahve molas\u0131nda",library:"k\xFCt\xFCphaneye gidiyor",idle:"i\u015Fini bitirdi"};return t(i[n.state],`${e(n.id)}: ${n.label??te(s[n.state])}`)}case"task_delegate":return t("arrow",te("{0} g\xF6revi ald\u0131: {1}",e(n.toId),n.title));case"decision_required":return t("alert",te("Karar gerekli: {0}",n.title),"warn");case"tool_bash":return n.status==="running"?t("terminal",n.command):t("terminal",te(n.status==="done"?"{0} tamamland\u0131":"{0} hata verdi",n.command||n.id),n.status==="done"?"ok":"error");case"tool_system":return t("server",te({add_server:"{0} rafa eklendi",pulse:"{0} tetiklendi",remove_server:"{0} raftan \xE7\u0131kar\u0131ld\u0131"}[n.action],n.label));case"thinking":return t("bulb",n.active?`${e(n.targetId)}: ${n.summary??te("d\xFC\u015F\xFCn\xFCyor")}`:te("{0} d\xFC\u015F\xFCnmeyi bitirdi",e(n.targetId)));case"knowledge_archive":return t("book",te("Ar\u015Five: {0}",n.title))}}function De(n,e="",...t){let i=document.createElement(n);e&&(i.className=e);for(let s of t)s&&i.append(s);return i}function Nn(n,e,t,...i){let s=De("button",n,...i);return s.type="button",s.title=e,s.setAttribute("aria-label",e),s.addEventListener("click",t),s}function Sn(n,e){n.textContent!==e&&(n.textContent=e)}var bT={stop:"M5 5h10v10H5z",sun:"M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7zM10 2v1.8M10 16.2V18M2 10h1.8M16.2 10H18M4.3 4.3l1.3 1.3M14.4 14.4l1.3 1.3M4.3 15.7l1.3-1.3M14.4 5.6l1.3-1.3",moon:"M16 11.8A6.5 6.5 0 018.2 4a6.5 6.5 0 107.8 7.8z",server:"M3 4h14v5H3zM3 11h14v5H3zM6 6.5h.01M6 13.5h.01M9 6.5h5M9 13.5h5",agent:"M10 3a3 3 0 100 6 3 3 0 000-6zM4 17c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5",list:"M7 5h10M7 10h10M7 15h10M3.5 5h.01M3.5 10h.01M3.5 15h.01",chevron:"M5 8l5 5 5-5",close:"M5 5l10 10M15 5L5 15",alert:"M10 3l8 14H2zM10 8v4M10 14.5h.01",terminal:"M3 4h14v12H3zM6 8l2.5 2L6 12M10.5 12.5H14",bulb:"M7.5 14.5h5M8.3 17h3.4M10 2.8a5 5 0 00-3 9c.6.5 1 1.1 1 1.9h4c0-.8.4-1.4 1-1.9a5 5 0 00-3-9z",book:"M10 5.5C8 4 5.5 4 3 4.5V16c2.5-.5 5-.5 7 1 2-1.5 4.5-1.5 7-1V4.5C14.500 4 12 4 10 5.5zM10 5.500V17",cup:"M4 7h10v5a4 4 0 01-4 4H8a4 4 0 01-4-4zM14 8.500h1.500a2 2 0 010 4H14M7 2.500V4.500M11 2.500V4.500",arrow:"M3 10h13M11 5l5 5-5 5",flag:"M5 17V3M5 4h10l-2 3.500 2 3.500H5",check:"M4 10.500l4 4 8-9",desk:"M2 9h16M4 9v7M16 9v7M7 3.500h6v4H7z",cube:"M10 2.500l7 3.700v7.600l-7 3.700-7-3.700V6.200zM3 6.200l7 3.800 7-3.800M10 10v7.500",tag:"M3 3h7l7 7-7 7-7-7zM6.500 6.500h.01"};function En(n){let e="http://www.w3.org/2000/svg",t=document.createElementNS(e,"svg");t.setAttribute("viewBox","0 0 20 20"),t.setAttribute("aria-hidden","true");let i=document.createElementNS(e,"path");return i.setAttribute("d",bT[n]),t.append(i),t}var AT=[["overview","Genel Bak\u0131\u015F"],["manager","M\xFCd\xFCr"],["departments","Departmanlar"],["tech","Teknik Oda"],["library","K\xFCt\xFCphane"],["coffee","Kahve K\xF6\u015Fesi"]],w0=[1,2,4],RT=20,Fc=class{root=De("div","hud");bar;cameras;demo;speeds;theme;themeIcon=De("span","swap");themeText=De("span","wide");views=new Map;projection;projectionText=De("span","wide");labels;servers=De("b","","0");agents=De("b","","0");title=De("span","session",te("A\xE7\u0131k oturum yok"));link;linkText=De("span");feed=De("section","panel feed");list=De("ol","rows");empty=De("p","empty",te("Hen\xFCz olay yok. Oturumda bir \u015Fey oldu\u011Funda burada g\xF6r\xFCn\xFCr."));last=De("span","last");decision=De("section","panel decision");decisionTitle=De("strong");decisionText=De("p");card=De("section","panel card");cardKey="";dismissed="";constructor(e){this.demo=Nn("btn demo",te("Demoyu durdur"),e.stopDemo,En("stop"),te("Demoyu durdur")),this.demo.hidden=!0,this.speeds=w0.map(o=>Nn("seg",te("H\u0131z {0}x",o),()=>{this.setSpeed(o),e.setSpeed(o)},`${o}x`)),this.theme=Nn("btn panel theme","",()=>e.setTheme(this.theme.dataset.next),this.themeIcon,this.themeText),this.labels=Nn("btn icon",te("\u0130sim etiketleri"),()=>{let o=this.labels.getAttribute("aria-pressed")!=="true";this.labels.setAttribute("aria-pressed",String(o)),e.setLabels(o)},En("tag")),this.labels.setAttribute("aria-pressed","true");let t=De("nav","panel bar",this.demo,De("div","group",...this.speeds),De("div","count",En("server"),this.servers,De("span","wide",te("sunucu"))),De("div","count",En("agent"),this.agents,De("span","wide",te("aktif ajan"))),this.labels);if(e.switchLang){let[o,a]=hi()==="tr"?["en","English"]:["tr","T\xFCrk\xE7e"],l=Nn("btn",a,e.switchLang,o.toUpperCase());l.lang=o,t.append(l)}t.setAttribute("aria-label",te("Kontroller")),this.bar=t,this.link=Nn("link",te("Canl\u0131 k\xF6pr\xFCye ba\u011Flan"),e.toggleLive,De("i"),this.linkText);let i=De("header","panel brand",De("h1","","AI Ofis"),this.title,this.link);this.projection=Nn("btn","",()=>{let o=this.projection.dataset.next;this.setProjection(o),e.setProjection(o)},En("cube"),this.projectionText);let s=De("nav","panel cameras");s.setAttribute("aria-label",te("Kamera k\u0131sayollar\u0131")),this.cameras=s;for(let[o,a]of AT){let l=Nn("btn",`${te(a)} (${this.views.size+1})`,()=>e.flyTo(o),te(a));this.views.set(o,l),s.append(l)}s.append(De("span","rule"),this.projection);let r=Nn("feedhead",te("Olay ak\u0131\u015F\u0131n\u0131 a\xE7 ya da kapat"),()=>this.setFeed(this.feed.classList.contains("closed")),En("list"),De("span","name",te("Olay ak\u0131\u015F\u0131")),this.last,De("span","chev",En("chevron")));this.feed.append(r,this.list,this.empty),this.feedToggle=r,this.decision.setAttribute("role","status"),this.decision.append(De("span","badge",En("alert")),De("div","",De("small","",te("B\xFCy\xFCk karar bekleniyor")),this.decisionTitle,this.decisionText),Nn("btn icon",te("Kart\u0131 kapat"),()=>{this.dismissed=this.decisionTitle.textContent??"",this.decision.hidden=!0},En("close"))),this.decision.hidden=!0,this.card.hidden=!0,this.closeCard=Nn("btn icon close",te("Se\xE7imi kapat"),e.clearSelection,En("close")),this.root.append(i,t,this.theme,this.decision,this.card,s,this.feed),this.setSpeed(1),this.setProjection("iso"),this.setView("overview"),this.setFeed(innerWidth>1275)}feedToggle;closeCard;insets(){return{top:this.bar.offsetTop+this.bar.offsetHeight,bottom:this.root.clientHeight-this.cameras.offsetTop}}setDemo(e){this.demo.hidden=!e}setSpeed(e){this.speeds.forEach((t,i)=>t.setAttribute("aria-pressed",String(w0[i]===e)))}setTheme(e){document.documentElement.dataset.theme=e;let t=e==="day"?"night":"day",i=t==="night"?te("Gece mesaisi"):te("G\xFCnd\xFCz");this.theme.dataset.next=t,this.theme.title=te("{0} temas\u0131na ge\xE7",hi()==="en"?i.toLowerCase():i),this.theme.setAttribute("aria-label",this.theme.title),this.themeIcon.replaceChildren(En(t==="night"?"moon":"sun")),Sn(this.themeText,i)}setView(e){for(let[t,i]of this.views)i.setAttribute("aria-pressed",String(t===e))}setProjection(e){this.projection.dataset.next=e==="iso"?"perspective":"iso";let t=e==="iso"?te("\u0130zometrik"):te("Perspektif");Sn(this.projectionText,t),this.projection.title=te("{0} kamera. De\u011Fi\u015Ftirmek i\xE7in t\u0131klay\u0131n.",t),this.projection.setAttribute("aria-label",this.projection.title)}setConnection(e){this.link.dataset.state=e.state,Sn(this.linkText,e.text)}setCounts(e,t,i){Sn(this.servers,t?`${e-t}+${t}`:String(e)),Sn(this.agents,String(i))}setSession(e){Sn(this.title,e),this.title.title=e}setDecision(e){if(!e){this.decision.hidden=!0,this.dismissed="";return}Sn(this.decisionTitle,e.title),Sn(this.decisionText,e.summary),this.decision.hidden=e.title===this.dismissed}log(e,t,i){let s=new Date().toLocaleTimeString(hi()==="tr"?"tr-TR":"en-GB",{hour:"2-digit",minute:"2-digit",second:"2-digit"}),r=De("span","text",t);r.title=t;let o=De("li",i,En(e),r,De("time","",s));for(this.list.prepend(o);this.list.children.length>RT;)this.list.lastElementChild.remove();Sn(this.last,t),this.empty.hidden=!0}clearLog(){this.list.replaceChildren(),Sn(this.last,""),this.empty.hidden=!1}setDetail(e){let t=JSON.stringify(e);if(t===this.cardKey||(this.cardKey=t,this.card.hidden=!e,!e))return;let i=De("span","badge",En(e.icon));i.style.setProperty("--c",e.color);let s=De("dl");for(let[r,o]of e.rows)o&&s.append(De("dt","",r),De("dd","",o));this.card.replaceChildren(De("header","",i,De("div","",De("strong","",e.title),De("small","",e.subtitle)),this.closeCard),De("p","state",e.state),s)}setFeed(e){this.feed.classList.toggle("closed",!e),this.feedToggle.setAttribute("aria-expanded",String(e))}};var wT=4.2,CT={manager:"#d99a2b",technician:"#f0802a",analyst:"#27a9c4",archivist:"#a8743f"};function hd(n){return n.kind==="subagent"?`#${mt[n.dept??"dev"].color.toString(16).padStart(6,"0")}`:CT[n.kind]}var kc=class{root=De("div","labels");enabled=!0;tags=new Map;point=new P;update(e,t,i,s,r,o,a){let l=new Set;for(let c of t){l.add(c.id);let h=this.tags.get(c.id);if(!h){let p=De("span","who",c.name),E=De("span","bubble");h={root:De("div",`tag ${c.kind}`,E,p),name:p,bubble:E,seen:c.lastEvent,left:0},this.root.append(h.root),this.tags.set(c.id,h)}Sn(h.name,c.name),h.root.style.setProperty("--c",hd(c)),c.lastEvent!==h.seen&&(h.seen=c.lastEvent,h.left=c.lastEvent?wT:0),h.left-=e;let u=c.id===o||c.id===a,d=(this.enabled||u)&&c.presence>.5;h.root.classList.toggle("on",d),h.root.classList.toggle("focus",u);let f=!!c.lastEvent&&(u||h.left>0);if(f&&Sn(h.bubble,c.lastEvent),h.root.classList.toggle("talk",f),!d)continue;let _=(c.seat>0?c.seat+.08:.44)+(c.thinking?1.62:1.02);this.point.set(c.x,_,c.z).project(i);let y=(this.point.x*.5+.5)*s,m=(.5-this.point.y*.5)*r;h.root.style.transform=`translate(${y.toFixed(1)}px, ${m.toFixed(1)}px) translate(-50%, -100%)`,h.root.style.zIndex=String((u?2e4:f?1e4:0)+Math.round(m))}for(let[c,h]of this.tags)l.has(c)||(h.root.remove(),this.tags.delete(c))}};var C0="ai-ofis-theme",IT=["overview","manager","departments","tech","library","coffee"],Bc=class{director=new Dc;stage;theme=new _c;materials;office;racks;effects;views=new Map;labels=new kc;hud;demo;source;picks;ring;selected=null;hovered=null;pointer=null;speed=1;time=0;uiClock=0;host;root;listeners=new AbortController;constructor(e,t,i){document.documentElement.lang=hi(),this.root=e,this.host=De("div","stage"),e.append(this.host,this.labels.root),this.stage=new Oc(this.host,this.theme),this.materials=new xc(this.theme),this.office=new Ec(this.materials,this.theme),this.racks=new dc(this.materials.metal);let s=gn.find(r=>r.kind==="counter");this.effects=new hc(this.materials.glow,new P(s.x+.05,1.35,s.z-.8)),this.theme.onChange(r=>this.effects.setNight(r)),this.picks=new Set(this.office.picks),this.ring=new Le(new Ei(.42,.5,48).rotateX(-Math.PI/2),new ht({color:1029526,transparent:!0,depthWrite:!1})),this.ring.visible=!1,this.stage.scene.add(this.office.group,this.racks.group,this.effects.group,this.ring),this.demo=new Pc(r=>this.receive(r)),this.hud=new Fc({stopDemo:()=>this.stopDemo(),setSpeed:r=>{this.speed=r},setTheme:r=>this.setTheme(r),flyTo:r=>this.stage.rig.fly(r),setProjection:r=>this.stage.rig.setProjection(r),setLabels:r=>{this.labels.enabled=r},toggleLive:()=>this.source.toggle(),clearSelection:()=>this.select(null),switchLang:i}),e.append(this.hud.root),this.stage.rig.insets=()=>this.hud.insets(),this.stage.rig.resize(this.host.clientWidth,this.host.clientHeight),this.stage.rig.onViewChange=r=>this.hud.setView(r),this.director.onFx=r=>{r.type==="packet"?this.effects.packet(r.kind,r.from,r.to):r.action!=="remove"&&this.pulseServer(r.id,r.action==="add"?1.1:0)},this.setTheme(OT()??"day",!0),this.bindInput(),this.source=t(r=>this.onHost(r),(r,o)=>{let a={on:"on",connecting:"wait",off:"off"},l={on:te("Canl\u0131"),connecting:te("K\xF6pr\xFC aran\u0131yor\u2026"),off:te("Canl\u0131 k\xF6pr\xFCye ba\u011Flan")};this.hud.setConnection({state:a[r],text:o??l[r]})}),new URLSearchParams(location.search).has("demo")&&this.startDemo()}start(){let e=new ds;e.connect(document),this.stage.renderer.setAnimationLoop(()=>{e.update();let t=Kt.clamp(e.getDelta(),0,.1);this.frame(t)})}dispose(){this.listeners.abort(),this.stage.dispose(),this.root.replaceChildren()}frame(e){let t=e*this.speed;this.time+=t,this.demo.update(t),this.director.update(t),this.theme.update(e),this.office.update(e,this.director),this.racks.update(t,this.director.servers,this.theme.t,this.picks),this.updatePulses(t);let i=this.director.actors;for(let o of i.values()){let a=this.views.get(o);a||(a=new cc(o,this.materials.matte),this.views.set(o,a),this.stage.scene.add(a.root),this.picks.add(a.pick)),a.update(o,t,this.time)}for(let[o,a]of this.views)i.get(o.id)!==o&&(this.picks.delete(a.pick),a.dispose(),this.views.delete(o));this.effects.update(t,i.values(),this.stage.rig.camera),this.hover(),this.updateRing(e),this.stage.render(e);let s=this.selected?.type==="actor"?this.selected.id:null,r=this.hovered?.type==="actor"?this.hovered.id:null;this.labels.update(t,i.values(),this.stage.rig.camera,this.host.clientWidth,this.host.clientHeight,s,r),this.uiClock+=e,this.uiClock>.15&&(this.uiClock=0,this.refresh())}receive(e){let t=ju(e);this.director.apply(t);let i=R0(t,s=>this.director.actors.get(s)?.name??(s==="tech"?te("Analiz istasyonu"):s));this.hud.log(i.icon,i.text,i.tone)}onHost(e){switch(e.kind){case"event":this.demo.running?this.stopDemo():this.receive(e.event);break;case"snapshot":this.demo.running||this.director.restore(e.events.map(ju));break}}startDemo(){this.clear(),this.demo.start(),this.hud.setDemo(!0)}stopDemo(){this.demo.stop(),this.hud.setDemo(!1),this.clear(),this.source.requestSnapshot()}clear(){this.director.reset(),this.effects.clear(),this.hud.clearLog(),this.select(null)}setTheme(e,t=!1){this.theme.set(e,t),this.hud.setTheme(e);try{localStorage.setItem(C0,e)}catch{}}bindInput(){let e=this.stage.renderer.domElement,t=null;e.addEventListener("pointerdown",i=>{t=i.button===0?{x:i.clientX,y:i.clientY}:null}),e.addEventListener("pointerup",i=>{t&&Math.hypot(i.clientX-t.x,i.clientY-t.y)<5&&this.select(this.cast(i.clientX,i.clientY)),t=null}),e.addEventListener("pointermove",i=>{this.pointer=i.buttons===0&&i.pointerType==="mouse"?{x:i.clientX,y:i.clientY}:null}),e.addEventListener("pointerleave",()=>{this.pointer=null}),window.addEventListener("keydown",i=>{if(i.ctrlKey||i.metaKey||i.altKey)return;i.key==="Escape"&&this.select(null);let s=IT[Number(i.key)-1];s&&this.stage.rig.fly(s)},{signal:this.listeners.signal})}cast(e,t){let i=this.stage.renderer.domElement.getBoundingClientRect(),s=new ro;s.setFromCamera(new ge((e-i.left)/i.width*2-1,1-(t-i.top)/i.height*2),this.stage.rig.camera);let r=s.intersectObjects([...this.picks],!1),o=r[0]?.distance??0;return(r.find(l=>l.distance<o+1.2&&l.object.userData.pick.type==="actor")??r[0])?.object.userData.pick??null}hover(){this.hovered=this.pointer?this.cast(this.pointer.x,this.pointer.y):null,this.host.classList.toggle("hit",this.hovered!==null)}select(e){this.selected=e,this.hud.setDetail(e&&this.detail(e))}updateRing(e){let t=this.selected,i=null;if(t?.type==="actor"){let r=this.director.actors.get(t.id);r&&(i={x:r.x,z:r.z,size:1})}else if(t?.type==="desk"){let r=gn.find(o=>o.ref===t.id);r&&(i={x:r.x,z:r.z,size:r.w*1.35})}else if(t?.type==="server"){let r=this.racks.locate(t.id);r&&(i={x:r.x,z:r.z+.3,size:1.3})}if(this.ring.visible=i!==null,!i)return;this.ring.position.set(i.x,.035,i.z);let s=i.size*(1+Math.sin(performance.now()/260)*.04);this.ring.scale.setScalar(this.ring.scale.x+(s-this.ring.scale.x)*Math.min(1,e*12))}detail(e){let t=this.director;if(e.type==="actor"){let a=t.actors.get(e.id);if(!a)return null;let l=a.dept?`${a.role} \xB7 ${te(sc[a.dept])}`:a.role;return{icon:a.kind==="technician"?"terminal":a.kind==="archivist"?"book":"agent",title:a.name,subtitle:l,color:hd(a),state:a===t.manager?this.managerState():te(cd[a.state]),rows:[[te("Aktif g\xF6rev"),a.task||te("Atanm\u0131\u015F g\xF6rev yok")],[te("Son olay"),a.lastEvent||te("Hen\xFCz olay yok")]]}}if(e.type==="server"){let a=t.servers.units.get(e.id);return!a||a.slot===null?null:{icon:"server",title:a.label,color:"#1f9fb8",subtitle:te("Raf {0}, yuva {1}",Math.floor(a.slot/5)+1,a.slot%5+1),state:a.activity>.05?te("Yo\u011Fun"):te("\xC7al\u0131\u015F\u0131yor"),rows:[[te("Son olay"),a.lastEvent],[te("Raf y\xFCk\xFC"),te("%{0}",Math.round(t.servers.heat*100))]]}}let i=qi.get(e.id),s=[...t.actors.values()].find(a=>a.claims(e.id)&&!a.leaving),r={managerDesk:te("M\xFCd\xFCr masas\u0131"),bash:te("Terminal masas\u0131"),analysis:te("Analiz istasyonu")},o=t.terminals.get(e.id)?.findLast(a=>a.tone==="command")?.text;return{icon:i.kind==="bash"?"terminal":"desk",title:r[i.kind]??te("Masa {0}",e.id.split("-")[1]),subtitle:te(mt[i.zone].title).toLocaleLowerCase(hi()).replace(/(^|\s)\S/g,a=>a.toLocaleUpperCase(hi())).replace("Qa","QA"),color:`#${mt[i.zone].color.toString(16).padStart(6,"0")}`,state:s?`${s.name}: ${te(cd[s.state])}`:te("Bo\u015F"),rows:[[te("Aktif g\xF6rev"),s?.task??""],[te("Son komut"),o??""],[te("Son olay"),s?.lastEvent??""]]}}managerState(){return{idle:te("Bo\u015Fta"),planning:te("Planl\u0131yor"),delegating:te("G\xF6rev da\u011F\u0131t\u0131yor"),waiting_decision:te("B\xFCy\xFCk karar bekliyor")}[this.director.managerState]}refresh(){let e=this.director;if(this.hud.setCounts(e.servers.units.size,e.servers.overflow,e.activeAgents),this.hud.setSession(e.session.active?e.session.title:te("A\xE7\u0131k oturum yok")),this.hud.setDecision(e.decision),this.selected){let t=this.detail(this.selected);t?this.hud.setDetail(t):this.select(null)}}pulses=[];pulseServer(e,t){this.pulses.push({id:e,wait:t})}updatePulses(e){this.pulses=this.pulses.filter(t=>{if(t.wait-=e,t.wait>0)return!0;let i=this.racks.locate(t.id);return i&&this.effects.pulse(i,2605272,.8),!1})}};function OT(){try{let n=localStorage.getItem(C0);return n==="day"||n==="night"?n:null}catch{return null}}var I0="/akis",O0="ofis";var dd=class{onSwitch=()=>{};host;onMessage=()=>{};onLink=()=>{};session="";stream="";seq=0;turn=0;wanted=!1;early=null;timer=0;constructor(e){this.host=e,e.onServiceEvent(({topic:t,data:i})=>{t===O0&&this.wanted&&this.receive(i)})}attach(e,t){return this.onMessage=e,this.onLink=t,t("connecting",te("OpenCode bekleniyor\u2026")),this.requestSnapshot(),this}follow(e){this.wanted&&e===this.session||(this.session=e,this.wanted=!0,this.refresh())}toggle(){if(this.wanted=!this.wanted,this.wanted){this.refresh();return}this.turn++,clearTimeout(this.timer),this.onLink("off",te("Duraklat\u0131ld\u0131"))}requestSnapshot(){this.stream="",this.wanted&&this.refresh()}async refresh(){let e=++this.turn;clearTimeout(this.timer),this.early=[];for(let t=1e3;e===this.turn;t=Math.min(t*2,15e3))try{let{status:i,body:s}=await this.host.serviceRequest({method:"GET",path:I0,query:{session:this.session}});if(e!==this.turn)return;if(i!==200)throw new Error(te("Servis HTTP {0} d\xF6nd\xFC",i));this.restore(JSON.parse(s)),this.timer=window.setTimeout(()=>{this.refresh()},6e4);return}catch(i){if(e!==this.turn)return;let s=i.code==="NO_SERVICE";this.onLink("connecting",s?te("Settings \u2192 Extensions i\xE7inden izin verin"):te("Servise ula\u015F\u0131lam\u0131yor, yeniden deneniyor")),await new Promise(r=>setTimeout(r,t))}}restore(e){(e.stream!==this.stream||e.seq!==this.seq)&&(e.stream!==this.stream&&this.onSwitch(),this.stream=e.stream,this.seq=e.seq,this.onMessage({kind:"snapshot",events:e.events})),this.showLive(e.live);let t=this.early??[];this.early=null;for(let i of t)this.receive(i)}receive(e){if(this.early){this.early.push(e);return}if(e.stream!==this.stream){this.session||this.refresh();return}if(e.from>this.seq){this.refresh();return}for(let t of e.events.slice(this.seq-e.from))this.onMessage({kind:"event",event:t});this.seq=Math.max(this.seq,e.from+e.events.length),this.showLive(e.live)}showLive(e){this.onLink(e?"on":"connecting",e?te("Canl\u0131: {0}","OpenChamber"):te("OpenCode bekleniyor\u2026"))}},ud=document.getElementById("app"),Hc=Oh(),zc=new dd(Hc),Ai=null,Gc="";zc.onSwitch=()=>Ai?.clear();Hc.onReady(n=>{P0(n.locale),n.theme.mode!==Gc&&Ai.setTheme((Gc=n.theme.mode)==="dark"?"night":"day",!0),zc.follow(n.session?.id??"")});Hc.onSession(n=>{Ai&&zc.follow(n?.id??"")});Hc.onLocale?.(n=>{Ai&&P0(n)});function P0(n){let e=t0(n??navigator.language);if(!(Ai&&e===hi())){e0(e),Ai?.dispose();try{Ai=new Bc(ud,(t,i)=>zc.attach(t,i)),Gc&&Ai.setTheme(Gc==="dark"?"night":"day",!0),Ai.start()}catch(t){throw ud.className="fatal",ud.textContent=`${te("AI Ofis a\xE7\u0131lamad\u0131")}: ${t.message}`,t}}}})();
