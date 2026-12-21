(()=>{var zo=Object.create;var Qe=Object.defineProperty;var Do=Object.getOwnPropertyDescriptor;var $o=Object.getOwnPropertyNames;var Fo=Object.getPrototypeOf,No=Object.prototype.hasOwnProperty;var Ze=(e,t,r)=>()=>{if(r)throw r[0];try{return e&&(t=e(e=0)),t}catch(o){throw r=[o],o}};var ie=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(r){throw t=0,r}};var Ho=(e,t,r,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of $o(t))!No.call(e,a)&&a!==r&&Qe(e,a,{get:()=>t[a],enumerable:!(o=Do(t,a))||o.enumerable});return e};var de=(e,t,r)=>(r=e!=null?zo(Fo(e)):{},Ho(t||!e||!e.__esModule?Qe(r,"default",{value:e,enumerable:!0}):r,e));var c,n=Ze(()=>{c={}});function Bo(e=document){try{let t=e.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function et(e=window){let t=o=>e.matchMedia(o).matches,r=e.navigator;return{reducedMotion:t("(prefers-reduced-motion: reduce)"),coarsePointer:t("(pointer: coarse)"),saveData:r.connection?.saveData===!0||t("(prefers-reduced-data: reduce)"),webgl:Bo(e.document),lowMemory:(r.deviceMemory??8)<=2,width:e.innerWidth,dpr:e.devicePixelRatio||1}}var tt=Ze(()=>{"use strict";n()});var ro=ie(d=>{"use strict";n();var De=Symbol.for("react.transitional.element"),Sn=Symbol.for("react.portal"),En=Symbol.for("react.fragment"),Mn=Symbol.for("react.strict_mode"),An=Symbol.for("react.profiler"),Tn=Symbol.for("react.consumer"),Rn=Symbol.for("react.context"),Cn=Symbol.for("react.forward_ref"),qn=Symbol.for("react.suspense"),Pn=Symbol.for("react.memo"),Yr=Symbol.for("react.lazy"),Ln=Symbol.for("react.activity"),On=Symbol.for("react.view_transition"),Wr=Symbol.iterator;function zn(e){return e===null||typeof e!="object"?null:(e=Wr&&e[Wr]||e["@@iterator"],typeof e=="function"?e:null)}var Xr={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Kr=Object.assign,Jr={};function K(e,t,r){this.props=e,this.context=t,this.refs=Jr,this.updater=r||Xr}K.prototype.isReactComponent={};K.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};K.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Qr(){}Qr.prototype=K.prototype;function $e(e,t,r){this.props=e,this.context=t,this.refs=Jr,this.updater=r||Xr}var Fe=$e.prototype=new Qr;Fe.constructor=$e;Kr(Fe,K.prototype);Fe.isPureReactComponent=!0;var Gr=Array.isArray;function ze(){}var v={H:null,A:null,T:null,S:null},Zr=Object.prototype.hasOwnProperty;function Ne(e,t,r){var o=r.ref;return{$$typeof:De,type:e,key:t,ref:o!==void 0?o:null,props:r}}function Dn(e,t){return Ne(e.type,t,e.props)}function He(e){return typeof e=="object"&&e!==null&&e.$$typeof===De}function $n(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(r){return t[r]})}var Vr=/\/+/g;function Oe(e,t){return typeof e=="object"&&e!==null&&e.key!=null?$n(""+e.key):t.toString(36)}function Fn(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(ze,ze):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function X(e,t,r,o,a){var i=typeof e;(i==="undefined"||i==="boolean")&&(e=null);var s=!1;if(e===null)s=!0;else switch(i){case"bigint":case"string":case"number":s=!0;break;case"object":switch(e.$$typeof){case De:case Sn:s=!0;break;case Yr:return s=e._init,X(s(e._payload),t,r,o,a)}}if(s)return a=a(e),s=o===""?"."+Oe(e,0):o,Gr(a)?(r="",s!=null&&(r=s.replace(Vr,"$&/")+"/"),X(a,t,r,"",function(l){return l})):a!=null&&(He(a)&&(a=Dn(a,r+(a.key==null||e&&e.key===a.key?"":(""+a.key).replace(Vr,"$&/")+"/")+s)),t.push(a)),1;s=0;var m=o===""?".":o+":";if(Gr(e))for(var u=0;u<e.length;u++)o=e[u],i=m+Oe(o,u),s+=X(o,t,r,i,a);else if(u=zn(e),typeof u=="function")for(e=u.call(e),u=0;!(o=e.next()).done;)o=o.value,i=m+Oe(o,u++),s+=X(o,t,r,i,a);else if(i==="object"){if(typeof e.then=="function")return X(Fn(e),t,r,o,a);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return s}function ce(e,t,r){if(e==null)return e;var o=[],a=0;return X(e,o,"","",function(i){return t.call(r,i,a++)}),o}function Nn(e){if(e._status===-1){var t=e._result,r=t();r.then(function(o){(e._status===0||e._status===-1)&&(e._status=1,e._result=o,r.status===void 0&&(r.status="fulfilled",r.value=o))},function(o){(e._status===0||e._status===-1)&&(e._status=2,e._result=o,r.status===void 0&&(r.status="rejected",r.reason=o))}),e._status===-1&&(e._status=0,e._result=r)}if(e._status===1)return e._result.default;throw e._result}var jr=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)};function eo(e){var t=v.T,r={};r.types=t!==null?t.types:null,v.T=r;try{var o=e(),a=v.S;a!==null&&a(r,o),typeof o=="object"&&o!==null&&typeof o.then=="function"&&o.then(ze,jr)}catch(i){jr(i)}finally{t!==null&&r.types!==null&&(t.types=r.types),v.T=t}}function to(e){var t=v.T;if(t!==null){var r=t.types;r===null?t.types=[e]:r.indexOf(e)===-1&&r.push(e)}else eo(to.bind(null,e))}var Hn={map:ce,forEach:function(e,t,r){ce(e,function(){t.apply(this,arguments)},r)},count:function(e){var t=0;return ce(e,function(){t++}),t},toArray:function(e){return ce(e,function(t){return t})||[]},only:function(e){if(!He(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};d.Activity=Ln;d.Children=Hn;d.Component=K;d.Fragment=En;d.Profiler=An;d.PureComponent=$e;d.StrictMode=Mn;d.Suspense=qn;d.ViewTransition=On;d.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=v;d.__COMPILER_RUNTIME={__proto__:null,c:function(e){return v.H.useMemoCache(e)}};d.addTransitionType=to;d.cache=function(e){return function(){return e.apply(null,arguments)}};d.cacheSignal=function(){return null};d.cloneElement=function(e,t,r){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var o=Kr({},e.props),a=e.key;if(t!=null)for(i in t.key!==void 0&&(a=""+t.key),t)!Zr.call(t,i)||i==="key"||i==="__self"||i==="__source"||i==="ref"&&t.ref===void 0||(o[i]=t[i]);var i=arguments.length-2;if(i===1)o.children=r;else if(1<i){for(var s=Array(i),m=0;m<i;m++)s[m]=arguments[m+2];o.children=s}return Ne(e.type,a,o)};d.createContext=function(e){return e={$$typeof:Rn,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:Tn,_context:e},e};d.createElement=function(e,t,r){var o,a={},i=null;if(t!=null)for(o in t.key!==void 0&&(i=""+t.key),t)Zr.call(t,o)&&o!=="key"&&o!=="__self"&&o!=="__source"&&(a[o]=t[o]);var s=arguments.length-2;if(s===1)a.children=r;else if(1<s){for(var m=Array(s),u=0;u<s;u++)m[u]=arguments[u+2];a.children=m}if(e&&e.defaultProps)for(o in s=e.defaultProps,s)a[o]===void 0&&(a[o]=s[o]);return Ne(e,i,a)};d.createRef=function(){return{current:null}};d.forwardRef=function(e){return{$$typeof:Cn,render:e}};d.isValidElement=He;d.lazy=function(e){return{$$typeof:Yr,_payload:{_status:-1,_result:e},_init:Nn}};d.memo=function(e,t){return{$$typeof:Pn,type:e,compare:t===void 0?null:t}};d.startTransition=eo;d.unstable_useCacheRefresh=function(){return v.H.useCacheRefresh()};d.use=function(e){return v.H.use(e)};d.useActionState=function(e,t,r){return v.H.useActionState(e,t,r)};d.useCallback=function(e,t){return v.H.useCallback(e,t)};d.useContext=function(e){return v.H.useContext(e)};d.useDebugValue=function(){};d.useDeferredValue=function(e,t){return v.H.useDeferredValue(e,t)};d.useEffect=function(e,t){return v.H.useEffect(e,t)};d.useEffectEvent=function(e){return v.H.useEffectEvent(e)};d.useId=function(){return v.H.useId()};d.useImperativeHandle=function(e,t,r){return v.H.useImperativeHandle(e,t,r)};d.useInsertionEffect=function(e,t){return v.H.useInsertionEffect(e,t)};d.useLayoutEffect=function(e,t){return v.H.useLayoutEffect(e,t)};d.useMemo=function(e,t){return v.H.useMemo(e,t)};d.useOptimistic=function(e,t){return v.H.useOptimistic(e,t)};d.useReducer=function(e,t,r){return v.H.useReducer(e,t,r)};d.useRef=function(e){return v.H.useRef(e)};d.useState=function(e){return v.H.useState(e)};d.useSyncExternalStore=function(e,t,r){return v.H.useSyncExternalStore(e,t,r)};d.useTransition=function(){return v.H.useTransition()};d.version="19.3.1"});var ao=ie((lp,oo)=>{"use strict";n();oo.exports=ro()});var io=ie(le=>{"use strict";n();var In=Symbol.for("react.transitional.element"),Bn=Symbol.for("react.fragment");function no(e,t,r){var o=null;if(r!==void 0&&(o=""+r),t.key!==void 0&&(o=""+t.key),"key"in t){r={};for(var a in t)a!=="key"&&(r[a]=t[a])}else r=t;return t=r.ref,{$$typeof:In,type:e,key:o,ref:t!==void 0?t:null,props:r}}le.Fragment=Bn;le.jsx=no;le.jsxs=no});var Ie=ie((fp,so)=>{"use strict";n();so.exports=io()});n();n();tt();var ge=(e,t,r="")=>{e.setAttribute("data-mf-state",t),r&&e.setAttribute("data-mf-why",r.slice(0,120))};async function Uo(e,t,r,o){let a=e.getAttribute("data-mf-block")??"",i=t[a];if(!i)return ge(e,"fallback","no adapter");try{let s=JSON.parse(e.getAttribute("data-mf-props")||"{}");e.style.position||="relative",e.style.isolation="isolate";let m=await i(e,s,o,r[e.getAttribute("data-mf-at")??""]);return ge(e,"mounted"),m}catch(s){console.warn(`[mf] ${a} kept its fallback: ${s?.message??s}`),ge(e,"fallback",String(s?.message??s))}}function rt(e){let t=document.createElement("canvas");return t.setAttribute("aria-hidden","true"),t.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none",e.prepend(t),t}function ot(e,t){let r=matchMedia("(prefers-reduced-motion: reduce)"),o=window.__mf={reduced:r.matches,mounted:0,total:0,remounts:0,done:!1},a=[...document.querySelectorAll("[data-mf-block]")];o.total=a.length;let i=new Map,s=new Map(a.map(u=>[u,[...u.childNodes].map(l=>l.cloneNode(!0))])),m=u=>{let l={...et(),reducedMotion:u};return o.reduced=u,o.done=!1,Promise.all(a.map(async p=>{i.set(p,await Uo(p,e,t,l))})).then(()=>{o.mounted=a.filter(p=>p.getAttribute("data-mf-state")==="mounted").length,o.done=!0})};r.addEventListener?.("change",u=>{for(let l of a){try{i.get(l)?.dispose?.()}catch{}l.replaceChildren(...s.get(l).map(p=>p.cloneNode(!0)))}o.remounts+=1,m(u.matches)}),m(r.matches)}n();n();n();n();var at=(e,t=0,r=1)=>Math.min(r,Math.max(t,e));function nt(e,t,r){let o=t-r;return o>0?at(e/o):0}function he(e,t,r={}){let o=e.defaultView,a=r.rtl??o.getComputedStyle(e.documentElement).direction==="rtl",i=e.createElement("div");i.setAttribute("role","progressbar"),i.setAttribute("aria-label",r.label??"Reading progress"),i.setAttribute("aria-valuemin","0"),i.setAttribute("aria-valuemax","100");let s=i.style;s.cssText=`position:fixed;top:0;inset-inline:0;z-index:2147483000;height:${r.height??3}px;pointer-events:none;background:${r.colour??"currentColor"};transform-origin:${a?"right":"left"} center;transform:scaleX(0)`+(t.reducedMotion?"":";transition:transform 80ms linear"),e.body.append(i);let m=0,u=()=>{m=0;let p=e.documentElement,f=nt(o.scrollY,p.scrollHeight,o.innerHeight);s.transform=`scaleX(${f})`,i.setAttribute("aria-valuenow",String(Math.round(f*100)))},l=()=>{m||(m=o.requestAnimationFrame(u))};return o.addEventListener("scroll",l,{passive:!0}),o.addEventListener("resize",l,{passive:!0}),u(),{el:i,dispose:()=>{o.removeEventListener("scroll",l),o.removeEventListener("resize",l),o.cancelAnimationFrame(m),i.remove()}}}n();function it(e,t,r,o={}){let a=o.threshold??6,i=o.revealAt??80;if(t<=i)return!1;let s=t-e;return Math.abs(s)<a?r:s>0}function ve(e,t,r={}){let o=e.ownerDocument,a=o.defaultView,i=e.style,s=o.defaultView.getComputedStyle(e).position==="static",m={position:i.position,top:i.top};s&&(i.position="sticky",i.top||="0"),i.transition=t.reducedMotion?"none":"transform 220ms ease";let u=a.scrollY,l=!1,p=0,f=w=>{l=w,i.transform=w?"translateY(-100%)":"translateY(0)",e.toggleAttribute("data-hidden",w)},g=()=>{p=0;let w=a.scrollY,C=e.contains(o.activeElement);f(C?!1:it(u,w,l,r)),(C||w<=(r.revealAt??80)||Math.abs(w-u)>=(r.threshold??6))&&(u=w)},h=()=>{p||(p=a.requestAnimationFrame(g))},E=()=>f(!1);return a.addEventListener("scroll",h,{passive:!0}),e.addEventListener("focusin",E),{hidden:()=>l,dispose:()=>{a.removeEventListener("scroll",h),e.removeEventListener("focusin",E),a.cancelAnimationFrame(p),i.transform="",i.transition="",e.removeAttribute("data-hidden"),s&&(i.position=m.position,i.top=m.top)}}}n();function st(e){let t=e.navigator,r=e.document;return{share:typeof t.share=="function"?o=>t.share(o):void 0,canShare:typeof t.canShare=="function"?o=>t.canShare(o):void 0,writeText:t.clipboard?.writeText?o=>t.clipboard.writeText(o):void 0,execCopy:o=>{let a=r.activeElement,i=r.createElement("textarea");i.value=o,i.setAttribute("readonly",""),i.style.cssText="position:fixed;opacity:0;top:0",r.body.append(i),i.select();try{return r.execCommand("copy")}catch{return!1}finally{i.remove(),a?.focus?.({preventScroll:!0})}}}}async function ct(e,t){if(t.share&&(!t.canShare||t.canShare(e)))try{return await t.share(e),"shared"}catch(r){if(r.name==="AbortError")return"cancelled"}if(t.writeText)try{return await t.writeText(e.url),"copied"}catch{}try{if(t.execCopy?.(e.url))return"copied"}catch{}return"failed"}function be(e,t,r){let o=e.ownerDocument.defaultView,a=!1,i=()=>{a||(a=!0,ct(t(),st(o)).then(s=>{e.dataset.shareResult=s,r?.(s)}).finally(()=>{a=!1}))};return e.addEventListener("click",i),{dispose:()=>e.removeEventListener("click",i)}}n();function Wo(e,t,r){let o=[];for(let a=0;a<=r;a++){let i=a/r*(Math.PI/2),s=Math.cos(i)**(2/t),m=Math.sin(i)**(2/t);o.push([e-e*s,e-e*m])}return o}function lt(e,t,r={}){let o=Math.max(0,Math.min(r.radius??Math.min(e,t)*.28,e/2,t/2)),a=Number.isFinite(r.n)?Math.max(.5,r.n):4,i=Number.isFinite(r.steps)?Math.max(1,Math.floor(r.steps)):12,s=Wo(o,a,i),m=[...s].reverse();return[...s,...m.map(([u,l])=>[e-u,l]),...s.map(([u,l])=>[e-u,t-l]),...m.map(([u,l])=>[u,t-l])]}function ut(e,t,r={}){let o=a=>`${Math.round(a*100)/100}px`;return"polygon("+lt(e,t,r).map(([a,i])=>`${o(a)} ${o(i)}`).join(", ")+")"}function xe(e,t={}){let r=e.style.clipPath,o=()=>{let i=e.offsetWidth,s=e.offsetHeight;i>0&&s>0&&(e.style.clipPath=ut(i,s,t))};o();let a=typeof ResizeObserver>"u"?null:new ResizeObserver(o);return a?.observe(e),{dispose:()=>{a?.disconnect(),e.style.clipPath=r}}}n();var ye=e=>(e.textContent??"").replace(/\s+/g," ").trim();function mt(e,t){let r=e.innerHTML,o=ye(e);e.textContent="";try{return t(o)}catch(a){throw e.innerHTML=r,a}}var pt=(e,t,r)=>{let o=e.ownerDocument;return t.mode==="progress"?{dispose:he(o,r,{colour:t.colour,height:t.height,label:ye(e)||void 0}).dispose}:t.mode==="hide"?{dispose:ve(e,r).dispose}:t.mode==="squircle"?{dispose:xe(e,{radius:t.radius}).dispose}:mt(e,a=>{let i=o.createElement("button");i.type="button",i.textContent=a,e.append(i);let s=be(i,()=>({title:o.title,url:location.href}));return{dispose(){s.dispose(),i.remove()}}})};n();n();n();function ft(e=4,t=30){let r=[];return{ms:e,record(o){r.push(o>e),r.length>t&&r.shift()},over:()=>r.filter(Boolean).length,tooSlow:()=>r.length>=t&&r.filter(Boolean).length>t/2,reset:()=>{r.length=0}}}function dt(e,t,r){let o=0,a=0,i=!1,s=u=>{if(o=0,i)return;let l=performance.now(),p=e(u,a?u-a:16);a=u,t.record(performance.now()-l),t.tooSlow()&&(t.reset(),r?.()),p?o=requestAnimationFrame(s):a=0},m=()=>{!o&&!i&&(o=requestAnimationFrame(s))};return m(),Object.assign((()=>{i=!0,cancelAnimationFrame(o)}),{wake:m})}n();var Go={audio:!1,video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}},Vo=new Set(["NotAllowedError","SecurityError","PermissionDeniedError"]),jo=e=>Vo.has(e?.name??""),Yo=()=>typeof navigator>"u"?null:navigator.mediaDevices??null;function gt(e={}){let t=e.media===void 0?Yo():e.media,r="idle",o=null,a=0,i=new Set,s=f=>{if(f!==r){r=f;for(let g of i)g(f)}},m=f=>f.getTracks().forEach(g=>g.stop());function u(){a++,o&&m(o),o=null,(r==="live"||r==="asking")&&s("idle")}async function l(f){if(!f.isTrusted||f.type!=="click")return null;if(r==="live"||r==="asking")return o;if(!t)return s("unavailable"),null;let g=++a;s("asking");try{let h=await t.getUserMedia(Go);return g!==a?(m(h),null):(o=h,s("live"),h.getTracks().forEach(E=>E.addEventListener?.("ended",()=>{o===h&&u()},{once:!0})),h)}catch(h){return g===a&&s(jo(h)?"denied":"unavailable"),null}}let p=e.store?.subscribe(f=>{f.decided||u()});return{state:()=>r,request:l,stop:u,subscribe(f){return i.add(f),()=>{i.delete(f)}},dispose(){p?.(),u(),i.clear()}}}n();var vt=e=>e.lowMemory||e.saveData?18:e.width<600?12:14;function bt(e,t){let r=Math.min(96,Math.max(8,Math.round(e/t)));return{cols:r,rows:Math.max(6,Math.round(r*3/4))}}function Xo(e,t,r,o,a,i){let s=0,m=0,u=0,l=0;for(let p=i[0];p<i[1];p++)for(let f=a[0];f<a[1];f++){let g=(p*o+f)*4;s+=r[g],m+=r[g+1],u+=r[g+2],l++}e[t]=s/l,e[t+1]=m/l,e[t+2]=u/l}function xt(e,t,r,o,a=!0){let i=new Uint8ClampedArray(o.cols*o.rows*3),s=(m,u,l)=>{let p=Math.floor(m*l/u);return[p,Math.max(p+1,Math.floor((m+1)*l/u))]};for(let m=0;m<o.rows;m++)for(let u=0;u<o.cols;u++){let l=a?o.cols-1-u:u;Xo(i,(m*o.cols+u)*3,e,t,s(l,o.cols,t),s(m,o.rows,r))}return i}function yt(e,t,r){let o=new Uint8ClampedArray(r.cols*r.rows*3);if(e.length!==t.cols*t.rows*3)return o;for(let a=0;a<r.rows;a++){let i=Math.min(t.rows-1,Math.floor(a*t.rows/r.rows));for(let s=0;s<r.cols;s++){let m=Math.min(t.cols-1,Math.floor(s*t.cols/r.cols)),u=(i*t.cols+m)*3,l=(a*r.cols+s)*3;o[l]=e[u],o[l+1]=e[u+1],o[l+2]=e[u+2]}}return o}function wt(e,t){let r=Math.max(2,t)-1;for(let o=0;o<e.length;o++)e[o]=Math.round(e[o]/255*r)/r*255;return e}var Ko=e=>Math.round(e*.35);function Jo(e,t,r=.45){return t<=0||e<0||e>=t?0:r*(1-e/t)**2}function ht(e,t,r,o,a,i){let s=(o*a+r)*3;e.fillStyle=`rgb(${t[s]},${t[s+1]},${t[s+2]})`,e.fillRect(i[0],i[1],i[2],i[3])}function _t(e,t,r,o,a={}){let i=a.gap??1,{cols:s,rows:m}=r,u=a.reflect?Ko(m):0,l=o.w/s,p=o.h/(m+u);e.globalAlpha=1,e.fillStyle="#08080A",e.fillRect(0,0,o.w,o.h);for(let f=0;f<m;f++)for(let g=0;g<s;g++)ht(e,t,g,f,s,[g*l+i/2,f*p+i/2,l-i,p-i]);for(let f=0;f<u;f++){e.globalAlpha=Jo(f,u);for(let g=0;g<s;g++)ht(e,t,g,m-1-f,s,[g*l+i/2,(m+f)*p+i/2,l-i,p-i])}e.globalAlpha=1}n();var we=(e,t,r)=>e+(t-e)*r;function kt(e,t){let r=e*374761393+t*668265263|0;return r=Math.imul(r^r>>>13,1274126177),((r^r>>>16)>>>0)/4294967295}function Qo(e){let t=[14,30,64],r=[238,150,84],o=Math.min(1,e/.72);return[we(t[0],r[0],o),we(t[1],r[1],o),we(t[2],r[2],o)]}function St(e){let{cols:t,rows:r}=e,o=new Uint8ClampedArray(t*r*3);for(let a=0;a<r;a++)for(let i=0;i<t;i++){let s=a/r,m=(a*t+i)*3,u=Qo(s);Math.hypot((i/t-.68)*1.33,s-.5)<.13&&(u=[255,222,150]);let p=.1+.4*kt(Math.floor(i/2),7);s>1-p&&(u=kt(i,a)>.82?[250,200,110]:[10,16,34]),o[m]=u[0],o[m+1]=u[1],o[m+2]=u[2]}return o}n();n();var Et={motion:{dotsLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u0646\u0642\u0627\u0637",barLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u0634\u0631\u064A\u0637",ringLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u062D\u0644\u0642\u0629",thinkingState:"\u062D\u0627\u0644\u0629 \u0627\u0644\u062A\u0641\u0643\u064A\u0631",assistantPill:"\u0632\u0631 \u0627\u0644\u0645\u0633\u0627\u0639\u062F",orb:"\u0643\u0631\u0629 \u0645\u062A\u0648\u0647\u062C\u0629",glowCard:"\u0628\u0637\u0627\u0642\u0629 \u0645\u062A\u0648\u0647\u062C\u0629",animatedChartBars:"\u0623\u0639\u0645\u062F\u0629 \u0628\u064A\u0627\u0646\u064A\u0629 \u0645\u062A\u062D\u0631\u0643\u0629",loading:"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644",thinking:"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0641\u0643\u064A\u0631",askTheAssistant:"\u0627\u0633\u0623\u0644 \u0627\u0644\u0645\u0633\u0627\u0639\u062F",weeklyReport:"\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0623\u0633\u0628\u0648\u0639",campaignsLive:"\u0663 \u062D\u0645\u0644\u0627\u062A \u0646\u0634\u0637\u0629",enquiries:"\u0627\u0644\u0627\u0633\u062A\u0641\u0633\u0627\u0631\u0627\u062A","day.sat":"\u0627\u0644\u0633\u0628\u062A","day.sun":"\u0627\u0644\u0623\u062D\u062F","day.mon":"\u0627\u0644\u0625\u062B\u0646\u064A\u0646","day.tue":"\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621","day.wed":"\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621"},"site-words":{"ar-button":"\u0627\u0639\u0631\u0636\u0647 \u0641\u064A \u0645\u0633\u0627\u062D\u062A\u0643","ar-hint":"\u0627\u0633\u062D\u0628 \u0644\u062A\u062F\u0648\u064A\u0631 \u0627\u0644\u0646\u0645\u0648\u0630\u062C","ar-loading":"\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0639\u0631\u0636 \u062B\u0644\u0627\u062B\u064A \u0627\u0644\u0623\u0628\u0639\u0627\u062F","ar-failed":"\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0639\u0631\u0636 \u062B\u0644\u0627\u062B\u064A \u0627\u0644\u0623\u0628\u0639\u0627\u062F","sound-on":"\u0627\u0644\u0635\u0648\u062A \u064A\u0639\u0645\u0644","sound-off":"\u0627\u0644\u0635\u0648\u062A \u0645\u062A\u0648\u0642\u0641","play-film":"\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0641\u064A\u0644\u0645","loader-busy":"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644","loader-skip":"\u062A\u062E\u0637\u0651\u064A","loader-done":"\u0627\u0643\u062A\u0645\u0644 \u0627\u0644\u062A\u062D\u0645\u064A\u0644","percent-arabic":"\u066A"},"fx-globe":{label:"\u062E\u0631\u064A\u0637\u0629 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062A \u0645\u0639 \u062F\u0628\u0627\u0628\u064A\u0633 \u0648\u0623\u0642\u0648\u0627\u0633 \u0628\u064A\u0646 \u0625\u0645\u0627\u0631\u0627\u062A\u0647\u0627"},"fx-tactile":{digits:"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669",holdHint:"\u0627\u0636\u063A\u0637 \u0628\u0627\u0633\u062A\u0645\u0631\u0627\u0631 \u0645\u062F\u0629 {s} \u062B\u0648\u0627\u0646\u064D",holdDone:"\u062A\u0645 \u0627\u0644\u062A\u0623\u0643\u064A\u062F",holdCancel:"\u062A\u0645 \u0627\u0644\u0625\u0644\u063A\u0627\u0621\u060C \u0627\u0636\u063A\u0637 \u0645\u062F\u0629 \u0623\u0637\u0648\u0644",slideHint:"\u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0623\u0633\u0647\u0645 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0646\u0647\u0627\u064A\u0629",slideDone:"\u062A\u0645 \u0627\u0644\u062A\u0623\u0643\u064A\u062F",switchOn:"\u0645\u0641\u0639\u0651\u0644",switchOff:"\u0645\u062A\u0648\u0642\u0641",scrubHint:"\u0627\u0633\u062D\u0628 \u0623\u0648 \u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0623\u0633\u0647\u0645 \u0623\u0648 \u0627\u0643\u062A\u0628 \u0631\u0642\u0645\u064B\u0627"},"fx-webcam":{on:"\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627",off:"\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627",again:"\u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u0623\u062E\u0631\u0649",note:"\u062A\u0628\u0642\u0649 \u0635\u0648\u0631\u062A\u0643 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643. \u0644\u0627 \u064A\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0623\u064A \u0634\u064A\u0621 \u0623\u0648 \u0625\u0631\u0633\u0627\u0644\u0647.",label:"\u0635\u0648\u0631\u0629 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0631\u0633\u0648\u0645\u0629 \u0639\u0644\u0649 \u0634\u0643\u0644 \u0634\u0628\u0643\u0629 \u0645\u0646 \u0627\u0644\u0645\u0631\u0628\u0639\u0627\u062A",stillLabel:"\u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629 \u0645\u0631\u0633\u0648\u0645\u0629 \u0639\u0644\u0649 \u0634\u0643\u0644 \u0634\u0628\u0643\u0629 \u0645\u0646 \u0627\u0644\u0645\u0631\u0628\u0639\u0627\u062A",idle:"\u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629. \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0648\u0642\u0641\u0629.",asking:"\u0641\u064A \u0627\u0646\u062A\u0638\u0627\u0631 \u0631\u062F\u0651\u0643 \u0641\u064A \u0627\u0644\u0645\u062A\u0635\u0641\u062D...",live:"\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0642\u064A\u062F \u0627\u0644\u062A\u0634\u063A\u064A\u0644.",snapshot:"\u062A\u0645 \u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629. \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0648\u0642\u0641\u0629.",denied:"\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0633\u0645\u0627\u062D \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627. \u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629.",unavailable:"\u0644\u0627 \u062A\u0648\u062C\u062F \u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0627\u062D\u0629. \u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629."},consent:{title:"\u062E\u064A\u0627\u0631\u0643 \u0628\u0634\u0623\u0646 \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",description:["\u0646\u0633\u062A\u062E\u062F\u0645 \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0644\u0627\u0632\u0645\u0629 \u0644\u0639\u0645\u0644 ","\u0627\u0644\u0645\u0648\u0642\u0639. \u0648\u0628\u0645\u0648\u0627\u0641\u0642\u062A\u0643 \u0646\u0642\u064A\u0633 \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A \u0648\u0646\u0639\u0631\u0636 ","\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0645\u0646\u0627\u0633\u0628\u0629. \u0644\u0627 \u064A\u0639\u0645\u0644 \u0634\u064A\u0621 \u0622\u062E\u0631 \u062D\u062A\u0649 \u062A\u062E\u062A\u0627\u0631."],acceptAll:"\u0642\u0628\u0648\u0644 \u0627\u0644\u0643\u0644",rejectAll:"\u0631\u0641\u0636 \u0627\u0644\u0643\u0644",manage:"\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062E\u064A\u0627\u0631\u0627\u062A",prefsTitle:"\u062E\u064A\u0627\u0631\u0627\u062A \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",save:"\u062D\u0641\u0638 \u062E\u064A\u0627\u0631\u0627\u062A\u064A",close:"\u0625\u063A\u0644\u0627\u0642",accept:"\u0642\u0628\u0648\u0644 \u0627\u0644\u0643\u0644","necessary.title":"\u0645\u0627 \u064A\u0644\u0632\u0645 \u0644\u0639\u0645\u0644 \u0627\u0644\u0645\u0648\u0642\u0639","necessary.description":["\u062A\u064F\u0628\u0642\u064A \u0627\u0644\u0645\u0648\u0642\u0639 \u064A\u0639\u0645\u0644 \u0648\u062A\u062D\u0641\u0638 \u0647\u0630\u0627 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631. ","\u0645\u0641\u0639\u0651\u0644\u0629 \u062F\u0627\u0626\u0645\u064B\u0627."],"analytics.title":"\u0642\u064A\u0627\u0633 \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A","analytics.description":"\u062A\u062D\u0635\u064A \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u0635\u0641\u062D\u0627\u062A \u0644\u0646\u062D\u0633\u0651\u0646 \u0627\u0644\u0645\u0648\u0642\u0639.","marketing.title":"\u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A","marketing.description":["\u062A\u062A\u064A\u062D \u0644\u0646\u0627 \u0642\u064A\u0627\u0633 \u0625\u0639\u0644\u0627\u0646\u0627\u062A\u0646\u0627 \u0648\u0639\u0631\u0636 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0645\u0646\u0627\u0633\u0628\u0629 ","\u0644\u0643\u060C \u0648\u0645\u0646\u0647\u0627 \u0625\u0631\u0633\u0627\u0644 \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0648\u0627\u0644\u0634\u0631\u0627\u0621 \u0625\u0644\u0649 ","\u0645\u0646\u0635\u0627\u062A \u0627\u0644\u0625\u0639\u0644\u0627\u0646."],"preferences.title":"\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643","preferences.description":"\u062A\u062D\u0641\u0638 \u062E\u064A\u0627\u0631\u0627\u062A \u0645\u062B\u0644 \u0627\u0644\u0644\u063A\u0629."}};var Mt={motion:{dotsLoader:"Dots loader",barLoader:"Bar loader",ringLoader:"Ring loader",thinkingState:"Thinking state",assistantPill:"Assistant pill",orb:"Orb",glowCard:"Glow card",animatedChartBars:"Animated chart bars",loading:"Loading",thinking:"Thinking",askTheAssistant:"Ask the assistant",weeklyReport:"Weekly report",campaignsLive:"3 campaigns live",enquiries:"Enquiries","day.sat":"Sat","day.sun":"Sun","day.mon":"Mon","day.tue":"Tue","day.wed":"Wed"},"site-words":{"ar-button":"View in your space","ar-hint":"Drag to turn the model","ar-loading":"Loading the 3D view","ar-failed":"The 3D view could not load","sound-on":"Sound on","sound-off":"Sound off","play-film":"Play film","loader-busy":"Loading","loader-skip":"Skip","loader-done":"Loaded","percent-arabic":"%"},"fx-globe":{label:"Map of the UAE with pins and arcs between its emirates"},"fx-tactile":{digits:"0123456789",holdHint:"Hold Enter or press and hold for {s} seconds",holdDone:"Confirmed",holdCancel:"Cancelled, hold for longer",slideHint:"Use the arrow keys to slide to the end",slideDone:"Confirmed",switchOn:"On",switchOff:"Off",scrubHint:"Drag, use the arrow keys, or type a number"},"fx-webcam":{on:"Turn on camera",off:"Turn off camera",again:"Take another",note:"Your picture stays on this device. Nothing is recorded or sent.",label:"Your camera picture drawn as a grid of squares",stillLabel:"A sample picture drawn as a grid of squares",idle:"Showing a sample picture. The camera is off.",asking:"Waiting for your answer in the browser...",live:"The camera is on.",snapshot:"One picture taken. The camera is off.",denied:"The camera was not allowed. Showing a sample picture.",unavailable:"No camera is available. Showing a sample picture."},consent:{title:"Your choice about cookies",description:["We use cookies the site needs to work. With ","your agreement we also measure visits and ","show relevant adverts. Nothing else runs ","until you choose."],acceptAll:"Accept all",rejectAll:"Reject all",manage:"Manage choices",prefsTitle:"Cookie choices",save:"Save my choices",close:"Close",accept:"Accept all","necessary.title":"Needed for the site","necessary.description":["Keeps the site working and remembers this ","choice. Always on."],"analytics.title":"Measuring visits","analytics.description":["Counts visits and pages so we can improve ","the site."],"marketing.title":"Adverts","marketing.description":["Lets us measure our adverts and show you ","relevant ones, including by sending sign-up ","and purchase events to advertising ","platforms."],"preferences.title":"Your settings","preferences.description":"Remembers choices such as language."}};var _e={note:"Groups with a passing gate record (4me)",written:"tools/arabic-gate.mjs gated",gated:["ads","ads-close","ads-commerce","ads-core","ads-crisis","ads-listen","ads-order","ads-preflight","ads-preview","ads-replies","ads-replies-door","ads-report","ads-roi","ads-run","app-finish","app-orders","app-setup","app-start-ads","app-start-social","app-study","brand-guide","cities","client-questions","consent","delay","editor-words","element-words","email-footer","expectation","finish-controls","fx-globe","fx-webcam","guide-ae","guide-check","guide-cloudflare","guide-cloudflare-pages","guide-dns","guide-github-pages","guide-godaddy","guide-hostinger","guide-https","guide-namecheap","guide-netlify","guide-porkbun","guide-squarespace","guide-start","guide-vercel","hosting","intake-logo-identity","intake-paid","invoice","live","logo","logo-guide","logo-readme","logo-watch","occasions","order","order-notes","outside","piece","print-labels","refusal","rounds","scene-chat","schedule-order","search","sectors","service-chats","service-names","site-blog","site-empty","site-shop","site-words","social","social-report-roi","support-answer","support-decide","support-entry","terms-plain","ui-words","watermark","zip"]};var ra=e=>e===void 0?"":typeof e=="string"?e:e.join(""),At=(e,t,r)=>{let o=t.indexOf("."),a=ra(e[t.slice(0,o)]?.[t.slice(o+1)]);if(a==="")throw new Error(`no client line ${t}`);return a.replace(/\{(\w+)\}/g,(i,s)=>String(r[s]??i))};function _(e,t={}){let r=At(Mt,e,t),o=_e.gated.includes(e.slice(0,e.indexOf(".")));return{en:r,ar:o?At(Et,e,t):r}}var oa=e=>_e.gated.includes(e.slice(0,e.indexOf("."))),ke=(e,t)=>e==="ar"&&oa(t)?"ar":"en",Tt=(e,t)=>ke(e,t)==="ar"?"rtl":"ltr";var aa=["on","off","again","note","label","stillLabel","idle","asking","live","snapshot","denied","unavailable"],Rt=e=>({dir:Tt(e,"fx-webcam.on"),...Object.fromEntries(aa.map(t=>[t,_(`fx-webcam.${t}`)[e]]))}),na=Rt("en"),ia=Rt("ar"),Ct=e=>e==="ar"?ia:na;n();var qt=`
.wcg{display:grid;gap:.75rem;max-width:100%}
.wcg__view{position:relative;width:100%;aspect-ratio:4/3;
background:#08080A;border-radius:.5rem;overflow:hidden}
.wcg__canvas{display:block;width:100%;height:100%}
.wcg__video{position:absolute;width:1px;height:1px;opacity:0;
pointer-events:none}
.wcg__btn{justify-self:start;font:inherit;padding:.6rem 1.1rem;
min-height:44px;border-radius:999px;border:1px solid currentColor;
background:transparent;color:inherit;cursor:pointer}
.wcg__btn:focus-visible{outline:3px solid currentColor;outline-offset:3px}
.wcg__status,.wcg__note{margin:0;font-size:.9rem}
`;function sa(e){if(e.querySelector("style[data-wcg]"))return;let t=e.createElement("style");t.dataset.wcg="",t.textContent=qt,e.head.append(t)}function D(e,t,r){let o=document.createElement(e);return o.className=t,r?.append(o),o}function Pt(e,t){let r=Ct(t.lang??"en");sa(document);let o=D("div","wcg",e);o.dir=r.dir;let a=D("div","wcg__view",o),i=D("canvas","wcg__canvas",a);i.setAttribute("role","img");let s=D("video","wcg__video",a);s.muted=!0,s.playsInline=!0,s.setAttribute("aria-hidden","true");let m=D("button","wcg__btn",o);m.type="button";let u=D("p","wcg__status",o);u.setAttribute("role","status"),D("p","wcg__note",o).textContent=r.note;let l=gt({...t.media!==void 0?{media:t.media}:{},...t.store?{store:t.store}:{}}),p=document.createElement("canvas"),f=p.getContext("2d",{willReadFrequently:!0}),g=i.getContext("2d"),h={cols:8,rows:6},E=new Uint8ClampedArray(0),w="idle",C=0,S=null,J=()=>({w:i.width,h:i.height}),H=()=>_t(g,E,h,J(),{reflect:!0,gap:Math.max(1,i.width/400)}),Q=()=>{E=St(h),H()},P={idle:r.idle,asking:r.asking,live:r.live,snapshot:r.snapshot,denied:r.denied,unavailable:r.unavailable};function ne(y){w=y;let L=y==="live";u.textContent=P[y],m.textContent=L?r.off:y==="snapshot"?r.again:r.on,m.disabled=y==="asking",i.setAttribute("aria-label",L||y==="snapshot"?r.label:r.stillLabel),!L&&y!=="snapshot"&&y!=="asking"&&Q()}function je(){let y=Math.max(160,Math.round(a.clientWidth||320)),L=Math.min(2,t.env.dpr||1),Je=bt(y,vt({...t.env,width:y}));E.length&&(E=yt(E,h,Je)),h=Je,i.width=Math.round(y*L),i.height=Math.round(y*.75*L),p.width=h.cols,p.height=h.rows,f.imageSmoothingQuality="high",w==="live"||w==="snapshot"?H():Q()}function Po(){if(s.readyState<2||s.videoWidth===0)return!0;f.drawImage(s,0,0,h.cols,h.rows);let y=f.getImageData(0,0,h.cols,h.rows).data;return E=wt(xt(y,h.cols,h.rows,h),8),H(),C++,t.env.reducedMotion?(Lo(),!1):!0}function Lo(){w="snapshot",I(),ne("snapshot")}function I(){S?.(),S=null,l.stop(),s.srcObject=null}async function Oo(y){s.srcObject=y;try{await s.play()}catch{}l.state()==="live"&&(S=dt(Po,ft(12)))}l.subscribe(y=>{if(y==="live"){ne("live");return}y==="idle"&&w==="snapshot"||(y==="idle"&&(S?.(),S=null,s.srcObject=null),ne(y))}),m.addEventListener("click",y=>{if(l.state()==="live"){I();return}l.request(y).then(L=>{L&&Oo(L)})});let Ye=()=>I(),Xe=()=>{document.hidden&&I()};addEventListener("pagehide",Ye),document.addEventListener("visibilitychange",Xe);let Ke=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>je());return Ke?.observe(a),je(),ne("idle"),{canvas:i,button:m,state:()=>w,frames:()=>C,stop:I,destroy(){I(),l.dispose(),Ke?.disconnect(),removeEventListener("pagehide",Ye),document.removeEventListener("visibilitychange",Xe),o.remove()}}}var Lt=(e,t,r)=>{let o=Pt(e,{env:r,lang:t.lang});return{dispose:()=>o.destroy()}};n();n();n();var Ot=`
.mfu{--mfu-accent:#3b82f6;--mfu-ink:#0f172a;--mfu-soft:#e2e8f0;
--mfu-dir:1;box-sizing:border-box;display:inline-flex;align-items:center;
gap:.6em;font:500 15px/1.4 system-ui,"Noto Sans Arabic",sans-serif;
color:var(--mfu-ink)}
.mfu[dir=rtl]{--mfu-dir:-1}
.mfu *,.mfu *::before,.mfu *::after{box-sizing:border-box}
.mfu-still,.mfu-still::before,.mfu-still::after,.mfu-still *,
.mfu-still *::before,.mfu-still *::after{animation:none!important}
@media (prefers-reduced-motion:reduce){
.mfu,.mfu::before,.mfu::after,.mfu *,.mfu *::before,.mfu *::after{
animation:none!important}}
`.trim(),ca={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"},B=e=>e.replace(/[&<>"]/g,t=>ca[t]??t),la=new RegExp("^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\\([\\d\\s.,%]+\\)|hsla?\\([\\d\\s.,%deg]+\\))$","i"),zt=(e,t)=>e!==void 0&&la.test(e.trim())?e.trim():t;n();var ua={loading:_("motion.loading"),thinking:_("motion.thinking"),ask:_("motion.askTheAssistant")},$=(e,t,r)=>B(r??ua[e]?.[t]??e),Dt=`
@keyframes mfu-bob{0%,80%,100%{transform:scale(.5);opacity:.35}40%{transform:scale(1);opacity:1}}`,ma=`
.mfu-dots i{width:.6em;height:.6em;border-radius:50%;
background:var(--mfu-accent);animation:mfu-bob 1.2s ease-in-out infinite both}
.mfu-dots i:nth-child(2){animation-delay:.15s}
.mfu-dots i:nth-child(3){animation-delay:.3s}
`+Dt,pa=`
.mfu-bar b{position:relative;display:block;width:9em;height:.32em;
border-radius:1em;background:var(--mfu-soft);overflow:hidden}
.mfu-bar b::after{content:"";position:absolute;inset:0;width:40%;
border-radius:inherit;background:var(--mfu-accent);
animation:mfu-slide 1.4s ease-in-out infinite}
@keyframes mfu-slide{from{transform:translateX(calc(-100% * var(--mfu-dir)))}
to{transform:translateX(calc(250% * var(--mfu-dir)))}}`,fa=`
.mfu-ring b{width:1.6em;height:1.6em;border-radius:50%;
border:.2em solid var(--mfu-soft);border-top-color:var(--mfu-accent);
animation:mfu-spin .9s linear infinite}
[dir=rtl] .mfu-ring b{animation-direction:reverse}
@keyframes mfu-spin{to{transform:rotate(360deg)}}`,da=`
.mfu-think{padding:.55em 1em;border-radius:1.2em;background:var(--mfu-soft)}
.mfu-think span{position:relative;display:inline-block;overflow:hidden}
.mfu-think span::after{content:"";position:absolute;inset:0;
background:linear-gradient(90deg,transparent,#fff9,transparent);
animation:mfu-shine 1.8s ease-in-out infinite}
@keyframes mfu-shine{from{transform:translateX(calc(-100% * var(--mfu-dir)))}
to{transform:translateX(calc(100% * var(--mfu-dir)))}}
.mfu-think i{width:.45em;height:.45em;border-radius:50%;
background:var(--mfu-accent);animation:mfu-bob 1.2s ease-in-out infinite both}
.mfu-think i:nth-of-type(2){animation-delay:.15s}
.mfu-think i:nth-of-type(3){animation-delay:.3s}`,ga=`
.mfu-pill{padding:.45em 1.1em .45em .6em;border-radius:2em;
background:var(--mfu-ink);color:#fff;padding-inline:.6em 1.1em}
.mfu-pill u{position:relative;width:1.5em;height:1.5em;border-radius:50%;
background:var(--mfu-accent);text-decoration:none}
.mfu-pill u::after{content:"";position:absolute;inset:0;border-radius:50%;
background:var(--mfu-accent);opacity:0;animation:mfu-ping 2s ease-out infinite}
@keyframes mfu-ping{from{transform:scale(1);opacity:.6}
to{transform:scale(2.2);opacity:0}}`,$t={"loader-dots":{css:ma,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-dots" role="status" aria-label="${$("loading",t,e.label)}"><i></i><i></i><i></i></div>`},"loader-bar":{css:pa,animates:["transform"],html:(e,t)=>`<div class="mfu mfu-bar" role="status" aria-label="${$("loading",t,e.label)}"><b></b></div>`},"loader-ring":{css:fa,animates:["transform"],html:(e,t)=>`<div class="mfu mfu-ring" role="status" aria-label="${$("loading",t,e.label)}"><b></b></div>`},thinking:{css:da+Dt,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-think" role="status"><i></i><i></i><i></i><span>${$("thinking",t,e.label)}\u2026</span></div>`},"assistant-pill":{css:ga,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-pill" role="button" tabindex="0"><u></u><span>${$("ask",t,e.label)}</span></div>`}};n();var ha=`
.mfu-orb{position:relative;width:7em;height:7em;border-radius:50%;
justify-content:center;background:radial-gradient(circle at 35% 30%,#fff,
var(--mfu-accent) 45%,#1e3a8a);box-shadow:0 0 2.5em var(--mfu-accent)}
.mfu-orb::before,.mfu-orb::after{content:"";position:absolute;inset:0;
border-radius:50%;border:2px solid var(--mfu-accent);
animation:mfu-halo 3s ease-out infinite}
.mfu-orb::after{animation-delay:1.5s}
@keyframes mfu-halo{from{transform:scale(1);opacity:.7}
to{transform:scale(1.7);opacity:0}}`,va=`
.mfu-card{position:relative;display:block;width:16em;padding:1.2em 1.4em;
border-radius:1em;background:#0f172a;color:#f8fafc;overflow:hidden}
.mfu-card::before{content:"";position:absolute;inset:-40% -40% auto auto;
inset-inline:auto -40%;width:70%;height:90%;border-radius:50%;
background:var(--mfu-accent);opacity:.45;filter:blur(2.2em);
animation:mfu-drift 6s ease-in-out infinite alternate}
.mfu-card>*{position:relative}.mfu-card strong{display:block}
@keyframes mfu-drift{from{transform:translateX(calc(-30% * var(--mfu-dir)))
scale(.8);opacity:.2}to{transform:translateX(0) scale(1);opacity:.45}}`,ba=`
.mfu-chart{display:flex;align-items:flex-end;gap:.7em;height:9em;
padding-inline:.4em;border-bottom:2px solid var(--mfu-soft)}
.mfu-chart div{display:flex;flex-direction:column;justify-content:flex-end;
align-items:center;height:100%;width:2.6em;font-size:12px}
.mfu-chart i{display:block;width:100%;border-radius:.4em .4em 0 0;
background:var(--mfu-accent);transform-origin:bottom;
animation:mfu-grow .9s cubic-bezier(.2,.8,.2,1) both;
animation-delay:calc(var(--n) * 90ms)}
.mfu-chart span{margin-top:.3em}
@keyframes mfu-grow{from{transform:scaleY(0);opacity:.2}
to{transform:scaleY(1);opacity:1}}`,xa=(e,t)=>new Intl.NumberFormat(t?"ar-AE":"en-AE").format(e),ya=e=>["sat","sun","mon","tue","wed"].map(t=>_(`motion.day.${t}`)[e]),Ft={orb:{css:ha,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-orb" role="img" aria-label="${$("thinking",t,e.label)}"></div>`},"glow-card":{css:va,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-card"><strong>${B(e.label??_("motion.weeklyReport")[t])}</strong><span>${_("motion.campaignsLive")[t]}</span></div>`},"chart-bars":{css:ba,animates:["transform","opacity"],html:(e,t)=>{let r=(e.values??[40,65,50,85,70]).map(i=>Math.min(100,Math.max(0,Math.round(i)))),o=e.names??ya(t),a=r.map((i,s)=>`<div style="--n:${s}"><i style="height:${i}%"></i><span>${B(o[s]??"")} ${xa(i,t==="ar")}</span></div>`).join("");return`<div class="mfu mfu-chart" role="img" aria-label="${B(e.label??_("motion.enquiries")[t])}">${a}</div>`}}};n();var Nt=(e,t,r={})=>({type:"string",default:e,description:t,...r});var wa=(e,t)=>({type:"boolean",default:e,description:t}),Ht=(e,t,r)=>({type:"string",default:e,enum:t,description:r}),_a=e=>({type:"object",properties:e,additionalProperties:!1});var It=e=>[{id:"ui-motion-piece",package:"@payroll/marketing-ui-motion",family:"ui",kind:"markup",mount:"uiMotionPiece",what:"Loaders, an AI thinking state, an assistant pill, an orb, a glow card and chart bars as plain HTML and CSS.",props:_a({id:Ht(e[0]??"",e,"Which piece"),lang:Ht("en",["en","ar"],"Language and direction"),label:Nt("","Replaces the default words"),accent:Nt("#2b6cb0","Accent colour as a plain CSS colour"),still:wa(!1,"Show the finished picture, no animation")}),budget:{gzipBytes:1e3},reducedMotion:"Animation is off; the finished picture shows.",rtl:{supported:!0,how:"Arabic sets dir=rtl; slides and spins flip."},fallback:"The piece is plain HTML and CSS; no script is needed.",needs:["none"]}];var ka={...$t,...Ft},Sa=[{id:"loader-dots",group:"loaders",title:_("motion.dotsLoader")},{id:"loader-bar",group:"loaders",title:_("motion.barLoader")},{id:"loader-ring",group:"loaders",title:_("motion.ringLoader")},{id:"thinking",group:"thinking",title:_("motion.thinkingState")},{id:"assistant-pill",group:"assistant",title:_("motion.assistantPill")},{id:"orb",group:"orbs",title:_("motion.orb")},{id:"glow-card",group:"cards",title:_("motion.glowCard")},{id:"chart-bars",group:"charts",title:_("motion.animatedChartBars")}],Ea=Sa.map(e=>e.id);function Bt(e,t={}){let r=ka[e];if(!r)throw new Error(`unknown ui-motion piece: ${e}`);let o=ke(t.lang??"en","motion.loading"),a=r.html({...t,lang:o},o).replace('class="mfu',`class="mfu${t.still?" mfu-still":""}`);return a=a.replace('<div class="mfu',`<div dir="${o==="ar"?"rtl":"ltr"}" lang="${o}" style="--mfu-accent:${zt(t.accent,"#3b82f6")}" class="mfu`),{id:e,lang:o,html:a,css:`${Ot}
${r.css}`.trim(),animates:r.animates}}var Ps=It(Ea);n();n();var Ma=[{id:"rise",label:"Rise",ease:"expo",dur:.6,each:.04,hidden:()=>({opacity:0,y:.6})},{id:"drop",label:"Drop",ease:"out",dur:.55,each:.045,hidden:()=>({opacity:0,y:-.7})},{id:"fade",label:"Fade",ease:"smooth",dur:.5,each:.05,hidden:()=>({opacity:0})},{id:"blur",label:"Blur",ease:"out",dur:.7,each:.05,hidden:()=>({opacity:0,blur:.3})},{id:"pop",label:"Pop",ease:"back",dur:.5,each:.04,hidden:()=>({opacity:0,scale:.2})},{id:"spin",label:"Spin",ease:"expo",dur:.7,each:.05,hidden:e=>({opacity:0,rotate:e.i%2?-80:80,scale:.6})},{id:"slide",label:"Slide",ease:"expo",dur:.6,each:.04,hidden:e=>({opacity:0,x:-e.sign*.8})},{id:"wave",label:"Wave",ease:"out",dur:.7,each:.05,hidden:e=>({opacity:0,y:.7*Math.sin(e.i*.9+.6)})},{id:"zoom",label:"Zoom",ease:"out",dur:.7,each:.05,order:"centre",hidden:()=>({opacity:0,scale:2.2,blur:.15})},{id:"wipe",label:"Wipe",ease:"inOut",dur:.5,each:.05,hidden:()=>({wipe:0})}];function Ut(e,t){return{id:`${e.id}-${t}`,family:e.id,kind:t,ease:e.ease,dur:e.dur,each:e.each,order:e.order??"first",label:`${e.label} ${t}`,frame:r=>t==="in"?{from:e.hidden(r),to:{}}:{from:{},to:e.hidden(r)}}}var Wt=Ma.flatMap(e=>[Ut(e,"in"),Ut(e,"out")]),Se=Wt.map(e=>e.id);n();n();var Gt=`#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`,Aa=`#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_scale;
uniform float u_i;uniform float u_x;uniform vec3 u_c[5];
out vec4 o;
const float TAU=6.2831853;
float hs(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5);}
float vn(vec2 s){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),
mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);
p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float hp(vec2 i,float P){return hs(vec2(mod(i.x,P),i.y));}
float vp(vec2 s,float P){vec2 i=floor(s),f=fract(s);f=f*f*(3.-2.*f);
return mix(mix(hp(i,P),hp(i+vec2(1,0),P),f.x),
mix(hp(i+vec2(0,1),P),hp(i+vec2(1,1),P),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 lp(float r){return r*vec2(cos(u_a),sin(u_a));}
float fl(vec2 q,vec2 d){float w=u_a/TAU;
return mix(fbm(q-d*w),fbm(q-d*(w-1.)),w);}
vec3 ramp(float t){t=clamp(t,0.,1.)*4.;
vec3 c=mix(u_c[0],u_c[1],smoothstep(0.,1.,t));
c=mix(c,u_c[2],smoothstep(1.,2.,t));
c=mix(c,u_c[3],smoothstep(2.,3.,t));
return mix(c,u_c[4],smoothstep(3.,4.,t));}
`,Ta=`
void main(){vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y/u_scale;
vec3 c=shade(p);
c+=(hs(gl_FragCoord.xy)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
`,Ee=e=>Aa+e+Ta;n();n();n();var Me=9,La=Me*10.8,Ks=`
.tp{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:0 .3em;
align-content:center;justify-content:center;text-align:center;
padding:0 8%;color:var(--ink);font:700 calc(var(--u)*${Me})/1.35
var(--display)}
.tp.rtl{letter-spacing:0;line-height:1.7}
.tp .w{display:inline-block;white-space:nowrap}
.tp .g{display:inline-block;will-change:transform,opacity}
.tp .hot{color:var(--accent)}`;n();var Oa=(e,t,r={})=>({type:"string",default:e,description:t,...r}),za=(e,t,r,o)=>({type:"number",default:e,minimum:t,maximum:r,description:o});var Da=(e,t,r)=>({type:"string",default:e,enum:t,description:r}),$a=e=>({type:"object",properties:e,additionalProperties:!1});var Fa=[{id:"text-preset",package:"@payroll/marketing-text-presets",family:"type",kind:"markup",mount:"textPiece",what:"Twenty named per-glyph headline presets, ten in and ten out, returned as page CSS and markup.",props:$a({text:Oa("Dubai","The headline"),preset:Da("rise-in",Se,"Which preset"),start:za(.25,0,10,"Seconds before it begins")}),budget:{gzipBytes:1e3},reducedMotion:"The finished headline shows; no animation runs.",rtl:{supported:!0,how:"Glyph order and travel flip; cursive text moves whole."},fallback:"The headline as plain HTML text, fully visible.",needs:["none"]}];n();n();var Ia=new Set(["input","img","br","hr","source","meta","link","wbr"]),Ba={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"\u2019",lsquo:"\u2018",rdquo:"\u201D",ldquo:"\u201C",sbquo:"\u201A",bdquo:"\u201E",mdash:"\u2014",ndash:"\u2013",hellip:"\u2026",middot:"\xB7",bull:"\u2022",copy:"\xA9",reg:"\xAE",trade:"\u2122",laquo:"\xAB",raquo:"\xBB",times:"\xD7",deg:"\xB0",euro:"\u20AC"},jt=e=>e.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(t,r)=>{if(r[0]==="#"){let o=r[1].toLowerCase()==="x"?parseInt(r.slice(2),16):parseInt(r.slice(1),10);return Number.isInteger(o)&&o>0&&o<=1114111&&!(o>=55296&&o<=57343)?String.fromCodePoint(o):t}return Ba[r.toLowerCase()]??t});function Ua(e){let t={},r=/([^\s=/>"']+)(?:\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+))?/g;for(let o=r.exec(e);o;o=r.exec(e))t[o[1].toLowerCase()]=jt(o[3]??o[4]??o[2]??"");return t}function Yt(e){let t={tag:"#",attrs:{},kids:[]},r=[t],o=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+|</g;for(let a=o.exec(e);a;a=o.exec(e)){let i=r[r.length-1];if(a[2]===void 0)a[0].startsWith("<!--")||i.kids.push(jt(a[0]));else if(a[1]){let s=r.map(m=>m.tag).lastIndexOf(a[2].toLowerCase());s>0&&(r.length=s)}else{let s={tag:a[2].toLowerCase(),attrs:Ua(a[3]),kids:[]};i.kids.push(s),!Ia.has(s.tag)&&!/\/\s*$/.test(a[3])&&r.push(s)}}return t.kids}var Wa=new Set(["script","style","input","select","option","button","textarea"]);function b(e,t=Wa){let r=[];for(let o of e)typeof o=="string"?r.push(o):t.has(o.tag)||r.push(" ",b(o.kids,t)," ");return r.join("").replace(/\s+/g," ").trim()}function A(e,...t){let r=[];for(let o of e)typeof o!="string"&&(t.includes(o.tag)&&r.push(o),r.push(...A(o.kids,...t)));return r}n();n();var M=e=>({ok:!0,props:e}),q=e=>({ok:!1,why:e});var Ae=e=>e.replace(/\s+/g," ").trim(),Ga=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,Xt={orb:'orbs used to mean "smart"',thinking:'"thinking" dots where nothing is being made',"loader-dots":'"thinking" dots where nothing is being made',"assistant-pill":'a pill that stands for "smart" and does nothing'};function Va(e,t,r){let o=r.id??"loader-bar";if(Xt[o])return q(`${e}: "${o}" is refused by the UI bans (ui-bans-2, part C): ${Xt[o]}`);let a=A(t,"p","h2","h3","h4","strong","span","small","figcaption","caption").map(m=>b(m.kids)).filter(Boolean),i=String(r.label??"")||a[0]||b(t.filter(m=>typeof m=="string"));if(!i)return q(`${e}: the piece needs the client's own words (the label prop, or a first line in the fallback)`);if(o==="glow-card")return a.length<2?q(`${e}: glow-card needs two lines in its fallback (a title and a note), both the client's own`):M({label:a[0],note:a[1]});if(o!=="chart-bars")return M({label:i});let s=A(t,"li").map(m=>({name:b(m.kids),v:Ga(m.attrs["data-value"])}));return s.length<2||s.some(m=>!m.name||m.v===void 0)?q(`${e}: chart-bars needs two or more <li data-value="0-100">name</li> bars of the client's own figures`):M({label:i,names:s.map(m=>m.name),values:s.map(m=>m.v)})}function ja(e,t,r){let o=Ae(String(r.text??""));if(!o)return q(`${e}: "text" must be the client's own headline (the sample "Dubai" is never used)`);let a=Ae(b(t));return a===o?M({text:o}):q(`${e}: the fallback must read the same headline as "text" ("${o}"); it reads "${a}"`)}function Ya(e,t,r){let o=r.layers??[],a=u=>o.filter(l=>l.kind===u).length;if(a("video"))return q(`${e}: a video layer is not placed on a page yet; use image, text or solid layers`);let i=A(t,"img").map(u=>u.attrs.src??""),s=A(t,"p","h2","h3","h4","figcaption").map(u=>b(u.kids)).filter(Boolean);if(i.length<a("image")||i.some(u=>!u))return q(`${e}: ${a("image")} image layer(s) need that many <img src="..."> of the order's own pictures in the fallback`);if(s.length<a("text"))return q(`${e}: ${a("text")} text layer(s) need that many lines of the client's own words in the fallback`);let m=A(t,"img").map(u=>Ae(u.attrs.alt??""));return M({images:i.slice(0,a("image")),words:s.slice(0,a("text")),alts:m.filter(Boolean),files:i.slice(0,a("image"))})}var Te={"ui-motion-piece":Va,"text-preset":ja,"layer-stack":Ya};var Re=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,O=(e,...t)=>A(e,...t)[0],z=(e,t)=>q(`${e} needs ${t} in its fallback markup`),Qt=(e,t)=>{let r=b(t);return r||z(e,"the client's own label text")},Zt=e=>typeof e!="string";function Kt(e,t){let r=Qt(e,t);if(Zt(r))return r;let o=A(t,"input").some(a=>"checked"in a.attrs);return M({label:r,defaultChecked:o})}function Jt(e,t,r){let o=Qt(e,t);if(Zt(o))return o;let a=A(t,"input").find(m=>m.attrs.type===r);if(!a)return z(e,`an <input type="${r}">`);let i={};for(let m of["min","max","step"]){let u=Re(a.attrs[m]);u!==void 0&&(i[m]=u)}let s=Re(a.attrs.value);return M({label:o,tune:i,...s===void 0?{}:{defaultValue:s}})}function Xa(e,t){let r=O(t,"input"),o=O(t,"label"),a=o?b(o.kids):b(t);if(!a)return z(e,"a <label> with the client's own words");let i=O(t,"small","p"),s=["tel","email"].includes(r?.attrs.type??"")?r.attrs.type:"text";return M({label:a,type:s,ltr:s!=="text",...i?{hint:b(i.kids)}:{},...r?.attrs.value?{defaultValue:r.attrs.value}:{}})}function Ka(e,t){let r=A(t,"option").map(i=>({label:b(i.kids),value:i.attrs.value??b(i.kids),on:"selected"in i.attrs})),o=O(t,"label","legend");if(r.length<2||!o||!b(o.kids))return z(e,"a <label> and a <select> of at least two <option>s");let a=r.find(i=>i.on);return M({label:b(o.kids),options:r.map(({label:i,value:s})=>({label:i,value:s})),...a?{defaultValue:a.value}:{}})}function Ja(e,t){let r=O(t,"button","a","abbr"),o=O(t,"span","small","p")?.kids??[],a=b(o)||r?.attrs.title||"",i=r?b(r.kids,new Set(["script","style"])):"";return!i||!a?z(e,"a <button> (the trigger) and a <span> (the tip)"):M({trigger:i,tip:a})}function Qa(e,t){let r=A(t,"a","li","button").map(i=>({e:i,v:Re(b(i.kids))})).filter(i=>i.v!==void 0);if(!r.length)return z(e,"page numbers as links (1 2 3 ...)");let o=Math.max(...r.map(i=>i.v)),a=r.find(i=>"aria-current"in i.e.attrs);return M({total:o,...a?{defaultPage:a.v}:{}})}function Za(e,t){let r=A(t,"li").map(o=>({label:b(o.kids),href:O(o.kids,"a")?.attrs.href})).filter(o=>o.label).map(o=>o.href?o:{label:o.label});return r.length<2?z(e,"two or more <li> steps of the path"):M({items:r})}function en(e,t){let r=A(t,"details").map(o=>({title:b(O(o.kids,"summary")?.kids??[]),body:b(o.kids.filter(a=>typeof a=="string"||a.tag!=="summary"))})).filter(o=>o.title&&o.body);return r.length?M({items:r}):z(e,"<details><summary>question</summary>answer</details>")}function tn(e,t){let[r,o]=A(t,"button").map(s=>b(s.kids)),a=O(t,"h2","h3","h4"),i=b(t.filter(s=>typeof s=="string"||!["button","h2","h3","h4"].includes(s.tag)));return!r||!a||!i?z(e,"a <button> to open, a heading and the text"):M({open:r,title:b(a.kids),body:i,...o?{confirm:o}:{}})}var er={"ui-micro-switch":Kt,"ui-micro-checkbox":Kt,"ui-micro-range":(e,t)=>Jt(e,t,"range"),"ui-micro-stepper":(e,t)=>Jt(e,t,"number"),"ui-micro-input":Xa,"ui-micro-selector":Ka,"ui-micro-tooltip":Ja,"ui-micro-pagination":Qa,"ui-micro-breadcrumb":Za,"ui-micro-accordion":en,"ui-micro-modal":tn};function tr(e,t,r={}){let o=er[e]??Te[e];return o?o(e,Yt(t),r):M({})}var Ac=[...Object.keys(er),...Object.keys(Te)];n();function rr(e,t,r){let o=document.createElement("div");o.hidden=!0,o.setAttribute("data-mf-fallback",""),o.append(...e.childNodes);let a=document.createElement("div");a.setAttribute("dir",/^ar(-|$)/i.test(t)?"rtl":"ltr"),a.setAttribute("lang",t),e.append(o,a);try{if(r(a),!a.firstElementChild)throw new Error("nothing was drawn")}catch(i){throw e.replaceChildren(...o.childNodes),i}return a}function or(e,t){let r=`mf-css-${e}`;if(document.getElementById(r))return;let o=document.createElement("style");o.id=r,o.textContent=t,document.head.append(o)}var ar=(e,t,r)=>{let o=tr("ui-motion-piece",e.innerHTML,t);if(!o.ok)throw new Error(o.why);let a=t.lang==="ar"?"ar":"en",i=Bt(t.id,{lang:a,label:o.props.label,accent:t.accent,still:t.still||r.reducedMotion,values:o.props.values,names:o.props.names});or(`motion-${t.id}`,i.css),rr(e,a,s=>{s.innerHTML=i.html;let m=s.querySelector(".mfu-card span");m&&o.props.note&&(m.textContent=o.props.note)})};n();n();n();n();var rn=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;function on(e){let t=rn.exec(e.trim());if(!t)throw new Error(`not a hex colour: ${e}`);let r=t[1];r.length===3&&(r=[...r].map(a=>a+a).join(""));let o=parseInt(r,16);return[o>>16&255,o>>8&255,o&255].map(a=>Math.round(a/255*1e4)/1e4)}function nr(e){return"#"+e.map(t=>Math.round(t*255).toString(16).padStart(2,"0")).join("")}function Z(e){if(e.length<1)throw new Error("at least one colour needed");let t=e.slice(0,6).map(on);if(t.length===1){let[r,o,a]=t[0];t.push([r+(1-r)*.35,o+(1-o)*.35,a+(1-a)*.35])}return t}n();var an=2,nn=2;function sn(e){return e.lowPower||e.saveData||e.deviceMemoryGb!==void 0&&e.deviceMemoryGb<=an?!0:e.hardwareConcurrency!==void 0&&e.hardwareConcurrency<=nn}function ee(e){return e.webgl?e.reducedMotion?{mode:"static",reason:"reduced-motion"}:sn(e)?{mode:"static",reason:"low-power"}:{mode:"shader",reason:null}:{mode:"static",reason:"no-webgl"}}function U(e){let t=Z(e).map(nr),r=t[0];return[...t.slice(1).map((a,i,s)=>{let m=Math.round((i+1)/(s.length+1)*100),u=i%2===0?25:75;return`radial-gradient(circle at ${m}% ${u}%, ${a} 0%, transparent 60%)`}),r].join(", ")}function te(e,t){let r=e.navigator??{},o=r.connection,a={webgl:t,reducedMotion:e.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1};return o?.saveData&&(a.saveData=!0),typeof r.deviceMemory=="number"&&(a.deviceMemoryGb=r.deviceMemory),typeof r.hardwareConcurrency=="number"&&(a.hardwareConcurrency=r.hardwareConcurrency),a}n();var F=class{frameMs;window;maxSlow;last=null;recent=[];hidden=!1;over=!1;constructor(t={}){this.frameMs=t.frameMs??24,this.window=t.window??30,this.maxSlow=t.maxSlow??12}get state(){return this.over?"tripped":this.hidden?"paused":"running"}setHidden(t){this.hidden=t,this.last=null,t&&(this.recent=[])}frame(t){return this.hidden||this.over?this.state:(this.last!==null&&this.note(t-this.last>this.frameMs),this.last=t,this.state)}note(t){this.recent.push(t),this.recent.length>this.window&&this.recent.shift();let r=this.recent.filter(Boolean).length;this.recent.length>=this.window&&r>=this.maxSlow&&(this.over=!0)}};n();n();n();n();n();var re=`vec3 pic(vec3 d){
float az=atan(d.x,d.z)/6.28318+u_time*.015;
float u=abs(fract(az)*2.-1.);
vec2 uv=vec2(u*.98+.01,clamp(.5-d.y*.5,.01,.99));
vec3 c=texture2D(u_tex,uv).rgb*.4;
c+=texture2D(u_tex,uv+vec2(.0025,0.)).rgb*.15;
c+=texture2D(u_tex,uv-vec2(.0025,0.)).rgb*.15;
c+=texture2D(u_tex,uv+vec2(0.,.005)).rgb*.15;
c+=texture2D(u_tex,uv-vec2(0.,.005)).rgb*.15;
return pow(c,vec3(2.2))*3.;}
vec3 backdrop(vec2 p){
vec2 uv=vec2(.5+p.x*.2+(u_mouse.x-.5)*.04,.52-p.y*.22);
vec3 c=vec3(0.);
for(int i=0;i<5;i++){for(int j=0;j<5;j++){
c+=texture2D(u_tex,uv+vec2(float(i)-2.,float(j)-2.)*vec2(.016,.02)).rgb;}}
c=pow(c/25.,vec3(2.2))*1.3;
return c*(1.-smoothstep(.2,1.9,length(p)));}
`,cn=`${re}
float sd(vec3 p,float k){
float t=u_time*.5;
float d=length(p)-1.;
float an=atan(p.z,p.x);
float pm=smoothstep(.0,.4,length(p.xz));
d+=k*sin(an*3.+p.y*2.4+t*1.2)*(1.-smoothstep(.2,1.4,abs(p.y)))*pm;
d+=k*.5*sin(p.x*1.6+t)*sin(p.y*1.5-t*.8);
d+=k*.25*sin(p.y*4.+an*2.-t*1.5)*pm;
return d*.6;}
vec3 nrm(vec3 p,float k){vec2 e=vec2(.004,-.004);
return normalize(e.xyy*sd(p+e.xyy,k)+e.yyx*sd(p+e.yyx,k)
+e.yxy*sd(p+e.yxy,k)+e.xxx*sd(p+e.xxx,k));}
float strip(float az,float at,float w){
float d=abs(mod(az-at+3.14159,6.28318)-3.14159);
return (1.-smoothstep(w*.4,w,d));}
vec3 env(vec3 d){
if(u_hasTex>.5)return pic(d);
float a=u_time*.4;
float az=atan(d.x,d.z);
float vert=smoothstep(-.35,-.1,d.y)*(1.-smoothstep(.55,.95,d.y));
vec3 s=mix(pal(1.)*.12,pal(1.)*.5+pal(2.)*.25,smoothstep(-.2,.9,d.y));
s+=pal(1.)*.7*(1.-smoothstep(.0,.12,abs(d.y+.02)));
s+=mix(pal(3.),vec3(1.),.3)*strip(az,a,.34)*vert*2.6;
s+=vec3(1.)*strip(az,a+2.1,.14)*vert*2.4;
s+=mix(pal(2.),vec3(1.),.25)*strip(az,a+4.2,.3)*vert*2.2;
s+=pal(4.)*(1.-smoothstep(.0,.5,length(d.xz)))*smoothstep(.2,.95,d.y)*1.6;
return s;}
vec3 ray(vec2 p,out float cov,out vec3 rdo,float k){
vec3 ro=vec3(0.,0.,3.7),rd=normalize(vec3(p,-2.3));
float ay=(u_mouse.x-.5)*.9+u_time*.12,ax=(u_mouse.y-.5)*.5;
mat2 ry=mat2(cos(ay),-sin(ay),sin(ay),cos(ay));
mat2 rx=mat2(cos(ax),-sin(ax),sin(ax),cos(ax));
ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;
float tt=0.,md=9.;vec3 qm=ro;cov=0.;
for(int i=0;i<44;i++){vec3 q=ro+rd*tt;float d=sd(q,k);
if(d<md){md=d;qm=q;}
if(d<.0015){cov=1.;qm=q;break;}tt+=d;if(tt>8.)break;}
if(cov<.5)cov=(1.-smoothstep(.0,.02,md));
rdo=rd;return qm;}
`,jc=`${cn}
vec3 studio(vec3 d){
if(u_hasTex>.5)return pic(d);
float y=d.y*.5+.5;
vec3 s=mix(pal(1.)*.12,pal(1.)*.6,smoothstep(.2,.5,y));
s=mix(s,mix(pal(2.),vec3(1.),.5),smoothstep(.62,.95,y));
s+=vec3(1.)*(1.-smoothstep(.0,.2,length(d.xy-vec2(-.55,.5))))*1.2;
s+=mix(pal(3.),vec3(1.),.4)*(1.-smoothstep(.0,.3,length(d.xy-vec2(.7,.1))));
return s;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float hit;vec3 v;vec3 q=ray(p,hit,v,.23);
vec3 bg=mix(u_c[0],u_c[0]*.45,length(p)*.7);
if(u_hasTex>.5)bg+=backdrop(p);
vec3 n=nrm(q,.23);
vec3 L=normalize(vec3(-.5,.7,.6));
float nv=max(dot(-v,n),0.);
float df=(dot(n,L)+.55)/1.55;df=clamp(df,0.,1.);
vec3 base=pal(1.);
vec3 col=base*(.12+1.25*df*df)+mix(base,vec3(1.),.55)*pow(1.-nv,3.)*.45;
col+=pal(2.)*smoothstep(.2,.9,dot(n,normalize(vec3(.7,.2,-.5))))*.18;
float fres=.05+.95*pow(1.-nv,5.);
col+=studio(reflect(v,n))*(.1+.4*step(.5,u_hasTex)+fres*1.1);
col+=vec3(1.)*pow(max(dot(reflect(v,n),L),0.),70.)*.9;
col=1.-exp(-col*1.5);
float sh=exp(-length((p+vec2(.0,.95))*vec2(.8,2.))*1.4)*.3;
vec3 o=mix(bg-bg*sh,col,hit);
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.02,1.);}`;var ir=`${re}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec2 p,float b){vec2 d=abs(p)-b;
return length(max(d,0.))+min(max(d.x,d.y),0.);}
float smin(float a,float b,float k){
float x=clamp(.5+.5*(b-a)/k,0.,1.);
return mix(b,a,x)-k*x*(1.-x);}
float star(vec2 p){
float a=u_time*.16+(u_mouse.x-.5)*1.2;
vec2 q=rot(a)*p*(1.+.03*sin(u_time*.7));
return smin(box(q,.6),box(rot(.7854)*q,.6),.09)-.02;}
float bars(vec2 p,float k,float sp,float w,float ph){
float x=p.x*k+u_time*sp+ph;
float f=abs(fract(x)-.5);
return (1.-smoothstep(w*.3,w,f));}
vec3 field(vec2 p){
vec3 warm=mix(u_c[2],u_c[4],.12);
float t=u_time*.12;
vec3 s=u_c[0]*.2;
s+=warm*.2*(1.-smoothstep(.0,1.2,length(p-vec2(-.7+.3*sin(t),.35))));
s+=u_c[3]*.14*(1.-smoothstep(.0,1.2,length(p-vec2(.75,-.45+.2*cos(t*1.3)))));
float sw=p.x*.9+p.y*.35-1.1*sin(t*.9);
s+=mix(warm,u_c[3],clamp(.5+.5*p.x,0.,1.))*.22
*(1.-smoothstep(.0,1.1,length(p)));
s+=mix(warm,u_c[4],.3)*(1.-smoothstep(.02,.1,abs(sw)))*2.4;
s+=u_c[3]*(1.-smoothstep(.0,.03,abs(sw+.3)))*1.4;
s+=u_c[4]*(1.-smoothstep(.0,.012,abs(sw-.22)))*1.4;
if(u_hasTex>.5)s+=backdrop(p)*.8;
return s;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p*=1.32;
float px=2.4/min(u_res.x,u_res.y)*1.32;
float d=star(p);
vec2 e=vec2(.012,0.);
vec2 g=normalize(vec2(star(p+e)-star(p-e),
star(p+e.yx)-star(p-e.yx))+1e-5);
float depth=-d;
float inside=(1.-smoothstep(-px,px,d));
float b1=1.-smoothstep(.0,.1,depth);
float b2=0.;
float slope=b1*b1*1.4;
vec2 off=-g*slope*.12-p*.04*inside;
float ca=.09;
vec3 c=vec3(field(p+off*(1.-ca)).r,field(p+off).g,
field(p+off*(1.+ca)).b);
c*=mix(vec3(1.),u_c[3]*1.1,.3*inside)*mix(1.,.62,inside*(1.-b1));
float gl=abs(p.x*.6+p.y-.15*sin(u_time*.3));
c+=mix(u_c[3],u_c[4],.5)*(1.-smoothstep(.0,.1,gl))*.22*inside*(1.-b1);
vec3 wc=mix(u_c[2],u_c[4],.1)*.14;
float gx=clamp(.5+.8*(p.x+p.y*.4),0.,1.);
c+=mix(wc,u_c[3]*.1,gx)*inside*(1.-b1);
float eng=(1.-smoothstep(0.,px*1.6,abs(depth-.24)));
c+=u_c[4]*eng*.42*inside*smoothstep(.1,.18,depth);
vec3 L=normalize(vec3(-.6,.7,.4));
vec3 n3=normalize(vec3(g*slope*.8,1.));
float spc=pow(max(dot(n3,normalize(L+vec3(0.,0.,1.))),0.),30.);
float rim=exp(-abs(d)*110.);
vec3 hi=mix(u_c[2],u_c[4],.6);
c+=hi*spc*b1*2.2;
c+=mix(u_c[3],u_c[4],.4)*b2*.28;
c+=u_c[4]*rim*(.18+.55*max(dot(g,normalize(L.xy)),0.));
c+=u_c[3]*.04*b1;
vec3 bg=field(p);
vec3 col=mix(bg,c,inside);
col+=hi*exp(-max(d,0.)*9.)*.05*(1.-inside);
col=1.-exp(-col*1.5);
col*=1.-.4*smoothstep(.7,2.,length(p));
gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.012,1.);}`;n();var sr=`${re}
mat2 rt(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec3 spin(vec3 p,float a,float b){p.xz=rt(a)*p.xz;p.yz=rt(b)*p.yz;
return p;}
float sdTor(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);
return length(q)-t.y;}
float sdCap(vec3 p,float h,float r){p.y-=clamp(p.y,-h,h);
return length(p)-r;}
const float R=1.75;
vec3 rinv(vec3 q,float a,float b){q.yz=rt(-b)*q.yz;q.xz=rt(-a)*q.xz;
return q;}
vec3 rpos(float th,float a,float b){
return rinv(vec3(R*cos(th),0.,R*sin(th)),a,b);}
float ra(){return .5;}
float rb(){return -.26-.1*sin(u_time*.19);}
float rg(vec3 p){return sdTor(spin(p,ra(),rb()),vec2(R,.017));}
vec2 mp(vec3 p){
float t=u_time;
vec3 a=spin(p,t*.16+.6,.45+.25*sin(t*.23));
float an=atan(a.z,a.x);
float pm=smoothstep(.25,.75,length(a.xz));
float rib=sin(an*6.+a.y*3.4-t*.7);
rib=sign(rib)*pow(abs(rib),.7);
float br=.86+.03*sin(t*.5);
float d0=length(a*vec3(1.,.95,1.))-br
+.13*rib*pm*(.85+.15*sin(t*.6+1.));
float w=t*.26,qa=ra(),qb=rb();
vec3 b=spin(p-rpos(w+.3,qa,qb),t*.4+1.,1.15+t*.3);
float d1=sdTor(b,vec2(.36,.16));
vec3 c=spin(p-rpos(w+1.85,qa,qb),t*.5,.7+t*.35);
float d2=sdCap(c,.27,.2);
vec3 e=p-rpos(w+3.5,qa,qb);
float d3=length(e)-.18;
vec3 f=spin(p-rpos(w+4.9,qa,qb),-t*.45,t*.4+2.);
float d4=sdTor(f,vec2(.24,.1));
vec2 r=vec2(d0,0.);
if(d1<r.x)r=vec2(d1,1.);
if(d2<r.x)r=vec2(d2,2.);
if(d3<r.x)r=vec2(d3,3.);
if(d4<r.x)r=vec2(d4,0.);
float d5=rg(p);
if(d5<r.x)r=vec2(d5,4.);
return r;}
vec3 nm(vec3 p){vec2 e=vec2(.008,-.008);
return normalize(e.xyy*mp(p+e.xyy).x+e.yyx*mp(p+e.yyx).x
+e.yxy*mp(p+e.yxy).x+e.xxx*mp(p+e.xxx).x);}
float strip(float az,float at,float w){
float d=abs(mod(az-at+3.14159,6.28318)-3.14159);
return (1.-smoothstep(w*.35,w,d));}
vec3 envA(vec3 d){
float az=atan(d.x,d.z);
float y=d.y;
vec3 s=mix(u_c[0]*.5+pal(1.)*.05,pal(1.)*.34+pal(2.)*.12,
smoothstep(-.5,.9,y));
float band=smoothstep(-.3,-.05,y)*(1.-smoothstep(.5,.9,y));
s+=vec3(1.)*strip(az,-.9,.2)*band*2.6;
s+=mix(pal(2.),vec3(1.),.5)*strip(az,2.2,.12)*band*2.2;
s+=mix(pal(3.),vec3(1.),.55)*strip(az,4.4,.28)*band*1.1;
s+=vec3(1.)*(1.-smoothstep(.1,.6,length(vec2(d.x*.7,d.z+.25))))
*smoothstep(.45,.92,y)*3.1;
s+=pal(1.)*(1.-smoothstep(-.9,.3,y))*.55;
return s;}
vec3 env(vec3 d){
vec3 e=envA(d);
if(u_hasTex>.5)e+=pic(d)*.3;
return e;}
vec3 px(vec2 fc){
vec2 p=(fc*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,0.,5.2),rd=normalize(vec3(p,-2.3));
float ay=(u_mouse.x-.5)*.8,ax=-.42+(u_mouse.y-.5)*.3;
ro.xz=rt(ay)*ro.xz;rd.xz=rt(ay)*rd.xz;
ro.yz=rt(ax)*ro.yz;rd.yz=rt(ax)*rd.yz;
float tt=0.,md=9.,id=0.;vec3 q=ro,qm=ro;float hit=0.,gl=9.;
for(int i=0;i<64;i++){q=ro+rd*tt;vec2 m=mp(q);gl=min(gl,rg(q));
if(m.x<md){md=m.x;qm=q;id=m.y;}
if(m.x<.0012){hit=1.;break;}tt+=m.x*.85;if(tt>9.)break;}
float cov=hit>.5?1.:(1.-smoothstep(.0,.016,md));
vec3 g=u_c[0];
float vg=length(p*vec2(.55,.8));
vec3 bg=mix(g*1.3,g*.7,smoothstep(0.,1.9,vg));
vec3 hot=mix(pal(3.),vec3(1.),.12);
bg+=hot*exp(-gl*16.)*.55;
vec3 col=bg;
if(cov>.01){
q=hit>.5?q:qm;
vec3 n=nm(q);vec3 v=-rd;
vec3 L=normalize(vec3(-.5,.8,.55));
float nv=max(dot(n,v),0.);
float nl=dot(n,L);
float ao=1.;
for(int k=1;k<4;k++){float h2=.07*float(k);
ao-=(h2-mp(q+n*h2).x)*(.5/float(k));}
ao=clamp(ao,.15,1.);
float wr=clamp((nl+.3)/1.3,0.,1.);wr=wr*wr*(3.-2.*wr);
vec3 rf=id<.5?envA(reflect(rd,n)):env(reflect(rd,n));
vec3 c;
if(id<.5){
vec3 body=pal(1.);vec3 lit=pal(2.);
c=body*(.16+1.05*wr)*1.15;
c=mix(c,lit*.9,smoothstep(.7,1.,wr)*.28);
c+=body*.4*pow(1.-nv,2.)*.5;
c+=mix(pal(3.),lit,.5)*pow(1.-nv,3.)*.38*(.3+.7*max(dot(n,
normalize(vec3(.7,.1,-.6))),0.));
float f=.04+.9*pow(1.-nv,5.);
c+=rf*(.05+f*.85)*mix(vec3(1.),lit,.5)*1.;
c+=vec3(1.)*(pow(max(dot(reflect(rd,n),L),0.),40.)*.45
+pow(max(dot(reflect(rd,n),L),0.),260.)*1.6);
c+=vec3(1.)*pow(max(dot(reflect(rd,n),normalize(vec3(.8,.3,.5))),0.),90.)*.5;
}else if(id<1.5){
float f=.06+.94*pow(1.-nv,4.);
float ir=.5+.5*sin(nv*7.+u_time*.5);
c=pal(1.)*.03*wr+rf*(.22+f*1.1);
c+=mix(pal(2.),mix(pal(3.),vec3(1.),.3),ir)*pow(1.-nv,4.)*.5;
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),150.)*1.4;
}else if(id<2.5){
vec3 w=mix(vec3(1.),pal(4.),.55);
c=w*(.1+.95*wr)*1.6;
c+=pal(2.)*.12*(1.-wr)*(.4+.6*pow(1.-nv,2.));
c+=rf*(.04+.25*pow(1.-nv,3.));
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),22.)*.22;
}else{
float f=.05+.95*pow(1.-nv,4.);
c=pal(2.)*.1*wr+rf*(.3+f)*vec3(1.,.97,.95);
c+=vec3(1.)*pow(max(dot(reflect(rd,n),L),0.),120.);
}
c*=mix(.55,1.,ao);
if(id>3.5)c=mix(hot,vec3(1.),.45)*1.7;
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
col=mix(bg,c,cov);
}else{
col+=pal(1.)*exp(-md*7.)*.05;}
return col;}
void main(){
vec2 fc=gl_FragCoord.xy;
vec3 col=(px(fc+vec2(.25,.15))+px(fc-vec2(.25,.15))
+px(fc+vec2(-.15,.25))+px(fc+vec2(.15,-.25)))*.25;
col=pow(col,vec3(.96));
col+=(h(fc+u_time)-.5)*.016;
gl_FragColor=vec4(col,1.);}`;n();n();var T=`float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;
return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 dunes(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(b*1.15,a*.8,smoothstep(-.5,.5,q.y));
float sd=length((q-vec2(.12*sin(id),.18))*vec2(1.,1.));
col=mix(col,vec3(1.,.96,.88),(1.-smoothstep(.13,.14,sd)));
col+=mix(c,vec3(1.),.4)*exp(-sd*4.)*.55;
for(int i=0;i<3;i++){float k=float(i);
float x=q.x*2.2+id*3.+k*5.;
float y=-.05-k*.17+.07*sin(x*1.3+k)+.06*sin(x*2.9+k*2.)
+.05*vn(vec2(x*2.,k));
float sl=cos(x*1.3+k)*.09+cos(x*2.9+k*2.)*.17;
vec3 lit=mix(c,vec3(1.),.35*(1.-k*.3));
vec3 dk=mix(a*.35,c*.5,.3+.2*k);
vec3 dc=mix(dk,lit,smoothstep(-.2,.35,-sl*(1.+k)));
dc=mix(dc,b,.18*(2.-k));
col=mix(col,dc,(1.-smoothstep(-.004,.006,q.y-y)));}
return col;}
vec3 skyline(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(b*1.2,a*.55,smoothstep(-.1,.55,q.y));
col+=c*exp(-abs(q.y+.05)*5.)*.5;
float refl=step(q.y,-.12);
vec2 p=vec2(q.x,refl>.5?-.24-q.y+.0:q.y);
if(refl>.5)p.x+=.006*sin(q.y*40.+u_time*.5);
float bx=floor((p.x+1.)*9.);float hh=.1+.5*h1(bx+id*7.)*h1(bx*1.7+2.);
float inb=step(abs(fract((p.x+1.)*9.)-.5),.42)*step(p.y,-.12+hh)
*step(-.12,p.y);
vec3 bc=mix(a*.25,b*.35,h1(bx))+c*.05;
vec2 w=vec2(fract((p.x+1.)*9.*3.),fract((p.y+.12)*26.));
float win=step(.55,h1(floor(p.x*27.+9.)+floor((p.y+.12)*26.)*3.7+id))
*step(.2,w.x)*step(w.x,.7)*step(.25,w.y)*step(w.y,.7);
bc+=mix(c,vec3(1.,.9,.6),.5)*win*.9;
col=mix(col,bc,inb);
col=mix(col,mix(col,a*.3,.55),refl*(1.-inb*0.));
if(refl>.5)col=mix(col,bc*.55+mix(a,b,.4)*.2,inb*.5);
return col;}
vec3 orbs(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a*.5,b,smoothstep(-.5,.6,q.y)*.8);
col=mix(col,a*.35,(1.-smoothstep(-.4,.0,q.y))*.6);
vec3 L=normalize(vec3(-.5,.7,.6));
for(int i=0;i<3;i++){float k=float(i);
vec2 cn=vec2(-.2+.2*k+.08*sin(id+k),-.12+.16*h1(id+k*3.)-.08*k);
float r=.17+.06*h1(id*2.+k)-(k>1.5?.05:0.);
float sh=exp(-length((q-cn-vec2(.06,-.2))*vec2(1.,3.4))/r*1.2);
col*=1.-.4*sh*step(q.y,cn.y-r*.6);
vec2 d=(q-cn)/r;float z2=1.-dot(d,d);
if(z2>0.){vec3 n=vec3(d,sqrt(z2));
vec3 oc=mix(c,mix(a,b,k*.5),k*.4);
float df=max(dot(n,L),0.);
vec3 m=oc*(.25+.85*df)+vec3(1.)*pow(max(dot(reflect(-L,n),
vec3(0.,0.,1.)),0.),30.)*.8+b*pow(1.-n.z,2.)*.6;
col=mix(col,m,smoothstep(.0,.04,z2));}}
return col;}
vec3 rosette(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
float d=length(q),an=atan(q.y,q.x);
float f=abs(cos(an*4.+id))*.5+.5;
float star=d-(.12+.2*f);
vec3 col=mix(a*.5,b*.8,(1.-smoothstep(.0,.6,d)));
float ring=abs(d-.32)-.012;
col=mix(col,c,(1.-smoothstep(.0,.01,ring)));
col=mix(col,mix(c,vec3(1.),.12)*.95,(1.-smoothstep(.0,.008,star))*.8
*smoothstep(.0,.02,-star+.2));
float hole=abs(star)-.008;col=mix(col,a*.3,(1.-smoothstep(.0,.006,hole))*.7);
col+=c*.2*exp(-abs(star)*30.);
float g=(1.-smoothstep(.0,.02,abs(fract(d*10.)-.5)-.46))*.18;
col+=g*mix(c,vec3(1.),.5);
return col;}
vec3 ribbons(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a*.4,b*.7,(1.-smoothstep(-.5,.5,q.y)));
for(int i=0;i<4;i++){float k=float(i);
float y=-.25+.17*k+.12*sin(q.x*5.+id+k*1.3+u_time*.2);
float t=(q.y-y)/.085;
if(abs(t)<1.){float n=sqrt(1.-t*t);
vec3 rc=mix(mix(b,c,k*.35),vec3(1.),.12);
vec3 m=rc*(.35+.75*n)+vec3(1.)*pow(n,14.)*.5*(.4+.6*h1(k+id));
col=mix(col,m,(1.-smoothstep(.93,1.,abs(t))));}}
return col;}
vec3 panel(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a,b,smoothstep(-.5,.5,q.x+q.y*.6));
float sh=(1.-smoothstep(.0,.12,rb(q-vec2(.0,-.03),vec2(.27,.38),.05)))*.35;
col*=1.-sh;
float pn=rb(q,vec2(.26,.38),.05);
vec3 pc=mix(vec3(.97),c*.2+.8,.1);
col=mix(col,pc,(1.-smoothstep(-.004,.004,pn)));
float ring=abs(length(q-vec2(.0,.12))-.12)-.025;
float an=atan(q.y-.12,q.x);
float arc=step(an,-3.14159+6.28*(.35+.5*h1(id)));
col=mix(col,mix(b,a,.3),(1.-smoothstep(-.004,.004,ring))*smoothstep(-.4,.4,pn));
col=mix(col,b,(1.-smoothstep(-.004,.004,ring))*arc*step(pn,0.));
float t1=rb(q-vec2(-.05,.32),vec2(.13,.012),.01);
col=mix(col,vec3(.12),(1.-smoothstep(-.003,.003,t1))*step(pn,-.04));
for(int i=0;i<3;i++){float k=float(i);
float bw=.08+.15*h1(id+k*3.);
float bar=rb(q-vec2(-.2+bw*.5,-.1-.07*k),vec2(bw*.5,.018),.016);
col=mix(col,mix(a,c,k*.4),(1.-smoothstep(-.003,.003,bar))*step(pn,-.04));}
return col;}
vec3 art(vec2 uv,float id){
vec2 q=(uv-.5)*vec2(.7,1.);
float k=mod(floor(id),6.);
vec3 col=k<.5?dunes(q,id):k<1.5?skyline(q,id):k<2.5?orbs(q,id)
:k<3.5?rosette(q,id):k<4.5?ribbons(q,id):panel(q,id);
col*=.9+.2*uv.y;
col*=1.-.35*smoothstep(.3,.75,length(uv-.5));
col+=(h(uv*97.+id)-.5)*.03;
return col;}
vec3 face(vec2 uv,float id){
if(u_hasTex>.5){float k=mod(floor(id),12.);
vec2 c=vec2(mod(k,4.),floor(k/4.));
vec2 w=clamp(uv,.006,.994);
return texture2D(u_tex,vec2((c.x+w.x)/4.,(c.y+1.-w.y)/3.)).rgb;}
return art(uv,id);}`,cr=`${T}
void main(){
gl_FragColor=vec4(art(gl_FragCoord.xy/u_res,u_scroll),1.);}`;var lr=`${T}
const float R=1.2;const float K=.95;const float F=.29;const float CW=.17;
const float GAP=.026;const float CH=.27;const float Y0=.08;
vec4 gal(vec2 p,float curve,float pa){
float rr=R*curve;
float o=step(.5,pa);
vec3 ro=vec3(0.,0.,-mix(K,2.95,o)*rr);
float yc=Y0*curve/(rr*(1.+K)*F);
vec3 rd=normalize(vec3(p.x*F,(p.y+yc)*F,1.));
float a=dot(rd.xz,rd.xz),b=dot(ro.xz,rd.xz),c=dot(ro.xz,ro.xz)-rr*rr;
float disc=b*b-a*c;if(disc<0.)return vec4(0.);
float t=(-b+(1.-2.*o)*sqrt(disc))/a;
vec3 q=ro+rd*t;
float th=atan(q.x,mix(q.z,-q.z,o));
float cw=CW+GAP;
float hx=(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
float wv=.035*curve*sin(th*5.+u_time*.7)+hx*.6*th*curve;
float gs=1.+(.42-.3*o)*th*th;
float off=u_time*(.3+.12*pa)+u_scroll+(u_mouse.x-.5)*1.6;
float u=th*rr/cw/gs+off;
float id=floor(u);float fx=fract(u);
float dc=id+.5-off;float pop=pa*exp(-dc*dc*1.7);
wv+=.04*pop+pa*(.05*th
+.014*sin(id*2.3+u_time*1.2));
float ch=CH*(1.+.8*hx)*(1.+.34*pop);
vec2 cuv=vec2((fx*cw-GAP*.5)/CW,(q.y-Y0*curve-wv)/(ch*gs)+.5);
vec2 hs=vec2(CW,ch*gs)*.5;vec2 d=abs((cuv-.5)*vec2(CW,ch*gs))-hs+.04;
float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-.04;
float m=(1.-smoothstep(-.0035,.0035,sdf))*(1.-o*smoothstep(.8,1.17,abs(th)));
vec3 col=face(cuv,id)*(1.-.16*pa*(1.-pop));
col*=1.-o*.5*smoothstep(.2,1.3,abs(th));
col+=pop*.05;
float sw=th+cuv.y*.25-(fract(u_time*.14)*3.2-1.6);
col+=pa*exp(-sw*sw*25.)*.15*vec3(1.,.97,.9);
float gl=smoothstep(.0,1.,1.-cuv.y)*.1;
col+=gl*(1.-smoothstep(.0,.6,abs(cuv.x-.3-.5*sin(id))))*.6;
return vec4(col,m);}
vec3 ground(vec2 p){return mix(u_c[0]*1.02,u_c[0]*.93,smoothstep(.2,1.8,
length(p*vec2(.6,1.))));}`,ln=`
vec3 plate(vec2 uv,float id){
float k=mod(floor(id/3.),3.);
vec3 c=k<.5?pal(2.):k<1.5?pal(1.):pal(4.);
vec3 ink=k<1.5?pal(4.):pal(1.);
vec3 col=c;
vec2 q=uv-vec2(.5,.5);
float dot1=length(q-vec2(.18,.26))-.1;
col=mix(col,ink,(1.-smoothstep(-.01,.01,dot1)));
float by=abs(q.y+.12)-.035;float bx=abs(q.x+.05)-.3;
col=mix(col,ink,(1.-smoothstep(-.01,.01,max(bx,by)))*.95);
float b2=max(abs(q.x+.15)-.2,abs(q.y+.27)-.02);
col=mix(col,ink,(1.-smoothstep(-.01,.01,b2))*.8);
float b3=max(abs(q.x+.2)-.12,abs(q.y+.35)-.02);
col=mix(col,ink,(1.-smoothstep(-.01,.01,b3))*.8);
return col*(.92+.12*uv.y);}
vec3 ribbon(vec2 p,vec3 g){
float ph=p.x*2.1+.5;
float yc=.3*sin(ph),sl=.63*cos(ph),dp=cos(ph);
float sc=1.+.24*dp;
float ly=(p.y-yc)/sc;
float xs=p.x+ly*(.1+.5*sl);
float cw=.5;
float off=u_time*.16+u_scroll+(u_mouse.x-.5)*.6;
float u=xs/cw+off;float id=floor(u);float fx=fract(u);
vec2 lp=vec2((fx-.5)*cw/sc,ly);
vec2 hs=vec2(.19,.34);
float sdf=rb(lp,hs,.04);
float m=(1.-smoothstep(-.006,.006,sdf));
vec2 uv=lp/(hs*2.)+.5;
vec3 f=mod(id,3.)<1.?plate(uv,id):face(uv,id);
f*=.78+.24*dp;
f+=exp(-pow((xs*.8+ly*.3-(fract(u_time*.1)*3.-1.5)),2.)*14.)*.12;
float sh=(1.-smoothstep(-.03,.04,rb(lp-vec2(.01,.03),hs,.04)))*.22;
vec3 col=g;
col=mix(col,pal(1.),(1.-smoothstep(.0,.008,abs(p.y-yc)-.003))*.55);
col*=1.-sh;
return mix(col,f,m);}
`,ur=`${lr}${ln}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
float hx=(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
if(u_res.x/u_res.y<1.7){
vec2 pr=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec3 gr=ground(pr*.5);
float sr=length((pr-vec2(.0,.1))*vec2(.7,1.))-.62;
gr=mix(gr,mix(gr,pal(2.),.55),.2*(1.-smoothstep(-.02,.02,sr)));
vec3 cr=ribbon(pr,gr)+(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(cr,1.);return;}
p/=1.+1.2*hx;
float yf=mix(-.2,-.36,hx);
vec3 g=ground(p);
float sd=length((p-vec2(.0,.16))*vec2(.78,1.))-.5;
g=mix(g,mix(g,pal(2.),.55),.2*(1.-smoothstep(-.02,.02,sd)));
g=mix(g,g*vec3(.95,.92,.86),(1.-smoothstep(yf-.16,yf+.03,p.y)));
g*=1.-.14*exp(-abs(p.y-yf)*9.);
vec4 rf=gal(vec2(p.x,2.*yf-p.y),1.,1.);
float fd=step(p.y,yf)*exp((p.y-yf)*3.2)*.34;
g=mix(g,rf.rgb*.92+g*.08,rf.a*fd);
vec4 s=gal(p,1.,1.);
vec3 col=mix(g,s.rgb,s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,mr=`${lr}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
p/=1.+1.2*(1.-smoothstep(1.15,1.6,u_res.x/u_res.y));
float w=smoothstep(.28,1.,abs(gl_FragCoord.x*2./u_res.x-1.));w=w*w;
float blur=w*.2,ca=w*.045+.003;
vec3 g=ground(p);vec3 acc=vec3(0.);
for(int i=0;i<6;i++){float k=float(i)/5.-.5;
vec2 o=vec2(k*blur*sign(p.x+.0001)*0.+k*blur,0.);
vec4 r=gal(p+o+vec2(ca,0.),.82,0.);vec4 gg=gal(p+o,.82,0.);
vec4 b=gal(p+o-vec2(ca,0.),.82,0.);
acc+=vec3(mix(g.r,r.r,r.a),mix(g.g,gg.g,gg.a),mix(g.b,b.b,b.a));}
vec3 col=acc/6.;
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;n();var pr=`${T}
float on(float m,float i){return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return (1.-smoothstep(-.06,.06,max(d.x,d.y)));}
float seg(vec2 q,float m){
float s=on(m,0.)*bx(q,vec2(0.,.86),vec2(.34,.09))
+on(m,1.)*bx(q,vec2(.42,.43),vec2(.09,.36))
+on(m,2.)*bx(q,vec2(.42,-.43),vec2(.09,.36))
+on(m,3.)*bx(q,vec2(0.,-.86),vec2(.34,.09))
+on(m,4.)*bx(q,vec2(-.42,-.43),vec2(.09,.36))
+on(m,5.)*bx(q,vec2(-.42,.43),vec2(.09,.36))
+on(m,6.)*bx(q,vec2(0.,0.),vec2(.34,.09));
return min(s,1.);}
float mask(float d){
return d<.5?63.:d<1.5?6.:d<2.5?91.:d<3.5?79.:d<4.5?102.:d<5.5?109.
:d<6.5?125.:d<7.5?7.:d<8.5?127.:111.;}
float num(vec2 q,float v,float hgt){
float i=floor(q.x/(hgt*.8)+1.5);
if(i<0.||i>2.||abs(q.y)>hgt)return 0.;
vec2 u=vec2(q.x-(i-1.)*hgt*.8,q.y)/hgt*vec2(1.,1.);
float d=i<.5?floor(mod(v,1000.)/100.):i<1.5?floor(mod(v,100.)/10.)
:mod(v,10.);
return seg(vec2(u.x*1.9,u.y*1.9),mask(d));}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);
return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
float hill(vec2 uv,float id,float k){
float x=uv.x*2.6+id*7.+k*13.;
return .56-k*.15+.13*fbm(vec2(x,k*4.))-.05*k;}
vec3 still(vec2 uv,float id){
vec3 sky=mix(pal(id+1.)*1.1,pal(id)*.9,smoothstep(.15,1.,uv.y));
vec2 sp=vec2(.25+.5*h1(id),.55+.16*h1(id+4.));
float d=length((uv-sp)*vec2(1.5,1.));
sky=mix(sky,vec3(1.),(1.-smoothstep(.135,.15,d))*.95);
sky+=pal(id+2.)*.5*exp(-d*3.);
vec3 col=sky;
for(int i=0;i<3;i++){float k=float(i);
float y=hill(uv,id,k);
vec3 hc=mix(pal(id+2.+k)*.9,u_c[0],.2+.22*k);
hc=mix(hc,sky,.28*(2.-k)*smoothstep(.0,.6,uv.y));
col=mix(col,hc,(1.-smoothstep(.0,.012,uv.y-y)));}
return col;}
vec4 strip(vec2 p,float yc,float speed,float seed,float a,float sc){
float w=1.05,e=exp(-p.x*p.x/(w*w));
float u=p.x*(1.-a*e)/sc;
float dd=1.-a*e*(1.-2.*p.x*p.x/(w*w));
vec2 q=vec2(u,(p.y-yc)*dd/sc);
float sh=.9;
float body=(1.-smoothstep(-.012,.012,abs(q.y)-sh*.5));
float fw=.92,sp=1.02;
float stp=u_time/2.4+u_scroll;
float hop=sp*(floor(stp)+smoothstep(.4,1.,fract(stp)))+sp*.5;
float x=q.x+seed*3.+mix(u_time*speed+u_scroll*sp,hop,step(.01,a));
float id=floor(x/sp);float fx=fract(x/sp)*sp;
vec2 fq=vec2(fx-sp*.5,q.y);
vec2 half2=vec2(fw*.5,.3);
vec2 mp=(u_mouse*2.-1.)*vec2(u_res.x/u_res.y,1.);
float near=(1.-smoothstep(.0,.7,length(vec2(p.x-mp.x,p.y-mp.y)*vec2(.5,1.))));
near*=(1.-smoothstep(.0,.6,abs(mp.y-yc)))*step(.01,a);
vec2 d=abs(fq)-half2*(1.+.07*near)+.03;
float sdf=length(max(d,0.))-.03+min(max(d.x,d.y),0.);
float fm=(1.-smoothstep(-.006,.006,sdf));
float rim=exp(-abs(sdf)*110.);
vec2 uv=(fq/(half2*2.*(1.+.07*near)))+.5;
uv=(uv-.5)/(1.+.07*step(.01,a)*(.5+.5*sin(u_time*.8+id)))+.5;
vec3 col=mix(u_c[0],pal(1.),.5)*.6+vec3(.02);
vec3 st=(u_hasTex>.5?face(vec2(uv.x,.2+uv.y*.5),id+seed*5.)
:still(uv,id+seed*5.))*(1.05+.4*near);
col=mix(col,st,fm);
col+=mix(pal(2.),vec3(1.),.4)*rim*(.3+.55*near);
float vig=1.-.4*length(uv-.5);col=mix(col,col*vig,fm);
vec2 hq=vec2(fract(x/.17)-.5,q.y-sh*.5+.075);
float hole=(1.-smoothstep(.0,.012,length(max(abs(hq)-vec2(.04,.022),0.))
-.012));
col=mix(col,u_c[0]*.9+vec3(.04),hole*step(abs(hq.y),.05));
float nm=num(vec2(fq.x+.28,fq.y+sh*.5-.085),mod(id,100.)+1.,.04)*step(.01,a);
col=mix(col,pal(2.)*1.1,nm*.9);
float hero=step(.01,a)*exp(-p.x*p.x*16.);
float wt=max(near,hero);
vec2 bq=fq-vec2(-.3,-.17);
float disc=(1.-smoothstep(.052,.058,length(bq)));
float tri=step(abs(bq.y),.03-(bq.x+.014)*.55)*step(-.014,bq.x)
*step(bq.x,.028);
col=mix(col,mix(col,vec3(1.),.9),disc*wt*fm);
col=mix(col,u_c[0],tri*wt*fm);
vec2 sq=vec2(fq.x-.22,fq.y+sh*.5-.075);
float bar=(1.-smoothstep(.0015,.004,abs(sq.y)))*step(abs(sq.x),.22);
float pr=fract(u_time*.08)*.44-.22;
float knob=(1.-smoothstep(.01,.016,length(vec2(sq.x-pr,sq.y))));
col=mix(col,pal(3.)*1.2,bar*hero*.8);
col=mix(col,pal(2.)*1.3,knob*hero);
col*=1.+.06*smoothstep(.0,.5,abs(q.y)-.3);
return vec4(col,body);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y;
p=rot(p,-.06);
float ar=max(u_res.x/u_res.y,1.);
vec3 g=u_c[0];
vec3 ac=pal(2.),lt=pal(u_n-1.);
vec3 col=g*(1.-.25*smoothstep(.0,2.2,length(p)));
col+=mix(ac,pal(1.),.6)*.16*exp(-length(p*vec2(.45,1.2))*1.5);
vec4 b=strip(p,1.62,-.1,2.,.0,1.9);
vec4 c=strip(p,-1.62,.13,1.,.0,1.9);
col=mix(col,b.rgb*.3,b.a*.8);col=mix(col,c.rgb*.3,c.a*.8);
vec4 a=strip(p,.0,.38,.0,.4,1.);
float lamp=exp(-length(p*vec2(.55,.9))*1.5);
col=mix(col,a.rgb*(.75+.5*lamp),a.a);
float cen=exp(-p.x*p.x*1.1);
col+=lt*.025*cen*a.a;
float tc=u_time*24.;
float tm=num(vec2(p.x+.08,p.y+.7),mod(floor(tc),1000.),.05);
col+=lt*tm*.55*cen;
float sw=pow(max(1.-abs(p.x*.8+p.y*.4-(fract(u_time*.11)*4.-2.)),0.),5.);
col+=mix(ac,vec3(1.),.5)*sw*.06*lum(col+.2);
col*=1.-.25*smoothstep(.9,2.4,length(p/vec2(ar*.8,1.)));
col+=(h(gl_FragCoord.xy+floor(u_time*24.))-.5)*.02;
gl_FragColor=vec4(col,1.);}`;n();var fr=`float on(float m,float i){
return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return (1.-smoothstep(-.05,.05,max(d.x,d.y)));}
float seg(vec2 q,float m){
float s=on(m,0.)*bx(q,vec2(0.,.86),vec2(.34,.07))
+on(m,1.)*bx(q,vec2(.42,.43),vec2(.07,.36))
+on(m,2.)*bx(q,vec2(.42,-.43),vec2(.07,.36))
+on(m,3.)*bx(q,vec2(0.,-.86),vec2(.34,.07))
+on(m,4.)*bx(q,vec2(-.42,-.43),vec2(.07,.36))
+on(m,5.)*bx(q,vec2(-.42,.43),vec2(.07,.36))
+on(m,6.)*bx(q,vec2(0.,0.),vec2(.34,.07));
return min(s,1.);}
float mask(float d){
return d<.5?63.:d<1.5?6.:d<2.5?91.:d<3.5?79.:d<4.5?102.:d<5.5?109.
:d<6.5?125.:d<7.5?7.:d<8.5?127.:111.;}
float digit(float v,float i){
float f=floor(fract(v)*24.);
float d=i<.5?floor(v/600.):i<1.5?floor(v/60.)
:i<3.5?floor(mod(v,60.)/10.):i<4.5?floor(v)
:i<6.5?floor(f/10.):f;
return mask(mod(d,10.));}
float hud(vec2 q){
float i=floor(q.x/.07+4.);
if(i<0.||i>7.||abs(q.y)>.05)return 0.;
vec2 u=(q-vec2((i-3.5)*.07,0.))/.04;
if(abs(abs(i-3.5)-1.5)<.1){
float dd=min(length(u-vec2(0.,.5)),length(u+vec2(0.,.5)));
return (1.-smoothstep(.14,.22,dd))*(.4+.6*step(fract(u_time),.5));}
return seg(u,digit(u_time,i));}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);
return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
vec3 ringc(vec2 pp,float Rr,float ca,float ph,float sp,float k,float fr){
vec2 q=rot(pp,ph);vec2 ab=vec2(Rr,Rr*ca);
float e=length(q/ab);
vec2 gq=q/(ab*ab);
float gl=length(gq)/max(e,.001);
float ds=(e-1.)/max(gl,.001);
float nf=(1.-smoothstep(-.02,.02,q.y));
float hf=mix(1.-nf,nf,fr);
float an=atan(q.y/ab.y,q.x/ab.x);
float th=u_time*sp+k;
float tr=exp(-mod(th-an,6.2832)*1.5);
vec3 ac=pal(2.),lt=pal(u_n-1.);
float w=.0115,s=ds/w;
float al=(1.-smoothstep(.8,1.,abs(s)));
vec3 nn=vec3(rot(normalize(gq+.00001),-ph)*s,sqrt(max(1.-s*s,0.)));
vec3 L=normalize(vec3(-.5,.6,.6));
float df=max(dot(nn,L),0.);
float sp2=pow(max(dot(reflect(-L,nn),vec3(0.,0.,1.)),0.),22.);
vec3 c=(ac*(.2+1.*df)*(.7+1.2*tr)+lt*sp2*1.1)*al*hf*(.5+.5*hf);
c+=ac*.3*tr*exp(-abs(ds)*60.)*hf;
vec2 bp=vec2(cos(th)*ab.x,sin(th)*ab.y);
float bd=length(q-bp);
float bf=(1.-smoothstep(-.15,.15,sin(th)));
vec3 bc=mix(ac,lt,.7)*((1.-smoothstep(.008,.022,bd))*1.6
+.45*exp(-bd*22.));
return c+bc*mix(1.-bf,bf,fr);}
void main(){
float mn=min(u_res.x,u_res.y);
vec2 ar=u_res/mn;
vec2 p0=(gl_FragCoord.xy*2.-u_res)/mn;
float por=step(1.2,ar.y);
float R=mix(.46,.56,por);
vec2 c=vec2(0.,mix(.17,.32,por));
vec2 pp=p0-(u_mouse-.5)*.16-c;
float r=length(pp),t=u_time*.3;
vec3 g=u_c[0],ac=pal(2.),mt=pal(3.),lt=pal(u_n-1.);
float z=sqrt(max(1.-(r*r)/(R*R),0.));
vec3 n=normalize(vec3(pp/R,z));
float a=t*.6;
vec3 m=vec3(n.x*cos(a)+n.z*sin(a),n.y,-n.x*sin(a)+n.z*cos(a));
vec2 q=m.xy*1.7+m.z*vec2(.6,.35);
for(int i=0;i<4;i++){q+=.55*vec2(sin(q.y*1.9+t*1.3+float(i)),
cos(q.x*1.7-t+float(i)*1.7));}
float e=fbm(q+t*.5);
float rr=length(m.xy);
vec2 dr=m.xy/(rr+.0001);
vec2 rq=dr*2.2+vec2(rr*2.4-t*1.6,rr*.9+t*.3);
rq+=.5*vec2(fbm(q+t),fbm(q-t));
float v1=1.-abs(2.*fbm(rq)-1.);
float v2=1.-abs(2.*fbm(q*1.5-t*.7)-1.);
float v=max(v1*smoothstep(.0,.35,rr),v2*.8);
float v3=1.-abs(2.*fbm(q*2.4+vec2(t,-t))-1.);
float v4=1.-abs(2.*fbm(q*5.2+vec2(-t,t*.7))-1.);
float f1=.9*pow(v,12.)+1.2*pow(v,30.)+.8*pow(v3,16.)+.5*pow(v4,20.);
vec3 haze=ramp(clamp(e*1.3-.1,0.,1.));
float fr=pow(1.-z,2.6);
float sh=.35+.65*smoothstep(-.35,.85,dot(n,normalize(vec3(-.5,.55,.6))));
vec3 core=mix(g*.3,haze*.3,.4+.6*smoothstep(.0,.8,z))*sh;
core*=1.-.75*fr;
core+=mix(ac,lt,.35+.4*f1)*f1*(.8+1.2*z);
core+=mix(ac,lt,.5)*exp(-pow(r/R*2.4,2.));
core+=ac*exp(-pow(r/R*1.2,2.))*.25;
float lon=atan(m.x,m.z)*6./6.2832,lat=asin(clamp(m.y,-1.,1.))*5./1.5708;
float gr=max((1.-smoothstep(.0,.05,abs(fract(lon)-.5)-.45)),
(1.-smoothstep(.0,.05,abs(fract(lat)-.5)-.45)));
core+=mt*gr*.1*smoothstep(.0,.5,z);
core+=mix(ac,lt,.4)*pow(fr,1.5);
core+=lt*(1.-smoothstep(.0,.05,abs(r-R*.995)))*.5*(.5+.5*n.y);
core+=lt*pow(max(dot(n,normalize(vec3(-.45,.6,.65))),0.),40.)*.35;
float edge=(1.-smoothstep(R-.008,R,r));
float halo=exp(-max(r-R,0.)*3.6)*(1.-edge);
vec3 col=g*(1.-.18*length(p0))+mix(ac,lt,.25)*halo*.6;
col+=(ringc(pp,R*1.2,.34,t*.5+.4,.9,.0,0.)
+ringc(pp,R*1.34,.2,-t*.4+2.2,-.7,2.,0.)
+ringc(pp,R*1.48,.5,t*.3+4.,.55,4.,0.))*(1.-edge);
col=mix(col,core,edge);
col+=ringc(pp,R*1.2,.34,t*.5+.4,.9,.0,1.)
+ringc(pp,R*1.34,.2,-t*.4+2.2,-.7,2.,1.)
+ringc(pp,R*1.48,.5,t*.3+4.,.55,4.,1.);
col=1.-exp(-col*1.1);
col=pow(col,vec3(1.12));
float D=min(R*1.7,ar.x-.07),ang=atan(pp.y,pp.x);
float k=ang/6.2832*96.,ti=floor(k);
float mj=1.-step(.5,mod(ti,8.));
float nz=vn(vec2(ti*.45,u_time*1.1));
float tk=(1.-smoothstep(.1,.2,abs(fract(k)-.5)))
*step(D-.014-.06*nz*nz-.012*mj,r)*step(r,D);
float lit=exp(-mod(u_time*.5-ang,6.2832)*1.1);
col+=mix(mt*.5,ac*1.3,min(lit+nz*nz,1.))*(tk*(.5+.5*mj)
+(1.-smoothstep(.001,.004,abs(r-D)))*.35);
vec2 b=abs(p0)-ar+.07;
col+=mt*.7*max((1.-smoothstep(.002,.005,abs(b.y)))*step(-.12,b.x)
*step(b.x,.005),(1.-smoothstep(.002,.005,abs(b.x)))*step(-.12,b.y)
*step(b.y,.005));
float hy=max(c.y-D-.17,-ar.y+.14);
col+=mix(lt,ac,.35)*hud(p0-vec2(0.,hy))*.85;
vec2 rq2=p0-vec2(0.,hy-.09);
float rk=floor(rq2.x/.014+.5);
float rl=step(abs(rk),20.)*(1.-smoothstep(.0012,.003,abs(rq2.x-rk*.014)))
*step(abs(rq2.y+.005*step(.5,mod(rk,5.))),.012+.012*(1.-step(.5,
mod(rk,5.))));
float notch=(1.-smoothstep(.003,.01,abs(rq2.x-(fract(u_time*.1)*2.-1.)*.28)))
*step(abs(rq2.y),.03);
col+=mt*.55*rl+ac*1.4*notch;
col+=(h(gl_FragCoord.xy+t)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;n();var dr=`${T}
vec2 bend(float z){float f=1.-exp(-z*.3);
return vec2(.6*sin(z*.21+u_time*.2),.3*sin(z*.16+u_time*.15+1.))*f;}
float cm(float th,float zw){
float ts=abs(th)<1.5708?th:th-sign(th)*3.14159;
float zf=fract(zw/2.7);
vec2 q=vec2((ts+.65)/1.3-.5,zf-.5)*vec2(2.73,2.7);
return max(rb(q,vec2(1.365,1.05),.2),(abs(ts)-.65)*2.1);}
vec4 card(float th,float zw){
float side=abs(th)<1.5708?1.:0.;
float ts=side>.5?th:th-sign(th)*3.14159;
float a=(ts+.65)/1.3;
float P=2.7;
float zi=floor(zw/P),zf=fract(zw/P);
vec2 q=vec2((a-.5)*2.73,(zf-.5)*P);
float m=rb(q,vec2(1.365,1.05),.2);
float al=(1.-smoothstep(-.012,.012,m))*step(abs(ts),.65);
float id=zi*2.+side;
vec2 uv=vec2(clamp((q.y/2.1)+.5,0.,1.),clamp(side>.5?a:1.-a,0.,1.));
vec3 c=face(uv,id);
float edge=smoothstep(.0,.09,-m);
c*=.9+.1*edge;
c=mix(c*1.04,c,smoothstep(.2,.9,uv.y));
c+=vec3(1.)*(1.-smoothstep(.0,.02,abs(m+.012)))*.07;
float sp=fract(u_time*.2+h1(id)*3.)*2.6-.8;
c+=vec3(1.,.97,.9)*(1.-smoothstep(.0,.16,abs(uv.x*.9+uv.y*.5-sp)))*.16*al;
c=mix(vec3(lum(c)),c,1.14);
c=(c-.5)*1.06+.5;
return vec4(c,al);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p+=(u_mouse-.5)*vec2(.4,.3);
vec3 rd=normalize(vec3(p,1.75));
float R=2.0;
vec2 xy=rd.xy;
float aa=dot(xy,xy);
float t=R/sqrt(aa);
for(int i=0;i<4;i++){vec2 b=bend(rd.z*t);
float bb=-2.*dot(xy,b);
float cc=dot(b,b)-R*R;
t=(-bb+sqrt(max(bb*bb-4.*aa*cc,0.)))/(2.*aa);}
vec2 hv=xy*t-bend(rd.z*t);
float th=atan(hv.y,hv.x);
float zw=rd.z*t+u_time*1.1+u_scroll*2.7;
float dk=step(lum(u_c[0]),.5);
vec3 gnd=u_c[0];
float far=exp(-(t-2.)*.07);
float rad=length(p);
float sm=smoothstep(.8,1.9,rad)*.04;
vec4 s0=card(th,zw);
vec4 s1=card(th,zw-sm*.55);
vec4 s2=card(th,zw+sm*.55);
vec4 cd=vec4((s0.rgb*s0.a+s1.rgb*s1.a+s2.rgb*s2.a)
/max(s0.a+s1.a+s2.a,.001),(s0.a+s1.a+s2.a)/3.);
float mm=cm(th,zw);
float shd=(1.-smoothstep(.0,.55,mm))*(1.-cd.a)*.2*clamp(far*1.4,0.,1.);
vec3 col=mix(gnd*(1.-shd*(.6+.4*dk)),cd.rgb,cd.a*clamp(far*1.25,0.,1.));
vec3 haze=mix(gnd,vec3(1.),.55*(1.-dk)+.12*dk);
col=mix(col,haze,exp(-rad*3.2)*.18*(1.-far*cd.a*.6));
float vg=smoothstep(.9,2.2,rad);
col=mix(col,gnd*(1.-.12*(1.-dk)),vg*.5);
col+=(h(gl_FragCoord.xy)-.5)*.014;
gl_FragColor=vec4(col,1.);}`;n();var gr=`void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p.x+=(u_mouse.x-.5)*.25*p.y;
vec3 col=u_c[0]*(.9+.3*(1.-smoothstep(0.,1.4,length(p-vec2(0.,.2)))));
float fl=-.68;
float live=smoothstep(fl-.01,fl+.01,p.y);
for(int i=0;i<20;i++){float k=float(i);
float x0=(h1(k)*2.-1.)*2.2;
float sl=(h1(k+9.)-.5)*1.3;
float bx=x0+sl*(1.-p.y)*.9;
float d=abs(p.x-bx);
float ph=fract(u_time*(.07+.09*h1(k+3.))+h1(k+5.)+u_scroll*.1);
float py=1.-2.*ph*1.4+.2;
float pulse=exp(-pow((p.y-py)*2.4,2.));
float core=exp(-d*d*2600.)*(.18+1.5*pulse);
float halo=exp(-d*d*120.)*(.03+.22*pulse);
col+=pal(k+1.)*(core+halo)*live;}
col+=pal(1.)*exp(-abs(p.y-fl)*16.)*.45;
col+=mix(pal(2.),vec3(1.),.5)*exp(-abs(p.y-fl)*70.)*.7;
col*=1.-.5*smoothstep(.9,2.2,length(p));
col=1.-exp(-col*1.3);
col+=(h(gl_FragCoord.xy)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;n();var hr=`${T}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float a=-.72;mat2 R=mat2(cos(a),-sin(a),sin(a),cos(a));
vec2 q=R*(p+vec2(.0,.25))*1.05;q.y*=1.85;
float cw=.66,ch=.98;
float ci=floor(q.x/cw),fx=fract(q.x/cw);
float dir=mod(ci,2.)<.5?1.:-1.;
float y=q.y+dir*(u_time*.32+u_scroll*.5)+h1(ci)*4.;
float ri=floor(y/ch),fy=fract(y/ch);
vec2 lp=(vec2(fx,fy)-.5)*vec2(cw,ch);
float mk=(1.-smoothstep(-.01,.01,rb(lp,vec2(cw,ch)*.43,.06)));
vec2 uv=(vec2(fx,fy)-.5)/.86+.5;
vec3 f=face(uv,ri*3.+ci);
f*=.78+.3*fy;
float sh=(1.-smoothstep(-.04,.08,rb(lp-vec2(.03,-.05),vec2(cw,ch)*.43,.06)));
vec3 g=u_c[0]*mix(.5,1.,smoothstep(-1.6,.8,p.y));
vec3 col=g*(1.-.5*sh)+f*0.;
col=mix(col,f,mk);
float fog=smoothstep(-1.5,-.1,p.y)*.6+.4;
col=mix(g,col,clamp(fog,0.,1.));
col*=1.-.4*smoothstep(.8,1.9,length(p));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,vr=`${T}
vec4 card(vec2 p,float pos,float id){
float ab=abs(pos);
float sc=mix(1.,.66,smoothstep(0.,1.5,ab));
vec2 c=vec2(pos*.5*(1.-.12*smoothstep(0.,1.,ab)),0.);
vec2 hs=vec2(.26,.38)*sc;
vec2 q=p-c;
float mk=(1.-smoothstep(-.006,.006,rb(q,hs,.05*sc)));
vec3 f=face(q/(hs*2.)+.5,id);
f*=1.-.32*smoothstep(0.,1.6,ab);
float sh=(1.-smoothstep(-.03,.14,rb(q-vec2(.02,-.05),hs,.05*sc)))*.35;
return vec4(f,mk)+vec4(0.,0.,0.,0.)*sh+vec4(0.,0.,0.,0.);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
vec3 col=mix(u_c[0]*1.03,u_c[0]*.88,smoothstep(.2,1.8,length(p*vec2(.6,1.))));
float s=u_time*.32+u_scroll+(u_mouse.x-.5)*.0;
float base=floor(s);float fe=smoothstep(.15,.85,s-base);
for(int i=0;i<5;i++){float a=4.-float(i);
float sh1=(1.-smoothstep(-.05,.2,
rb(p-vec2((a-fe)*.5,-.04),vec2(.26,.38)*.7,.05)));
vec4 c1=card(p,a-fe,base+a);
col*=1.-.25*sh1*step(.5,a);col=mix(col,c1.rgb,c1.a);
if(a>.5){vec4 c2=card(p,-a-fe,base-a);col=mix(col,c2.rgb,c2.a);}}
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;n();var br=`vec3 ground(vec2 p){return mix(u_c[0]*1.03,u_c[0]*.88,
smoothstep(.0,1.6,length(p)));}`,xr=`${T}${br}
vec2 plane(vec2 p,float ax,float ay,float z){
vec3 ro=vec3(0.,0.,3.4),rd=normalize(vec3(p,-2.4));
float cy=cos(ay),sy=sin(ay),cx=cos(ax),sx=sin(ax);
ro=vec3(ro.x*cy+ro.z*sy,ro.y,-ro.x*sy+ro.z*cy);
rd=vec3(rd.x*cy+rd.z*sy,rd.y,-rd.x*sy+rd.z*cy);
ro=vec3(ro.x,ro.y*cx-ro.z*sx,ro.y*sx+ro.z*cx);
rd=vec3(rd.x,rd.y*cx-rd.z*sx,rd.y*sx+rd.z*cx);
float t=(z-ro.z)/rd.z;return (ro+rd*t).xy;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y)*.8;
vec2 m=(u_mouse-.5)*2.;
float ax=-m.y*.32+.05*sin(u_time*.7),ay=m.x*.42+.08*sin(u_time*.5);
vec3 col=ground(p);
vec2 sp=plane(p+vec2(.05,.08),ax,ay,-.25);
col*=1.-.28*(1.-smoothstep(-.2,.12,rb(sp,vec2(.6,.84),.12)));
vec2 q=plane(p,ax,ay,0.);
vec2 hs=vec2(.62,.88);
float mk=(1.-smoothstep(-.006,.006,rb(q,hs,.09)));
vec2 uv=q/(hs*2.)+.5;
vec3 f=face(uv,floor(u_scroll)+3.);
float gl=exp(-length(uv-(u_mouse*.6+.2))*3.2);
f+=vec3(1.)*gl*.28;
f*=.85+.2*(1.-smoothstep(0.,1.,uv.y));
col=mix(col,f,mk);
vec2 c=plane(p,ax,ay,.3);
float chip=rb(c-vec2(.32,-.5),vec2(.3,.1),.1);
vec3 cc=mix(vec3(.97),pal(1.),.08);
col=mix(col,col*.78,(1.-smoothstep(-.02,.1,chip-.04))*.5);
col=mix(col,cc,(1.-smoothstep(-.006,.006,chip)));
float bar=rb(c-vec2(.2,-.5),vec2(.11,.016),.016);
col=mix(col,pal(1.),(1.-smoothstep(-.004,.004,bar)));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,yr=`${T}${br}
vec3 drawCard(vec2 p,vec2 c,float rot,float id,vec2 m,out float mk){
vec2 q=p-c;float cr=cos(rot),sr=sin(rot);
q=vec2(q.x*cr+q.y*sr,-q.x*sr+q.y*cr);
vec2 hs=vec2(.5,.7);
vec2 uv=q/(hs*2.)+.5;
vec2 d=uv-m;float r=length(d*vec2(.9,1.2));
float w=sin(r*20.-u_time*5.)*exp(-r*3.6)*.018
+.006*sin(uv.y*7.+u_time*1.3);
uv+=normalize(d+.0001)*w;
q+=normalize(d+.0001)*w*.7;
mk=(1.-smoothstep(-.006,.006,rb(q,hs,.08)));
vec3 f=face(uv,id);
f+=vec3(1.)*exp(-length(d)*4.)*.2;
f*=1.+w*7.;
return f;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec2 m=u_mouse;
vec3 col=ground(p);
float mk;
vec2 sh=vec2(.04,-.06);
vec3 f=drawCard(p,vec2(-.62,.04),.2,floor(u_scroll)+1.,vec2(.5),mk);
col=mix(col,f*.9,mk);
f=drawCard(p,vec2(.62,-.02),-.18,floor(u_scroll)+4.,vec2(.5),mk);
col=mix(col,f*.9,mk);
vec2 c=(m-.5)*.28;
float mk0;vec3 f0=drawCard(p-vec2(0.,.0),c,(m.x-.5)*.1,
floor(u_scroll)+2.,m,mk0);
float shadow=(1.-smoothstep(-.1,.2,rb(p-c-sh,vec2(.5,.7),.1)));
col*=1.-.3*shadow*(1.-mk0);
col=mix(col,f0,mk0);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;n();var wr=`${T}
const int N=20;
vec4 hx(vec3 ro,vec3 rd,out float zt){
float best=1e9;vec4 res=vec4(0.);zt=0.;
float s=u_time*.42+u_scroll;float fs=fract(s);float base=floor(s);
for(int i=0;i<N;i++){
float k=float(i)-fs;float id=base+float(i);
float a=k*.56;float R=1.1+.07*sin(id*2.3);
float y=(k-float(N)*.5)*.19;
vec3 c=vec3(R*cos(a),y,R*sin(a));
vec3 n=vec3(cos(a),0.,sin(a));
float roll=.32*sin(id*3.1)+.1*sin(u_time*.7+id);
vec3 rt=vec3(-sin(a),0.,cos(a));
vec3 up=vec3(0.,1.,0.);
vec3 rt2=rt*cos(roll)+up*sin(roll);
vec3 up2=-rt*sin(roll)+up*cos(roll);
float dn=dot(rd,n);
if(abs(dn)<.14)continue;
float t=dot(c-ro,n)/dn;
if(t<.1||t>=best)continue;
vec3 q=ro+rd*t-c;
float w=.3+.05*h1(id*1.7),hh=.395+.04*h1(id*2.9);
vec2 cu=vec2(dot(q,rt2)/w,dot(q,up2)/hh);
cu.y+=.07*cu.x*cu.x;
vec2 d=abs(cu*vec2(w,hh))-vec2(w,hh)+.03;
float sdf=length(max(d,0.))+min(max(d.x,d.y),0.)-.03;
if(sdf>.0015)continue;
float front=step(0.,-dn);
vec2 uv=cu*.5+.5;
if(front<.5)uv.x=1.-uv.x;
vec3 col=face(uv,id);
float lit=.78+.3*dot(n,normalize(vec3(-.4,.6,-.7)));
col*=lit;
col+=vec3(1.)*pow(max(1.-abs(cu.x+cu.y*.6-1.3*sin(u_time*.5+id)),0.),6.)*.07;
float edge=(1.-smoothstep(-.003,.0015,sdf));
float rim=(1.-smoothstep(.0,.014,abs(sdf+.004)));
col+=mix(pal(1.),vec3(1.),.6)*rim*.18;
col=mix(col,u_c[0]*.9,(1.-front)*.45);
res=vec4(col,edge);best=t;zt=t;}
return res;}
vec3 hground(vec2 p){
vec3 g=u_c[0];
return mix(g*1.02,g*.9,smoothstep(.1,1.9,length(p*vec2(.7,.9))));}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,0.,-4.6);
vec3 rd=normalize(vec3(p*.74,2.2));
float ry=.2*sin(u_time*.15)+(u_mouse.x-.5)*.5;
float rx=-.28+(u_mouse.y-.5)*.3;
float rz=.62;
mat2 Rz=mat2(cos(rz),-sin(rz),sin(rz),cos(rz));
mat2 Rx=mat2(cos(rx),-sin(rx),sin(rx),cos(rx));
mat2 Ry=mat2(cos(ry),-sin(ry),sin(ry),cos(ry));
ro.xy=Rz*ro.xy;rd.xy=Rz*rd.xy;
ro.yz=Rx*ro.yz;rd.yz=Rx*rd.yz;
ro.xz=Ry*ro.xz;rd.xz=Ry*rd.xz;
float zt;vec4 s=hx(ro,rd,zt);
vec3 g=hground(p);
float fog=smoothstep(4.2,7.4,zt);
vec3 col=mix(g,mix(s.rgb,g,fog*.65),s.a);
float fade=(1.-smoothstep(1.0,2.2,abs(p.y+p.x*.6)*.6));
col=mix(g,col,.35+.65*fade+.0*s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;n();var _r=`float sd(vec3 p){
float t=u_time*.4;
p.xy=mat2(.92,-.39,.39,.92)*p.xy;
float an=atan(p.z,p.x);
vec2 q=vec2(length(p.xz)-.98,p.y);
float a=an*2.+t*1.3+.7*sin(t*.8);
q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
float d=(length(q/vec2(.5,.19))-1.)*.19;
return d*.55;}
vec3 nrm(vec3 p){vec2 e=vec2(.003,-.003);
return normalize(e.xyy*sd(p+e.xyy)+e.yyx*sd(p+e.yyx)
+e.yxy*sd(p+e.yxy)+e.xxx*sd(p+e.xxx));}
float shadow(vec3 ro,vec3 rd){float r=1.,tt=.05;
for(int i=0;i<16;i++){float d=sd(ro+rd*tt);
r=min(r,6.*d/tt);tt+=clamp(d,.04,.3);if(tt>3.)break;}
return clamp(r,0.,1.);}
vec3 envS(vec3 d){
float y=d.y;float az=atan(d.x,d.z);
vec3 s=mix(u_c[3]*.35,vec3(.01),smoothstep(-.9,.1,y));
s=mix(s,u_c[3]*.12,smoothstep(.1,.9,y));
float b1=(1.-smoothstep(.0,.3,abs(sin(az*1.5+u_time*.25))))
*smoothstep(-.05,.25,y)*(1.-smoothstep(.5,.85,y));
s+=mix(vec3(1.),u_c[2],.35)*b1*2.4;
s+=vec3(1.)*(1.-smoothstep(.0,.12,abs(y+.45)))*.9;
s+=mix(u_c[2],vec3(1.),.5)*smoothstep(.78,.95,y)*3.;
return s;}
vec3 px(vec2 fc){
vec2 p=(fc*2.-u_res)/min(u_res.x,u_res.y);
vec3 ro=vec3(0.,.15,4.3),rd=normalize(vec3(p,-2.5));
float ay=(u_mouse.x-.5)*1.3+u_time*.2,ax=-.2+(u_mouse.y-.5)*.5;
mat2 ry=mat2(cos(ay),-sin(ay),sin(ay),cos(ay));
mat2 rx=mat2(cos(ax),-sin(ax),sin(ax),cos(ax));
ro.xz=ry*ro.xz;rd.xz=ry*rd.xz;ro.yz=rx*ro.yz;rd.yz=rx*rd.yz;
float tt=0.,md=9.,hit=0.;vec3 q=ro,qm=ro;
for(int i=0;i<96;i++){q=ro+rd*tt;float d=sd(q);if(d<md){md=d;qm=q;}
if(d<.0015){hit=1.;break;}tt+=d;if(tt>9.)break;}
float cov=hit>.5?1.:(1.-smoothstep(.0,.012,md));
if(cov>.0&&hit<.5)q=qm;
hit=cov>.01?1.:0.;
vec3 g0=u_c[0];
float vg=length(p*vec2(.62,.8));
vec3 bg=mix(g0*.42+u_c[1]*.02,g0*.12,smoothstep(.0,1.7,vg));
bg+=u_c[3]*.05*exp(-vg*vg*1.1);
vec2 fp=p-vec2(0.,-.92);
bg*=1.-.55*exp(-dot(fp*vec2(.85,2.7),fp*vec2(.85,2.7))*1.6);
vec3 col=bg;
if(hit>.5){
vec3 n=nrm(q);vec3 v=-rd;
vec3 RIM=normalize(vec3(.6,.25,-.65));
RIM.xz=ry*RIM.xz;RIM.yz=rx*RIM.yz;
vec3 L=normalize(vec3(-.55,.75,.5));
L.xz=ry*L.xz;L.yz=rx*L.yz;
float nl=dot(n,L);
float wrap=clamp((nl+.55)/1.55,0.,1.);
float sh=shadow(q+n*.02,L);
float dif=wrap*wrap*(.35+.65*sh);
vec3 body=u_c[1];vec3 lit=u_c[2];
vec3 dark=body*.07;
vec3 c=mix(dark,body,smoothstep(.12,.8,dif));
c=mix(c,lit,smoothstep(.45,1.,dif)*.75);
float bn=clamp(.5-.5*n.y,0.,1.);
c+=body*bn*bn*.3;
float nv=max(dot(n,v),0.);
float fr=pow(1.-nv,2.6);
c+=u_c[3]*fr*(.15+.7*smoothstep(-.3,.8,dot(n,RIM)));
float band=sin(q.y*9.+atan(q.z,q.x)*2.+u_time*.5);
float cc=pow(max(dot(reflect(-v,n),L),0.),60.)*1.1
+pow(max(dot(reflect(-v,n),RIM),0.),24.)*.25;
c+=mix(u_c[4],vec3(1.),.5)*cc*(.6+.4*band)*(.4+.6*sh);
c=mix(c*.12,envS(reflect(-v,n))*mix(body,lit,.22)*1.6,.78);
float sss=pow(clamp(1.-nl,0.,1.),2.)*(1.-fr)*.18;
c+=lit*sss*(1.-sh*.5);
c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);
col=mix(bg,c,cov);
}else{
}
return col;}
void main(){
vec2 fc=gl_FragCoord.xy;
vec3 col=(px(fc+vec2(.375,.125))+px(fc-vec2(.375,.125))
+px(fc+vec2(-.125,.375))+px(fc+vec2(.125,-.375))
+px(fc+vec2(.0,.0))*2.)*.1667;
col=pow(col,vec3(.94));
col+=(h(fc+u_time)-.5)*.018;
gl_FragColor=vec4(col,1.);}`;n();var kr=`const float HB=.55;
float arch(vec2 p,float w){
vec2 q=vec2(abs(p.x)+w,max(p.y,0.));
return max(length(q)-2.*w,-(p.y+HB));}
float wedge(vec2 p,vec2 o,float a,float hw,float fall){
vec2 v=p-o;vec2 d=vec2(cos(a),sin(a));
float al=dot(v,d),ac=dot(v,vec2(-d.y,d.x));
float k=abs(ac)/max(al,.001);
return (1.-smoothstep(hw-.012,hw+.012,k))*smoothstep(.0,.25,al)
*exp(-al*fall);}
vec3 beams(vec2 p,float T,float sw){
vec2 o=vec2(-1.9,1.5);
float a=-.62+.36*sin(T*.45)+sw;
float e=.014;
vec3 warm=mix(u_c[2],u_c[4],.12);
vec3 cool=mix(u_c[3],u_c[4],.2);
vec3 b=vec3(wedge(p,o,a+e,.1,.5),wedge(p,o,a,.1,.5),
wedge(p,o,a-e,.1,.5))*vec3(1.,1.,1.);
vec3 c=warm*b.g*1.5+u_c[3]*vec3(b.b-b.g,0.,0.)*.0;
c.r+=warm.r*(b.r-b.g)*.9;
c.b+=cool.b*(b.b-b.g)*.9+cool.b*b.b*.2;
c.g+=cool.g*(b.b-b.g)*.5;
float a2=a+.5+.12*sin(T*.7);
c+=cool*wedge(p,vec2(2.1,1.2),a2+3.14159-.9+.25*sin(T*.3),.09,.38)*.7;
return c;}
vec3 scene(vec2 p,float T,float sw){
vec3 col=vec3(0.);
vec2 dl=vec2(.06+.07*sin(T*.5),0.);
float px=2.4/min(u_res.x,u_res.y);
float W[3];W[0]=.46;W[1]=.335;W[2]=.21;
float bw=.085;
float pulse=.7+.3*sin(T*1.3);
vec3 lit=beams(p,T,sw)*(.75+.5*fbm(p*2.4+T*.07));
vec3 L3=normalize(vec3(-1.,.8,.7));
col+=lit*.05;
float lum1=lum(lit);
for(int i=0;i<3;i++){
float wo=W[i],wi=wo-bw;
vec2 po=p-dl*float(i);
float dO=arch(po,wo),dI=arch(po,wi);
float band=max(dO,-dI);
float inside=(1.-smoothstep(-px,px,band));
float depth=clamp(-dO/bw,0.,1.);
vec2 g=vec2(arch(po+vec2(.004,0.),wo)-arch(po-vec2(.004,0.),wo),
arch(po+vec2(0.,.004),wo)-arch(po-vec2(0.,.004),wo));
vec2 n=normalize(g+1e-4);
float tb=1.-2.*depth;
vec3 n3=normalize(vec3(n*tb,sqrt(max(1.-tb*tb,.02))));
float dif=.35+.65*max(dot(n3,L3),0.);
float spc=pow(max(dot(n3,normalize(L3+vec3(0.,0.,1.))),0.),28.);
vec3 bent=beams(p+n*(.5-depth)*.09,T,sw);
float fi=float(i)/2.;
vec3 tint=mix(u_c[3],u_c[2],.15+.8*fi);
vec3 gl=u_c[0]*.4+tint*.035*(.4+depth)+u_c[3]*.02*(1.-depth);
float edge=exp(-depth*22.)+exp(-(1.-depth)*22.)*.7;
gl+=bent*(.3+1.3*edge)*(.6+.4*depth)*dif;
gl+=mix(u_c[2],u_c[4],.5)*spc*lum(lit+bent)*1.4;
gl+=u_c[3]*.05*max(-dot(n3,L3),0.)*(1.-edge);
gl+=bent*bent*.9*(1.-depth*.6);
float spill=exp(-length(p-vec2(.1,-.05))*3.2)*(.25+.5*pulse);
gl+=mix(u_c[2],u_c[4],.2)*spill*(.25+edge*.9)*(.3+.9*fi);
col=mix(col,gl,inside);
float rim=exp(-abs(dO)*170.)+exp(-abs(dI)*170.);
col+=mix(u_c[3],u_c[4],clamp(lum1*2.,0.,1.))*rim*(.14+1.7*lum(bent));
col+=lit*exp(-max(dO,0.)*9.)*(1.-inside)*.28;
}
vec2 pc=p-dl*3.;
vec2 gp=p*15.+vec2(T*.3,T*.14);vec2 gc=floor(gp);
float hh=h(gc);
float mote=(1.-smoothstep(.0,.07,length(fract(gp)-.5+(vec2(h(gc+7.),
h(gc+3.))-.5)*.6)))*step(.7,hh)*(.5+.5*sin(T*2.+hh*40.));
col+=mix(u_c[2],u_c[4],.5)*mote*lum(lit)*1.6;
float dC=arch(pc,.085);
float core=(1.-smoothstep(-px,px,dC));
float cg=.3+.7*(1.-smoothstep(-.5,.45,pc.y));
col=mix(col,mix(u_c[2],u_c[4],.5*cg)*cg*(1.+.4*pulse)+lit*.5,core);
col+=mix(u_c[2],u_c[4],.3)*exp(-max(dC,0.)*10.)*(.22+.12*pulse);
return col;}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p*=1.18;p.y-=.0;
float T=u_time*1.05;p.y+=.1;
float sw=(u_mouse.x-.5)*.5;
vec3 col=scene(p,T,sw);
if(p.y<-HB){
vec2 r=vec2(p.x,-2.*HB-p.y);
float f=exp((p.y+HB)*4.2);
col=scene(r,T,sw)*f*.42;
col+=mix(u_c[2],u_c[3],.5)*exp(-abs(p.y+HB)*90.)*.06
*(.3+lum(col)*3.)*(1.-smoothstep(.2,1.1,abs(p.x)));}
else{col+=mix(u_c[3],u_c[2],.5)*exp(-abs(p.y+HB)*120.)*.07
*(1.-smoothstep(.0,.7,abs(p.x)));}
col+=u_c[0]*.3;
col+=u_c[2]*.07*exp(-length(p-vec2(.55,.25))*1.4)
+u_c[3]*.07*exp(-length(p-vec2(-.6,-.2))*1.4);
col+=u_c[2]*.05*exp(-length(p-vec2(0.,.1))*1.8);
col=1.-exp(-col*1.35);
col*=1.-.35*smoothstep(.6,1.9,length(p));
col+=(h(gl_FragCoord.xy+u_time)-.5)*.012;
gl_FragColor=vec4(max(col,0.),1.);}`;n();var Sr=`float sdStar(vec2 p){
float a=length(p/vec2(.54,.24))-1.;
float b=length(p/vec2(.24,.54))-1.;
float k=.22;
float hh=clamp(.5+.5*(b-a)/k,0.,1.);
return (mix(b,a,hh)-k*hh*(1.-hh))*.22;}
float sdFrame(vec2 p){
vec2 q=mat2(.7071,-.7071,.7071,.7071)*p;
vec2 d=abs(q)-vec2(.58)+.22;
return length(max(d,0.))+min(max(d.x,d.y),0.)-.22;}
float slab(vec2 p){return max(sdFrame(p),-sdStar(p));}
float fb3(vec2 p){float a=.5,s=0.;
for(int i=0;i<3;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}
return s;}
float silk(vec2 q,float T){
vec2 w=vec2(fb3(q*1.2+vec2(T*.1,0.)),fb3(q*1.2+vec2(5.2,T*.09)));
return fb3(q*.9+w*2.4+vec2(0.,-T*.07));}
vec3 glass(vec2 q,float T,float spread,float glint,float lit){
float f0=silk(q,T);
float f1=silk(q*(1.+spread),T);
float f2=silk(q*(1.+spread*2.),T);
vec3 f=vec3(f0,f1,f2);
vec3 band=pow(vec3(.5)+.5*cos(f*vec3(15.)+q.y*.5),vec3(7.));
vec3 haze=smoothstep(vec3(.3),vec3(.75),f);
vec3 deep=mix(u_c[0],u_c[1],.85);
vec3 fine=pow(vec3(.5)+.5*cos(f*vec3(52.)+q.x*2.),vec3(26.));
vec3 c=deep*(.45+2.3*haze);
c+=mix(u_c[3],u_c[4],.5)*fine*haze*.5;
c+=u_c[2]*lit*haze*.55;
c+=u_c[3]*haze*haze*.55;
c+=u_c[2]*band*(.9+haze*1.4);
c+=u_c[4]*pow(band,vec3(2.))*haze*.7;
c+=u_c[2]*glint*.5;
return c;}
vec2 gradOf(vec2 p){vec2 e=vec2(.004,0.);
return vec2(slab(p+e.xy)-slab(p-e.xy),slab(p+e.yx)-slab(p-e.yx))/.008;}
vec3 scene(vec2 p,vec2 lean,float T){
float fr=sdFrame(p),hole=sdStar(p);
float d=max(fr,-hole);
vec2 g=gradOf(p);
float edge=smoothstep(.0,.055,-d);
float bev=1.-edge;
vec2 q=mat2(.7071,-.7071,.7071,.7071)*(p+g*bev*bev*.08+lean*.15)*vec2(1.4,4.);
float rim=pow(bev,3.);
float glint=smoothstep(.85,1.,dot(normalize(g+.0001),
normalize(vec2(-.55+lean.x+.3*sin(T*.3),.8+lean.y))))*pow(bev,1.6);
vec2 cp=lean*.5+vec2(.05*sin(T*.4),.04*cos(T*.33));
float wf=fract(T*.37);
vec3 gc=glass(q,T,.012+.03*bev,glint,exp(-length(p-cp)*1.6));
float sw=dot(p,normalize(vec2(1.,.55)))-(fract(T*.24)*3.4-1.7);
gc+=mix(u_c[3],u_c[4],.5)*(1.-smoothstep(.0,.09,abs(sw)))*.4*edge;
gc+=mix(u_c[2],u_c[4],.3)*exp(-pow((length(p-cp)-wf*1.5)*13.,2.))*(1.-wf)*.28;
gc*=.7+.45*edge;
gc+=u_c[3]*rim*.5+u_c[4]*pow(bev,9.)*.45;
vec2 rp=p-cp;
float hr=length(rp);
float pulse=.82+.18*sin(T*2.2);
vec3 core=u_c[2]*exp(-hr*2.4)*.55+u_c[4]*exp(-hr*7.)*.9*pulse
+u_c[4]*exp(-hr*24.)*1.3;
float ln=2.4-.5*pulse;
core+=mix(u_c[2],u_c[4],.5)*(exp(-abs(rp.y)*34.-abs(rp.x)*ln)
+exp(-abs(rp.x)*34.-abs(rp.y)*ln))*.5;
float wv=exp(-pow((hr-wf*1.5)*8.,2.))*(1.-wf);
core+=mix(u_c[2],u_c[4],.4)*wv*.6;
vec3 hv=u_c[0]*.5+core;
vec2 dp=p-cp*.25;
float fl=fract(T*.32);
for(int i=0;i<6;i++){float k=pow(.62,float(i)-fl+1.);
float sd=abs(sdStar(dp/k))*k;
float fade=smoothstep(.0,.5,k)*(1.-smoothstep(.7,1.6,k))*(.35+.65*k);
vec3 lc=mix(u_c[2],u_c[3],clamp(float(i)*.2+.15,0.,1.));
hv+=lc*(1.-smoothstep(.0,.012*k+.004,sd))*fade*.9
+lc*exp(-sd*28./k)*fade*.07;}
hv*=.3+.7*smoothstep(.0,.14,-hole);
vec3 col=u_c[0]*(.75-.4*length(p));
col+=mix(u_c[2],u_c[3],.3)*exp(-max(d,0.)*5.5)*.2*step(0.,fr);
col=mix(col,hv,(1.-smoothstep(-.003,.003,hole))*step(fr,0.));
col=mix(col,gc,(1.-smoothstep(-.003,.003,d)));
col+=u_c[2]*exp(-abs(d)*44.)*.16+u_c[4]*(1.-smoothstep(.0,.005,abs(d)))*.5;
return col;}
vec3 dialFx(vec2 b,float T){
float rr=length(b);
float tk=abs(fract(atan(b.y,b.x)*7.639)-.5);
float dial=(1.-smoothstep(.0,.006,abs(rr-1.05)));
vec3 c=u_c[3]*(dial*.16+(1.-smoothstep(.0,.1,tk))
*(1.-smoothstep(.0,.02,abs(rr-1.09)))*.3);
float ang=T*.6;
return c+u_c[4]*exp(-length(b-1.05*vec2(cos(ang),sin(ang)))*60.)*.9;}
vec3 motes(float T){
vec2 mc=floor(gl_FragCoord.xy/5.);
vec2 mf=fract(gl_FragCoord.xy/5.)-.5;
float m=step(.985,h(mc))*exp(-dot(mf,mf)*14.)
*(.4+.6*sin(T*1.6+h(mc+3.)*30.));
return mix(u_c[2],u_c[4],.5)*m*.7;}
vec3 pager(vec2 sp,float T){
float ex=max(u_res.x,u_res.y)/min(u_res.x,u_res.y);
float cyc=floor(mod(T*.5,3.));
float dots=0.;
for(int i=0;i<3;i++){float f=float(i);
float act=step(abs(f-cyc),.5);
vec2 dq=sp-vec2((f-1.)*.11,-(u_res.y>u_res.x?ex:1.)+.13);
float w=.012+.03*act;
float dd=length(max(abs(dq)-vec2(w,.0),0.))-.0045;
dots+=(1.-smoothstep(.0,.006,dd))*(.35+.65*act);}
return u_c[4]*dots*.8;}
void main(){
vec2 p0=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
float asp=u_res.y/u_res.x;
float T=u_time;
float Z=asp>1.2?1.12:1.2;
vec2 p=(p0-vec2(0.,asp>1.2?.12:.26))*Z;
float hz=asp>1.2?-.78:-.76;
vec2 lean=(u_mouse-.5)*.5;
float sw=.06*sin(T*.8);
mat2 rot=mat2(cos(sw),sin(sw),-sin(sw),cos(sw));
float bob=.03*sin(T*1.1);
vec2 b=rot*(p+vec2(0.,bob));
vec3 col;
if(p.y>hz){col=scene(b,lean,T);
col+=u_c[2]*exp(-(p.y-hz)*5.)*.07;}
else{vec2 m=vec2(p.x+.006*sin(p.y*34.+T*.8),2.*hz-p.y);
col=scene(rot*(m+vec2(0.,bob)),lean,T)*.62*exp(-(hz-p.y)*2.6);
col+=u_c[2]*.05*exp(-abs(p.x)*1.8)*exp(-(hz-p.y)*3.);
col+=u_c[2]*.1*exp(-abs(p.x)*1.6)*exp(-(hz-p.y)*4.);}
col+=mix(u_c[2],u_c[3],.4)*(1.-smoothstep(.0,.004,abs(p.y-hz)))*.35
*(1.-smoothstep(.0,1.1,abs(p.x)));
col+=dialFx(b,T)+motes(T)+pager(p0,T);
col=1.-exp(-col*1.05);
col=pow(col,vec3(1.04,1.08,1.14));
col+=(h(gl_FragCoord.xy+T)-.5)*.018;
gl_FragColor=vec4(col,1.);}`;var Er={orb:fr,blob:sr,glass:ir,gallery:ur,tunnel:dr,chroma:mr,film:pr,tilt:xr,beams:gr,marquee:hr,wobble:yr,carousel:vr,helix:wr,sculpt:_r,glow:kr,star:Sr,plate:cr};var mn=`void main(){vec2 uv=gl_FragCoord.xy/u_res;vec3 c=u_c[0];
for(int i=1;i<${6};i++){if(float(i)<u_n){float a=float(i)*2.1
+u_time*.15;vec2 q=vec2(.5+.4*cos(a),.5+.4*sin(a*.8));
c=mix(c,u_c[i],(1.-smoothstep(.0,.7,distance(uv,q))));}}
gl_FragColor=vec4(c,1.);}`,pn=`void main(){vec2 uv=gl_FragCoord.xy/u_res*3.;
float t=u_time*.08;float v=vn(uv+t)*.6+vn(uv*2.-t)*.4;
gl_FragColor=vec4(ramp(v),1.);}`,fn=`void main(){vec2 uv=gl_FragCoord.xy/u_res;
float v=uv.y*.7+vn(uv*2.+u_time*.05)*.3;
float g=h(gl_FragCoord.xy+floor(u_time*12.))-.5;
gl_FragColor=vec4(ramp(v)+g*.12,1.);}`,Ql={mesh:mn,noise:pn,grain:fn,...Er};n();n();n();n();n();var yu=["/opt/pw-browsers/chromium",c.CHROMIUM_PATH??""].filter(Boolean);n();n();n();n();n();function Rr(e,t,r){let o=e.createShader(t);if(!o)throw new Error("no shader object");if(e.shaderSource(o,r),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){let a=e.getShaderInfoLog(o)??"";throw e.deleteShader(o),new Error(`shader failed: ${a}`)}return o}function hn(e,t){let r=e.createProgram();if(!r)throw new Error("no program object");let o=[];try{if(o.push(Rr(e,e.VERTEX_SHADER,Gt)),o.push(Rr(e,e.FRAGMENT_SHADER,Ee(t.body))),o.forEach(a=>e.attachShader(r,a)),e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(r)??""}`);return r}catch(a){throw e.deleteProgram(r),a}finally{o.forEach(a=>e.deleteShader(a))}}function vn(e){let t=Array.from({length:5},(o,a)=>String(e[`colour${a}`])),r=new Float32Array(15);return Z(t).forEach((o,a)=>r.set(o,a*3)),r}var Cr=(e,t)=>e*t/12*Math.PI*2;function oe(e,t){let r=hn(e,t);e.useProgram(r);let o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let a=e.getAttribLocation(r,"p");e.enableVertexAttribArray(a),e.vertexAttribPointer(a,2,e.FLOAT,!1,0,0);let i=s=>e.getUniformLocation(r,s);return{draw(s,m){let u=e.canvas;e.viewport(0,0,u.width,u.height),e.uniform3fv(i("u_c"),vn(m)),e.uniform2f(i("u_res"),u.width,u.height),e.uniform1f(i("u_a"),Cr(s,Number(m.speed))),e.uniform1f(i("u_scale"),Number(m.scale)),e.uniform1f(i("u_i"),Number(m.intensity)),e.uniform1f(i("u_x"),Number(m[t.extra.key])),e.drawArrays(e.TRIANGLE_STRIP,0,4)},dispose(){e.getParameter(e.CURRENT_PROGRAM)===r&&e.useProgram(null),e.deleteBuffer(o),e.deleteProgram(r)}}}n();n();n();var Pe="#10151c",bn="#232b36",qr="#2b3fff",Pr="#7d8cff",Lr="#f7c948",Le="#f4f6f8",k=[Pe,qr,Pr,Lr,Le],R=[Pe,"#3a2f6b","#d9822b",Lr,Le],x=[Pe,bn,qr,Pr,Le];var Or=[{id:"dawn-sky",name:"Dawn sky",family:"sky",about:"Soft clouds drifting over a sunrise gradient.",colours:R,stillAt:3,extra:{key:"cloud",label:"Cloud cover",min:0,max:1,step:.05,default:.6},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(pow(1.-clamp(y,0.,1.),1.5)*.9);
float cl=fl(vec2(p.x*1.3,p.y*3.),vec2(1.3,0.));
cl=smoothstep(.62-u_x*.25,.85,cl)*(1.-y*.6);
c=mix(c,u_c[4],cl*.55*u_i);
float g=exp(-length(p-vec2(.45,-.55))*2.2);
return c+u_c[3]*g*.5*u_i;}`},{id:"stellar-sky",name:"Stellar sky",family:"sky",about:"Twinkling stars across a night band of gas.",colours:x,stillAt:2,extra:{key:"density",label:"Star density",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.12*(p.y*.5+.5));
vec2 g=p*(10.+u_x*10.);vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);vec2 o2=(vec2(hs(id+3.1),hs(id+7.7))-.5)*.6;
float tw=.5+.5*sin(u_a*floor(1.+r*3.)+r*TAU);
float s=(1.-smoothstep(.0,.1,length(f-o2)))*step(.8,r)*(.35+.65*tw);
vec2 q=rot(.5)*p;
float band=exp(-q.y*q.y*2.5)*fbm(q*3.+lp(.4));
c+=ramp(.7)*band*.6*u_i;
return c+u_c[4]*s*u_i;}`},{id:"mist-horizon",name:"Mist horizon",family:"sky",about:"Layered ridges fading into morning mist.",colours:k,stillAt:4,extra:{key:"mist",label:"Mist",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.82-.2*(p.y*.5+.5));
c=mix(c,u_c[3],exp(-length(p-vec2(.3,.1))*2.)*.5*u_i);
for(int i=0;i<5;i++){float f=float(i);
float h=.3-f*.2+.2*(vn(vec2(p.x*(1.2+f*.5)+f*9.,f*3.7)+lp(.5))-.5);
vec3 lc=mix(ramp(.55),u_c[0],f/4.);
float m=(1.-smoothstep(h-.012,h+.012,p.y));
c=mix(c,lc,m);
c=mix(c,u_c[4],exp(-abs(p.y-h)*5.)*.3*u_x*u_i*(1.-m*.6));}
return c;}`},{id:"arc-horizon",name:"Arc horizon",family:"sky",about:"A glowing planetary arc over a gridded plain.",colours:x,stillAt:3,extra:{key:"grid",label:"Grid lines",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
float d=length(p-vec2(0.,-1.6));
float R=1.55+.03*sin(u_a);
c+=u_c[2]*exp(-abs(d-R)*9.)*.9*u_i;
c+=u_c[3]*(1.-smoothstep(.0,.015,abs(d-R)))*.8;
c=mix(c,u_c[0],(1.-smoothstep(R-.02,R,d))*.92);
float hz=-.3;
if(p.y<hz){float z=1./(hz-p.y);
float gz=abs(fract(z*.9+u_a/TAU)-.5);
float gx=abs(fract(p.x*z*.5*u_x*.5+.5)-.5);
float ln=(1.-smoothstep(.0,.06,min(gz*.5,gx*(.55/z+.15))));
c=mix(u_c[0],u_c[1],.4)+u_c[2]*ln*exp(-z*.25)*u_i;}
return c;}`}];n();var zr=[{id:"curtain-aurora",name:"Curtain aurora",family:"aurora",about:"Three rippling curtains of light over a dark sky.",colours:x,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.2,max:2,step:.1,default:1},body:`vec3 shade(vec2 p){vec3 c=ramp(.05+.06*(p.y*.5+.5));
for(int i=0;i<3;i++){float f=float(i);
float w=(vn(vec2(p.x*1.1+f*4.,f)+lp(.55))-.5)*.9*u_x;
float yb=-.25+f*.18+w;
float a=smoothstep(yb-.03,yb,p.y)*exp(-(p.y-yb)*2.6);
float ray=.5+.5*vn(vec2(p.x*22.+f*9.,lp(.8).x*.5));
c+=ramp(.45+.2*f+.15*p.y)*a*ray*.75*u_i;}
return c;}`},{id:"veil-aurora",name:"Veil aurora",family:"aurora",about:"Six layers of thin glowing veil, deep and volumetric.",colours:k,stillAt:5,extra:{key:"depth",label:"Depth",min:.5,max:1.5,step:.05,default:1},body:`vec3 shade(vec2 p){vec3 acc=vec3(0.);
for(int k=0;k<6;k++){float z=float(k);
vec2 q=p*(1.+.12*z*u_x)+vec2(z*.17,0.);
float ph=q.x*1.3+z*1.1+1.6*vn(vec2(q.x*.9,z)+lp(.5));
float yy=q.y-.28*sin(ph)-.12*(z-2.5);
float ray=.4+.6*vn(vec2(q.x*14.+z*5.,lp(.9).y*.5+yy*1.5));
float b=(smoothstep(-.04,0.,yy)*exp(-max(yy,0.)*2.4)
+.3*exp(-abs(yy)*8.))*ray;
acc+=ramp(.3+z*.11)*b/(1.+z*.3);}
return u_c[0]+acc*.5*u_i;}`},{id:"dome-aurora",name:"Dome aurora",family:"aurora",about:"Rays and rings arching over the pole like a dome.",colours:x,stillAt:4,extra:{key:"rays",label:"Ray count",min:4,max:20,step:1,default:10},body:`vec3 shade(vec2 p){vec2 q=p-vec2(0.,-.9);
float r=length(q);float a=atan(q.x,q.y);
float P=floor(u_x+.5)*4.;
float rays=smoothstep(.3,.9,vp(vec2(a/TAU*P,r*2.)+lp(.6)*vec2(0.,1.),P));
float ring=.5+.5*sin(r*9.-u_a*2.+rays*3.);
float m=smoothstep(.15,.5,r)*(1.-smoothstep(1.1,1.8,r));
vec3 c=ramp(.06+.08*r);
c+=ramp(.4+.5*rays)*m*(.25+.75*ring)*(.25+rays)*1.2*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(r-1.1-.04*sin(u_a))))*.5*u_i;
return c;}`},{id:"barcode-curtain",name:"Barcode curtain",family:"aurora",about:"Vertical bars of light rising and falling in waves.",colours:k,stillAt:2,extra:{key:"bars",label:"Bar count",min:8,max:40,step:1,default:20},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
float g=p.x*u_x*.5;float id=floor(g);float f=fract(g);
float ph=hs(vec2(id,1.))*TAU;
float h=.55+.4*sin(u_a+ph)*sin(u_a*2.+id*.7);
float bar=(1.-smoothstep(.4,.5,abs(f-.5)));
float top=(1.-smoothstep(h-.02,h,p.y+.9-.9));
float y=p.y*.5+.5;
float body2=(1.-smoothstep(h-.4,h+.02,y));
c+=ramp(.2+.7*y+hs(vec2(id,2.))*.2)*bar*body2*u_i;
c+=u_c[4]*bar*(1.-smoothstep(.0,.03,abs(y-h)))*.8*u_i;
return c*(1.-.25*top*0.);}`}];n();var Dr=[{id:"caustic-lagoon",name:"Caustic lagoon",family:"water",about:"Sunlit caustic nets on a shallow lagoon floor.",colours:k,stillAt:3,extra:{key:"warp",label:"Warp",min:.3,max:1.2,step:.05,default:.7},body:`vec3 shade(vec2 p){vec2 q=p*2.6;float v=0.;
for(int i=0;i<3;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.3+u_a*f+f),cos(q.x*1.1-u_a*f+f*2.));
v+=.34*(1.-abs(sin(q.x+q.y*.6)*cos(q.y*.9-q.x*.4)));}
float cs=pow(v,5.);
vec3 c=ramp(.12+.25*(p.y*.5+.5));
return c+u_c[4]*cs*.9*u_i+u_c[2]*cs*.25;}`},{id:"depth-lagoon",name:"Depth lagoon",family:"water",about:"Light shafts falling into deep water, marine snow.",colours:x,stillAt:4,extra:{key:"shafts",label:"Shafts",min:2,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.5*y*y+.04);
float x=p.x+p.y*.4;
float sh=smoothstep(.4,.95,vn(vec2(x*u_x,lp(.7).x)));
c+=ramp(.85)*sh*smoothstep(-.7,1.,p.y)*.75*u_i;
vec2 g=p*14.+vec2(0.,u_a/TAU*14.);
vec2 id=floor(g);id.y=mod(id.y,14.);float r=hs(id);
float d=length(fract(g)-.5-(vec2(hs(id+1.),hs(id+2.))-.5)*.5);
c+=u_c[4]*(1.-smoothstep(.0,.07,d))*step(.85,r)*.8*u_i;
return c;}`},{id:"wave-tank",name:"Wave tank",family:"water",about:"Two sources of ripples crossing in an interference net.",colours:k,stillAt:2,extra:{key:"gap",label:"Source gap",min:.1,max:.8,step:.05,default:.4},body:`vec3 shade(vec2 p){
float d1=length(p-vec2(-u_x,-1.1)),d2=length(p-vec2(u_x,-1.1));
float v=sin(d1*14.-u_a*3.)+sin(d2*14.-u_a*3.);
float k=abs(v)*.5;
vec3 c=ramp(.1+.75*pow(k,1.4)*u_i);
c+=u_c[4]*smoothstep(.9,1.,k)*.35*u_i;
return c*(1.-.35*smoothstep(0.,1.6,length(p)));}`},{id:"ribbon-wave",name:"Ribbon wave",family:"water",about:"Glowing sine ribbons weaving through one another.",colours:R,stillAt:3,extra:{key:"ribbons",label:"Width",min:.02,max:.12,step:.01,default:.05},body:`vec3 shade(vec2 p){vec3 c=ramp(.04);
for(int i=0;i<6;i++){float f=float(i);
float y=.4*sin(p.x*(1.1+.22*f)+u_a*(1.+mod(f,3.))+f*1.7)
+.12*sin(p.x*3.+u_a*2.+f);
float d=abs(p.y-y*(.6+.1*f)-(f-2.5)*.1);
float m=(1.-smoothstep(0.,u_x,d))+.3*exp(-d*14.);
c+=ramp(.25+f*.13)*m*.55*u_i;}
return c;}`}];n();var $r=`vec3 lit(vec2 p,float k){
float e=.012;
float hx=hgt(p+vec2(e,0.))-hgt(p-vec2(e,0.));
float hy=hgt(p+vec2(0.,e))-hgt(p-vec2(0.,e));
vec3 n=normalize(vec3(-hx*k,-hy*k,2.*e));
vec3 l=normalize(vec3(cos(u_a)*.5,.6,.7));
float d=clamp(dot(n,l),0.,1.);
float s=pow(clamp(dot(reflect(-l,n),vec3(0.,0.,1.)),0.,1.),18.);
return vec3(d,s,hgt(p));}
`,Fr=[{id:"satin-silk",name:"Satin silk",family:"fabric",about:"Smooth satin drifting in long, lit folds.",colours:x,stillAt:3,extra:{key:"fold",label:"Fold depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.7+lp(.4)),
vn(p*.7+4.+lp(.4)))*2.-1.;p+=w*1.3;
return .5+.5*sin(p.x*1.7+p.y*.8+w.x*2.);}
${$r}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.3);
vec3 c=ramp(.15+.6*r.x*r.z+.2*r.z);
return c*(.5+.7*r.x)+u_c[4]*r.y*.7*u_i;}`},{id:"folded-silk",name:"Folded silk",family:"fabric",about:"Crisp creases in a warm, folded sheet.",colours:R,stillAt:3,extra:{key:"creases",label:"Crease depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.8+lp(.4)),
vn(p*.8+7.+lp(.4)))*2.-1.;p+=w*1.4;
return 1.-abs(sin(p.x*1.5+p.y*.9+w.y*2.));}
${$r}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.25);
vec3 c=ramp(.1+.6*r.x+.15*r.z);
return c*(.55+.6*r.x)+u_c[4]*r.y*.5*u_i;}`},{id:"shell-nacre",name:"Shell nacre",family:"fabric",about:"Pearly thin-film shimmer, like the inside of a shell.",colours:k,stillAt:4,extra:{key:"shimmer",label:"Shimmer",min:.5,max:4,step:.1,default:2},body:`vec3 shade(vec2 p){
float t=fbm(p*.9+lp(.4))*2.2+p.x*.3;
float film=.5+.5*sin(t*u_x*2.+u_a);
float sheen=.5+.5*sin(p.x*7.+t*5.+p.y*3.);
vec3 c=mix(u_c[4],ramp(film),.55*u_i);
c=mix(c,u_c[2],sheen*.18);
return mix(u_c[0],c,.35+.65*smoothstep(-1.2,.6,p.y+t*.3));}`},{id:"brushed-disc",name:"Brushed disc",family:"fabric",about:"A turning disc of brushed metal with a conic glint.",colours:x,stillAt:2,extra:{key:"brush",label:"Brush fineness",min:40,max:200,step:5,default:110},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float gr=vn(vec2(r*u_x,3.))*.5+vn(vec2(r*u_x*2.7,9.))*.5;
float sp=pow(.5+.5*cos(2.*(a-u_a)),5.);
float sp2=pow(.5+.5*cos(2.*(a+u_a*2.)+1.),9.);
vec3 c=ramp(.2+.25*gr+.55*sp*u_i);
c+=u_c[4]*sp2*.35*(gr+.3)*u_i;
float disc=(1.-smoothstep(.9,.92,r))*smoothstep(.12,.14,r);
float rim=(1.-smoothstep(.0,.02,abs(r-.9)));
vec3 bg=u_c[0]*(1.-.5*r*.5);
return mix(bg,c,disc)+u_c[4]*rim*.4;}`}];n();var Nr=[{id:"spiral-vortex",name:"Spiral vortex",family:"vortex",about:"Spiral arms winding into a bright centre.",colours:k,stillAt:2,extra:{key:"arms",label:"Arms",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float sw=a*u_x+log(r+.04)*3.5-u_a*2.;
sw+=(fbm(p*2.+lp(.3))-.5)*1.4;
float v=.5+.5*sin(sw);
vec3 c=ramp(.12+.6*v*(1.-smoothstep(.1,1.8,r)));
c+=u_c[3]*exp(-r*5.)*.9*u_i;
return c*(1.-.4*smoothstep(.8,2.,r));}`},{id:"bloom-vortex",name:"Bloom vortex",family:"vortex",about:"Petals that twist open and closed around the centre.",colours:R,stillAt:3,extra:{key:"petals",label:"Petals",min:3,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float r=length(p);
vec2 q=rot(2.4*exp(-r*1.4)*sin(u_a)+u_a)*p;
float a=atan(q.y,q.x);
float pet=pow(abs(cos(a*u_x*.5)),2.)*(.6+.4*sin(r*7.-u_a*2.));
float m=(1.-smoothstep(.1,1.3,r));
vec3 c=ramp(.1+.8*pet*m*u_i);
c+=u_c[3]*exp(-r*7.)*.8*u_i;
return c;}`},{id:"kelvin-shear",name:"Kelvin shear",family:"vortex",about:"Two fluid streams sliding past, rolling into billows.",colours:x,stillAt:3,extra:{key:"billow",label:"Billow",min:.5,max:3,step:.1,default:1.5},body:`vec3 shade(vec2 p){float per=1.5;
float cx=(fract(p.x/per+.5+u_a/TAU)-.5)*per;
vec2 d=vec2(cx,p.y);
float ang=2.8*exp(-dot(d,d)*10.);
vec2 e=rot(ang)*d;
float bands=.5+.5*sin(e.y*u_x*9.+fbm(p*2.+lp(.3))*1.5);
float side=smoothstep(-.3,.3,p.y);
vec3 c=ramp(.08+.8*bands*u_i*(.75+.25*side));
c+=u_c[4]*(1.-smoothstep(.0,.05,abs(e.y-.0)))*.35;
return c*(1.-.5*smoothstep(.6,1.4,abs(p.y)));}`},{id:"hyperdrive-tunnel",name:"Hyperdrive tunnel",family:"vortex",about:"Streaks rushing down a tunnel towards the viewer.",colours:x,stillAt:2,extra:{key:"streaks",label:"Streaks",min:6,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float z=1./(r+.08);float w=u_a/TAU;float P=floor(u_x+.5);
vec2 q=vec2(a/TAU*P,z*.7);
float st=mix(vp(q-vec2(0.,2.1)*w,P),vp(q-vec2(0.,2.1)*(w-1.),P),w);
st=pow(st,3.);
float ring=(1.-smoothstep(.0,.1,abs(fract(z*.9+w)-.5)-.4));
vec3 c=ramp(.05+.8*st*exp(-r*.6)*u_i);
c+=u_c[2]*ring*.3*exp(-r);
c+=u_c[4]*exp(-r*6.)*.8;
return c;}`}];n();var Hr=[{id:"searchlight-sweep",name:"Searchlight sweep",family:"light",about:"A lamp low in the corner sweeping a cone across hazy air.",colours:x,stillAt:3,extra:{key:"spread",label:"Beam width",min:.05,max:.4,step:.01,default:.3},body:`vec3 shade(vec2 p){vec3 c=ramp(.04+.06*(p.y*.5+.5));
vec2 s=p-vec2(-1.3,-.9);float a=atan(s.y,s.x);float r=length(s);
float aim=.55+.45*sin(u_a);
float cone=(1.-smoothstep(0.,u_x,abs(a-aim)))*exp(-r*.45);
float haze=fbm(p*2.+lp(.5));
c+=ramp(.55+.4*cone)*cone*(.4+.9*haze)*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(a-aim)))*exp(-r*.8)*.5*u_i;
c+=u_c[3]*exp(-r*6.)*.9*u_i;
return c;}`},{id:"louver-laser",name:"Louver laser",family:"light",about:"A laser sweeping across rows of slatted louvers.",colours:x,stillAt:2,extra:{key:"slats",label:"Slats",min:6,max:20,step:1,default:11},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float slat=smoothstep(.0,.15,f)*(1.-smoothstep(.85,1.,f));
float ph=hs(vec2(id,4.))*TAU;
float beam=pow(.5+.5*sin(p.x*3.-u_a+ph),8.);
vec3 c=mix(u_c[0],u_c[1],.3)*(.4+.6*slat);
c+=ramp(.4+.5*beam)*beam*slat*1.3*u_i;
c+=u_c[4]*pow(beam,3.)*slat*.5*u_i;
return c;}`},{id:"solar-flare",name:"Solar flare",family:"light",about:"A corona with rays that breathe in and out.",colours:R,stillAt:2,extra:{key:"rays",label:"Rays",min:3,max:14,step:1,default:7},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float P=floor(u_x+.5)*4.;
float rays=pow(vp(vec2(a/TAU*P,0.)+lp(1.4)*vec2(0.,1.)+vec2(0.,5.),P),2.5);
float cor=exp(-r*(2.4-rays*.8))*(1.+.15*sin(u_a*2.));
vec3 c=ramp(.05+.9*cor*u_i);
c+=u_c[3]*rays*exp(-r*1.4)*.5*u_i;
float core=(1.-smoothstep(.3,.34+.02*sin(u_a),r));
return mix(c,u_c[4],core*.95);}`},{id:"ember-plume",name:"Ember plume",family:"light",about:"A plume of heat rising and curling into the dark.",colours:R,stillAt:3,extra:{key:"height",label:"Plume height",min:.5,max:2,step:.05,default:1.2},body:`vec3 shade(vec2 p){vec2 q=vec2(p.x*1.5,(p.y+1.)*.9/u_x);
float n=fl(q*1.8,vec2(0.,1.8));
float w=exp(-p.x*p.x*(2.+(p.y+1.)*2.5));
float f=n*w*smoothstep(-1.1,-.6,p.y)*(1.3-(p.y+1.)*.35/u_x);
vec3 c=ramp(f*1.5*u_i);
c+=u_c[3]*exp(-length(p-vec2(0.,-1.))*2.)*.3*u_i;
return c;}`}];n();var Ir=[{id:"topo-contours",name:"Topo contours",family:"pattern",about:"Map contour lines on a slowly breathing landscape.",colours:k,stillAt:3,extra:{key:"lines",label:"Line count",min:5,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float h=fbm(p*1.5+lp(.5));
float f=abs(fract(h*u_x)-.5);
float ln=(1.-smoothstep(.02,.06,f));
vec3 c=ramp(.05+.55*h);
return mix(c,u_c[4],ln*.85*u_i);}`},{id:"rosette-halftone",name:"Rosette halftone",family:"pattern",about:"Three print screens at three angles, overlapping.",colours:x,stillAt:3,extra:{key:"dots",label:"Dot size",min:4,max:24,step:1,default:10},body:`float scr(vec2 p,float ang,float v){
vec2 g=rot(ang)*p*u_x*.5;float d=length(fract(g)-.5);
return (1.-smoothstep(.5*sqrt(v)-.04,.5*sqrt(v)+.04,d))*step(.02,v);}
vec3 shade(vec2 p){vec3 c=u_c[4];
float a=fbm(p*1.3+lp(.4));
float b=fbm(p*1.3+5.+lp(.4));
float k=fbm(p*1.3+11.-lp(.4));
c=mix(c,u_c[2],scr(p,.26,a*u_i)*.9);
c=mix(c,u_c[3],scr(p,.79,b*u_i)*.9)*(1.-.0);
c*=mix(vec3(1.),u_c[1]*1.6,scr(p,1.31,k*u_i)*.8);
return clamp(c,0.,1.);}`},{id:"chladni-plate",name:"Chladni plate",family:"pattern",about:"Sand lines on a vibrating plate, mode by mode.",colours:x,stillAt:2,extra:{key:"mode",label:"Mode",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float n=u_x,m=u_x+2.;
float k=3.14159*.9;
float v=cos(n*k*p.x)*cos(m*k*p.y)
-cos(m*k*p.x)*cos(n*k*p.y)*cos(u_a)
+.5*sin(n*k*p.y)*sin(m*k*p.x)*sin(u_a);
float sand=(1.-smoothstep(.0,.2,abs(v)));
vec3 c=ramp(.1+.2*(.5+.5*v));
c+=u_c[4]*sand*.9*u_i;
c*=(1.-smoothstep(1.2,1.75,length(p*vec2(.7,1.))));
return c;}`},{id:"lissajous-scope",name:"Lissajous scope",family:"pattern",about:"A phosphor trace tracing looping figures on a scope.",colours:x,stillAt:2,extra:{key:"ratio",label:"Frequency ratio",min:2,max:7,step:1,default:3},body:`vec3 shade(vec2 p){float g=0.;vec2 a=vec2(0.);vec2 b=a;
for(int i=0;i<121;i++){float f=float(i)/120.;float t=f*TAU;
b=vec2(sin(u_x*t+u_a),sin((u_x+1.)*t))*vec2(1.1,.7);
if(i>0){vec2 pa=p-a,ba=b-a;
float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float d=length(pa-ba*h);
float br=.2+.8*fract(f-u_a/TAU);
g=max(g,(exp(-d*d*1500.)+.08*exp(-d*9.))*br);}
a=b;}
vec3 c=u_c[0];
vec2 gr=abs(fract(p*3.)-.5);
c+=u_c[1]*.25*(1.-smoothstep(.0,.02,min(gr.x,gr.y)));
g=clamp(g,0.,1.6);
return c+ramp(.45+.4*g)*g*u_i;}`}];n();var Br=[{id:"crystal-hopper",name:"Crystal hopper",family:"solid",about:"Stepped, iridescent terraces of a hopper crystal.",colours:R,stillAt:3,extra:{key:"steps",label:"Steps",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){p=rot(.2*sin(u_a))*p;
float d=max(abs(p.x),abs(p.y*1.1));
float s=d*u_x*.7;float id=floor(s);float f=fract(s);
vec2 dir=abs(p.x)>abs(p.y*1.1)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
float bevel=mix(.45,1.,smoothstep(0.,.35,f))*(.7+.3*dot(dir,vec2(-.7,.7)));
vec3 c=ramp(fract(id*.19+.15*sin(u_a+id)+.1));
return c*bevel*(.6+.4*u_i)+u_c[4]*(1.-smoothstep(.0,.06,f))*.4;}`},{id:"origami-fold",name:"Origami fold",family:"solid",about:"Mirror-folded facets turning like folded paper.",colours:k,stillAt:3,extra:{key:"folds",label:"Folds",min:2,max:6,step:1,default:4},body:`vec3 shade(vec2 p){vec2 q=p*1.2;float k=0.;
for(int i=0;i<6;i++){if(float(i)>=u_x)break;
q=abs(q)-vec2(.42,.24);
q=rot(.62+.3*sin(u_a+float(i)))*q;k+=1.;}
vec2 g=q*1.5;vec2 id=floor(g);vec2 f=fract(g);
float v=hs(id+k*7.);
vec3 c=ramp(.1+.8*v);
float lit=.55+.45*dot(normalize(f-.5+1e-3),vec2(-.7,.7));
float edge=(1.-smoothstep(.0,.05,min(min(f.x,f.y),min(1.-f.x,1.-f.y))));
c*=(.6+.5*lit*u_i);
return mix(c,u_c[0],edge*.8);}`},{id:"fresnel-lens",name:"Fresnel lens",family:"solid",about:"Concentric lens facets bending a moving field.",colours:x,stillAt:3,extra:{key:"rings",label:"Rings",min:4,max:20,step:1,default:9},body:`vec3 shade(vec2 p){float r=length(p);
float f=fract(r*u_x*.7);
vec2 q=p+normalize(p+1e-4)*(f-.5)*.45*u_i;
float b=fbm(q*1.6+lp(.5));
vec3 c=ramp(.1+.8*b);
c*=.75+.25*f;
c=mix(c,u_c[0],(1.-smoothstep(.0,.03,f))*.7);
return c*(1.-smoothstep(1.3,1.9,r));}`},{id:"frost-glaze",name:"Frost glaze",family:"solid",about:"Horizontal frosted glass strips over a soft light.",colours:k,stillAt:3,extra:{key:"strips",label:"Strips",min:4,max:16,step:1,default:8},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float off=(hs(vec2(id,2.))-.5)*3.;
vec2 q=vec2(p.x*.8+off,p.y*.9+(f-.5)*.5);
float n=fbm(q+lp(.4));
vec3 c=ramp(clamp((n-.25)*1.7,0.,1.));
float gl=smoothstep(0.,.2,f)*(1.-smoothstep(.8,1.,f));
c=mix(c,u_c[4],(1.-gl)*.4*u_i);
c+=u_c[4]*(1.-smoothstep(.0,.04,f))*.35;
c*=.75+.25*gl;
c+=(hs(floor(p*160.))-.5)*.07;
return c*(1.-.35*smoothstep(.8,1.8,length(p)));}`}];n();var Ur=[{id:"mercury-pool",name:"Mercury pool",family:"water",about:"A slow pool of liquid metal, lit from above.",colours:x,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.5,max:2.5,step:.1,default:1.4},body:`float mh(vec2 q,vec2 w){return fbm(q*u_x+w);}
vec3 shade(vec2 p){vec2 w=vec2(fbm(p+lp(.3)),fbm(p+vec2(5.2,1.3)-lp(.3)));
vec2 q=p*1.3+(w-.5)*1.6;
float e=.02;float h=mh(q,lp(.25));
float dx=mh(q+vec2(e,0.),lp(.25))-h;
float dy=mh(q+vec2(0.,e),lp(.25))-h;
vec3 n=normalize(vec3(-dx,-dy,.09));
vec3 r=reflect(vec3(0.,0.,-1.),n);
float env=.5+.5*r.y;float hi=pow(max(r.x*.6+r.y*.8,0.),9.);
vec3 c=ramp(.08+.7*env*env*u_i);
c+=u_c[4]*hi*.55*u_i+u_c[3]*pow(env,6.)*.25;
return c*(1.-.35*smoothstep(.9,2.,length(p)));}`},{id:"oil-film",name:"Oil film",family:"water",about:"A thin film of oil, its colours sliding as it thins.",colours:k,stillAt:4,extra:{key:"bands",label:"Bands",min:1,max:5,step:.25,default:2.5},body:`vec3 shade(vec2 p){vec2 w=vec2(fbm(p*1.5+lp(.35)),
fbm(p*1.5+vec2(3.1,7.7)-lp(.35)));
float th=fbm(p*1.1+(w-.5)*2.+lp(.2))*u_x;
float t=u_a*2.;
float a=.5+.5*sin(TAU*th+t),b=.5+.5*sin(TAU*th+t+2.1);
float d=.5+.5*sin(TAU*th+t+4.2);
vec3 c=vec3(ramp(a).r,ramp(b).g,ramp(d).b);
c=mix(ramp(.1+.3*th/u_x),c,.35+.65*u_i*.66);
float rim=(1.-smoothstep(.0,.1,abs(fract(th)-.5)-.44));
return c+u_c[4]*rim*.18*u_i;}`},{id:"lava-lamp",name:"Lava lamp",family:"water",about:"Soft blobs that merge, part and rise in a lit column.",colours:R,stillAt:5,extra:{key:"size",label:"Blob size",min:.5,max:1.6,step:.05,default:1},body:`vec3 shade(vec2 p){float f=0.;
for(int i=0;i<6;i++){float k=float(i);
vec2 b=vec2(sin(u_a*(1.+mod(k,2.))+k*1.9)*.55,
sin(u_a*(1.+mod(k+1.,3.))+k*2.7)*.85);
float d=dot(p-b,p-b);float s=u_x*(.09+.035*mod(k,3.));
f+=s/(d+.012);}
float m=smoothstep(.9,1.25,f);
float glow=smoothstep(.2,.9,f);
vec3 c=ramp(.06+.18*(.5+.5*p.y)+.2*glow);
c=mix(c,ramp(.55+.35*smoothstep(1.2,3.,f)),m*u_i);
c+=u_c[4]*(1.-smoothstep(1.0,1.3,f))*m*.25;
return c*(1.-.4*smoothstep(1.,1.8,abs(p.x)));}`},{id:"ink-marble",name:"Ink marble",family:"water",about:"Ink folded through water into veined marbling.",colours:k,stillAt:6,extra:{key:"fold",label:"Fold",min:.2,max:1.2,step:.05,default:.6},body:`vec3 shade(vec2 p){vec2 q=p*2.1;
for(int i=0;i<4;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.7+u_a*f+f),cos(q.x*1.5-u_a*f+f*2.));}
float v=.5+.5*sin(q.x*2.6+q.y*1.7+fbm(q*.6)*2.);
vec3 c=ramp(.1+.75*smoothstep(.15,.85,v)*u_i);
float vein=(1.-smoothstep(.0,.07,abs(v-.5)));
c+=u_c[4]*vein*.4*u_i+u_c[3]*vein*.1;
return c*(1.-.35*smoothstep(.8,2.,length(p)));}`}];var W=[...Or,...zr,...Dr,...Fr,...Nr,...Hr,...Ir,...Br,...Ur],G=e=>{let t=W.find(r=>r.id===e);if(!t)throw new Error(`no such shader: ${e}`);return t};n();var xn=/^#[0-9a-f]{6}$/i;function V(e){let t=typeof e=="string"?G(e):e,r=[...t.colours.map((o,a)=>({kind:"colour",key:`colour${a}`,default:o,exported:!0})),{kind:"range",key:"speed",min:0,max:2,step:.25,default:1,exported:!0},{kind:"range",key:"scale",min:.5,max:2,step:.05,default:1,exported:!0},{kind:"range",key:"intensity",min:0,max:1.5,step:.05,default:1,exported:!0},{kind:"range",key:t.extra.key,min:t.extra.min,max:t.extra.max,step:t.extra.step,default:t.extra.default,exported:!0},{kind:"range",key:"maxDpr",min:1,max:2,step:.25,default:1.5,exported:!0},{kind:"toggle",key:"budget",default:!0,exported:!0},{kind:"toggle",key:"paused",default:!1,exported:!1},{kind:"range",key:"time",min:0,max:120,step:.5,default:0,exported:!1}];return{id:t.id,controls:r}}function j(e){return Object.fromEntries(e.controls.map(t=>[t.key,t.default]))}function yn(e,t){let r=()=>new Error(`bad value for ${e.key}`);switch(e.kind){case"colour":if(typeof t!="string"||!xn.test(t))throw r();return t.toLowerCase();case"range":if(typeof t!="number"||!Number.isFinite(t))throw r();return Math.min(e.max,Math.max(e.min,t));case"toggle":if(typeof t!="boolean")throw r();return t}}function Y(e,t){if(typeof t!="object"||t===null||Array.isArray(t))throw new Error("settings must be an object");let r=j(e),o=new Map(e.controls.map(a=>[a.key,a]));for(let[a,i]of Object.entries(t)){let s=o.get(a);if(!s)throw new Error(`unknown setting: ${a}`);r[a]=yn(s,i)}return r}var wn=e=>Math.min(e,globalThis.devicePixelRatio||1,2);function _n(e,t){let r=wn(t),o=Math.max(1,Math.round(e.clientWidth*r)),a=Math.max(1,Math.round(e.clientHeight*r));e.width!==o&&(e.width=o),e.height!==a&&(e.height=a)}function kn(e,t){let r=o=>{o.preventDefault(),t()};return e.addEventListener("webglcontextlost",r),()=>e.removeEventListener("webglcontextlost",r)}function se(e,t,r={}){let o=G(t),a=V(o),i=Y(a,r.settings??j(a)),s=e.getContext("webgl2",{preserveDrawingBuffer:!0}),m={...te(globalThis,s!==null),...r.hints,webgl:s!==null&&r.hints?.webgl!==!1},u=ee(m),l={mode:"shader",reason:u.reason,frames:0},p=0,f=!1,g=new F(r.budget),h=()=>{e.style.background=U(o.colours),l.mode="gradient"};if(!s||u.reason==="no-webgl")return h(),{get mode(){return l.mode},get reason(){return l.reason},frames:0,update:()=>{},stop:()=>{},dispose:()=>{}};let E=oe(s,o),w=kn(e,()=>{f=!0,cancelAnimationFrame(p),l.reason="context-lost",h()}),C=P=>{_n(e,Number(i.maxDpr)),E.draw(P,i),l.frames++},S=()=>{C(o.stillAt),l.mode="still"},J=P=>{if(!f){if(i.paused?C(Number(i.time)):C(P/1e3),i.budget&&g.frame(P)==="tripped"){l.reason="slow",S();return}p=requestAnimationFrame(J)}},H=()=>{let P=document.visibilityState==="hidden";g.setHidden(P),cancelAnimationFrame(p),!P&&l.mode==="shader"&&!f&&(p=requestAnimationFrame(J))};u.mode==="static"?S():(document.addEventListener("visibilitychange",H),p=requestAnimationFrame(J));let Q=()=>{f=!0,cancelAnimationFrame(p),document.removeEventListener("visibilitychange",H)};return{get mode(){return l.mode},get reason(){return l.reason},get frames(){return l.frames},update(P){i=Y(a,P),l.mode==="still"&&S()},stop:Q,dispose(){Q(),w(),E.dispose()}}}n();n();n();n();var co=de(ao(),1);var Un=de(Ie(),1);n();n();var Wn=/^#[0-9a-f]{6}$/i,Gn=/^[a-z][A-Za-z0-9_]*$/;function ae(e,t){let r=()=>new Error(`bad value for ${e.name}`);if(e.kind==="number"){if(typeof t!="number"||!Number.isFinite(t))throw r();return Math.min(e.max,Math.max(e.min,t))}if(e.kind==="colour"){if(typeof t!="string"||!Wn.test(t))throw r();return t.toLowerCase()}if(typeof t!="boolean")throw r();return t}function Vn(e){let t=new Set;for(let r of e){if(!Gn.test(r.name))throw new Error(`bad name: ${r.name}`);if(t.has(r.name))throw new Error(`duplicate: ${r.name}`);if(t.add(r.name),r.kind==="number"&&!(r.min<r.max))throw new Error(`bad range for ${r.name}`);ae(r,r.default)}}function Be(e,t={}){Vn(e);let r=new Map(e.map(l=>[l.name,l])),o=new Map(e.map(l=>[l.name,ae(l,l.default)])),a=new Map,i=l=>{let p=r.get(l);if(!p)throw new Error(`no such variable: ${l}`);return p};for(let l of Object.values(t))for(let[p,f]of Object.entries(l))ae(i(p),f);let s=null,m=l=>{for(let p of[l.name,"*"])for(let f of[...a.get(p)??[]])f(l)},u=(l,p)=>{let f=ae(i(l),p),g=o.get(l);return f!==g&&(o.set(l,f),m({name:l,value:f,previous:g})),f};return{set:(l,p)=>u(l,p),get:l=>(i(l),o.get(l)),values:()=>Object.fromEntries(o),onChange(l,p){l!=="*"&&i(l);let f=a.get(l)??new Set;return f.add(p),a.set(l,f),()=>{f.delete(p)}},setVariant(l){let p=t[l];if(!p)throw new Error(`no such variant: ${l}`);let f=Object.entries(p).map(([g,h])=>[g,ae(i(g),h)]);s=l;for(let[g,h]of f)u(g,h)},get variant(){return s},manifest:()=>({variables:e.map(l=>({...l,value:o.get(l.name)})),variants:Object.keys(t),variant:s})}}n();n();var ue=(e,t,r={})=>({type:"string",default:e,description:t,...r}),N=(e,t,r,o)=>({type:"number",default:e,minimum:t,maximum:r,description:o});var uo=(e,t,r)=>({type:"string",default:e,enum:t,description:r}),Ue=e=>({type:"object",properties:e,additionalProperties:!1}),lo="^#[0-9a-fA-F]{6}$",mo="@payroll/marketing-shader-library",jn=[...new Set(W.map(e=>e.family))],Yn=e=>{let t=W.filter(r=>r.family===e).map(r=>r.id);return{id:`shader-${e}`,package:mo,family:"shaders",kind:"mount",mount:"marketingMountShader",what:`A full-frame WebGL2 ${e} shader: ${t.join(", ")}.`,props:Ue({shader:uo(t[0]??"",t,`Which ${e} shader`),speed:N(1,0,4,"Animation speed"),scale:N(1,.25,4,"Pattern scale"),intensity:N(1,0,2,"Brightness of the effect"),maxDpr:N(1.5,1,3,"Ceiling on device pixels per CSS pixel"),colour1:ue("#3a2f6b","Second palette colour",{pattern:lo}),colour2:ue("#d9822b","Third palette colour",{pattern:lo})}),budget:{gzipBytes:31e3,frameMs:8},reducedMotion:"One still frame (the shader's own still time).",rtl:{supported:!0,how:"No text; the picture is direction free."},fallback:"A CSS gradient or SVG still of the same palette in the box.",needs:["none"]}},Xn=[...jn.map(Yn),{id:"scene-variables",package:mo,family:"shaders",kind:"mount",mount:"createSceneVariables",what:"Named number, colour and switch variables with variants that drive any shader from a page control, a clock or audio.",props:Ue({variant:ue("","Name of the variant to start on"),variables:{type:"array",minItems:1,maxItems:16,description:"The variable list",default:[{name:"glow",kind:"number",min:0,max:1.5,default:.8}],items:Ue({name:ue("glow","Variable name"),kind:uo("number",["number","colour","boolean"],"Type"),min:N(0,-1e3,1e3,"Lowest value of a number"),max:N(1,-1e3,1e3,"Highest value of a number"),default:N(0,-1e3,1e3,"Starting value")})}}),budget:{gzipBytes:1e3},reducedMotion:"Values apply once; a clock binding stays at zero.",rtl:{supported:!0,how:"No text; variables are values only."},fallback:"The shader's CSS still; variables change nothing without script.",needs:["none"]}];n();n();n();var We="#10151c",Kn="#232b36",po="#2b3fff",fo="#7d8cff",go="#f7c948",Ge="#f4f6f8",me=[We,po,fo,go,Ge],ho=[We,"#3a2f6b","#d9822b",go,Ge],pe=[We,Kn,po,fo,Ge];var vo={id:"melt-metaballs",name:"Melt metaballs",family:"metaballs",about:"Soft blobs drifting and melting into one another.",colours:me,stillAt:3,extra:{key:"blobs",label:"Blobs",min:3,max:7,step:1,default:5},body:`vec3 shade(vec2 p){float f=0.;
for(int i=0;i<7;i++){float k=float(i);
float on=step(k+.5,u_x);
vec2 c=vec2(.8*sin(u_a*(1.+mod(k,3.))+k*1.9),
.5*cos(u_a*(1.+mod(k+1.,2.))+k*2.3));
float r=.2+.05*sin(u_a*2.+k*3.1);
vec2 d=p-c;f+=on*r*r/(dot(d,d)+.003);}
float m=smoothstep(.92,1.12,f);
float rim=smoothstep(.98,1.06,f)*(1.-smoothstep(1.06,1.3,f));
float t=clamp((f-1.)/2.6,0.,1.);
vec3 bg=u_c[0]*(1.-.35*length(p))+u_c[1]*.25*smoothstep(.1,1.,f);
vec3 c=mix(bg,ramp(.22+.6*t*u_i),m);
c+=u_c[4]*rim*.45*u_i;
return c;}`};n();var bo={id:"slide-colour-panels",name:"Slide colour panels",family:"colour-panels",about:"Slanted bands of colour that slide and trade shades.",colours:pe,stillAt:2,extra:{key:"panels",label:"Panels",min:3,max:9,step:1,default:6},body:`vec3 shade(vec2 p){vec2 q=rot(.5)*p;
float x=q.x*u_x*.45+.8*sin(u_a);
float id=floor(x);float f=fract(x);
float yy=q.y*.8;
float a=.5+.5*sin(id*2.1+u_a+yy);
float b=.5+.5*sin((id+1.)*2.1+u_a+yy);
float v=mix(a,b,smoothstep(.82,1.,f));
v+=(vn(p*38.)-.5)*.05;
vec3 c=ramp(.04+.9*v*(.4+.6*u_i));
c+=u_c[4]*(1.-smoothstep(0.,.04,f))*.14*u_i;
return c*(1.-.35*smoothstep(.7,1.8,length(p)));}`};n();var xo={id:"grid-dot-orbit",name:"Grid dot orbit",family:"dot-orbit",about:"A field of dots, each circling its own cell in a wave.",colours:ho,stillAt:1,extra:{key:"density",label:"Density",min:8,max:40,step:1,default:18},body:`vec3 shade(vec2 p){vec2 g=p*u_x*.5;
vec2 id=floor(g);vec2 f=fract(g)-.5;
float aa=u_x/u_res.y/u_scale;
float ph=hs(id)*TAU;
float wv=.5+.5*sin(length(id)*.32-u_a);
vec2 o=(.12+.18*wv)*vec2(cos(u_a+ph),sin(u_a+ph));
float r=.08+.14*wv;
float d=length(f-o);
float dot1=1.-smoothstep(r-aa,r+aa,d);
vec2 o2=(.12+.18*wv)*vec2(cos(u_a+ph-.7),sin(u_a+ph-.7));
float dot2=(1.-smoothstep(r*.7-aa,r*.7+aa,length(f-o2)))*.35;
vec3 c=u_c[0]*(1.-.3*length(p));
c=mix(c,ramp(.25+.7*wv*u_i),max(dot1,dot2));
return c;}`};n();var yo={id:"frame-pulsing-border",name:"Frame pulsing border",family:"pulsing-border",about:"A glowing frame sending rings outward, a spark circling it.",colours:me,stillAt:2,extra:{key:"rings",label:"Rings",min:1,max:6,step:1,default:3},body:`float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;
return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 shade(vec2 p){vec2 b=vec2(u_res.x/u_res.y,1.)/u_scale-.22;
float d=rbox(p,b,.14);
float line=exp(-abs(d)*38.);
float w=.5+.5*cos(d*u_x*5.-u_a);
float halo=exp(-max(d,0.)*3.5)*exp(-max(-d,0.)*7.);
float a=atan(p.y,p.x);
float spot=pow(.5+.5*cos(a-u_a),7.)*exp(-abs(d)*22.);
vec3 c=u_c[0]*(1.-.25*length(p));
c+=ramp(.3+.5*w)*halo*w*.55*u_i;
c+=u_c[3]*line*.9*u_i;
c+=u_c[4]*spot*1.1*u_i;
return c;}`};n();var wo={id:"facet-gem-smoke",name:"Facet gem smoke",family:"gem-smoke",about:"Drifting smoke cut into glassy, colour-stepped facets.",colours:pe,stillAt:4,extra:{key:"facets",label:"Facets",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){
vec2 w=vec2(fl(p*1.3,vec2(1.1,.7)),fl(p*1.3+4.2,vec2(-.8,1.3)));
float v=fl(p*1.1+(w-.5)*1.8,vec2(.9,-.6));
float s=v*u_x;float id=floor(s);float f=fract(s);
float q=id/u_x;
vec3 flat1=ramp(.05+.9*q*u_i);
vec3 soft=ramp(.05+.9*v*u_i);
vec3 c=mix(soft,flat1,.8);
c+=u_c[3]*pow(f,4.)*.22*u_i;
float seam=1.-smoothstep(0.,.06,f)+smoothstep(.94,1.,f);
c+=u_c[4]*seam*.2;
return c*(1.-.4*smoothstep(.6,1.8,length(p)));}`};var Jn=[vo,bo,xo,yo,wo],fe=e=>{let t=Jn.find(r=>r.id===e);if(!t)throw new Error(`no such extra shader: ${e}`);return t};var _o=e=>e,ko=e=>V(_o(fe(e))),So=e=>j(ko(e)),Ve=(e,t)=>Y(ko(e),t),Eo=(e,t)=>oe(e,_o(t));var Qn=e=>Math.min(e,globalThis.devicePixelRatio||1,2);function Zn(e,t){let r=Qn(t),o=Math.max(1,Math.round(e.clientWidth*r)),a=Math.max(1,Math.round(e.clientHeight*r));e.width!==o&&(e.width=o),e.height!==a&&(e.height=a)}function Mo(e,t,r={}){let o=fe(t),a=Ve(t,r.settings??So(t)),i=e.getContext("webgl2",{preserveDrawingBuffer:!0}),s={...te(globalThis,i!==null),...r.hints,webgl:i!==null&&r.hints?.webgl!==!1},m=ee(s),u={mode:"shader",reason:m.reason,frames:0},l=0,p=!1,f=new F(r.budget);if(!i||m.reason==="no-webgl")return e.style.background=U(o.colours),u.mode="gradient",{get mode(){return u.mode},get reason(){return u.reason},frames:0,update:()=>{},stop:()=>{},dispose:()=>{}};let g=Eo(i,o),h=S=>{Zn(e,Number(a.maxDpr)),g.draw(S,a),u.frames++},E=()=>{h(o.stillAt),u.mode="still"},w=S=>{if(!p){if(h(a.paused?Number(a.time):S/1e3),a.budget&&f.frame(S)==="tripped"){u.reason="slow",E();return}l=requestAnimationFrame(w)}},C=()=>{let S=document.visibilityState==="hidden";f.setHidden(S),cancelAnimationFrame(l),!S&&u.mode==="shader"&&!p&&(l=requestAnimationFrame(w))};return m.mode==="static"?E():(document.addEventListener("visibilitychange",C),l=requestAnimationFrame(w)),{get mode(){return u.mode},get reason(){return u.reason},get frames(){return u.frames},update(S){a=Ve(t,S),u.mode==="still"&&E()},stop(){p=!0,cancelAnimationFrame(l),document.removeEventListener("visibilitychange",C)},dispose(){this.stop(),g.dispose()}}}var Ao=e=>(t,r,o)=>{let{shader:a,...i}=r;e(rt(t),a,{settings:i,reducedMotion:o.reducedMotion})},Pf=Ao(se),To=Ao(Mo);n();n();n();n();n();n();n();n();n();n();n();n();n();var oi=(e,t,r)=>e.style.setProperty(`--mf-${t}`,String(Number(r)));var ai=e=>e.kind==="boolean"?{name:e.name,kind:"boolean",default:e.default!==0}:{name:e.name,kind:"number",min:e.min,max:e.max,default:e.default};function ni(e,t){let r=[];for(let o of e.querySelectorAll("input[data-mf-set]")){let a=o.getAttribute("data-mf-set"),i=()=>{try{t.set(a,o.type==="checkbox"?o.checked:Number(o.value))}catch{}};o.addEventListener("input",i),r.push(()=>o.removeEventListener("input",i))}return()=>r.forEach(o=>o())}var qo=(e,t)=>{let r=Be(t.variables.map(ai)),o=(s,m)=>oi(e,`v-${s}`,typeof m=="boolean"?m?1:0:m);Object.entries(r.values()).forEach(([s,m])=>o(s,m));let a=r.onChange("*",s=>{o(s.name,s.value),e.dispatchEvent(new CustomEvent("mf:vars",{bubbles:!0,detail:r.values()}))}),i=ni(e,r);return{dispose(){a(),i()}}};ot({"scene-variables":qo,"shader-extra":To,"site-utils":pt,"ui-motion-piece":ar,"webcam-grid":Lt},{});})();
