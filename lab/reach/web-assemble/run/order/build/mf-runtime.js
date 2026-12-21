(()=>{var Of=Object.create;var Gl=Object.defineProperty;var Bf=Object.getOwnPropertyDescriptor;var kf=Object.getOwnPropertyNames;var zf=Object.getPrototypeOf,Gf=Object.prototype.hasOwnProperty;var Vf=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};var Gr=(n,e)=>()=>{try{return e||n((e={exports:{}}).exports,e),e.exports}catch(t){throw e=0,t}};var Hf=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of kf(e))!Gf.call(n,r)&&r!==t&&Gl(n,r,{get:()=>e[r],enumerable:!(i=Bf(e,r))||i.enumerable});return n};var Xo=(n,e,t)=>(t=n!=null?Of(zf(n)):{},Hf(e||!n||!n.__esModule?Gl(t,"default",{value:n,enumerable:!0}):t,n));var re,N=Vf(()=>{re={}});var of=Gr(Ne=>{"use strict";N();var yl=Symbol.for("react.transitional.element"),ev=Symbol.for("react.portal"),tv=Symbol.for("react.fragment"),nv=Symbol.for("react.strict_mode"),iv=Symbol.for("react.profiler"),rv=Symbol.for("react.consumer"),sv=Symbol.for("react.context"),ov=Symbol.for("react.forward_ref"),av=Symbol.for("react.suspense"),lv=Symbol.for("react.memo"),Kh=Symbol.for("react.lazy"),cv=Symbol.for("react.activity"),uv=Symbol.for("react.view_transition"),Yh=Symbol.iterator;function hv(n){return n===null||typeof n!="object"?null:(n=Yh&&n[Yh]||n["@@iterator"],typeof n=="function"?n:null)}var jh={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Qh=Object.assign,ef={};function ji(n,e,t){this.props=n,this.context=e,this.refs=ef,this.updater=t||jh}ji.prototype.isReactComponent={};ji.prototype.setState=function(n,e){if(typeof n!="object"&&typeof n!="function"&&n!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,n,e,"setState")};ji.prototype.forceUpdate=function(n){this.updater.enqueueForceUpdate(this,n,"forceUpdate")};function tf(){}tf.prototype=ji.prototype;function bl(n,e,t){this.props=n,this.context=e,this.refs=ef,this.updater=t||jh}var Sl=bl.prototype=new tf;Sl.constructor=bl;Qh(Sl,ji.prototype);Sl.isPureReactComponent=!0;var $h=Array.isArray;function _l(){}var nt={H:null,A:null,T:null,S:null},nf=Object.prototype.hasOwnProperty;function Ml(n,e,t){var i=t.ref;return{$$typeof:yl,type:n,key:e,ref:i!==void 0?i:null,props:t}}function fv(n,e){return Ml(n.type,e,n.props)}function wl(n){return typeof n=="object"&&n!==null&&n.$$typeof===yl}function dv(n){var e={"=":"=0",":":"=2"};return"$"+n.replace(/[=:]/g,function(t){return e[t]})}var Jh=/\/+/g;function vl(n,e){return typeof n=="object"&&n!==null&&n.key!=null?dv(""+n.key):e.toString(36)}function pv(n){switch(n.status){case"fulfilled":return n.value;case"rejected":throw n.reason;default:switch(typeof n.status=="string"?n.then(_l,_l):(n.status="pending",n.then(function(e){n.status==="pending"&&(n.status="fulfilled",n.value=e)},function(e){n.status==="pending"&&(n.status="rejected",n.reason=e)})),n.status){case"fulfilled":return n.value;case"rejected":throw n.reason}}throw n}function Ki(n,e,t,i,r){var s=typeof n;(s==="undefined"||s==="boolean")&&(n=null);var o=!1;if(n===null)o=!0;else switch(s){case"bigint":case"string":case"number":o=!0;break;case"object":switch(n.$$typeof){case yl:case ev:o=!0;break;case Kh:return o=n._init,Ki(o(n._payload),e,t,i,r)}}if(o)return r=r(n),o=i===""?"."+vl(n,0):i,$h(r)?(t="",o!=null&&(t=o.replace(Jh,"$&/")+"/"),Ki(r,e,t,"",function(c){return c})):r!=null&&(wl(r)&&(r=fv(r,t+(r.key==null||n&&n.key===r.key?"":(""+r.key).replace(Jh,"$&/")+"/")+o)),e.push(r)),1;o=0;var a=i===""?".":i+":";if($h(n))for(var l=0;l<n.length;l++)i=n[l],s=a+vl(i,l),o+=Ki(i,e,t,s,r);else if(l=hv(n),typeof l=="function")for(n=l.call(n),l=0;!(i=n.next()).done;)i=i.value,s=a+vl(i,l++),o+=Ki(i,e,t,s,r);else if(s==="object"){if(typeof n.then=="function")return Ki(pv(n),e,t,i,r);throw e=String(n),Error("Objects are not valid as a React child (found: "+(e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e)+"). If you meant to render a collection of children, use an array instead.")}return o}function Bo(n,e,t){if(n==null)return n;var i=[],r=0;return Ki(n,i,"","",function(s){return e.call(t,s,r++)}),i}function mv(n){if(n._status===-1){var e=n._result,t=e();t.then(function(i){(n._status===0||n._status===-1)&&(n._status=1,n._result=i,t.status===void 0&&(t.status="fulfilled",t.value=i))},function(i){(n._status===0||n._status===-1)&&(n._status=2,n._result=i,t.status===void 0&&(t.status="rejected",t.reason=i))}),n._status===-1&&(n._status=0,n._result=t)}if(n._status===1)return n._result.default;throw n._result}var Zh=typeof reportError=="function"?reportError:function(n){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var e=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof n=="object"&&n!==null&&typeof n.message=="string"?String(n.message):String(n),error:n});if(!window.dispatchEvent(e))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",n);return}console.error(n)};function rf(n){var e=nt.T,t={};t.types=e!==null?e.types:null,nt.T=t;try{var i=n(),r=nt.S;r!==null&&r(t,i),typeof i=="object"&&i!==null&&typeof i.then=="function"&&i.then(_l,Zh)}catch(s){Zh(s)}finally{e!==null&&t.types!==null&&(e.types=t.types),nt.T=e}}function sf(n){var e=nt.T;if(e!==null){var t=e.types;t===null?e.types=[n]:t.indexOf(n)===-1&&t.push(n)}else rf(sf.bind(null,n))}var gv={map:Bo,forEach:function(n,e,t){Bo(n,function(){e.apply(this,arguments)},t)},count:function(n){var e=0;return Bo(n,function(){e++}),e},toArray:function(n){return Bo(n,function(e){return e})||[]},only:function(n){if(!wl(n))throw Error("React.Children.only expected to receive a single React element child.");return n}};Ne.Activity=cv;Ne.Children=gv;Ne.Component=ji;Ne.Fragment=tv;Ne.Profiler=iv;Ne.PureComponent=bl;Ne.StrictMode=nv;Ne.Suspense=av;Ne.ViewTransition=uv;Ne.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=nt;Ne.__COMPILER_RUNTIME={__proto__:null,c:function(n){return nt.H.useMemoCache(n)}};Ne.addTransitionType=sf;Ne.cache=function(n){return function(){return n.apply(null,arguments)}};Ne.cacheSignal=function(){return null};Ne.cloneElement=function(n,e,t){if(n==null)throw Error("The argument must be a React element, but you passed "+n+".");var i=Qh({},n.props),r=n.key;if(e!=null)for(s in e.key!==void 0&&(r=""+e.key),e)!nf.call(e,s)||s==="key"||s==="__self"||s==="__source"||s==="ref"&&e.ref===void 0||(i[s]=e[s]);var s=arguments.length-2;if(s===1)i.children=t;else if(1<s){for(var o=Array(s),a=0;a<s;a++)o[a]=arguments[a+2];i.children=o}return Ml(n.type,r,i)};Ne.createContext=function(n){return n={$$typeof:sv,_currentValue:n,_currentValue2:n,_threadCount:0,Provider:null,Consumer:null},n.Provider=n,n.Consumer={$$typeof:rv,_context:n},n};Ne.createElement=function(n,e,t){var i,r={},s=null;if(e!=null)for(i in e.key!==void 0&&(s=""+e.key),e)nf.call(e,i)&&i!=="key"&&i!=="__self"&&i!=="__source"&&(r[i]=e[i]);var o=arguments.length-2;if(o===1)r.children=t;else if(1<o){for(var a=Array(o),l=0;l<o;l++)a[l]=arguments[l+2];r.children=a}if(n&&n.defaultProps)for(i in o=n.defaultProps,o)r[i]===void 0&&(r[i]=o[i]);return Ml(n,s,r)};Ne.createRef=function(){return{current:null}};Ne.forwardRef=function(n){return{$$typeof:ov,render:n}};Ne.isValidElement=wl;Ne.lazy=function(n){return{$$typeof:Kh,_payload:{_status:-1,_result:n},_init:mv}};Ne.memo=function(n,e){return{$$typeof:lv,type:n,compare:e===void 0?null:e}};Ne.startTransition=rf;Ne.unstable_useCacheRefresh=function(){return nt.H.useCacheRefresh()};Ne.use=function(n){return nt.H.use(n)};Ne.useActionState=function(n,e,t){return nt.H.useActionState(n,e,t)};Ne.useCallback=function(n,e){return nt.H.useCallback(n,e)};Ne.useContext=function(n){return nt.H.useContext(n)};Ne.useDebugValue=function(){};Ne.useDeferredValue=function(n,e){return nt.H.useDeferredValue(n,e)};Ne.useEffect=function(n,e){return nt.H.useEffect(n,e)};Ne.useEffectEvent=function(n){return nt.H.useEffectEvent(n)};Ne.useId=function(){return nt.H.useId()};Ne.useImperativeHandle=function(n,e,t){return nt.H.useImperativeHandle(n,e,t)};Ne.useInsertionEffect=function(n,e){return nt.H.useInsertionEffect(n,e)};Ne.useLayoutEffect=function(n,e){return nt.H.useLayoutEffect(n,e)};Ne.useMemo=function(n,e){return nt.H.useMemo(n,e)};Ne.useOptimistic=function(n,e){return nt.H.useOptimistic(n,e)};Ne.useReducer=function(n,e,t){return nt.H.useReducer(n,e,t)};Ne.useRef=function(n){return nt.H.useRef(n)};Ne.useState=function(n){return nt.H.useState(n)};Ne.useSyncExternalStore=function(n,e,t){return nt.H.useSyncExternalStore(n,e,t)};Ne.useTransition=function(){return nt.H.useTransition()};Ne.version="19.3.1"});var lf=Gr((c3,af)=>{"use strict";N();af.exports=of()});var uf=Gr(ko=>{"use strict";N();var xv=Symbol.for("react.transitional.element"),vv=Symbol.for("react.fragment");function cf(n,e,t){var i=null;if(t!==void 0&&(i=""+t),e.key!==void 0&&(i=""+e.key),"key"in e){t={};for(var r in e)r!=="key"&&(t[r]=e[r])}else t=e;return e=t.ref,{$$typeof:xv,type:n,key:i,ref:e!==void 0?e:null,props:t}}ko.Fragment=vv;ko.jsx=cf;ko.jsxs=cf});var Tl=Gr((d3,hf)=>{"use strict";N();hf.exports=uf()});N();N();N();function qf(n=document){try{let e=n.createElement("canvas");return!!(e.getContext("webgl2")||e.getContext("webgl"))}catch{return!1}}function Vl(n=window){let e=i=>n.matchMedia(i).matches,t=n.navigator;return{reducedMotion:e("(prefers-reduced-motion: reduce)"),coarsePointer:e("(pointer: coarse)"),saveData:t.connection?.saveData===!0||e("(prefers-reduced-data: reduce)"),webgl:qf(n.document),lowMemory:(t.deviceMemory??8)<=2,width:n.innerWidth,dpr:n.devicePixelRatio||1}}function Vr(n){let e=n.coarsePointer||n.width<700;return Math.min(n.dpr,e?1.5:2)}var Hl=(n=document.documentElement)=>getComputedStyle(n).direction==="rtl";var Yo=(n,e,t="")=>{n.setAttribute("data-mf-state",e),t&&n.setAttribute("data-mf-why",t.slice(0,120))};async function Xf(n,e,t,i){let r=n.getAttribute("data-mf-block")??"",s=e[r];if(!s)return Yo(n,"fallback","no adapter");try{let o=JSON.parse(n.getAttribute("data-mf-props")||"{}");n.style.position||="relative",n.style.isolation="isolate",await s(n,o,i,t[n.getAttribute("data-mf-at")??""]),Yo(n,"mounted")}catch(o){Yo(n,"fallback",String(o?.message??o))}}function Hr(n){let e=document.createElement("canvas");return e.setAttribute("aria-hidden","true"),e.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none",n.prepend(e),e}function Wl(n,e){let t=matchMedia("(prefers-reduced-motion: reduce)").matches,i={...Vl(),reducedMotion:t};window.__mf={reduced:t,mounted:0,total:0};let r=[...document.querySelectorAll("[data-mf-block]")],s=window.__mf;s.total=r.length,Promise.all(r.map(o=>Xf(o,n,e,i))).then(()=>{s.mounted=r.filter(o=>o.getAttribute("data-mf-state")==="mounted").length,s.done=!0})}N();N();N();N();var fc=0,ba=1,dc=2;var _r=1,pc=2,Bi=3,$n=0,Ut=1,vn=2,ai=0,ki=1,Sa=2,Ma=3,wa=4,mc=5;var li=100,gc=101,xc=102,vc=103,_c=104,yc=200,bc=201,Sc=202,Mc=203,Ta=204,Ea=205,wc=206,Tc=207,Ec=208,Ac=209,Rc=210,Cc=211,Pc=212,Ic=213,Lc=214,fs=0,ds=1,ps=2,Ri=3,ms=4,gs=5,xs=6,vs=7,Aa=0,Dc=1,Nc=2,_n=0,Ra=1,Ca=2,Pa=3,Ia=4,La=5,Da=6,Na=7;var Ua=300,ci=301,zi=302,Ws=303,qs=304,_s=1e3,pn=1001,ys=1002,mt=1003,Uc=1004;var yr=1005;var At=1006,Xs=1007;var Ln=1008;var qt=1009,Fa=1010,Oa=1011,Gi=1012,Ys=1013,un=1014,hn=1015,Xt=1016,$s=1017,Js=1018,ui=1020,Ba=35902,ka=35899,za=1021,Ga=1022,Yt=1023,Pn=1026,Dn=1027,Va=1028,Zs=1029,Jn=1030,Ks=1031;var js=1033,br=33776,Sr=33777,Mr=33778,wr=33779,Qs=35840,eo=35841,to=35842,no=35843,io=36196,ro=37492,so=37496,oo=37488,ao=37489,Tr=37490,lo=37491,co=37808,uo=37809,ho=37810,fo=37811,po=37812,mo=37813,go=37814,xo=37815,vo=37816,_o=37817,yo=37818,bo=37819,So=37820,Mo=37821,wo=36492,To=36494,Eo=36495,Ao=36283,Ro=36284,Er=36285,Co=36286;var sr=2300,bs=2301,us=2302,ma=2303,ga=2400,xa=2401,va=2402;var Fc=3200;var Ha=0,Oc=1,Nn="",Vt="srgb",or="srgb-linear",ar="linear",Ze="srgb";var hs=7680;var Bc=519,kc=512,zc=513,Gc=514,Wa=515,Vc=516,Hc=517,qa=518,Xa=519,Wc=35044;var Ya="300 es",Qt=2e3,lr=2001;function Yf(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function $f(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function cr(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function qc(){let n=cr("canvas");return n.style.display="block",n}var ql={},Ci=null;function $a(...n){let e="THREE."+n.shift();Ci?Ci("log",e,...n):console.log(e,...n)}function Xc(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function Ce(...n){n=Xc(n);let e="THREE."+n.shift();if(Ci)Ci("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Ie(...n){n=Xc(n);let e="THREE."+n.shift();if(Ci)Ci("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function rr(...n){let e=n.join(" ");e in ql||(ql[e]=!0,Ce(...n))}function Yc(n,e,t){return new Promise(function(i,r){function s(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:r();break;case n.TIMEOUT_EXPIRED:setTimeout(s,t);break;default:i()}}setTimeout(s,t)})}var $c={[fs]:fs,[ps]:xs,[ms]:ms,[Ri]:gs,[ds]:ds,[xs]:ps,[vs]:vs,[gs]:Ri},gn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let r=i[e];if(r!==void 0){let s=r.indexOf(t);s!==-1&&r.splice(s,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let r=i.slice(0);for(let s=0,o=r.length;s<o;s++)r[s].call(this,e);e.target=null}}},Pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var $o=Math.PI/180,Ss=180/Math.PI;function Ar(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Pt[n&255]+Pt[n>>8&255]+Pt[n>>16&255]+Pt[n>>24&255]+"-"+Pt[e&255]+Pt[e>>8&255]+"-"+Pt[e>>16&15|64]+Pt[e>>24&255]+"-"+Pt[t&63|128]+Pt[t>>8&255]+"-"+Pt[t>>16&255]+Pt[t>>24&255]+Pt[i&255]+Pt[i>>8&255]+Pt[i>>16&255]+Pt[i>>24&255]).toLowerCase()}function qe(n,e,t){return Math.max(e,Math.min(t,n))}function Jf(n,e){return(n%e+e)%e}function Jo(n,e,t){return(1-t)*n+t*e}function Jc(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function Ja(n){switch(n.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Zf(n,e){if(e.constructor===Float32Array)return n;let t=Ja(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(n/t,-1)}function Kf(n,e){if(e.constructor===Float32Array)return n;let t=Ja(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(n*t)}var Xe=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6],this.y=r[1]*t+r[4]*i+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),r=Math.sin(t),s=this.x-e.x,o=this.y-e.y;return this.x=s*i-o*r+e.x,this.y=s*r+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},xn=class{constructor(e=0,t=0,i=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=r}static slerpFlat(e,t,i,r,s,o,a){let l=i[r+0],c=i[r+1],u=i[r+2],m=i[r+3],h=s[o+0],g=s[o+1],x=s[o+2],y=s[o+3];if(m!==y||l!==h||c!==g||u!==x){let d=l*h+c*g+u*x+m*y;d<0&&(h=-h,g=-g,x=-x,y=-y,d=-d);let f=1-a;if(d<.9995){let S=Math.acos(d),E=Math.sin(S);f=Math.sin(f*S)/E,a=Math.sin(a*S)/E,l=l*f+h*a,c=c*f+g*a,u=u*f+x*a,m=m*f+y*a}else{l=l*f+h*a,c=c*f+g*a,u=u*f+x*a,m=m*f+y*a;let S=1/Math.sqrt(l*l+c*c+u*u+m*m);l*=S,c*=S,u*=S,m*=S}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=m}static multiplyQuaternionsFlat(e,t,i,r,s,o){let a=i[r],l=i[r+1],c=i[r+2],u=i[r+3],m=s[o],h=s[o+1],g=s[o+2],x=s[o+3];return e[t]=a*x+u*m+l*g-c*h,e[t+1]=l*x+u*h+c*m-a*g,e[t+2]=c*x+u*g+a*h-l*m,e[t+3]=u*x-a*m-l*h-c*g,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,r){return this._x=e,this._y=t,this._z=i,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,r=e._y,s=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),u=a(r/2),m=a(s/2),h=l(i/2),g=l(r/2),x=l(s/2);switch(o){case"XYZ":this._x=h*u*m+c*g*x,this._y=c*g*m-h*u*x,this._z=c*u*x+h*g*m,this._w=c*u*m-h*g*x;break;case"YXZ":this._x=h*u*m+c*g*x,this._y=c*g*m-h*u*x,this._z=c*u*x-h*g*m,this._w=c*u*m+h*g*x;break;case"ZXY":this._x=h*u*m-c*g*x,this._y=c*g*m+h*u*x,this._z=c*u*x+h*g*m,this._w=c*u*m-h*g*x;break;case"ZYX":this._x=h*u*m-c*g*x,this._y=c*g*m+h*u*x,this._z=c*u*x-h*g*m,this._w=c*u*m+h*g*x;break;case"YZX":this._x=h*u*m+c*g*x,this._y=c*g*m+h*u*x,this._z=c*u*x-h*g*m,this._w=c*u*m-h*g*x;break;case"XZY":this._x=h*u*m-c*g*x,this._y=c*g*m-h*u*x,this._z=c*u*x+h*g*m,this._w=c*u*m+h*g*x;break;default:Ce("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,r=Math.sin(i);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],r=t[4],s=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],m=t[10],h=i+a+m;if(h>0){let g=.5/Math.sqrt(h+1);this._w=.25/g,this._x=(u-l)*g,this._y=(s-c)*g,this._z=(o-r)*g}else if(i>a&&i>m){let g=2*Math.sqrt(1+i-a-m);this._w=(u-l)/g,this._x=.25*g,this._y=(r+o)/g,this._z=(s+c)/g}else if(a>m){let g=2*Math.sqrt(1+a-i-m);this._w=(s-c)/g,this._x=(r+o)/g,this._y=.25*g,this._z=(l+u)/g}else{let g=2*Math.sqrt(1+m-i-a);this._w=(o-r)/g,this._x=(s+c)/g,this._y=(l+u)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(qe(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let r=Math.min(1,t/i);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+o*a+r*c-s*l,this._y=r*u+o*l+s*a-i*c,this._z=s*u+o*c+i*l-r*a,this._w=o*u-i*a-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,r=e._y,s=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,r=-r,s=-s,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+r*t,this._z=this._z*l+s*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),r=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(r*Math.sin(e),r*Math.cos(e),s*Math.sin(t),s*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},z=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Xl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Xl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6]*r,this.y=s[1]*t+s[4]*i+s[7]*r,this.z=s[2]*t+s[5]*i+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=e.elements,o=1/(s[3]*t+s[7]*i+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*i+s[8]*r+s[12])*o,this.y=(s[1]*t+s[5]*i+s[9]*r+s[13])*o,this.z=(s[2]*t+s[6]*i+s[10]*r+s[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,r=this.z,s=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*r-a*i),u=2*(a*t-s*r),m=2*(s*i-o*t);return this.x=t+l*c+o*m-a*u,this.y=i+l*u+a*c-s*m,this.z=r+l*m+s*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*i+s[8]*r,this.y=s[1]*t+s[5]*i+s[9]*r,this.z=s[2]*t+s[6]*i+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,r=e.y,s=e.z,o=t.x,a=t.y,l=t.z;return this.x=r*l-s*a,this.y=s*o-i*l,this.z=i*a-r*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Zo.copy(this).projectOnVector(e),this.sub(Zo)}reflect(e){return this.sub(Zo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(qe(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,r=this.z-e.z;return t*t+i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let r=Math.sin(t)*e;return this.x=r*Math.sin(i),this.y=Math.cos(t)*e,this.z=r*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zo=new z,Xl=new xn,Le=class{static{this.prototype.isMatrix3=!0}constructor(e,t,i,r,s,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,l,c)}set(e,t,i,r,s,o,a,l,c){let u=this.elements;return u[0]=e,u[1]=r,u[2]=a,u[3]=t,u[4]=s,u[5]=l,u[6]=i,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],u=i[4],m=i[7],h=i[2],g=i[5],x=i[8],y=r[0],d=r[3],f=r[6],S=r[1],E=r[4],w=r[7],A=r[2],M=r[5],p=r[8];return s[0]=o*y+a*S+l*A,s[3]=o*d+a*E+l*M,s[6]=o*f+a*w+l*p,s[1]=c*y+u*S+m*A,s[4]=c*d+u*E+m*M,s[7]=c*f+u*w+m*p,s[2]=h*y+g*S+x*A,s[5]=h*d+g*E+x*M,s[8]=h*f+g*w+x*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-i*s*u+i*a*l+r*s*c-r*o*l}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],m=u*o-a*c,h=a*l-u*s,g=c*s-o*l,x=t*m+i*h+r*g;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/x;return e[0]=m*y,e[1]=(r*c-u*i)*y,e[2]=(a*i-r*o)*y,e[3]=h*y,e[4]=(u*t-r*l)*y,e[5]=(r*s-a*t)*y,e[6]=g*y,e[7]=(i*l-c*t)*y,e[8]=(o*t-i*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,r,s,o,a){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-r*c,r*l,-r*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return rr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ko.makeScale(e,t)),this}rotate(e){return rr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ko.makeRotation(-e)),this}translate(e,t){return rr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ko.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<9;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ko=new Le,Yl=new Le().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$l=new Le().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function jf(){let n={enabled:!0,workingColorSpace:or,spaces:{},convert:function(r,s,o){return this.enabled===!1||s===o||!s||!o||(this.spaces[s].transfer===Ze&&(r.r=Cn(r.r),r.g=Cn(r.g),r.b=Cn(r.b)),this.spaces[s].primaries!==this.spaces[o].primaries&&(r.applyMatrix3(this.spaces[s].toXYZ),r.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===Ze&&(r.r=Ai(r.r),r.g=Ai(r.g),r.b=Ai(r.b))),r},workingToColorSpace:function(r,s){return this.convert(r,this.workingColorSpace,s)},colorSpaceToWorking:function(r,s){return this.convert(r,s,this.workingColorSpace)},getPrimaries:function(r){return this.spaces[r].primaries},getTransfer:function(r){return r===Nn?ar:this.spaces[r].transfer},getToneMappingMode:function(r){return this.spaces[r].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(r,s=this.workingColorSpace){return r.fromArray(this.spaces[s].luminanceCoefficients)},define:function(r){Object.assign(this.spaces,r)},_getMatrix:function(r,s,o){return r.copy(this.spaces[o].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(r){return this.spaces[r].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(r=this.workingColorSpace){return this.spaces[r].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[or]:{primaries:e,whitePoint:i,transfer:ar,toXYZ:Yl,fromXYZ:$l,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Vt},outputColorSpaceConfig:{drawingBufferColorSpace:Vt}},[Vt]:{primaries:e,whitePoint:i,transfer:Ze,toXYZ:Yl,fromXYZ:$l,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Vt}}}),n}var We=jf();function Cn(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ai(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}var pi,Ms=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{pi===void 0&&(pi=cr("canvas")),pi.width=e.width,pi.height=e.height;let r=pi.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=pi}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=cr("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let r=i.getImageData(0,0,e.width,e.height),s=r.data;for(let o=0;o<s.length;o++)s[o]=Cn(s[o]/255)*255;return i.putImageData(r,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(Cn(t[i]/255)*255):t[i]=Cn(t[i]);return{data:t,width:e.width,height:e.height}}else return Ce("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Qf=0,Pi=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Qf++}),this.uuid=Ar(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let o=0,a=r.length;o<a;o++)r[o].isDataTexture?s.push(jo(r[o].image)):s.push(jo(r[o]))}else s=jo(r);i.url=s}return t||(e.images[this.uuid]=i),i}};function jo(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Ms.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(Ce("Texture: Unable to serialize Texture."),{})}var ed=0,Qo=new z,kt=class n extends gn{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=pn,r=pn,s=At,o=Ln,a=Yt,l=qt,c=n.DEFAULT_ANISOTROPY,u=Nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ed++}),this.uuid=Ar(),this.name="",this.source=new Pi(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=r,this.magFilter=s,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Xe(0,0),this.repeat=new Xe(1,1),this.center=new Xe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Le,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Qo).x}get height(){return this.source.getSize(Qo).y}get depth(){return this.source.getSize(Qo).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){Ce(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){Ce(`Texture.setValues(): property '${t}' does not exist.`);continue}r&&i&&r.isVector2&&i.isVector2||r&&i&&r.isVector3&&i.isVector3||r&&i&&r.isMatrix3&&i.isMatrix3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ua)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case _s:e.x=e.x-Math.floor(e.x);break;case pn:e.x=e.x<0?0:1;break;case ys:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case _s:e.y=e.y-Math.floor(e.y);break;case pn:e.y=e.y<0?0:1;break;case ys:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};kt.DEFAULT_IMAGE=null;kt.DEFAULT_MAPPING=Ua;kt.DEFAULT_ANISOTROPY=1;var ct=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,i=0,r=1){this.x=e,this.y=t,this.z=i,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,r){return this.x=e,this.y=t,this.z=i,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,r=this.z,s=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*r+o[12]*s,this.y=o[1]*t+o[5]*i+o[9]*r+o[13]*s,this.z=o[2]*t+o[6]*i+o[10]*r+o[14]*s,this.w=o[3]*t+o[7]*i+o[11]*r+o[15]*s,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,r,s,l=e.elements,c=l[0],u=l[4],m=l[8],h=l[1],g=l[5],x=l[9],y=l[2],d=l[6],f=l[10];if(Math.abs(u-h)<.01&&Math.abs(m-y)<.01&&Math.abs(x-d)<.01){if(Math.abs(u+h)<.1&&Math.abs(m+y)<.1&&Math.abs(x+d)<.1&&Math.abs(c+g+f-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(c+1)/2,w=(g+1)/2,A=(f+1)/2,M=(u+h)/4,p=(m+y)/4,b=(x+d)/4;return E>w&&E>A?E<.01?(i=0,r=.707106781,s=.707106781):(i=Math.sqrt(E),r=M/i,s=p/i):w>A?w<.01?(i=.707106781,r=0,s=.707106781):(r=Math.sqrt(w),i=M/r,s=b/r):A<.01?(i=.707106781,r=.707106781,s=0):(s=Math.sqrt(A),i=p/s,r=b/s),this.set(i,r,s,t),this}let S=Math.sqrt((d-x)*(d-x)+(m-y)*(m-y)+(h-u)*(h-u));return Math.abs(S)<.001&&(S=1),this.x=(d-x)/S,this.y=(m-y)/S,this.z=(h-u)/S,this.w=Math.acos((c+g+f-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=qe(this.x,e.x,t.x),this.y=qe(this.y,e.y,t.y),this.z=qe(this.z,e.z,t.z),this.w=qe(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=qe(this.x,e,t),this.y=qe(this.y,e,t),this.z=qe(this.z,e,t),this.w=qe(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(qe(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ws=class extends gn{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:At,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new ct(0,0,e,t),this.scissorTest=!1,this.viewport=new ct(0,0,e,t),this.textures=[];let r=i.count;for(let s=0;s<r;s++)this.textures[s]=new kt({width:e,height:t,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:At,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let r=0,s=this.textures.length;r<s;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=i,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let r=Object.assign({},e.textures[t].image);this.textures[t].source=new Pi(r)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nt=class extends ws{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},ur=class extends kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=mt,this.minFilter=mt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ts=class extends kt{constructor(e=null,t=1,i=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:r},this.magFilter=mt,this.minFilter=mt,this.wrapR=pn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var ut=class n{static{this.prototype.isMatrix4=!0}constructor(e,t,i,r,s,o,a,l,c,u,m,h,g,x,y,d){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,r,s,o,a,l,c,u,m,h,g,x,y,d)}set(e,t,i,r,s,o,a,l,c,u,m,h,g,x,y,d){let f=this.elements;return f[0]=e,f[4]=t,f[8]=i,f[12]=r,f[1]=s,f[5]=o,f[9]=a,f[13]=l,f[2]=c,f[6]=u,f[10]=m,f[14]=h,f[3]=g,f[7]=x,f[11]=y,f[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new n().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,r=1/mi.setFromMatrixColumn(e,0).length(),s=1/mi.setFromMatrixColumn(e,1).length(),o=1/mi.setFromMatrixColumn(e,2).length();return t[0]=i[0]*r,t[1]=i[1]*r,t[2]=i[2]*r,t[3]=0,t[4]=i[4]*s,t[5]=i[5]*s,t[6]=i[6]*s,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,r=e.y,s=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(r),c=Math.sin(r),u=Math.cos(s),m=Math.sin(s);if(e.order==="XYZ"){let h=o*u,g=o*m,x=a*u,y=a*m;t[0]=l*u,t[4]=-l*m,t[8]=c,t[1]=g+x*c,t[5]=h-y*c,t[9]=-a*l,t[2]=y-h*c,t[6]=x+g*c,t[10]=o*l}else if(e.order==="YXZ"){let h=l*u,g=l*m,x=c*u,y=c*m;t[0]=h+y*a,t[4]=x*a-g,t[8]=o*c,t[1]=o*m,t[5]=o*u,t[9]=-a,t[2]=g*a-x,t[6]=y+h*a,t[10]=o*l}else if(e.order==="ZXY"){let h=l*u,g=l*m,x=c*u,y=c*m;t[0]=h-y*a,t[4]=-o*m,t[8]=x+g*a,t[1]=g+x*a,t[5]=o*u,t[9]=y-h*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let h=o*u,g=o*m,x=a*u,y=a*m;t[0]=l*u,t[4]=x*c-g,t[8]=h*c+y,t[1]=l*m,t[5]=y*c+h,t[9]=g*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let h=o*l,g=o*c,x=a*l,y=a*c;t[0]=l*u,t[4]=y-h*m,t[8]=x*m+g,t[1]=m,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=g*m+x,t[10]=h-y*m}else if(e.order==="XZY"){let h=o*l,g=o*c,x=a*l,y=a*c;t[0]=l*u,t[4]=-m,t[8]=c*u,t[1]=h*m+y,t[5]=o*u,t[9]=g*m-x,t[2]=x*m-g,t[6]=a*u,t[10]=y*m+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(td,e,nd)}lookAt(e,t,i){let r=this.elements;return zt.subVectors(e,t),zt.lengthSq()===0&&(zt.z=1),zt.normalize(),On.crossVectors(i,zt),On.lengthSq()===0&&(Math.abs(i.z)===1?zt.x+=1e-4:zt.z+=1e-4,zt.normalize(),On.crossVectors(i,zt)),On.normalize(),Wr.crossVectors(zt,On),r[0]=On.x,r[4]=Wr.x,r[8]=zt.x,r[1]=On.y,r[5]=Wr.y,r[9]=zt.y,r[2]=On.z,r[6]=Wr.z,r[10]=zt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,r=t.elements,s=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],u=i[1],m=i[5],h=i[9],g=i[13],x=i[2],y=i[6],d=i[10],f=i[14],S=i[3],E=i[7],w=i[11],A=i[15],M=r[0],p=r[4],b=r[8],U=r[12],C=r[1],L=r[5],k=r[9],Y=r[13],I=r[2],q=r[6],K=r[10],V=r[14],ne=r[3],W=r[7],Q=r[11],ee=r[15];return s[0]=o*M+a*C+l*I+c*ne,s[4]=o*p+a*L+l*q+c*W,s[8]=o*b+a*k+l*K+c*Q,s[12]=o*U+a*Y+l*V+c*ee,s[1]=u*M+m*C+h*I+g*ne,s[5]=u*p+m*L+h*q+g*W,s[9]=u*b+m*k+h*K+g*Q,s[13]=u*U+m*Y+h*V+g*ee,s[2]=x*M+y*C+d*I+f*ne,s[6]=x*p+y*L+d*q+f*W,s[10]=x*b+y*k+d*K+f*Q,s[14]=x*U+y*Y+d*V+f*ee,s[3]=S*M+E*C+w*I+A*ne,s[7]=S*p+E*L+w*q+A*W,s[11]=S*b+E*k+w*K+A*Q,s[15]=S*U+E*Y+w*V+A*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],m=e[6],h=e[10],g=e[14],x=e[3],y=e[7],d=e[11],f=e[15],S=l*g-c*h,E=a*g-c*m,w=a*h-l*m,A=o*g-c*u,M=o*h-l*u,p=o*m-a*u;return t*(y*S-d*E+f*w)-i*(x*S-d*A+f*M)+r*(x*E-y*A+f*p)-s*(x*w-y*M+d*p)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],r=e[8],s=e[1],o=e[5],a=e[9],l=e[2],c=e[6],u=e[10];return t*(o*u-a*c)-i*(s*u-a*l)+r*(s*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],r=e[2],s=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],m=e[9],h=e[10],g=e[11],x=e[12],y=e[13],d=e[14],f=e[15],S=t*a-i*o,E=t*l-r*o,w=t*c-s*o,A=i*l-r*a,M=i*c-s*a,p=r*c-s*l,b=u*y-m*x,U=u*d-h*x,C=u*f-g*x,L=m*d-h*y,k=m*f-g*y,Y=h*f-g*d,I=S*Y-E*k+w*L+A*C-M*U+p*b;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/I;return e[0]=(a*Y-l*k+c*L)*q,e[1]=(r*k-i*Y-s*L)*q,e[2]=(y*p-d*M+f*A)*q,e[3]=(h*M-m*p-g*A)*q,e[4]=(l*C-o*Y-c*U)*q,e[5]=(t*Y-r*C+s*U)*q,e[6]=(d*w-x*p-f*E)*q,e[7]=(u*p-h*w+g*E)*q,e[8]=(o*k-a*C+c*b)*q,e[9]=(i*C-t*k-s*b)*q,e[10]=(x*M-y*w+f*S)*q,e[11]=(m*w-u*M-g*S)*q,e[12]=(a*U-o*L-l*b)*q,e[13]=(t*L-i*U+r*b)*q,e[14]=(y*E-x*A-d*S)*q,e[15]=(u*A-m*E+h*S)*q,this}scale(e){let t=this.elements,i=e.x,r=e.y,s=e.z;return t[0]*=i,t[4]*=r,t[8]*=s,t[1]*=i,t[5]*=r,t[9]*=s,t[2]*=i,t[6]*=r,t[10]*=s,t[3]*=i,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,r))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),r=Math.sin(t),s=1-i,o=e.x,a=e.y,l=e.z,c=s*o,u=s*a;return this.set(c*o+i,c*a-r*l,c*l+r*a,0,c*a+r*l,u*a+i,u*l-r*o,0,c*l-r*a,u*l+r*o,s*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,r,s,o){return this.set(1,i,s,0,e,1,o,0,t,r,1,0,0,0,0,1),this}compose(e,t,i){let r=this.elements,s=t._x,o=t._y,a=t._z,l=t._w,c=s+s,u=o+o,m=a+a,h=s*c,g=s*u,x=s*m,y=o*u,d=o*m,f=a*m,S=l*c,E=l*u,w=l*m,A=i.x,M=i.y,p=i.z;return r[0]=(1-(y+f))*A,r[1]=(g+w)*A,r[2]=(x-E)*A,r[3]=0,r[4]=(g-w)*M,r[5]=(1-(h+f))*M,r[6]=(d+S)*M,r[7]=0,r[8]=(x+E)*p,r[9]=(d-S)*p,r[10]=(1-(h+y))*p,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,i){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),t.identity(),this;let o=mi.set(r[0],r[1],r[2]).length(),a=mi.set(r[4],r[5],r[6]).length(),l=mi.set(r[8],r[9],r[10]).length();s<0&&(o=-o),sn.copy(this);let c=1/o,u=1/a,m=1/l;return sn.elements[0]*=c,sn.elements[1]*=c,sn.elements[2]*=c,sn.elements[4]*=u,sn.elements[5]*=u,sn.elements[6]*=u,sn.elements[8]*=m,sn.elements[9]*=m,sn.elements[10]*=m,t.setFromRotationMatrix(sn),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,r,s,o,a=Qt,l=!1){let c=this.elements,u=2*s/(t-e),m=2*s/(i-r),h=(t+e)/(t-e),g=(i+r)/(i-r),x,y;if(l)x=s/(o-s),y=o*s/(o-s);else if(a===Qt)x=-(o+s)/(o-s),y=-2*o*s/(o-s);else if(a===lr)x=-o/(o-s),y=-o*s/(o-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=m,c[9]=g,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,r,s,o,a=Qt,l=!1){let c=this.elements,u=2/(t-e),m=2/(i-r),h=-(t+e)/(t-e),g=-(i+r)/(i-r),x,y;if(l)x=1/(o-s),y=o/(o-s);else if(a===Qt)x=-2/(o-s),y=-(o+s)/(o-s);else if(a===lr)x=-1/(o-s),y=-s/(o-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=m,c[9]=0,c[13]=g,c[2]=0,c[6]=0,c[10]=x,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let r=0;r<16;r++)if(t[r]!==i[r])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}},mi=new z,sn=new ut,td=new z(0,0,0),nd=new z(1,1,1),On=new z,Wr=new z,zt=new z,Jl=new ut,Zl=new xn,Ii=class n{constructor(e=0,t=0,i=0,r=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,r=this._order){return this._x=e,this._y=t,this._z=i,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let r=e.elements,s=r[0],o=r[4],a=r[8],l=r[1],c=r[5],u=r[9],m=r[2],h=r[6],g=r[10];switch(t){case"XYZ":this._y=Math.asin(qe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,g),this._z=Math.atan2(-o,s)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-qe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,g),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-m,s),this._z=0);break;case"ZXY":this._x=Math.asin(qe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-m,g),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-qe(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(h,g),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(qe(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-m,s)):(this._x=0,this._y=Math.atan2(a,g));break;case"XZY":this._z=Math.asin(-qe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,s)):(this._x=Math.atan2(-u,g),this._y=0);break;default:Ce("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Jl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Jl,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Zl.setFromEuler(this),this.setFromQuaternion(Zl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ii.DEFAULT_ORDER="XYZ";var hr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},id=0,Kl=new z,gi=new xn,Mn=new ut,qr=new z,er=new z,rd=new z,sd=new xn,jl=new z(1,0,0),Ql=new z(0,1,0),ec=new z(0,0,1),tc={type:"added"},od={type:"removed"},xi={type:"childadded",child:null},ea={type:"childremoved",child:null},cn=class n extends gn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:id++}),this.uuid=Ar(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new z,t=new Ii,i=new xn,r=new z(1,1,1);function s(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(s),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new ut},normalMatrix:{value:new Le}}),this.matrix=new ut,this.matrixWorld=new ut,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new hr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.multiply(gi),this}rotateOnWorldAxis(e,t){return gi.setFromAxisAngle(e,t),this.quaternion.premultiply(gi),this}rotateX(e){return this.rotateOnAxis(jl,e)}rotateY(e){return this.rotateOnAxis(Ql,e)}rotateZ(e){return this.rotateOnAxis(ec,e)}translateOnAxis(e,t){return Kl.copy(e).applyQuaternion(this.quaternion),this.position.add(Kl.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(jl,e)}translateY(e){return this.translateOnAxis(Ql,e)}translateZ(e){return this.translateOnAxis(ec,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Mn.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?qr.copy(e):qr.set(e,t,i);let r=this.parent;this.updateWorldMatrix(!0,!1),er.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Mn.lookAt(er,qr,this.up):Mn.lookAt(qr,er,this.up),this.quaternion.setFromRotationMatrix(Mn),r&&(Mn.extractRotation(r.matrixWorld),gi.setFromRotationMatrix(Mn),this.quaternion.premultiply(gi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ie("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tc),xi.child=e,this.dispatchEvent(xi),xi.child=null):Ie("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(od),ea.child=e,this.dispatchEvent(ea),ea.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Mn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Mn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Mn),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tc),xi.child=e,this.dispatchEvent(xi),xi.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,r=this.children.length;i<r;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let r=this.children;for(let s=0,o=r.length;s<o;s++)r[s].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,e,rd),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(er,sd,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,r=e.z,s=this.matrix.elements;s[12]+=t-s[0]*t-s[4]*i-s[8]*r,s[13]+=i-s[1]*t-s[5]*i-s[9]*r,s[14]+=r-s[2]*t-s[6]*i-s[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,r=t.length;i<r;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let s=this.children;for(let o=0,a=s.length;o<a;o++)s[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(a=>({...a})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function s(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let m=l[c];s(e.shapes,m)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(s(e.materials,this.material[l]));r.material=a}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let a=0;a<this.children.length;a++)r.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];r.animations.push(s(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),m=o(e.shapes),h=o(e.skeletons),g=o(e.animations),x=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),m.length>0&&(i.shapes=m),h.length>0&&(i.skeletons=h),g.length>0&&(i.animations=g),x.length>0&&(i.nodes=x)}return i.object=r,i;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let r=e.children[i];this.add(r.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};cn.DEFAULT_UP=new z(0,1,0);cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ii=class extends cn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ad={type:"move"},Li=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ii,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ii,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ii,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let r=null,s=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let d=t.getJointPose(y,i),f=this._getHandJoint(c,y);d!==null&&(f.matrix.fromArray(d.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=d.radius),f.visible=d!==null}let u=c.joints["index-finger-tip"],m=c.joints["thumb-tip"],h=u.position.distanceTo(m.position),g=.02,x=.005;c.inputState.pinching&&h>g+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=g-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(r=t.getPose(e.targetRaySpace,i),r===null&&s!==null&&(r=s),r!==null&&(a.matrix.fromArray(r.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,r.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(r.linearVelocity)):a.hasLinearVelocity=!1,r.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(r.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ad)))}return a!==null&&(a.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new ii;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},Zc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bn={h:0,s:0,l:0},Xr={h:0,s:0,l:0};function ta(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}var $e=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,We.colorSpaceToWorking(this,t),this}setRGB(e,t,i,r=We.workingColorSpace){return this.r=e,this.g=t,this.b=i,We.colorSpaceToWorking(this,r),this}setHSL(e,t,i,r=We.workingColorSpace){if(e=Jf(e,1),t=qe(t,0,1),i=qe(i,0,1),t===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+t):i+t-i*t,o=2*i-s;this.r=ta(o,s,e+1/3),this.g=ta(o,s,e),this.b=ta(o,s,e-1/3)}return We.colorSpaceToWorking(this,r),this}setStyle(e,t=Vt){function i(s){s!==void 0&&parseFloat(s)<1&&Ce("Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,o=r[1],a=r[2];switch(o){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,t);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:Ce("Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],o=s.length;if(o===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(s,16),t);Ce("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Vt){let i=Zc[e.toLowerCase()];return i!==void 0?this.setHex(i,t):Ce("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Cn(e.r),this.g=Cn(e.g),this.b=Cn(e.b),this}copyLinearToSRGB(e){return this.r=Ai(e.r),this.g=Ai(e.g),this.b=Ai(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Vt){return We.workingToColorSpace(It.copy(this),e),Math.round(qe(It.r*255,0,255))*65536+Math.round(qe(It.g*255,0,255))*256+Math.round(qe(It.b*255,0,255))}getHexString(e=Vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=We.workingColorSpace){We.workingToColorSpace(It.copy(this),t);let i=It.r,r=It.g,s=It.b,o=Math.max(i,r,s),a=Math.min(i,r,s),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let m=o-a;switch(c=u<=.5?m/(o+a):m/(2-o-a),o){case i:l=(r-s)/m+(r<s?6:0);break;case r:l=(s-i)/m+2;break;case s:l=(i-r)/m+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=We.workingColorSpace){return We.workingToColorSpace(It.copy(this),t),e.r=It.r,e.g=It.g,e.b=It.b,e}getStyle(e=Vt){We.workingToColorSpace(It.copy(this),e);let t=It.r,i=It.g,r=It.b;return e!==Vt?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(r*255)})`}offsetHSL(e,t,i){return this.getHSL(Bn),this.setHSL(Bn.h+e,Bn.s+t,Bn.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(Bn),e.getHSL(Xr);let i=Jo(Bn.h,Xr.h,t),r=Jo(Bn.s,Xr.s,t),s=Jo(Bn.l,Xr.l,t);return this.setHSL(i,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*i+s[6]*r,this.g=s[1]*t+s[4]*i+s[7]*r,this.b=s[2]*t+s[5]*i+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},It=new $e;$e.NAMES=Zc;var on=new z,wn=new z,na=new z,Tn=new z,vi=new z,_i=new z,nc=new z,ia=new z,ra=new z,sa=new z,oa=new ct,aa=new ct,la=new ct,Vn=class n{constructor(e=new z,t=new z,i=new z){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,r){r.subVectors(i,t),on.subVectors(e,t),r.cross(on);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,i,r,s){on.subVectors(r,t),wn.subVectors(i,t),na.subVectors(e,t);let o=on.dot(on),a=on.dot(wn),l=on.dot(na),c=wn.dot(wn),u=wn.dot(na),m=o*c-a*a;if(m===0)return s.set(0,0,0),null;let h=1/m,g=(c*l-a*u)*h,x=(o*u-a*l)*h;return s.set(1-g-x,x,g)}static containsPoint(e,t,i,r){return this.getBarycoord(e,t,i,r,Tn)===null?!1:Tn.x>=0&&Tn.y>=0&&Tn.x+Tn.y<=1}static getInterpolation(e,t,i,r,s,o,a,l){return this.getBarycoord(e,t,i,r,Tn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,Tn.x),l.addScaledVector(o,Tn.y),l.addScaledVector(a,Tn.z),l)}static getInterpolatedAttribute(e,t,i,r,s,o){return oa.setScalar(0),aa.setScalar(0),la.setScalar(0),oa.fromBufferAttribute(e,t),aa.fromBufferAttribute(e,i),la.fromBufferAttribute(e,r),o.setScalar(0),o.addScaledVector(oa,s.x),o.addScaledVector(aa,s.y),o.addScaledVector(la,s.z),o}static isFrontFacing(e,t,i,r){return on.subVectors(i,t),wn.subVectors(e,t),on.cross(wn).dot(r)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,r){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,i,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return on.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),on.cross(wn).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,r,s){return n.getInterpolation(e,this.a,this.b,this.c,t,i,r,s)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,r=this.b,s=this.c,o,a;vi.subVectors(r,i),_i.subVectors(s,i),ia.subVectors(e,i);let l=vi.dot(ia),c=_i.dot(ia);if(l<=0&&c<=0)return t.copy(i);ra.subVectors(e,r);let u=vi.dot(ra),m=_i.dot(ra);if(u>=0&&m<=u)return t.copy(r);let h=l*m-u*c;if(h<=0&&l>=0&&u<=0&&l-u>0)return o=l/(l-u),t.copy(i).addScaledVector(vi,o);sa.subVectors(e,s);let g=vi.dot(sa),x=_i.dot(sa);if(x>=0&&g<=x)return t.copy(s);let y=g*c-l*x;if(y<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(i).addScaledVector(_i,a);let d=u*x-g*m;if(d<=0&&m-u>=0&&g-x>=0)return nc.subVectors(s,r),a=(m-u)/(m-u+(g-x)),t.copy(r).addScaledVector(nc,a);let f=1/(d+y+h);return o=y*f,a=h*f,t.copy(i).addScaledVector(vi,o).addScaledVector(_i,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Hn=class{constructor(e=new z(1/0,1/0,1/0),t=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(an.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(an.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=an.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let s=i.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=s.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,an):an.fromBufferAttribute(s,o),an.applyMatrix4(e.matrixWorld),this.expandByPoint(an);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Yr.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Yr.copy(i.boundingBox)),Yr.applyMatrix4(e.matrixWorld),this.union(Yr)}let r=e.children;for(let s=0,o=r.length;s<o;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,an),an.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(tr),$r.subVectors(this.max,tr),yi.subVectors(e.a,tr),bi.subVectors(e.b,tr),Si.subVectors(e.c,tr),kn.subVectors(bi,yi),zn.subVectors(Si,bi),Qn.subVectors(yi,Si);let t=[0,-kn.z,kn.y,0,-zn.z,zn.y,0,-Qn.z,Qn.y,kn.z,0,-kn.x,zn.z,0,-zn.x,Qn.z,0,-Qn.x,-kn.y,kn.x,0,-zn.y,zn.x,0,-Qn.y,Qn.x,0];return!ca(t,yi,bi,Si,$r)||(t=[1,0,0,0,1,0,0,0,1],!ca(t,yi,bi,Si,$r))?!1:(Jr.crossVectors(kn,zn),t=[Jr.x,Jr.y,Jr.z],ca(t,yi,bi,Si,$r))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,an).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(an).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(En[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),En[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),En[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),En[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),En[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),En[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),En[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),En[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(En),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},En=[new z,new z,new z,new z,new z,new z,new z,new z],an=new z,Yr=new Hn,yi=new z,bi=new z,Si=new z,kn=new z,zn=new z,Qn=new z,tr=new z,$r=new z,Jr=new z,ei=new z;function ca(n,e,t,i,r){for(let s=0,o=n.length-3;s<=o;s+=3){ei.fromArray(n,s);let a=r.x*Math.abs(ei.x)+r.y*Math.abs(ei.y)+r.z*Math.abs(ei.z),l=e.dot(ei),c=t.dot(ei),u=i.dot(ei);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}var Rn=ld();function ld(){let n=new ArrayBuffer(4),e=new Float32Array(n),t=new Uint32Array(n),i=new Uint32Array(512),r=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[l|256]=32768,r[l]=24,r[l|256]=24):c<-14?(i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,r[l]=-c-1,r[l|256]=-c-1):c<=15?(i[l]=c+15<<10,i[l|256]=c+15<<10|32768,r[l]=13,r[l|256]=13):c<128?(i[l]=31744,i[l|256]=64512,r[l]=24,r[l|256]=24):(i[l]=31744,i[l|256]=64512,r[l]=13,r[l|256]=13)}let s=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,s[l]=c|u}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:e,uint32View:t,baseTable:i,shiftTable:r,mantissaTable:s,exponentTable:o,offsetTable:a}}function cd(n){Math.abs(n)>65504&&Ce("DataUtils.toHalfFloat(): Value out of range."),n=qe(n,-65504,65504),Rn.floatView[0]=n;let e=Rn.uint32View[0],t=e>>23&511;return Rn.baseTable[t]+((e&8388607)>>Rn.shiftTable[t])}function ud(n){let e=n>>10;return Rn.uint32View[0]=Rn.mantissaTable[Rn.offsetTable[e]+(n&1023)]+Rn.exponentTable[e],Rn.floatView[0]}var Di=class{static toHalfFloat(e){return cd(e)}static fromHalfFloat(e){return ud(e)}},pt=new z,Zr=new Xe,hd=0,mn=class extends gn{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hd++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=Wc,this.updateRanges=[],this.gpuType=hn,this.version=0,this._normalizationScale=e!==void 0?Ja(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[i+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)Zr.fromBufferAttribute(this,t),Zr.applyMatrix3(e),this.setXY(t,Zr.x,Zr.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix3(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)pt.fromBufferAttribute(this,t),pt.applyMatrix4(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)pt.fromBufferAttribute(this,t),pt.applyNormalMatrix(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)pt.fromBufferAttribute(this,t),pt.transformDirection(e),this.setXYZ(t,pt.x,pt.y,pt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=this._denormalize(i)),i}setComponent(e,t,i){return this.normalized&&(i=this._normalize(i)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this}setXYZW(e,t,i,r,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),i=this._normalize(i),r=this._normalize(r),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Zf(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Kf(e,this.array)}};var fr=class extends mn{constructor(e,t,i){super(new Uint16Array(e),t,i)}};var dr=class extends mn{constructor(e,t,i){super(new Uint32Array(e),t,i)}};var en=class extends mn{constructor(e,t,i){super(new Float32Array(e),t,i)}},fd=new Hn,nr=new z,ua=new z,Ni=class{constructor(e=new z,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):fd.setFromPoints(e).getCenter(i);let r=0;for(let s=0,o=e.length;s<o;s++)r=Math.max(r,i.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;nr.subVectors(e,this.center);let t=nr.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),r=(i-this.radius)*.5;this.center.addScaledVector(nr,r/i),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ua.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(nr.copy(e.center).add(ua)),this.expandByPoint(nr.copy(e.center).sub(ua))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},dd=0,jt=new ut,ha=new cn,Mi=new z,Gt=new Hn,ir=new Hn,wt=new z,Wn=class n extends gn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:dd++}),this.uuid=Ar(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Yf(e)?dr:fr)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new Le().getNormalMatrix(e);i.applyNormalMatrix(s),i.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return jt.makeRotationFromQuaternion(e),this.applyMatrix4(jt),this}rotateX(e){return jt.makeRotationX(e),this.applyMatrix4(jt),this}rotateY(e){return jt.makeRotationY(e),this.applyMatrix4(jt),this}rotateZ(e){return jt.makeRotationZ(e),this.applyMatrix4(jt),this}translate(e,t,i){return jt.makeTranslation(e,t,i),this.applyMatrix4(jt),this}scale(e,t,i){return jt.makeScale(e,t,i),this.applyMatrix4(jt),this}lookAt(e){return ha.lookAt(e),ha.updateMatrix(),this.applyMatrix4(ha.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mi).negate(),this.translate(Mi.x,Mi.y,Mi.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let r=0,s=e.length;r<s;r++){let o=e[r];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new en(i,3))}else{let i=Math.min(e.length,t.count);for(let r=0;r<i;r++){let s=e[r];t.setXYZ(r,s.x,s.y,s.z||0)}e.length>t.count&&Ce("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Hn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ie("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,r=t.length;i<r;i++){let s=t[i];Gt.setFromBufferAttribute(s),this.morphTargetsRelative?(wt.addVectors(this.boundingBox.min,Gt.min),this.boundingBox.expandByPoint(wt),wt.addVectors(this.boundingBox.max,Gt.max),this.boundingBox.expandByPoint(wt)):(this.boundingBox.expandByPoint(Gt.min),this.boundingBox.expandByPoint(Gt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ie('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ni);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ie("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(e){let i=this.boundingSphere.center;if(Gt.setFromBufferAttribute(e),t)for(let s=0,o=t.length;s<o;s++){let a=t[s];ir.setFromBufferAttribute(a),this.morphTargetsRelative?(wt.addVectors(Gt.min,ir.min),Gt.expandByPoint(wt),wt.addVectors(Gt.max,ir.max),Gt.expandByPoint(wt)):(Gt.expandByPoint(ir.min),Gt.expandByPoint(ir.max))}Gt.getCenter(i);let r=0;for(let s=0,o=e.count;s<o;s++)wt.fromBufferAttribute(e,s),r=Math.max(r,i.distanceToSquared(wt));if(t)for(let s=0,o=t.length;s<o;s++){let a=t[s],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)wt.fromBufferAttribute(a,c),l&&(Mi.fromBufferAttribute(e,c),wt.add(Mi)),r=Math.max(r,i.distanceToSquared(wt))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&Ie('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ie("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,r=t.normal,s=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new mn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let U=0;U<i.count;U++)a[U]=new z,l[U]=new z;let u=new z,m=new z,h=new z,g=new Xe,x=new Xe,y=new Xe,d=new z,f=new z;function S(U,C,L){c[U]=c[C]=c[L]=1,u.fromBufferAttribute(i,U),m.fromBufferAttribute(i,C),h.fromBufferAttribute(i,L),g.fromBufferAttribute(s,U),x.fromBufferAttribute(s,C),y.fromBufferAttribute(s,L),m.sub(u),h.sub(u),x.sub(g),y.sub(g);let k=1/(x.x*y.y-y.x*x.y);isFinite(k)&&(d.copy(m).multiplyScalar(y.y).addScaledVector(h,-x.y).multiplyScalar(k),f.copy(h).multiplyScalar(x.x).addScaledVector(m,-y.x).multiplyScalar(k),a[U].add(d),a[C].add(d),a[L].add(d),l[U].add(f),l[C].add(f),l[L].add(f))}let E=this.groups;E.length===0&&(E=[{start:0,count:e.count}]);for(let U=0,C=E.length;U<C;++U){let L=E[U],k=L.start,Y=L.count;for(let I=k,q=k+Y;I<q;I+=3)S(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let w=new z,A=new z,M=new z,p=new z;function b(U){M.fromBufferAttribute(r,U),p.copy(M);let C=a[U];w.copy(C),w.sub(M.multiplyScalar(M.dot(C))).normalize(),A.crossVectors(p,C);let k=A.dot(l[U])<0?-1:1;o.setXYZW(U,w.x,w.y,w.z,k)}for(let U=0,C=i.count;U<C;++U)c[U]&&b(U);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new mn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,g=i.count;h<g;h++)i.setXYZ(h,0,0,0);let r=new z,s=new z,o=new z,a=new z,l=new z,c=new z,u=new z,m=new z;if(e)for(let h=0,g=e.count;h<g;h+=3){let x=e.getX(h+0),y=e.getX(h+1),d=e.getX(h+2);r.fromBufferAttribute(t,x),s.fromBufferAttribute(t,y),o.fromBufferAttribute(t,d),u.subVectors(o,s),m.subVectors(r,s),u.cross(m),a.fromBufferAttribute(i,x),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,d),a.add(u),l.add(u),c.add(u),i.setXYZ(x,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(d,c.x,c.y,c.z)}else for(let h=0,g=t.count;h<g;h+=3)r.fromBufferAttribute(t,h+0),s.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,s),m.subVectors(r,s),u.cross(m),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)wt.fromBufferAttribute(e,t),wt.normalize(),e.setXYZ(t,wt.x,wt.y,wt.z)}toNonIndexed(){function e(a,l){let c=a.array,u=a.itemSize,m=a.normalized,h=new c.constructor(l.length*u),g=0,x=0;for(let y=0,d=l.length;y<d;y++){a.isInterleavedBufferAttribute?g=l[y]*a.data.stride+a.offset:g=l[y]*u;for(let f=0;f<u;f++)h[x++]=c[g++]}return new mn(h,u,m)}if(this.index===null)return Ce("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,r=this.attributes;for(let a in r){let l=r[a],c=e(l,i);t.setAttribute(a,c)}let s=this.morphAttributes;for(let a in s){let l=[],c=s[a];for(let u=0,m=c.length;u<m;u++){let h=c[u],g=e(h,i);l.push(g)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let m=0,h=c.length;m<h;m++){let g=c[m];u.push(g.toJSON(e.data))}u.length>0&&(r[l]=u,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let r=e.attributes;for(let c in r){let u=r[c];this.setAttribute(c,u.clone(t))}let s=e.morphAttributes;for(let c in s){let u=[],m=s[c];for(let h=0,g=m.length;h<g;h++)u.push(m[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,u=o.length;c<u;c++){let m=o[c];this.addGroup(m.start,m.count,m.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var fa=new z,pd=new z,md=new Le,ln=class{constructor(e=new z(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,r){return this.normal.set(e,t,i),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let r=fa.subVectors(i,t).cross(pd.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let r=e.delta(fa),s=this.normal.dot(r);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/s;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(r,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||md.getNormalMatrix(e),r=this.coplanarPoint(fa).applyMatrix4(e),s=this.normal.applyMatrix3(i).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},gd=0,ri=class extends gn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gd++}),this.uuid=Ar(),this.name="",this.type="Material",this.blending=ki,this.side=$n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ta,this.blendDst=Ea,this.blendEquation=li,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new $e(0,0,0),this.blendAlpha=0,this.depthFunc=Ri,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Bc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=hs,this.stencilZFail=hs,this.stencilZPass=hs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){Ce(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){Ce(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(i):r&&r.isVector2&&i&&i.isVector2||r&&r.isEuler&&i&&i.isEuler||r&&r.isVector3&&i&&i.isVector3?r.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function r(s){let o=[];for(let a in s){let l=s[a];delete l.metadata,o.push(l)}return o}if(t){let s=r(e.textures),o=r(e.images);s.length>0&&(i.textures=s),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new $e().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(i=>new ln().fromJSON(i))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Xe().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Xe().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let r=t.length;i=new Array(r);for(let s=0;s!==r;++s)i[s]=t[s].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var An=new z,da=new z,Kr=new z,jr=new z,Es=class{constructor(e=new z,t=new z(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,An)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=An.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(An.copy(this.origin).addScaledVector(this.direction,t),An.distanceToSquared(e))}distanceSqToSegment(e,t,i,r){da.copy(e).add(t).multiplyScalar(.5),Kr.copy(t).sub(e).normalize(),jr.copy(this.origin).sub(da);let s=e.distanceTo(t)*.5,o=-this.direction.dot(Kr),a=jr.dot(this.direction),l=-jr.dot(Kr),c=jr.lengthSq(),u=Math.abs(1-o*o),m,h,g,x;if(u>0)if(m=o*l-a,h=o*a-l,x=s*u,m>=0)if(h>=-x)if(h<=x){let y=1/u;m*=y,h*=y,g=m*(m+o*h+2*a)+h*(o*m+h+2*l)+c}else h=s,m=Math.max(0,-(o*h+a)),g=-m*m+h*(h+2*l)+c;else h=-s,m=Math.max(0,-(o*h+a)),g=-m*m+h*(h+2*l)+c;else h<=-x?(m=Math.max(0,-(-o*s+a)),h=m>0?-s:Math.min(Math.max(-s,-l),s),g=-m*m+h*(h+2*l)+c):h<=x?(m=0,h=Math.min(Math.max(-s,-l),s),g=h*(h+2*l)+c):(m=Math.max(0,-(o*s+a)),h=m>0?s:Math.min(Math.max(-s,-l),s),g=-m*m+h*(h+2*l)+c);else h=o>0?-s:s,m=Math.max(0,-(o*h+a)),g=-m*m+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,m),r&&r.copy(da).addScaledVector(Kr,h),g}intersectSphere(e,t){if(e.radius<0)return null;An.subVectors(e.center,this.origin);let i=An.dot(this.direction),r=An.dot(An)-i*i,s=e.radius*e.radius;if(r>s)return null;let o=Math.sqrt(s-r),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,r,s,o,a,l,c=1/this.direction.x,u=1/this.direction.y,m=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,r=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,r=(e.min.x-h.x)*c),u>=0?(s=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(s=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),i>o||s>r||((s>i||isNaN(i))&&(i=s),(o<r||isNaN(r))&&(r=o),m>=0?(a=(e.min.z-h.z)*m,l=(e.max.z-h.z)*m):(a=(e.max.z-h.z)*m,l=(e.min.z-h.z)*m),i>l||a>r)||((a>i||i!==i)&&(i=a),(l<r||r!==r)&&(r=l),r<0)?null:this.at(i>=0?i:r,t)}intersectsBox(e){return this.intersectBox(e,An)!==null}intersectTriangle(e,t,i,r,s){let o=this.origin,a=this.direction,l=a.x,c=a.y,u=a.z,m=e.x-o.x,h=e.y-o.y,g=e.z-o.z,x=t.x-o.x,y=t.y-o.y,d=t.z-o.z,f=i.x-o.x,S=i.y-o.y,E=i.z-o.z,w=Math.abs(l),A=Math.abs(c),M=Math.abs(u),p,b,U,C,L,k,Y,I,q,K,V,ne;if(w>=A&&w>=M?(U=l,k=m,q=x,ne=f,l>=0?(p=c,b=u,C=h,L=g,Y=y,I=d,K=S,V=E):(p=u,b=c,C=g,L=h,Y=d,I=y,K=E,V=S)):A>=M?(U=c,k=h,q=y,ne=S,c>=0?(p=u,b=l,C=g,L=m,Y=d,I=x,K=E,V=f):(p=l,b=u,C=m,L=g,Y=x,I=d,K=f,V=E)):(U=u,k=g,q=d,ne=E,u>=0?(p=l,b=c,C=m,L=h,Y=x,I=y,K=f,V=S):(p=c,b=l,C=h,L=m,Y=y,I=x,K=S,V=f)),U===0)return null;let W=p/U,Q=b/U,ee=1/U,Me=C-W*k,Ue=L-Q*k,J=Y-W*q,ge=I-Q*q,ye=K-W*ne,Ae=V-Q*ne,xe=ye*ge-Ae*J,Oe=Me*Ae-Ue*ye,ft=J*Ue-ge*Me;if(r){if(xe<0||Oe<0||ft<0)return null}else if((xe<0||Oe<0||ft<0)&&(xe>0||Oe>0||ft>0))return null;let Pe=xe+Oe+ft;if(Pe===0)return null;let Ke=ee*(xe*k+Oe*q+ft*ne);return(Pe>0?Ke<0:Ke>0)?null:this.at(Ke/Pe,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},As=class extends ri{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new $e(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ii,this.combine=Aa,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ic=new ut,ti=new Es,Qr=new Ni,rc=new z,es=new z,ts=new z,ns=new z,pa=new z,is=new z,sc=new z,rs=new z,tn=class extends cn{constructor(e=new Wn,t=new As){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let r=t[i[0]];if(r!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,o=r.length;s<o;s++){let a=r[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=s}}}}getVertexPosition(e,t){let i=this.geometry,r=i.attributes.position,s=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(r,e);let a=this.morphTargetInfluences;if(s&&a){is.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let u=a[l],m=s[l];u!==0&&(pa.fromBufferAttribute(m,e),o?is.addScaledVector(pa,u):is.addScaledVector(pa.sub(t),u))}t.add(is)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let i=this.geometry,r=this.material,s=this.matrixWorld;r!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Qr.copy(i.boundingSphere),Qr.applyMatrix4(s),ti.copy(e.ray).recast(e.near),!(Qr.containsPoint(ti.origin)===!1&&(ti.intersectSphere(Qr,rc)===null||ti.origin.distanceToSquared(rc)>(e.far-e.near)**2))&&(ic.copy(s).invert(),ti.copy(e.ray).applyMatrix4(ic),!(i.boundingBox!==null&&ti.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,ti)))}_computeIntersections(e,t,i){let r,s=this.geometry,o=this.material,a=s.index,l=s.attributes.position,c=s.attributes.uv,u=s.attributes.uv1,m=s.attributes.normal,h=s.groups,g=s.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,y=h.length;x<y;x++){let d=h[x],f=o[d.materialIndex],S=Math.max(d.start,g.start),E=Math.min(a.count,Math.min(d.start+d.count,g.start+g.count));for(let w=S,A=E;w<A;w+=3){let M=a.getX(w),p=a.getX(w+1),b=a.getX(w+2);r=ss(this,f,e,i,c,u,m,M,p,b),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=d.materialIndex,t.push(r))}}else{let x=Math.max(0,g.start),y=Math.min(a.count,g.start+g.count);for(let d=x,f=y;d<f;d+=3){let S=a.getX(d),E=a.getX(d+1),w=a.getX(d+2);r=ss(this,o,e,i,c,u,m,S,E,w),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,y=h.length;x<y;x++){let d=h[x],f=o[d.materialIndex],S=Math.max(d.start,g.start),E=Math.min(l.count,Math.min(d.start+d.count,g.start+g.count));for(let w=S,A=E;w<A;w+=3){let M=w,p=w+1,b=w+2;r=ss(this,f,e,i,c,u,m,M,p,b),r&&(r.faceIndex=Math.floor(w/3),r.face.materialIndex=d.materialIndex,t.push(r))}}else{let x=Math.max(0,g.start),y=Math.min(l.count,g.start+g.count);for(let d=x,f=y;d<f;d+=3){let S=d,E=d+1,w=d+2;r=ss(this,o,e,i,c,u,m,S,E,w),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}};function xd(n,e,t,i,r,s,o,a){let l;if(e.side===Ut?l=i.intersectTriangle(o,s,r,!0,a):l=i.intersectTriangle(r,s,o,e.side===$n,a),l===null)return null;rs.copy(a),rs.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(rs);return c<t.near||c>t.far?null:{distance:c,point:rs.clone(),object:n}}function ss(n,e,t,i,r,s,o,a,l,c){n.getVertexPosition(a,es),n.getVertexPosition(l,ts),n.getVertexPosition(c,ns);let u=xd(n,e,t,i,es,ts,ns,sc);if(u){let m=new z;Vn.getBarycoord(sc,es,ts,ns,m),r&&(u.uv=Vn.getInterpolatedAttribute(r,a,l,c,m,new Xe)),s&&(u.uv1=Vn.getInterpolatedAttribute(s,a,l,c,m,new Xe)),o&&(u.normal=Vn.getInterpolatedAttribute(o,a,l,c,m,new z),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new z,materialIndex:0};Vn.getNormal(es,ts,ns,h.normal),u.face=h,u.barycoord=m}return u}var Rs=class extends kt{constructor(e=null,t=1,i=1,r,s,o,a,l,c=mt,u=mt,m,h){super(null,o,a,l,c,u,r,s,m,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ni=new Ni,vd=new Xe(.5,.5),os=new z,si=class{constructor(e=new ln,t=new ln,i=new ln,r=new ln,s=new ln,o=new ln){this.planes=[e,t,i,r,s,o]}set(e,t,i,r,s,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(r),a[4].copy(s),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Qt,i=!1){let r=this.planes,s=e.elements,o=s[0],a=s[1],l=s[2],c=s[3],u=s[4],m=s[5],h=s[6],g=s[7],x=s[8],y=s[9],d=s[10],f=s[11],S=s[12],E=s[13],w=s[14],A=s[15];if(r[0].setComponents(c-o,g-u,f-x,A-S).normalize(),r[1].setComponents(c+o,g+u,f+x,A+S).normalize(),r[2].setComponents(c+a,g+m,f+y,A+E).normalize(),r[3].setComponents(c-a,g-m,f-y,A-E).normalize(),i)r[4].setComponents(l,h,d,w).normalize(),r[5].setComponents(c-l,g-h,f-d,A-w).normalize();else if(r[4].setComponents(c-l,g-h,f-d,A-w).normalize(),t===Qt)r[5].setComponents(c+l,g+h,f+d,A+w).normalize();else if(t===lr)r[5].setComponents(l,h,d,w).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ni.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ni.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ni)}intersectsSprite(e){ni.center.set(0,0,0);let t=vd.distanceTo(e.center);return ni.radius=.7071067811865476+t,ni.applyMatrix4(e.matrixWorld),this.intersectsSphere(ni)}intersectsSphere(e){let t=this.planes,i=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(i)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let r=t[i];if(os.x=r.normal.x>0?e.max.x:e.min.x,os.y=r.normal.y>0?e.max.y:e.min.y,os.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(os)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},oc=new ut,Cs=class n{constructor(){this.coordinateSystem=Qt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,i=this._frustums;for(let r=0;r<t.length;r++){let s=t[r];oc.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[r]===void 0&&(i[r]=new si),i[r].setFromProjectionMatrix(oc,s.coordinateSystem,s.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let i=0;i<this._count;i++)if(t[i].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,i=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new si),t[r].copy(i[r]);return this._count=e._count,this}clone(){return new n().copy(this)}};var pr=class extends kt{constructor(e=[],t=ci,i,r,s,o,a,l,c,u){super(e,t,i,r,s,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var In=class extends kt{constructor(e,t,i=un,r,s,o,a=mt,l=mt,c,u=Pn,m=1){if(u!==Pn&&u!==Dn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:m};super(h,r,s,o,a,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Pi(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},mr=class extends In{constructor(e,t=un,i=ci,r,s,o=mt,a=mt,l,c=Pn){let u={width:e,height:e,depth:1},m=[u,u,u,u,u,u];super(e,e,t,i,r,s,o,a,l,c),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},gr=class extends kt{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Ui=class n extends Wn{constructor(e=1,t=1,i=1,r=1,s=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:r,heightSegments:s,depthSegments:o};let a=this;r=Math.floor(r),s=Math.floor(s),o=Math.floor(o);let l=[],c=[],u=[],m=[],h=0,g=0;x("z","y","x",-1,-1,i,t,e,o,s,0),x("z","y","x",1,-1,i,t,-e,o,s,1),x("x","z","y",1,1,e,i,t,r,o,2),x("x","z","y",1,-1,e,i,-t,r,o,3),x("x","y","z",1,-1,e,t,i,r,s,4),x("x","y","z",-1,-1,e,t,-i,r,s,5),this.setIndex(l),this.setAttribute("position",new en(c,3)),this.setAttribute("normal",new en(u,3)),this.setAttribute("uv",new en(m,2));function x(y,d,f,S,E,w,A,M,p,b,U){let C=w/p,L=A/b,k=w/2,Y=A/2,I=M/2,q=p+1,K=b+1,V=0,ne=0,W=new z;for(let Q=0;Q<K;Q++){let ee=Q*L-Y;for(let Me=0;Me<q;Me++){let Ue=Me*C-k;W[y]=Ue*S,W[d]=ee*E,W[f]=I,c.push(W.x,W.y,W.z),W[y]=0,W[d]=0,W[f]=M>0?1:-1,u.push(W.x,W.y,W.z),m.push(Me/p),m.push(1-Q/b),V+=1}}for(let Q=0;Q<b;Q++)for(let ee=0;ee<p;ee++){let Me=h+ee+q*Q,Ue=h+ee+q*(Q+1),J=h+(ee+1)+q*(Q+1),ge=h+(ee+1)+q*Q;l.push(Me,Ue,ge),l.push(Ue,J,ge),ne+=6}a.addGroup(g,ne,U),g+=ne,h+=V}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var oi=class n extends Wn{constructor(e=1,t=1,i=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:r};let s=e/2,o=t/2,a=Math.floor(i),l=Math.floor(r),c=a+1,u=l+1,m=e/a,h=t/l,g=[],x=[],y=[],d=[];for(let f=0;f<u;f++){let S=f*h-o;for(let E=0;E<c;E++){let w=E*m-s;x.push(w,-S,0),y.push(0,0,1),d.push(E/a),d.push(1-f/l)}}for(let f=0;f<l;f++)for(let S=0;S<a;S++){let E=S+c*f,w=S+c*(f+1),A=S+1+c*(f+1),M=S+1+c*f;g.push(E,w,M),g.push(w,A,M)}this.setIndex(g),this.setAttribute("position",new en(x,3)),this.setAttribute("normal",new en(y,3)),this.setAttribute("uv",new en(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};function hi(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let r=n[t][i];if(ac(r))r.isRenderTargetTexture?(Ce("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=r.clone();else if(Array.isArray(r))if(ac(r[0])){let s=[];for(let o=0,a=r.length;o<a;o++)s[o]=r[o].clone();e[t][i]=s}else e[t][i]=r.slice();else e[t][i]=r}}return e}function Lt(n){let e={};for(let t=0;t<n.length;t++){let i=hi(n[t]);for(let r in i)e[r]=i[r]}return e}function ac(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function _d(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Za(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:We.workingColorSpace}var Kc={clone:hi,merge:Lt},yd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,bd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,nn=class extends ri{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yd,this.fragmentShader=bd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hi(e.uniforms),this.uniformsGroups=_d(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let o=this.uniforms[r].value;o&&o.isTexture?t.uniforms[r]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[r]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[r]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[r]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[r]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[r]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[r]={type:"m4",value:o.toArray()}:t.uniforms[r]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let r in this.extensions)this.extensions[r]===!0&&(i[r]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let r=e.uniforms[i];switch(this.uniforms[i]={},r.type){case"t":this.uniforms[i].value=t[r.value]||null;break;case"c":this.uniforms[i].value=new $e().setHex(r.value);break;case"v2":this.uniforms[i].value=new Xe().fromArray(r.value);break;case"v3":this.uniforms[i].value=new z().fromArray(r.value);break;case"v4":this.uniforms[i].value=new ct().fromArray(r.value);break;case"m3":this.uniforms[i].value=new Le().fromArray(r.value);break;case"m4":this.uniforms[i].value=new ut().fromArray(r.value);break;default:this.uniforms[i].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Ps=class extends nn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Is=class extends ri{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Fc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ls=class extends ri{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function wi(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function as(n){return n!==void 0&&n.inTangents!==void 0&&n.outTangents!==void 0}var qn=class{constructor(e,t,i,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,r=t[i],s=t[i-1];n:{e:{let o;t:{i:if(!(e<r)){for(let a=i+2;;){if(r===void 0){if(e<s)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(s=r,r=t[++i],e<r)break e}o=t.length;break t}if(!(e>=s)){let a=t[1];e<a&&(i=2,s=a);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(r=s,s=t[--i-1],e>=s)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(r=t[i],s=t[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,r)}return this.interpolate_(i,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,r=this.valueSize,s=e*r;for(let o=0;o!==r;++o)t[o]=i[s+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Ds=class extends qn{constructor(e,t,i,r){super(e,t,i,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ga,endingEnd:ga}}intervalChanged_(e,t,i){let r=this.parameterPositions,s=e-2,o=e+1,a=r[s],l=r[o];if(a===void 0)switch(this.getSettings_().endingStart){case xa:s=e,a=2*t-i;break;case va:s=r.length-2,a=t+r[s]-r[s+1];break;default:s=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case xa:o=e,l=2*i-t;break;case va:o=1,l=i+r[1]-r[0];break;default:o=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=s*u,this._offsetNext=o*u}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,m=this._offsetNext,h=this._weightPrev,g=this._weightNext,x=(i-t)/(r-t),y=x*x,d=y*x,f=-h*d+2*h*y-h*x,S=(1+h)*d+(-1.5-2*h)*y+(-.5+h)*x+1,E=(-1-g)*d+(1.5+g)*y+.5*x,w=g*d-g*y;for(let A=0;A!==a;++A)s[A]=f*o[u+A]+S*o[c+A]+E*o[l+A]+w*o[m+A];return s}},Ns=class extends qn{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(i-t)/(r-t),m=1-u;for(let h=0;h!==a;++h)s[h]=o[c+h]*m+o[l+h]*u;return s}},Us=class extends qn{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Fs=class extends qn{interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this.inTangents,m=this.outTangents;if(!u||!m){let x=(i-t)/(r-t),y=1-x;for(let d=0;d!==a;++d)s[d]=o[c+d]*y+o[l+d]*x;return s}let h=a*2,g=e-1;for(let x=0;x!==a;++x){let y=o[c+x],d=o[l+x],f=g*h+x*2,S=m[f],E=m[f+1],w=e*h+x*2,A=u[w],M=u[w+1],p=Md(i,t,S,A,r);s[x]=jc(p,y,E,M,d)}return s}};function jc(n,e,t,i,r){let s=1-n;return s*s*s*e+3*s*s*n*t+3*s*n*n*i+n*n*n*r}function Sd(n,e,t,i,r){let s=1-n;return 3*s*s*(t-e)+6*s*n*(i-t)+3*n*n*(r-i)}function Md(n,e,t,i,r){let s=(n-e)/(r-e);for(let o=0;o<8;o++){let a=jc(s,e,t,i,r)-n;if(Math.abs(a)<1e-10)break;let l=Sd(s,e,t,i,r);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-a/l))}return s}var Wt=class{constructor(e,t,i,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=wi(t,this.TimeBufferType),this.values=wi(i,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:wi(e.times,Array),values:wi(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(i.interpolation=r),as(e.settings)&&(i.settings={inTangents:wi(e.settings.inTangents,Array),outTangents:wi(e.settings.outTangents,Array)})}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Us(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ns(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ds(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Fs(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case sr:t=this.InterpolantFactoryMethodDiscrete;break;case bs:t=this.InterpolantFactoryMethodLinear;break;case us:t=this.InterpolantFactoryMethodSmooth;break;case ma:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ce("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return sr;case this.InterpolantFactoryMethodLinear:return bs;case this.InterpolantFactoryMethodSmooth:return us;case this.InterpolantFactoryMethodBezier:return ma}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]+=e;as(this.settings)&&(lc(this.settings.inTangents,e),lc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,r=t.length;i!==r;++i)t[i]*=e;as(this.settings)&&(cc(this.settings.inTangents,e),cc(this.settings.outTangents,e))}return this}trim(e,t){let i=this.times,r=i.length,s=0,o=r-1;for(;s!==r&&i[s]<e;)++s;for(;o!==-1&&i[o]>t;)--o;if(++o,s!==0||o!==r){s>=o&&(o=Math.max(o,1),s=o-1);let a=this.getValueSize();this.times=i.slice(s,o),this.values=this.values.slice(s*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ie("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,r=this.values,s=i.length;s===0&&(Ie("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==s;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Ie("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ie("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(r!==void 0&&$f(r))for(let a=0,l=r.length;a!==l;++a){let c=r[a];if(isNaN(c)){Ie("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),r=this.getInterpolation()===us,s=e.length-1,o=1;for(let a=1;a<s;++a){let l=!1,c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(r)l=!0;else{let m=a*i,h=m-i,g=m+i;for(let x=0;x!==i;++x){let y=t[m+x];if(y!==t[h+x]||y!==t[g+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let m=a*i,h=o*i;for(let g=0;g!==i;++g)t[h+g]=t[m+g]}++o}}if(s>0){e[o]=e[s];for(let a=s*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,r=new i(this.name,e,t);return r.createInterpolant=this.createInterpolant,as(this.settings)&&(r.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),r}};function lc(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]+=e}function cc(n,e){for(let t=0,i=n.length;t!==i;t+=2)n[t]*=e}Wt.prototype.ValueTypeName="";Wt.prototype.TimeBufferType=Float32Array;Wt.prototype.ValueBufferType=Float32Array;Wt.prototype.DefaultInterpolation=bs;var Xn=class extends Wt{constructor(e,t,i){super(e,t,i)}};Xn.prototype.ValueTypeName="bool";Xn.prototype.ValueBufferType=Array;Xn.prototype.DefaultInterpolation=sr;Xn.prototype.InterpolantFactoryMethodLinear=void 0;Xn.prototype.InterpolantFactoryMethodSmooth=void 0;var Os=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};Os.prototype.ValueTypeName="color";var Bs=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};Bs.prototype.ValueTypeName="number";var ks=class extends qn{constructor(e,t,i,r){super(e,t,i,r)}interpolate_(e,t,i,r){let s=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(r-t),c=e*a;for(let u=c+a;c!==u;c+=4)xn.slerpFlat(s,0,o,c-a,o,c,l);return s}},xr=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}InterpolantFactoryMethodLinear(e){return new ks(this.times,this.values,this.getValueSize(),e)}};xr.prototype.ValueTypeName="quaternion";xr.prototype.InterpolantFactoryMethodSmooth=void 0;var Yn=class extends Wt{constructor(e,t,i){super(e,t,i)}};Yn.prototype.ValueTypeName="string";Yn.prototype.ValueBufferType=Array;Yn.prototype.DefaultInterpolation=sr;Yn.prototype.InterpolantFactoryMethodLinear=void 0;Yn.prototype.InterpolantFactoryMethodSmooth=void 0;var zs=class extends Wt{constructor(e,t,i,r){super(e,t,i,r)}};zs.prototype.ValueTypeName="vector";var Gs=class{constructor(e,t,i){let r=this,s=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){a++,s===!1&&r.onStart!==void 0&&r.onStart(u,o,a),s=!0},this.itemEnd=function(u){o++,r.onProgress!==void 0&&r.onProgress(u,o,a),o===a&&(s=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(u){r.onError!==void 0&&r.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,m){return c.push(u,m),this},this.removeHandler=function(u){let m=c.indexOf(u);return m!==-1&&c.splice(m,2),this},this.getHandler=function(u){for(let m=0,h=c.length;m<h;m+=2){let g=c[m],x=c[m+1];if(g.global&&(g.lastIndex=0),g.test(u))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Qc=new Gs,Vs=class{constructor(e){this.manager=e!==void 0?e:Qc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(r,s){i.load(e,r,t,s)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Vs.DEFAULT_MATERIAL_NAME="__DEFAULT";var ls=new z,cs=new xn,dn=new z,vr=class extends cn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ut,this.projectionMatrix=new ut,this.projectionMatrixInverse=new ut,this.coordinateSystem=Qt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(ls,cs,dn),dn.x===1&&dn.y===1&&dn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ls,cs,dn.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(ls,cs,dn),dn.x===1&&dn.y===1&&dn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ls,cs,dn.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Gn=new z,uc=new Xe,hc=new Xe,Ht=class extends vr{constructor(e=50,t=1,i=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Ss*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan($o*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Ss*2*Math.atan(Math.tan($o*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){Gn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z),Gn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Gn.x,Gn.y).multiplyScalar(-e/Gn.z)}getViewSize(e,t){return this.getViewBounds(e,uc,hc),t.subVectors(hc,uc)}setViewOffset(e,t,i,r,s,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan($o*.5*this.fov)/this.zoom,i=2*t,r=this.aspect*i,s=-.5*r,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;s+=o.offsetX*r/l,t-=o.offsetY*i/c,r*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(s+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Fi=class extends vr{constructor(e=-1,t=1,i=1,r=-1,s=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=r,this.near=s,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,r,s,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=r,this.view.width=s,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=i-e,o=i+e,a=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,o=s+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(s,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var Ti=-90,Ei=1,Oi=class extends cn{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new Ht(Ti,Ei,e,t);r.layers=this.layers,this.add(r);let s=new Ht(Ti,Ei,e,t);s.layers=this.layers,this.add(s);let o=new Ht(Ti,Ei,e,t);o.layers=this.layers,this.add(o);let a=new Ht(Ti,Ei,e,t);a.layers=this.layers,this.add(a);let l=new Ht(Ti,Ei,e,t);l.layers=this.layers,this.add(l);let c=new Ht(Ti,Ei,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,r,s,o,a,l]=t;for(let c of t)this.remove(c);if(e===Qt)i.up.set(0,1,0),i.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===lr)i.up.set(0,-1,0),i.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,o,a,l,c,u]=this.children,m=e.getRenderTarget(),h=e.getActiveCubeFace(),g=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let d=!1;e.isWebGLRenderer===!0?d=e.state.buffers.depth.getReversed():d=e.reversedDepthBuffer,e.setRenderTarget(i,0,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(i,1,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.mipmapsAutoUpdate=y,e.setRenderTarget(i,5,r),d&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(m,h,g),e.xr.enabled=x,i.texture.needsPMREMUpdate=!0}},Hs=class extends Ht{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var Ka="\\[\\]\\.:\\/",wd=new RegExp("["+Ka+"]","g"),ja="[^"+Ka+"]",Td="[^"+Ka.replace("\\.","")+"]",Ed=/((?:WC+[\/:])*)/.source.replace("WC",ja),Ad=/(WCOD+)?/.source.replace("WCOD",Td),Rd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ja),Cd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ja),Pd=new RegExp("^"+Ed+Ad+Rd+Cd+"$"),Id=["material","materials","bones","map"],_a=class{constructor(e,t,i){let r=i||it.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,r=this._bindings[i];r!==void 0&&r.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let r=this._targetGroup.nCachedObjects_,s=i.length;r!==s;++r)i[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},it=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(wd,"")}static parseTrackName(e){let t=Pd.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=i.nodeName&&i.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=i.nodeName.substring(r+1);Id.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,r),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(s){for(let o=0;o<s.length;o++){let a=s[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},r=i(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)e[t++]=i[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let r=0,s=i.length;r!==s;++r)i[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ce("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ie("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ie("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ie("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ie("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Ie("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Ie("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[r];if(o===void 0){let c=t.nodeName;Ie("PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry){Ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ie("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=s}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};it.Composite=_a;it.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};it.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};it.prototype.GetterByBindingType=[it.prototype._getValue_direct,it.prototype._getValue_array,it.prototype._getValue_arrayElement,it.prototype._getValue_toArray];it.prototype.SetterByBindingTypeAndVersioning=[[it.prototype._setValue_direct,it.prototype._setValue_direct_setNeedsUpdate,it.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[it.prototype._setValue_array,it.prototype._setValue_array_setNeedsUpdate,it.prototype._setValue_array_setMatrixWorldNeedsUpdate],[it.prototype._setValue_arrayElement,it.prototype._setValue_arrayElement_setNeedsUpdate,it.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[it.prototype._setValue_fromArray,it.prototype._setValue_fromArray_setNeedsUpdate,it.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Dv=new Float32Array(1);var ya=class{static{this.prototype.isMatrix2=!0}constructor(e,t,i,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,r){let s=this.elements;return s[0]=e,s[2]=t,s[1]=i,s[3]=r,this}};function Qa(n,e,t,i){let r=Ld(i);switch(t){case za:return n*e;case Va:return n*e/r.components*r.byteLength;case Zs:return n*e/r.components*r.byteLength;case Jn:return n*e*2/r.components*r.byteLength;case Ks:return n*e*2/r.components*r.byteLength;case Ga:return n*e*3/r.components*r.byteLength;case Yt:return n*e*4/r.components*r.byteLength;case js:return n*e*4/r.components*r.byteLength;case br:case Sr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Mr:case wr:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case eo:case no:return Math.max(n,16)*Math.max(e,8)/4;case Qs:case to:return Math.max(n,8)*Math.max(e,8)/2;case io:case ro:case oo:case ao:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case so:case Tr:case lo:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case co:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case uo:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case ho:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case fo:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case po:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case mo:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case go:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case xo:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case vo:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case _o:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case yo:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case bo:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case So:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case Mo:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case wo:case To:case Eo:return Math.ceil(n/4)*Math.ceil(e/4)*16;case Ao:case Ro:return Math.ceil(n/4)*Math.ceil(e/4)*8;case Er:case Co:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Ld(n){switch(n){case qt:case Fa:return{byteLength:1,components:1};case Gi:case Oa:case Xt:return{byteLength:2,components:1};case $s:case Js:return{byteLength:2,components:4};case un:case Ys:case hn:return{byteLength:4,components:1};case Ba:case ka:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ce("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function bu(){let n=null,e=!1,t=null,i=null;function r(s,o){i=n.requestAnimationFrame(r),t(s,o)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(r),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){n=s}}}function Nd(n){let e=new WeakMap;function t(a,l){let c=a.array,u=a.usage,m=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),a.onUploadCallback();let g;if(c instanceof Float32Array)g=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)g=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?g=n.HALF_FLOAT:g=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)g=n.SHORT;else if(c instanceof Uint32Array)g=n.UNSIGNED_INT;else if(c instanceof Int32Array)g=n.INT;else if(c instanceof Int8Array)g=n.BYTE;else if(c instanceof Uint8Array)g=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)g=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:g,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:m}}function i(a,l,c){let u=l.array,m=l.updateRanges;if(n.bindBuffer(c,a),m.length===0)n.bufferSubData(c,0,u);else{m.sort((g,x)=>g.start-x.start);let h=0;for(let g=1;g<m.length;g++){let x=m[h],y=m[g];y.start<=x.start+x.count+1?x.count=Math.max(x.count,y.start+y.count-x.start):(++h,m[h]=y)}m.length=h+1;for(let g=0,x=m.length;g<x;g++){let y=m[g];n.bufferSubData(c,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function r(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function s(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:r,remove:s,update:o}}var Ud=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Fd=`#ifdef USE_ALPHAHASH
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
#endif`,Od=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Bd=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kd=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,zd=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Gd=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Vd=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Hd=`#ifdef USE_BATCHING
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
#endif`,Wd=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qd=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Xd=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Yd=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,$d=`#ifdef USE_IRIDESCENCE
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
#endif`,Jd=`#ifdef USE_BUMPMAP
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
#endif`,Zd=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Kd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,jd=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Qd=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ep=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,tp=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,np=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,ip=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,rp=`#define PI 3.141592653589793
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
} // validated`,sp=`vec3 transformedNormal = objectNormal;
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
#endif`,op=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ap=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,lp=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,cp=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,up="gl_FragColor = linearToOutputTexel( gl_FragColor );",hp=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,fp=`#ifdef USE_ENVMAP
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
#endif`,dp=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,pp=`#ifdef USE_ENVMAP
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
#endif`,mp=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,gp=`#ifdef USE_ENVMAP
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
#endif`,xp=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,vp=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,_p=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,yp=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,bp=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Sp=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Mp=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,wp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Tp=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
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
#endif
#include <lightprobes_pars_fragment>`,Ep=`#ifdef USE_ENVMAP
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
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Ap=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Rp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Cp=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Pp=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ip=`PhysicalMaterial material;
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
#endif`,Lp=`uniform sampler2D dfgLUT;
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
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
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
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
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
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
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
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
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
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Dp=`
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
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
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
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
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
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Np=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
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
#endif`,Up=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Fp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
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
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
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
#endif`,Op=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Bp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,kp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,zp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Gp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Vp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Hp=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Wp=`#if defined( USE_POINTS_UV )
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
#endif`,qp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Xp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Yp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,$p=`#if defined( USE_MORPHCOLORS )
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
#endif`,Jp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zp=`#ifdef USE_MORPHTARGETS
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
#endif`,Kp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,jp=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Qp=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,em=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,tm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,nm=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,im=`#ifdef USE_NORMALMAP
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
#endif`,rm=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,sm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,om=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,am=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lm=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,cm=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,um=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,hm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,fm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,pm=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,gm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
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
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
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
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,xm=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,vm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,_m=`float getShadowMask() {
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
}`,ym=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,bm=`#ifdef USE_SKINNING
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
#endif`,Sm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Mm=`#ifdef USE_SKINNING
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
#endif`,wm=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Tm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Em=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Am=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Rm=`#ifdef USE_TRANSMISSION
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
#endif`,Cm=`#ifdef USE_TRANSMISSION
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
#endif`,Pm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Im=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Dm=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Nm=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Um=`uniform sampler2D t2D;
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
}`,Fm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Om=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Bm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,km=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zm=`#include <common>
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
}`,Gm=`#if DEPTH_PACKING == 3200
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
}`,Vm=`#define DISTANCE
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
}`,Hm=`#define DISTANCE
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
}`,Wm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Xm=`uniform float scale;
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
}`,Ym=`uniform vec3 diffuse;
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
}`,$m=`#include <common>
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
}`,Jm=`uniform vec3 diffuse;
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
}`,Zm=`#define LAMBERT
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
}`,Km=`#define LAMBERT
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
}`,jm=`#define MATCAP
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
}`,Qm=`#define MATCAP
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
}`,eg=`#define NORMAL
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
}`,tg=`#define NORMAL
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
}`,ng=`#define PHONG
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
}`,ig=`#define PHONG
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
}`,rg=`#define STANDARD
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
}`,sg=`#define STANDARD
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
}`,og=`#define TOON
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
}`,ag=`#define TOON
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
}`,lg=`uniform float size;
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
}`,cg=`uniform vec3 diffuse;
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
}`,ug=`#include <common>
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
}`,hg=`uniform vec3 color;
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
}`,fg=`uniform float rotation;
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
}`,dg=`uniform vec3 diffuse;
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
}`,ze={alphahash_fragment:Ud,alphahash_pars_fragment:Fd,alphamap_fragment:Od,alphamap_pars_fragment:Bd,alphatest_fragment:kd,alphatest_pars_fragment:zd,aomap_fragment:Gd,aomap_pars_fragment:Vd,batching_pars_vertex:Hd,batching_vertex:Wd,begin_vertex:qd,beginnormal_vertex:Xd,bsdfs:Yd,iridescence_fragment:$d,bumpmap_pars_fragment:Jd,clipping_planes_fragment:Zd,clipping_planes_pars_fragment:Kd,clipping_planes_pars_vertex:jd,clipping_planes_vertex:Qd,color_fragment:ep,color_pars_fragment:tp,color_pars_vertex:np,color_vertex:ip,common:rp,defaultnormal_vertex:sp,displacementmap_pars_vertex:op,displacementmap_vertex:ap,emissivemap_fragment:lp,emissivemap_pars_fragment:cp,colorspace_fragment:up,colorspace_pars_fragment:hp,envmap_fragment:fp,envmap_common_pars_fragment:dp,envmap_pars_fragment:pp,envmap_pars_vertex:mp,envmap_physical_pars_fragment:Ep,envmap_vertex:gp,fog_vertex:xp,fog_pars_vertex:vp,fog_fragment:_p,fog_pars_fragment:yp,gradientmap_pars_fragment:bp,lightmap_pars_fragment:Sp,lights_lambert_fragment:Mp,lights_lambert_pars_fragment:wp,lights_pars_begin:Tp,lights_toon_fragment:Ap,lights_toon_pars_fragment:Rp,lights_phong_fragment:Cp,lights_phong_pars_fragment:Pp,lights_physical_fragment:Ip,lights_physical_pars_fragment:Lp,lights_fragment_begin:Dp,lights_fragment_maps:Np,lights_fragment_end:Up,lightprobes_pars_fragment:Fp,logdepthbuf_fragment:Op,logdepthbuf_pars_fragment:Bp,logdepthbuf_pars_vertex:kp,logdepthbuf_vertex:zp,map_fragment:Gp,map_pars_fragment:Vp,map_particle_fragment:Hp,map_particle_pars_fragment:Wp,metalnessmap_fragment:qp,metalnessmap_pars_fragment:Xp,morphinstance_vertex:Yp,morphcolor_vertex:$p,morphnormal_vertex:Jp,morphtarget_pars_vertex:Zp,morphtarget_vertex:Kp,normal_fragment_begin:jp,normal_fragment_maps:Qp,normal_pars_fragment:em,normal_pars_vertex:tm,normal_vertex:nm,normalmap_pars_fragment:im,clearcoat_normal_fragment_begin:rm,clearcoat_normal_fragment_maps:sm,clearcoat_pars_fragment:om,iridescence_pars_fragment:am,opaque_fragment:lm,packing:cm,premultiplied_alpha_fragment:um,project_vertex:hm,dithering_fragment:fm,dithering_pars_fragment:dm,roughnessmap_fragment:pm,roughnessmap_pars_fragment:mm,shadowmap_pars_fragment:gm,shadowmap_pars_vertex:xm,shadowmap_vertex:vm,shadowmask_pars_fragment:_m,skinbase_vertex:ym,skinning_pars_vertex:bm,skinning_vertex:Sm,skinnormal_vertex:Mm,specularmap_fragment:wm,specularmap_pars_fragment:Tm,tonemapping_fragment:Em,tonemapping_pars_fragment:Am,transmission_fragment:Rm,transmission_pars_fragment:Cm,uv_pars_fragment:Pm,uv_pars_vertex:Im,uv_vertex:Lm,worldpos_vertex:Dm,background_vert:Nm,background_frag:Um,backgroundCube_vert:Fm,backgroundCube_frag:Om,cube_vert:Bm,cube_frag:km,depth_vert:zm,depth_frag:Gm,distance_vert:Vm,distance_frag:Hm,equirect_vert:Wm,equirect_frag:qm,linedashed_vert:Xm,linedashed_frag:Ym,meshbasic_vert:$m,meshbasic_frag:Jm,meshlambert_vert:Zm,meshlambert_frag:Km,meshmatcap_vert:jm,meshmatcap_frag:Qm,meshnormal_vert:eg,meshnormal_frag:tg,meshphong_vert:ng,meshphong_frag:ig,meshphysical_vert:rg,meshphysical_frag:sg,meshtoon_vert:og,meshtoon_frag:ag,points_vert:lg,points_frag:cg,shadow_vert:ug,shadow_frag:hg,sprite_vert:fg,sprite_frag:dg},me={common:{diffuse:{value:new $e(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Le}},envmap:{envMap:{value:null},envMapRotation:{value:new Le},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Le}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Le}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Le},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Le},normalScale:{value:new Xe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Le},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Le}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Le}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Le}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new $e(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new $e(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0},uvTransform:{value:new Le}},sprite:{diffuse:{value:new $e(16777215)},opacity:{value:1},center:{value:new Xe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}}},bn={basic:{uniforms:Lt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.fog]),vertexShader:ze.meshbasic_vert,fragmentShader:ze.meshbasic_frag},lambert:{uniforms:Lt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)},envMapIntensity:{value:1}}]),vertexShader:ze.meshlambert_vert,fragmentShader:ze.meshlambert_frag},phong:{uniforms:Lt([me.common,me.specularmap,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.fog,me.lights,{emissive:{value:new $e(0)},specular:{value:new $e(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ze.meshphong_vert,fragmentShader:ze.meshphong_frag},standard:{uniforms:Lt([me.common,me.envmap,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.roughnessmap,me.metalnessmap,me.fog,me.lights,{emissive:{value:new $e(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag},toon:{uniforms:Lt([me.common,me.aomap,me.lightmap,me.emissivemap,me.bumpmap,me.normalmap,me.displacementmap,me.gradientmap,me.fog,me.lights,{emissive:{value:new $e(0)}}]),vertexShader:ze.meshtoon_vert,fragmentShader:ze.meshtoon_frag},matcap:{uniforms:Lt([me.common,me.bumpmap,me.normalmap,me.displacementmap,me.fog,{matcap:{value:null}}]),vertexShader:ze.meshmatcap_vert,fragmentShader:ze.meshmatcap_frag},points:{uniforms:Lt([me.points,me.fog]),vertexShader:ze.points_vert,fragmentShader:ze.points_frag},dashed:{uniforms:Lt([me.common,me.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ze.linedashed_vert,fragmentShader:ze.linedashed_frag},depth:{uniforms:Lt([me.common,me.displacementmap]),vertexShader:ze.depth_vert,fragmentShader:ze.depth_frag},normal:{uniforms:Lt([me.common,me.bumpmap,me.normalmap,me.displacementmap,{opacity:{value:1}}]),vertexShader:ze.meshnormal_vert,fragmentShader:ze.meshnormal_frag},sprite:{uniforms:Lt([me.sprite,me.fog]),vertexShader:ze.sprite_vert,fragmentShader:ze.sprite_frag},background:{uniforms:{uvTransform:{value:new Le},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ze.background_vert,fragmentShader:ze.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Le}},vertexShader:ze.backgroundCube_vert,fragmentShader:ze.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ze.cube_vert,fragmentShader:ze.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ze.equirect_vert,fragmentShader:ze.equirect_frag},distance:{uniforms:Lt([me.common,me.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ze.distance_vert,fragmentShader:ze.distance_frag},shadow:{uniforms:Lt([me.lights,me.fog,{color:{value:new $e(0)},opacity:{value:1}}]),vertexShader:ze.shadow_vert,fragmentShader:ze.shadow_frag}};bn.physical={uniforms:Lt([bn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Le},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Le},clearcoatNormalScale:{value:new Xe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Le},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Le},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Le},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Le},sheen:{value:0},sheenColor:{value:new $e(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Le},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Le},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Le},transmissionSamplerSize:{value:new Xe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Le},attenuationDistance:{value:0},attenuationColor:{value:new $e(0)},specularColor:{value:new $e(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Le},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Le},anisotropyVector:{value:new Xe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Le}}]),vertexShader:ze.meshphysical_vert,fragmentShader:ze.meshphysical_frag};var Po={r:0,b:0,g:0},pg=new ut,Su=new Le;Su.set(-1,0,0,0,1,0,0,0,1);function mg(n,e,t,i,r,s){let o=new $e(0),a=r===!0?0:1,l,c,u=null,m=0,h=null;function g(S){let E=S.isScene===!0?S.background:null;if(E&&E.isTexture){let w=S.backgroundBlurriness>0;E=e.get(E,w)}return E}function x(S){let E=!1,w=g(S);w===null?d(o,a):w&&w.isColor&&(d(w,1),E=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,s):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,s),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(S,E){let w=g(E);w&&w.isCubeTexture?(c===void 0&&(c=new tn(new Ui(1,1,1),new nn({name:"BackgroundCubeMaterial",uniforms:hi(bn.backgroundCube.uniforms),vertexShader:bn.backgroundCube.vertexShader,fragmentShader:bn.backgroundCube.fragmentShader,side:Ut,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,M,p){this.matrixWorld.copyPosition(p.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=w,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(pg.makeRotationFromEuler(E.backgroundRotation)).transpose(),w.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Su),c.material.toneMapped=We.getTransfer(w.colorSpace)!==Ze,(u!==w||m!==w.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=w,m=w.version,h=n.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null)):w&&w.isTexture&&(l===void 0&&(l=new tn(new oi(2,2),new nn({name:"BackgroundMaterial",uniforms:hi(bn.background.uniforms),vertexShader:bn.background.vertexShader,fragmentShader:bn.background.fragmentShader,side:$n,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=w,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=We.getTransfer(w.colorSpace)!==Ze,w.matrixAutoUpdate===!0&&w.updateMatrix(),l.material.uniforms.uvTransform.value.copy(w.matrix),(u!==w||m!==w.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=w,m=w.version,h=n.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null))}function d(S,E){S.getRGB(Po,Za(n)),t.buffers.color.setClear(Po.r,Po.g,Po.b,E,s)}function f(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(S,E=1){o.set(S),a=E,d(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(S){a=S,d(o,a)},render:x,addToRenderList:y,dispose:f}}function gg(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},r=h(null),s=r,o=!1;function a(L,k,Y,I,q){let K=!1,V=m(L,I,Y,k);s!==V&&(s=V,c(s.object)),K=g(L,I,Y,q),K&&x(L,I,Y,q),q!==null&&e.update(q,n.ELEMENT_ARRAY_BUFFER),(K||o)&&(o=!1,w(L,k,Y,I),q!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return n.createVertexArray()}function c(L){return n.bindVertexArray(L)}function u(L){return n.deleteVertexArray(L)}function m(L,k,Y,I){let q=I.wireframe===!0,K=i[k.id];K===void 0&&(K={},i[k.id]=K);let V=L.isInstancedMesh===!0?L.id:0,ne=K[V];ne===void 0&&(ne={},K[V]=ne);let W=ne[Y.id];W===void 0&&(W={},ne[Y.id]=W);let Q=W[q];return Q===void 0&&(Q=h(l()),W[q]=Q),Q}function h(L){let k=[],Y=[],I=[];for(let q=0;q<t;q++)k[q]=0,Y[q]=0,I[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:Y,attributeDivisors:I,object:L,attributes:{},index:null}}function g(L,k,Y,I){let q=s.attributes,K=k.attributes,V=0,ne=Y.getAttributes();for(let W in ne)if(ne[W].location>=0){let ee=q[W],Me=K[W];if(Me===void 0&&(W==="instanceMatrix"&&L.instanceMatrix&&(Me=L.instanceMatrix),W==="instanceColor"&&L.instanceColor&&(Me=L.instanceColor)),ee===void 0||ee.attribute!==Me||Me&&ee.data!==Me.data)return!0;V++}return s.attributesNum!==V||s.index!==I}function x(L,k,Y,I){let q={},K=k.attributes,V=0,ne=Y.getAttributes();for(let W in ne)if(ne[W].location>=0){let ee=K[W];ee===void 0&&(W==="instanceMatrix"&&L.instanceMatrix&&(ee=L.instanceMatrix),W==="instanceColor"&&L.instanceColor&&(ee=L.instanceColor));let Me={};Me.attribute=ee,ee&&ee.data&&(Me.data=ee.data),q[W]=Me,V++}s.attributes=q,s.attributesNum=V,s.index=I}function y(){let L=s.newAttributes;for(let k=0,Y=L.length;k<Y;k++)L[k]=0}function d(L){f(L,0)}function f(L,k){let Y=s.newAttributes,I=s.enabledAttributes,q=s.attributeDivisors;Y[L]=1,I[L]===0&&(n.enableVertexAttribArray(L),I[L]=1),q[L]!==k&&(n.vertexAttribDivisor(L,k),q[L]=k)}function S(){let L=s.newAttributes,k=s.enabledAttributes;for(let Y=0,I=k.length;Y<I;Y++)k[Y]!==L[Y]&&(n.disableVertexAttribArray(Y),k[Y]=0)}function E(L,k,Y,I,q,K,V){V===!0?n.vertexAttribIPointer(L,k,Y,q,K):n.vertexAttribPointer(L,k,Y,I,q,K)}function w(L,k,Y,I){y();let q=I.attributes,K=Y.getAttributes(),V=k.defaultAttributeValues;for(let ne in K){let W=K[ne];if(W.location>=0){let Q=q[ne];if(Q===void 0&&(ne==="instanceMatrix"&&L.instanceMatrix&&(Q=L.instanceMatrix),ne==="instanceColor"&&L.instanceColor&&(Q=L.instanceColor)),Q!==void 0){let ee=Q.normalized,Me=Q.itemSize,Ue=e.get(Q);if(Ue===void 0)continue;let J=Ue.buffer,ge=Ue.type,ye=Ue.bytesPerElement,Ae=ge===n.INT||ge===n.UNSIGNED_INT||Q.gpuType===Ys;if(Q.isInterleavedBufferAttribute){let xe=Q.data,Oe=xe.isInterleavedBuffer===!0?xe.stride:xe.itemSize,ft=Q.offset;if(xe.isInstancedInterleavedBuffer||xe.isInstancedBufferAttribute){for(let Pe=0;Pe<W.locationSize;Pe++)f(W.location+Pe,xe.meshPerAttribute);L.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=xe.meshPerAttribute*xe.count)}else for(let Pe=0;Pe<W.locationSize;Pe++)d(W.location+Pe);n.bindBuffer(n.ARRAY_BUFFER,J);for(let Pe=0;Pe<W.locationSize;Pe++)E(W.location+Pe,Me/W.locationSize,ge,ee,Oe*ye,(ft+Me/W.locationSize*Pe)*ye,Ae)}else{if(Q.isInstancedBufferAttribute){for(let xe=0;xe<W.locationSize;xe++)f(W.location+xe,Q.meshPerAttribute);L.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let xe=0;xe<W.locationSize;xe++)d(W.location+xe);n.bindBuffer(n.ARRAY_BUFFER,J);for(let xe=0;xe<W.locationSize;xe++)E(W.location+xe,Me/W.locationSize,ge,ee,Me*ye,Me/W.locationSize*xe*ye,Ae)}}else if(V!==void 0){let ee=V[ne];if(ee!==void 0)switch(ee.length){case 2:n.vertexAttrib2fv(W.location,ee);break;case 3:n.vertexAttrib3fv(W.location,ee);break;case 4:n.vertexAttrib4fv(W.location,ee);break;default:n.vertexAttrib1fv(W.location,ee)}}}}S()}function A(){U();for(let L in i){let k=i[L];for(let Y in k){let I=k[Y];for(let q in I){let K=I[q];for(let V in K)u(K[V].object),delete K[V];delete I[q]}}delete i[L]}}function M(L){if(i[L.id]===void 0)return;let k=i[L.id];for(let Y in k){let I=k[Y];for(let q in I){let K=I[q];for(let V in K)u(K[V].object),delete K[V];delete I[q]}}delete i[L.id]}function p(L){for(let k in i){let Y=i[k];for(let I in Y){let q=Y[I];if(q[L.id]===void 0)continue;let K=q[L.id];for(let V in K)u(K[V].object),delete K[V];delete q[L.id]}}}function b(L){for(let k in i){let Y=i[k],I=L.isInstancedMesh===!0?L.id:0,q=Y[I];if(q!==void 0){for(let K in q){let V=q[K];for(let ne in V)u(V[ne].object),delete V[ne];delete q[K]}delete Y[I],Object.keys(Y).length===0&&delete i[k]}}}function U(){C(),o=!0,s!==r&&(s=r,c(s.object))}function C(){r.geometry=null,r.program=null,r.wireframe=!1}return{setup:a,reset:U,resetDefaultState:C,dispose:A,releaseStatesOfGeometry:M,releaseStatesOfObject:b,releaseStatesOfProgram:p,initAttributes:y,enableAttribute:d,disableUnusedAttributes:S}}function xg(n,e,t){let i;function r(l){i=l}function s(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function a(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let g=0;g<u;g++)h+=c[g];t.update(h,i,1)}this.setMode=r,this.render=s,this.renderInstances=o,this.renderMultiDraw=a}function vg(n,e,t,i){let r;function s(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");r=n.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function o(p){return!(p!==Yt&&i.convert(p)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(p){let b=p===Xt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==qt&&p!==hn&&!b&&i.convert(p)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE))}function l(p){if(p==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(Ce("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&m===!1;t.reversedDepthBuffer===!0&&m===!1&&Ce("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&m===!0&&Ce("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let g=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),x=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),d=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),f=n.getParameter(n.MAX_VERTEX_ATTRIBS),S=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),w=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),M=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:h,reversedDepthBuffer:m,maxTextures:g,maxVertexTextures:x,maxTextureSize:y,maxCubemapSize:d,maxAttributes:f,maxVertexUniforms:S,maxVaryings:E,maxFragmentUniforms:w,maxSamples:A,samples:M}}function _g(n){let e=this,t=null,i=0,r=!1,s=!1,o=new ln,a=new Le,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(m,h){let g=m.length!==0||h||i!==0||r;return r=h,i=m.length,g},this.beginShadows=function(){s=!0,u(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(m,h){t=u(m,h,0)},this.setState=function(m,h,g){let x=m.clippingPlanes,y=m.clipIntersection,d=m.clipShadows,f=n.get(m);if(!r||x===null||x.length===0||s&&!d)s?u(null):c();else{let S=s?0:i,E=S*4,w=f.clippingState||null;l.value=w,w=u(x,h,E,g);for(let A=0;A!==E;++A)w[A]=t[A];f.clippingState=w,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(m,h,g,x){let y=m!==null?m.length:0,d=null;if(y!==0){if(d=l.value,x!==!0||d===null){let f=g+y*4,S=h.matrixWorldInverse;a.getNormalMatrix(S),(d===null||d.length<f)&&(d=new Float32Array(f));for(let E=0,w=g;E!==y;++E,w+=4)o.copy(m[E]).applyMatrix4(S,a),o.normal.toArray(d,w),d[w+3]=o.constant}l.value=d,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,d}}var Pr=class extends Nt{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},r=[i,i,i,i,i,i];this.texture=new pr(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Ui(5,5,5),s=new nn({name:"CubemapFromEquirect",uniforms:hi(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ut,blending:ai});s.uniforms.tEquirect.value=t;let o=new tn(r,s),a=t.minFilter;return t.minFilter===Ln&&(t.minFilter=At),new Oi(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,r=!0){let s=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,r);e.setRenderTarget(s)}},eu=256,yg=3,bg=20,Mu=256,wu=16,Sg=3,Mg=new z,wg=new $e,Lo=class n{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Oi(1,10,null),this._boxMesh=new tn(new Ui(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,i=.1,r=100,s={}){let{size:o=256,position:a=Mg}=s,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let m=l.autoClear,h=l.autoClearColor,g=l.autoClearDepth,x=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(wg));let d=new Oi(i,r,u);return d.position.copy(a),d.update(l,e),l.autoClear=m,l.autoClearColor=h,l.autoClearDepth=g,l.autoClearStencil=x,e.background=y,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=iu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=nu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(eu,Jc(e))}_fromTexture(e,t){e.mapping===ci||e.mapping===zi?this._setSize(e.image.length===0?eu:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let i=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(i),i}_allocateTarget(){let e=this._cubeSize,t=tu(e,!1,!1),i=Math.log2(e)-yg;for(let r=0;r<=i;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==t||e&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=tu(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,i){let r=this._boxMesh,s=this._cubeCamera;r.material=i,s.renderTarget=e,s.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),s.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ci||e.mapping===zi?(this._cubemapMaterial===null&&(this._cubemapMaterial=iu()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=nu()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Tg(),this._integrationMaterial=Eg());let t=this._cubeSize,i=e.texture.mipmaps.length-1,r=this._ggxMaterial.uniforms;r.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(t/wu);for(let o=0;o<=i;o++){let a=n.lodToRoughness(o,i);if(o>i-Sg)s.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Mu*Math.pow(a,4)))+.5:0;r.roughness.value=a,r.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Ag());let i=this._blurMaterial,r=i.uniforms,s=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=s.texture,this._renderCube(e,0,i),r.envMap.value=e.texture,this._renderCube(s,0,i)}};function tu(n,e,t){return new Pr(n,{minFilter:Ln,generateMipmaps:e,type:Xt,colorSpace:or,depthBuffer:t})}function Ir(n,e,t){return new nn({name:n,uniforms:e,vertexShader:ze.cube_vert,fragmentShader:t,side:Ut,blending:ai,depthTest:!1,depthWrite:!1})}function Tg(){return Ir("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Mu}u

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
	`)}function Eg(){return Ir("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:wu}},`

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
	`)}function Ag(){return Ir("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${bg}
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
	`)}function nu(){return Ir("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function iu(){return Ir("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Rg(n){let e=new WeakMap,t=new WeakMap,i=null;function r(h,g=!1){return h==null?null:g?o(h):s(h)}function s(h){if(h&&h.isTexture){let g=h.mapping;if(g===Ws||g===qs)if(e.has(h)){let x=e.get(h).texture;return a(x,h.mapping)}else{let x=h.image;if(x&&x.height>0){let y=new Pr(x.height);return y.fromEquirectangularTexture(n,h),e.set(h,y),h.addEventListener("dispose",c),a(y.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let g=h.mapping,x=g===Ws||g===qs,y=g===ci||g===zi;if(x||y){let d=t.get(h),f=d!==void 0?d.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==f)return i===null&&(i=new Lo(n)),d=x?i.fromEquirectangular(h,d):i.fromCubemap(h,d),d.texture.pmremVersion=h.pmremVersion,t.set(h,d),d.texture;if(d!==void 0)return d.texture;{let S=h.image;return x&&S&&S.height>0||y&&S&&l(S)?(i===null&&(i=new Lo(n)),d=x?i.fromEquirectangular(h):i.fromCubemap(h),d.texture.pmremVersion=h.pmremVersion,t.set(h,d),h.addEventListener("dispose",u),d.texture):null}}}return h}function a(h,g){return g===Ws?h.mapping=ci:g===qs&&(h.mapping=zi),h}function l(h){let g=0,x=6;for(let y=0;y<x;y++)h[y]!==void 0&&g++;return g===x}function c(h){let g=h.target;g.removeEventListener("dispose",c);let x=e.get(g);x!==void 0&&(e.delete(g),x.dispose())}function u(h){let g=h.target;g.removeEventListener("dispose",u);let x=t.get(g);x!==void 0&&(t.delete(g),x.dispose())}function m(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:m}}function Cg(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let r=n.getExtension(i);return e[i]=r,r}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let r=t(i);return r===null&&rr("WebGLRenderer: "+i+" extension not supported."),r}}}function Pg(n,e,t,i){let r={},s=new WeakMap,o=new FinalizationRegistry(x=>delete r[x]);function a(x){l(x.target)}function l(x){x.index!==null&&e.remove(x.index);for(let d in x.attributes)e.remove(x.attributes[d]);x.removeEventListener("dispose",a),delete r[x.id],o.unregister(x);let y=s.get(x);y&&(e.remove(y),s.delete(x)),i.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function c(x,y){return r[y.id]!==void 0||(y.addEventListener("dispose",a),r[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function u(x){let y=x.attributes;for(let d in y)e.update(y[d],n.ARRAY_BUFFER)}function m(x){let y=x.index,d=x.attributes.position,f=0;if(d===void 0)return;let S=y!==null?y.array.length:d.array.length/3-1,E=d.count>=65535?dr:fr,w=new E(Math.ceil(S/3)*6,1),A=w.array;if(y!==null){let p=y.array;f=y.version;for(let b=0,U=0;b<S;b+=3){let C=p[b+0],L=p[b+1],k=p[b+2];A[U++]=C,A[U++]=L,A[U++]=L,A[U++]=k,A[U++]=k,A[U++]=C}}else{f=d.version;for(let p=0,b=0;p<S;p+=3){let U=p+0,C=p+1,L=p+2;A[b++]=U,A[b++]=C,A[b++]=C,A[b++]=L,A[b++]=L,A[b++]=U}}w.version=f;let M=s.get(x);M&&e.remove(M),s.set(x,w)}function h(x){let y=s.get(x);if(y){let d=x.index;d!==null&&y.version<d.version&&m(x)}else m(x);return s.get(x)}function g(){for(let x in r){let y=r[x].deref();y!==void 0&&l(y)}}return{get:c,update:u,getWireframeAttribute:h,dispose:g}}function Ig(n,e,t){let i;function r(m){i=m}let s,o;function a(m){s=m.type,o=m.bytesPerElement}function l(m,h){n.drawElements(i,h,s,m*o),t.update(h,i,1)}function c(m,h,g){g!==0&&(n.drawElementsInstanced(i,h,s,m*o,g),t.update(h,i,g))}function u(m,h,g){if(g===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,s,m,0,g);let y=0;for(let d=0;d<g;d++)y+=h[d];t.update(y,i,1)}this.setMode=r,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function Lg(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(s/3);break;case n.LINES:t.lines+=a*(s/2);break;case n.LINE_STRIP:t.lines+=a*(s-1);break;case n.LINE_LOOP:t.lines+=a*s;break;case n.POINTS:t.points+=a*s;break;default:Ie("WebGLInfo: Unknown draw mode:",o);break}}function r(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:r,update:i}}function Dg(n,e,t){let i=new WeakMap,r=new ct;function s(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,m=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==m){let U=function(){p.dispose(),i.delete(a),a.removeEventListener("dispose",U)};h!==void 0&&h.texture.dispose();let g=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],f=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],E=0;g===!0&&(E=1),x===!0&&(E=2),y===!0&&(E=3);let w=a.attributes.position.count*E,A=1;w>e.maxTextureSize&&(A=Math.ceil(w/e.maxTextureSize),w=e.maxTextureSize);let M=new Float32Array(w*A*4*m),p=new ur(M,w,A,m);p.type=hn,p.needsUpdate=!0;let b=E*4;for(let C=0;C<m;C++){let L=d[C],k=f[C],Y=S[C],I=w*A*4*C;for(let q=0;q<L.count;q++){let K=q*b;g===!0&&(r.fromBufferAttribute(L,q),M[I+K+0]=r.x,M[I+K+1]=r.y,M[I+K+2]=r.z,M[I+K+3]=0),x===!0&&(r.fromBufferAttribute(k,q),M[I+K+4]=r.x,M[I+K+5]=r.y,M[I+K+6]=r.z,M[I+K+7]=0),y===!0&&(r.fromBufferAttribute(Y,q),M[I+K+8]=r.x,M[I+K+9]=r.y,M[I+K+10]=r.z,M[I+K+11]=Y.itemSize===4?r.w:1)}}h={count:m,texture:p,size:new Xe(w,A)},i.set(a,h),a.addEventListener("dispose",U)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let g=0;for(let y=0;y<c.length;y++)g+=c[y];let x=a.morphTargetsRelative?1:1-g;l.getUniforms().setValue(n,"morphTargetBaseInfluence",x),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:s}}function Ng(n,e,t,i,r){let s=new WeakMap;function o(c){let u=r.render.frame,m=c.geometry,h=e.get(c,m);if(s.get(h)!==u&&(e.update(h),s.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),s.set(c,u))),c.isSkinnedMesh){let g=c.skeleton;s.get(g)!==u&&(g.update(),s.set(g,u))}return h}function a(){s=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var Ug={[Ra]:"LINEAR_TONE_MAPPING",[Ca]:"REINHARD_TONE_MAPPING",[Pa]:"CINEON_TONE_MAPPING",[Ia]:"ACES_FILMIC_TONE_MAPPING",[Da]:"AGX_TONE_MAPPING",[Na]:"NEUTRAL_TONE_MAPPING",[La]:"CUSTOM_TONE_MAPPING"};function Fg(n,e,t,i,r,s){let o=new Nt(e,t,{type:n,depthBuffer:r,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,u=new Wn;u.setAttribute("position",new en([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new en([0,2,0,0,2,0],2));let m=new Ps({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),h=new tn(u,m),g=new Fi(-1,1,1,-1,0,1),x=null,y=null,d=!1,f,S=null,E=[],w=!1;this.setSize=function(A,M){o.setSize(A,M),a!==null&&a.setSize(A,M),l!==null&&l.setSize(A,M);for(let p=0;p<E.length;p++){let b=E[p];b.setSize&&b.setSize(A,M)}},this.setEffects=function(A){E=A,w=E.length>0&&E[0].isRenderPass===!0;let M=o.width,p=o.height;E.length>0&&a===null&&(a=new Nt(M,p,{type:Xt,depthBuffer:!1,stencilBuffer:!1}),l=new Nt(M,p,{type:Xt,depthBuffer:!1,stencilBuffer:!1}));let b=r===!0&&E.some(U=>U.needsDepthTexture===!0);b!==(o.depthTexture!==null)&&(b===!0&&c===null&&(c=new In(M,p),s===!0&&(c.format=Dn,c.type=ui)),o.dispose(),o.depthTexture=b?c:null,o.resolveDepthBuffer=b,o.storeMultisampledDepthBuffer=b);for(let U=0;U<E.length;U++){let C=E[U];C.setSize&&C.setSize(M,p),b&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(A,M){if(d||A.toneMapping===_n&&E.length===0)return!1;if(S=M,M!==null){let p=M.width,b=M.height;(o.width!==p||o.height!==b)&&this.setSize(p,b)}return w===!1&&A.setRenderTarget(o),f=A.toneMapping,A.toneMapping=_n,!0},this.hasRenderPass=function(){return w},this.end=function(A,M){A.toneMapping=f,d=!0;let p=o,b=a;for(let U=0;U<E.length;U++){let C=E[U];C.enabled!==!1&&(C.render(A,b,p,M),C.needsSwap!==!1&&(p=b,b=b===a?l:a))}if(x!==A.outputColorSpace||y!==A.toneMapping){x=A.outputColorSpace,y=A.toneMapping,m.defines={},We.getTransfer(x)===Ze&&(m.defines.SRGB_TRANSFER="");let U=Ug[y];U&&(m.defines[U]=""),m.needsUpdate=!0}m.uniforms.tDiffuse.value=p.texture,A.setRenderTarget(S),A.render(h,g),S=null,d=!1},this.isCompositing=function(){return d},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),u.dispose(),m.dispose()}}var Tu=new kt,Eu=new In(1,1),Au=new mr(1),Ru=new ur,Cu=new Ts,Pu=new pr,ru=[],su=[],ou=new Float32Array(16),au=new Float32Array(9),lu=new Float32Array(4);function Hi(n,e,t){let i=n[0];if(i<=0||i>0)return n;let r=e*t,s=ru[r];if(s===void 0&&(s=new Float32Array(r),ru[r]=s),e!==0){i.toArray(s,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(s,a)}return s}function _t(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function yt(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function No(n,e){let t=su[e];t===void 0&&(t=new Int32Array(e),su[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function Og(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function Bg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2fv(this.addr,e),yt(t,e)}}function kg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(_t(t,e))return;n.uniform3fv(this.addr,e),yt(t,e)}}function zg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4fv(this.addr,e),yt(t,e)}}function Gg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),yt(t,e)}else{if(_t(t,i))return;lu.set(i),n.uniformMatrix2fv(this.addr,!1,lu),yt(t,i)}}function Vg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),yt(t,e)}else{if(_t(t,i))return;au.set(i),n.uniformMatrix3fv(this.addr,!1,au),yt(t,i)}}function Hg(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(_t(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),yt(t,e)}else{if(_t(t,i))return;ou.set(i),n.uniformMatrix4fv(this.addr,!1,ou),yt(t,i)}}function Wg(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function qg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2iv(this.addr,e),yt(t,e)}}function Xg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;n.uniform3iv(this.addr,e),yt(t,e)}}function Yg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4iv(this.addr,e),yt(t,e)}}function $g(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function Jg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(_t(t,e))return;n.uniform2uiv(this.addr,e),yt(t,e)}}function Zg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(_t(t,e))return;n.uniform3uiv(this.addr,e),yt(t,e)}}function Kg(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(_t(t,e))return;n.uniform4uiv(this.addr,e),yt(t,e)}}function Uo(n){return n.version===0&&(n.compareFunction=Xa,n.needsUpdate=!0),n}function jg(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_2D_SHADOW?s=Uo(Eu):s=Tu,t.setTexture2D(e||s,r)}function Qg(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture3D(e||Cu,r)}function e0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r);let s;this.type===n.SAMPLER_CUBE_SHADOW?s=Uo(Au):s=Pu,t.setTextureCube(e||s,r)}function t0(n,e,t){let i=this.cache,r=t.allocateTextureUnit();i[0]!==r&&(n.uniform1i(this.addr,r),i[0]=r),t.setTexture2DArray(e||Ru,r)}function n0(n){switch(n){case 5126:return Og;case 35664:return Bg;case 35665:return kg;case 35666:return zg;case 35674:return Gg;case 35675:return Vg;case 35676:return Hg;case 5124:case 35670:return Wg;case 35667:case 35671:return qg;case 35668:case 35672:return Xg;case 35669:case 35673:return Yg;case 5125:return $g;case 36294:return Jg;case 36295:return Zg;case 36296:return Kg;case 35678:case 36198:case 36298:case 36306:case 35682:return jg;case 35679:case 36299:case 36307:return Qg;case 35680:case 36300:case 36308:case 36293:return e0;case 36289:case 36303:case 36311:case 36292:return t0}}function i0(n,e){n.uniform1fv(this.addr,e)}function r0(n,e){let t=Hi(e,this.size,2);n.uniform2fv(this.addr,t)}function s0(n,e){let t=Hi(e,this.size,3);n.uniform3fv(this.addr,t)}function o0(n,e){let t=Hi(e,this.size,4);n.uniform4fv(this.addr,t)}function a0(n,e){let t=Hi(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function l0(n,e){let t=Hi(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function c0(n,e){let t=Hi(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function u0(n,e){n.uniform1iv(this.addr,e)}function h0(n,e){n.uniform2iv(this.addr,e)}function f0(n,e){n.uniform3iv(this.addr,e)}function d0(n,e){n.uniform4iv(this.addr,e)}function p0(n,e){n.uniform1uiv(this.addr,e)}function m0(n,e){n.uniform2uiv(this.addr,e)}function g0(n,e){n.uniform3uiv(this.addr,e)}function x0(n,e){n.uniform4uiv(this.addr,e)}function v0(n,e,t){let i=this.cache,r=e.length,s=No(t,r);_t(i,s)||(n.uniform1iv(this.addr,s),yt(i,s));let o;this.type===n.SAMPLER_2D_SHADOW?o=Uo(Eu):o=Tu;for(let a=0;a!==r;++a)t.setTexture2D(e[a]||o,s[a])}function _0(n,e,t){let i=this.cache,r=e.length,s=No(t,r);_t(i,s)||(n.uniform1iv(this.addr,s),yt(i,s));for(let o=0;o!==r;++o)t.setTexture3D(e[o]||Cu,s[o])}function y0(n,e,t){let i=this.cache,r=e.length,s=No(t,r);_t(i,s)||(n.uniform1iv(this.addr,s),yt(i,s));let o;this.type===n.SAMPLER_CUBE_SHADOW?o=Uo(Au):o=Pu;for(let a=0;a!==r;++a)t.setTextureCube(e[a]||o,s[a])}function b0(n,e,t){let i=this.cache,r=e.length,s=No(t,r);_t(i,s)||(n.uniform1iv(this.addr,s),yt(i,s));for(let o=0;o!==r;++o)t.setTexture2DArray(e[o]||Ru,s[o])}function S0(n){switch(n){case 5126:return i0;case 35664:return r0;case 35665:return s0;case 35666:return o0;case 35674:return a0;case 35675:return l0;case 35676:return c0;case 5124:case 35670:return u0;case 35667:case 35671:return h0;case 35668:case 35672:return f0;case 35669:case 35673:return d0;case 5125:return p0;case 36294:return m0;case 36295:return g0;case 36296:return x0;case 35678:case 36198:case 36298:case 36306:case 35682:return v0;case 35679:case 36299:case 36307:return _0;case 35680:case 36300:case 36308:case 36293:return y0;case 36289:case 36303:case 36311:case 36292:return b0}}var nl=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=n0(t.type)}},il=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=S0(t.type)}},rl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let r=this.seq;for(let s=0,o=r.length;s!==o;++s){let a=r[s];a.setValue(e,t[a.id],i)}}},el=/(\w+)(\])?(\[|\.)?/g;function cu(n,e){n.seq.push(e),n.map[e.id]=e}function M0(n,e,t){let i=n.name,r=i.length;for(el.lastIndex=0;;){let s=el.exec(i),o=el.lastIndex,a=s[1],l=s[2]==="]",c=s[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===r){cu(t,c===void 0?new nl(a,n,e):new il(a,n,e));break}else{let m=t.map[a];m===void 0&&(m=new rl(a),cu(t,m)),t=m}}}var Vi=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);M0(a,l,this)}let r=[],s=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(o):s.push(o);r.length>0&&(this.seq=r.concat(s))}setValue(e,t,i,r){let s=this.map[t];s!==void 0&&s.setValue(e,i,r)}setOptional(e,t,i){let r=t[i];r!==void 0&&this.setValue(e,i,r)}static upload(e,t,i,r){for(let s=0,o=t.length;s!==o;++s){let a=t[s],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,r)}}static seqWithValue(e,t){let i=[];for(let r=0,s=e.length;r!==s;++r){let o=e[r];o.id in t&&i.push(o)}return i}};function uu(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}var w0=37297,T0=0;function E0(n,e){let t=n.split(`
`),i=[],r=Math.max(e-6,0),s=Math.min(e+6,t.length);for(let o=r;o<s;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}var hu=new Le;function A0(n){We._getMatrix(hu,We.workingColorSpace,n);let e=`mat3( ${hu.elements.map(t=>t.toFixed(4))} )`;switch(We.getTransfer(n)){case ar:return[e,"LinearTransferOETF"];case Ze:return[e,"sRGBTransferOETF"];default:return Ce("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function fu(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),s=(n.getShaderInfoLog(e)||"").trim();if(i&&s==="")return"";let o=/ERROR: 0:(\d+)/.exec(s);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+s+`

`+E0(n.getShaderSource(e),a)}else return s}function R0(n,e){let t=A0(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var C0={[Ra]:"Linear",[Ca]:"Reinhard",[Pa]:"Cineon",[Ia]:"ACESFilmic",[Da]:"AgX",[Na]:"Neutral",[La]:"Custom"};function P0(n,e){let t=C0[e];return t===void 0?(Ce("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Io=new z;function I0(){We.getLuminanceCoefficients(Io);let n=Io.x.toFixed(4),e=Io.y.toFixed(4),t=Io.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function L0(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Cr).join(`
`)}function D0(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function N0(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let r=0;r<i;r++){let s=n.getActiveAttrib(e,r),o=s.name,a=1;s.type===n.FLOAT_MAT2&&(a=2),s.type===n.FLOAT_MAT3&&(a=3),s.type===n.FLOAT_MAT4&&(a=4),t[o]={type:s.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function Cr(n){return n!==""}function du(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function pu(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var U0=/^[ \t]*#include +<([\w\d./]+)>/gm;function sl(n){return n.replace(U0,F0)}function F0(n,e){let t=ze[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return sl(t)}var O0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function mu(n){return n.replace(O0,B0)}function B0(n,e,t,i){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function gu(n){let e=`precision ${n.precision} float;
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
#define LOW_PRECISION`),e}var k0={[_r]:"SHADOWMAP_TYPE_PCF",[Bi]:"SHADOWMAP_TYPE_VSM"};function z0(n){return k0[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var G0={[zi]:"ENVMAP_MODE_REFRACTION"};function V0(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":G0[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}var H0={[Aa]:"ENVMAP_BLENDING_MULTIPLY",[Dc]:"ENVMAP_BLENDING_MIX",[Nc]:"ENVMAP_BLENDING_ADD"};function W0(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":H0[n.combine]||"ENVMAP_BLENDING_NONE"}function q0(n,e,t,i){let r=n.getContext(),s=t.defines,o=t.vertexShader,a=t.fragmentShader,l=z0(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=V0(t),m=W0(t),h=L0(t),g=D0(s),x=r.createProgram(),y,d,f=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Cr).join(`
`),y.length>0&&(y+=`
`),d=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g].filter(Cr).join(`
`),d.length>0&&(d+=`
`)):(y=[gu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Cr).join(`
`),d=[gu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,g,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+m:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==_n?"#define TONE_MAPPING":"",t.toneMapping!==_n?ze.tonemapping_pars_fragment:"",t.toneMapping!==_n?P0("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ze.colorspace_pars_fragment,R0("linearToOutputTexel",t.outputColorSpace),I0(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Cr).join(`
`)),o=sl(o),o=du(o,t),o=pu(o,t),a=sl(a),a=du(a,t),a=pu(a,t),o=mu(o),a=mu(a),t.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,y=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,d=["#define varying in",t.glslVersion===Ya?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ya?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let S=f+y+o,E=f+d+a,w=uu(r,r.VERTEX_SHADER,S),A=uu(r,r.FRAGMENT_SHADER,E);r.attachShader(x,w),r.attachShader(x,A),t.index0AttributeName!==void 0?r.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&r.bindAttribLocation(x,0,"position"),r.linkProgram(x);function M(C){if(n.debug.checkShaderErrors){let L=r.getProgramInfoLog(x)||"",k=r.getShaderInfoLog(w)||"",Y=r.getShaderInfoLog(A)||"",I=L.trim(),q=k.trim(),K=Y.trim(),V=!0,ne=!0;if(r.getProgramParameter(x,r.LINK_STATUS)===!1)if(V=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(r,x,w,A);else{let W=fu(r,w,"vertex"),Q=fu(r,A,"fragment");Ie("WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(x,r.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+W+`
`+Q)}else I!==""?Ce("WebGLProgram: Program Info Log:",I):(q===""||K==="")&&(ne=!1);ne&&(C.diagnostics={runnable:V,programLog:I,vertexShader:{log:q,prefix:y},fragmentShader:{log:K,prefix:d}})}r.deleteShader(w),r.deleteShader(A),p=new Vi(r,x),b=N0(r,x)}let p;this.getUniforms=function(){return p===void 0&&M(this),p};let b;this.getAttributes=function(){return b===void 0&&M(this),b};let U=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=r.getProgramParameter(x,w0)),U},this.destroy=function(){i.releaseStatesOfProgram(this),r.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=T0++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=A,this}var X0=0,ol=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(i)===!1&&(r.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new al(e),t.set(e,i)),i}},al=class{constructor(e){this.id=X0++,this.code=e,this.usedTimes=0}};function Y0(n){return n===Jn||n===Tr||n===Er}function $0(n,e,t,i,r,s){let o=new hr,a=new ol,l=new Set,c=[],u=new Map,m=i.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(p){return l.add(p),p===0?"uv":`uv${p}`}function x(p,b,U,C,L,k){let Y=C.fog,I=L.geometry,q=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?C.environment:null,K=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,V=e.get(p.envMap||q,K),ne=h[p.type],W=i.precision;p.precision!==null&&(W=i.getMaxPrecision(p.precision),W!==p.precision&&Ce("WebGLProgram.getParameters:",p.precision,"not supported, using",W,"instead."));let Q=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,ee=Q!==void 0?Q.length:0,Me=0;I.morphAttributes.position!==void 0&&(Me=1),I.morphAttributes.normal!==void 0&&(Me=2),I.morphAttributes.color!==void 0&&(Me=3);let Ue,J,ge,ye;if(ne){let pe=bn[ne];Ue=pe.vertexShader,J=pe.fragmentShader}else{Ue=p.vertexShader,J=p.fragmentShader;let pe=a.getVertexShaderStage(p),je=a.getFragmentShaderStage(p);a.update(p,pe,je),ge=pe.id,ye=je.id}let Ae=n.getRenderTarget(),xe=n.state.buffers.depth.getReversed(),Oe=L.isInstancedMesh===!0,ft=L.isBatchedMesh===!0,Pe=!!p.map,Ke=!!p.matcap,Qe=!!V,Ge=Qe&&V.isPMREMTexture===!0,Tt=!!p.aoMap,xt=!!p.lightMap,Bt=!!p.bumpMap&&p.wireframe===!1,at=!!p.normalMap,fn=!!p.displacementMap,bt=!!p.emissiveMap,$t=!!p.metalnessMap,Jt=!!p.roughnessMap,Zt=p.anisotropy>0,D=p.clearcoat>0,Kt=p.diffuseRoughness>0,st=p.dispersion>0,ot=p.retroreflectivity>0,de=p.iridescence>0,vt=p.sheen>0,Re=p.transmission>0,De=Zt&&!!p.anisotropyMap,T=D&&!!p.clearcoatMap,v=D&&!!p.clearcoatNormalMap,O=D&&!!p.clearcoatRoughnessMap,te=Kt&&!!p.diffuseRoughnessMap,j=de&&!!p.iridescenceMap,oe=de&&!!p.iridescenceThicknessMap,he=vt&&!!p.sheenColorMap,X=vt&&!!p.sheenRoughnessMap,$=!!p.specularMap,le=!!p.specularColorMap,R=!!p.specularIntensityMap,Z=Re&&!!p.transmissionMap,H=Re&&!!p.thicknessMap,ce=!!p.gradientMap,se=!!p.alphaMap,ae=p.alphaTest>0,Te=!!p.alphaHash,ke=!!p.extensions,ie=_n;p.toneMapped&&(Ae===null||Ae.isXRRenderTarget===!0)&&(ie=n.toneMapping);let Ee=Ge?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Be={shaderID:ne,shaderType:p.type,shaderName:p.name,vertexShader:Ue,fragmentShader:J,defines:p.defines,customVertexShaderID:ge,customFragmentShaderID:ye,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:W,batching:ft,batchingColor:ft&&L._colorsTexture!==null,instancing:Oe,instancingColor:Oe&&L.instanceColor!==null,instancingMorph:Oe&&L.morphTexture!==null,outputColorSpace:Ae===null?n.outputColorSpace:Ae.isXRRenderTarget===!0?Ae.texture.colorSpace:We.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:Pe,matcap:Ke,envMap:Qe,envMapMode:Qe&&V.mapping,envMapPMREM:Ge,envMapMaxLod:Ge?Ee.length-1:null,envMapSize:Ge?Ee[0].width:null,aoMap:Tt,lightMap:xt,bumpMap:Bt,normalMap:at,displacementMap:fn,emissiveMap:bt,normalMapObjectSpace:at&&p.normalMapType===Oc,normalMapTangentSpace:at&&p.normalMapType===Ha,packedNormalMap:at&&p.normalMapType===Ha&&Y0(p.normalMap.format),metalnessMap:$t,roughnessMap:Jt,anisotropy:Zt,anisotropyMap:De,clearcoat:D,clearcoatMap:T,clearcoatNormalMap:v,clearcoatRoughnessMap:O,diffuseRoughness:Kt,diffuseRoughnessMap:te,dispersion:st,retroreflection:ot,iridescence:de,iridescenceMap:j,iridescenceThicknessMap:oe,sheen:vt,sheenColorMap:he,sheenRoughnessMap:X,specularMap:$,specularColorMap:le,specularIntensityMap:R,transmission:Re,transmissionMap:Z,thicknessMap:H,gradientMap:ce,opaque:p.transparent===!1&&p.blending===ki&&p.alphaToCoverage===!1,alphaMap:se,alphaTest:ae,alphaHash:Te,combine:p.combine,mapUv:Pe&&g(p.map.channel),aoMapUv:Tt&&g(p.aoMap.channel),lightMapUv:xt&&g(p.lightMap.channel),bumpMapUv:Bt&&g(p.bumpMap.channel),normalMapUv:at&&g(p.normalMap.channel),displacementMapUv:fn&&g(p.displacementMap.channel),emissiveMapUv:bt&&g(p.emissiveMap.channel),metalnessMapUv:$t&&g(p.metalnessMap.channel),roughnessMapUv:Jt&&g(p.roughnessMap.channel),anisotropyMapUv:De&&g(p.anisotropyMap.channel),clearcoatMapUv:T&&g(p.clearcoatMap.channel),clearcoatNormalMapUv:v&&g(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:O&&g(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:te&&g(p.diffuseRoughnessMap.channel),iridescenceMapUv:j&&g(p.iridescenceMap.channel),iridescenceThicknessMapUv:oe&&g(p.iridescenceThicknessMap.channel),sheenColorMapUv:he&&g(p.sheenColorMap.channel),sheenRoughnessMapUv:X&&g(p.sheenRoughnessMap.channel),specularMapUv:$&&g(p.specularMap.channel),specularColorMapUv:le&&g(p.specularColorMap.channel),specularIntensityMapUv:R&&g(p.specularIntensityMap.channel),transmissionMapUv:Z&&g(p.transmissionMap.channel),thicknessMapUv:H&&g(p.thicknessMap.channel),alphaMapUv:se&&g(p.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(at||Zt),vertexNormals:!!I.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!I.attributes.uv&&(Pe||se),fog:!!Y,useFog:p.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||I.attributes.normal===void 0&&at===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:xe,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:Me,numSunLights:b.sun.length,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numSunLightShadows:b.sunShadowMap.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numLightProbeGrids:k.filter(pe=>pe.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:p.dithering,shadowMapEnabled:n.shadowMap.enabled&&U.length>0,shadowMapType:n.shadowMap.type,toneMapping:ie,decodeVideoTexture:Pe&&p.map.isVideoTexture===!0&&We.getTransfer(p.map.colorSpace)===Ze,decodeVideoTextureEmissive:bt&&p.emissiveMap.isVideoTexture===!0&&We.getTransfer(p.emissiveMap.colorSpace)===Ze,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===vn,flipSided:p.side===Ut,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:ke&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ke&&p.extensions.multiDraw===!0||ft)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return Be.vertexUv1s=l.has(1),Be.vertexUv2s=l.has(2),Be.vertexUv3s=l.has(3),l.clear(),Be}function y(p){let b=[];if(p.shaderID?b.push(p.shaderID):(b.push(p.customVertexShaderID),b.push(p.customFragmentShaderID)),p.defines!==void 0)for(let U in p.defines)b.push(U),b.push(p.defines[U]);return p.isRawShaderMaterial===!1&&(d(b,p),f(b,p),b.push(n.outputColorSpace)),b.push(p.customProgramCacheKey),b.join()}function d(p,b){p.push(b.precision),p.push(b.outputColorSpace),p.push(b.envMapMode),p.push(b.envMapPMREM),p.push(b.envMapMaxLod),p.push(b.envMapSize),p.push(b.mapUv),p.push(b.alphaMapUv),p.push(b.lightMapUv),p.push(b.aoMapUv),p.push(b.bumpMapUv),p.push(b.normalMapUv),p.push(b.displacementMapUv),p.push(b.emissiveMapUv),p.push(b.metalnessMapUv),p.push(b.roughnessMapUv),p.push(b.anisotropyMapUv),p.push(b.clearcoatMapUv),p.push(b.clearcoatNormalMapUv),p.push(b.clearcoatRoughnessMapUv),p.push(b.diffuseRoughnessMapUv),p.push(b.iridescenceMapUv),p.push(b.iridescenceThicknessMapUv),p.push(b.sheenColorMapUv),p.push(b.sheenRoughnessMapUv),p.push(b.specularMapUv),p.push(b.specularColorMapUv),p.push(b.specularIntensityMapUv),p.push(b.transmissionMapUv),p.push(b.thicknessMapUv),p.push(b.combine),p.push(b.fogExp2),p.push(b.sizeAttenuation),p.push(b.morphTargetsCount),p.push(b.numSunLights),p.push(b.numDirLights),p.push(b.numPointLights),p.push(b.numSpotLights),p.push(b.numSpotLightMaps),p.push(b.numHemiLights),p.push(b.numRectAreaLights),p.push(b.numSunLightShadows),p.push(b.numDirLightShadows),p.push(b.numPointLightShadows),p.push(b.numSpotLightShadows),p.push(b.numSpotLightShadowsWithMaps),p.push(b.numLightProbes),p.push(b.numLightProbeGrids),p.push(b.shadowMapType),p.push(b.toneMapping),p.push(b.numClippingPlanes),p.push(b.numClipIntersection),p.push(b.depthPacking)}function f(p,b){o.disableAll(),b.instancing&&o.enable(0),b.instancingColor&&o.enable(1),b.instancingMorph&&o.enable(2),b.matcap&&o.enable(3),b.envMap&&o.enable(4),b.normalMapObjectSpace&&o.enable(5),b.normalMapTangentSpace&&o.enable(6),b.clearcoat&&o.enable(7),b.iridescence&&o.enable(8),b.alphaTest&&o.enable(9),b.vertexColors&&o.enable(10),b.vertexAlphas&&o.enable(11),b.vertexUv1s&&o.enable(12),b.vertexUv2s&&o.enable(13),b.vertexUv3s&&o.enable(14),b.vertexTangents&&o.enable(15),b.anisotropy&&o.enable(16),b.alphaHash&&o.enable(17),b.batching&&o.enable(18),b.dispersion&&o.enable(19),b.retroreflection&&o.enable(24),b.diffuseRoughness&&o.enable(25),b.batchingColor&&o.enable(20),b.gradientMap&&o.enable(21),b.packedNormalMap&&o.enable(22),b.vertexNormals&&o.enable(23),p.push(o.mask),o.disableAll(),b.fog&&o.enable(0),b.useFog&&o.enable(1),b.flatShading&&o.enable(2),b.logarithmicDepthBuffer&&o.enable(3),b.reversedDepthBuffer&&o.enable(4),b.skinning&&o.enable(5),b.morphTargets&&o.enable(6),b.morphNormals&&o.enable(7),b.morphColors&&o.enable(8),b.premultipliedAlpha&&o.enable(9),b.shadowMapEnabled&&o.enable(10),b.doubleSided&&o.enable(11),b.flipSided&&o.enable(12),b.useDepthPacking&&o.enable(13),b.dithering&&o.enable(14),b.transmission&&o.enable(15),b.sheen&&o.enable(16),b.opaque&&o.enable(17),b.pointsUvs&&o.enable(18),b.decodeVideoTexture&&o.enable(19),b.decodeVideoTextureEmissive&&o.enable(20),b.alphaToCoverage&&o.enable(21),b.numLightProbeGrids>0&&o.enable(22),b.hasPositionAttribute&&o.enable(23),p.push(o.mask)}function S(p){let b=h[p.type],U;if(b){let C=bn[b];U=Kc.clone(C.uniforms)}else U=p.uniforms;return U}function E(p,b){let U=u.get(b);return U!==void 0?++U.usedTimes:(U=new q0(n,b,p,r),c.push(U),u.set(b,U)),U}function w(p){if(--p.usedTimes===0){let b=c.indexOf(p);c[b]=c[c.length-1],c.pop(),u.delete(p.cacheKey),p.destroy()}}function A(p){a.remove(p)}function M(){a.dispose()}return{getParameters:x,getProgramCacheKey:y,getUniforms:S,acquireProgram:E,releaseProgram:w,releaseShaderCache:A,programs:c,dispose:M}}function J0(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function r(o,a,l){n.get(o)[a]=l}function s(){n=new WeakMap}return{has:e,get:t,remove:i,update:r,dispose:s}}function Z0(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function xu(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function vu(){let n=[],e=0,t=[],i=[],r=[];function s(){e=0,t.length=0,i.length=0,r.length=0}function o(h){let g=0;return h.isInstancedMesh&&(g+=2),h.isSkinnedMesh&&(g+=1),g}function a(h,g,x,y,d,f){let S=n[e];return S===void 0?(S={id:h.id,object:h,geometry:g,material:x,materialVariant:o(h),groupOrder:y,renderOrder:h.renderOrder,z:d,group:f},n[e]=S):(S.id=h.id,S.object=h,S.geometry=g,S.material=x,S.materialVariant=o(h),S.groupOrder=y,S.renderOrder=h.renderOrder,S.z=d,S.group=f),e++,S}function l(h,g,x,y,d,f,S){S.reversedDepth===!0&&(d=-d);let E=a(h,g,x,y,d,f);x.transmission>0?i.push(E):x.transparent===!0?r.push(E):t.push(E)}function c(h,g,x,y,d,f){let S=a(h,g,x,y,d,f);x.transmission>0?i.unshift(S):x.transparent===!0?r.unshift(S):t.unshift(S)}function u(h,g){t.length>1&&t.sort(h||Z0),i.length>1&&i.sort(g||xu),r.length>1&&r.sort(g||xu)}function m(){for(let h=e,g=n.length;h<g;h++){let x=n[h];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:i,transparent:r,init:s,push:l,unshift:c,finish:m,sort:u}}function K0(){let n=new WeakMap;function e(i,r){let s=n.get(i),o;return s===void 0?(o=new vu,n.set(i,[o])):r>=s.length?(o=new vu,s.push(o)):o=s[r],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function j0(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new z,color:new $e};break;case"SpotLight":t={position:new z,direction:new z,color:new $e,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new z,color:new $e,distance:0,decay:0};break;case"HemisphereLight":t={direction:new z,skyColor:new $e,groundColor:new $e};break;case"RectAreaLight":t={color:new $e,position:new z,halfWidth:new z,halfHeight:new z};break}return n[e.id]=t,t}}}function Q0(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Xe,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}var ex=0;function tx(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function nx(n){let e=new j0,t=Q0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new z);let r=new z,s=new ut,o=new ut;function a(c){let u=0,m=0,h=0;for(let k=0;k<9;k++)i.probe[k].set(0,0,0);let g=0,x=0,y=0,d=0,f=0,S=0,E=0,w=0,A=0,M=0,p=0,b=0,U=0,C=0;c.sort(tx);for(let k=0,Y=c.length;k<Y;k++){let I=c[k],q=I.color,K=I.intensity,V=I.distance,ne=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Jn?ne=I.shadow.map.texture:ne=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=q.r*K,m+=q.g*K,h+=q.b*K;else if(I.isLightProbe){for(let W=0;W<9;W++)i.probe[W].addScaledVector(I.sh.coefficients[W],K);C++}else if(I.isSunLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,ee=t.get(I);ee.shadowIntensity=Q.intensity,ee.shadowBias=Q.bias,ee.shadowNormalBias=Q.normalBias,ee.shadowRadius=Q.radius,ee.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),i.sunShadow[x]=ee,i.sunShadowMap[x]=ne;let Me=Q.getViewportCount();for(let Ue=0;Ue<Me;Ue++)i.sunShadowMatrix[y+Ue]=Q.getMatrix(Ue),i.sunShadowCascade[y+Ue]=Q._cascadeData[Ue];y+=Me,x++}i.sun[g]=W,g++}else if(I.isDirectionalLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,ee=t.get(I);ee.shadowIntensity=Q.intensity,ee.shadowBias=Q.bias,ee.shadowNormalBias=Q.normalBias,ee.shadowRadius=Q.radius,ee.shadowMapSize=Q.mapSize,i.directionalShadow[d]=ee,i.directionalShadowMap[d]=ne,i.directionalShadowMatrix[d]=I.shadow.matrix,A++}i.directional[d]=W,d++}else if(I.isSpotLight){let W=e.get(I);W.position.setFromMatrixPosition(I.matrixWorld),W.color.copy(q).multiplyScalar(K),W.distance=V,W.coneCos=Math.cos(I.angle),W.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),W.decay=I.decay,i.spot[S]=W;let Q=I.shadow;if(I.map&&(i.spotLightMap[b]=I.map,b++,Q.updateMatrices(I),I.castShadow&&U++),i.spotLightMatrix[S]=Q.matrix,I.castShadow){let ee=t.get(I);ee.shadowIntensity=Q.intensity,ee.shadowBias=Q.bias,ee.shadowNormalBias=Q.normalBias,ee.shadowRadius=Q.radius,ee.shadowMapSize=Q.mapSize,i.spotShadow[S]=ee,i.spotShadowMap[S]=ne,p++}S++}else if(I.isRectAreaLight){let W=e.get(I);W.color.copy(q).multiplyScalar(K),W.halfWidth.set(I.width*.5,0,0),W.halfHeight.set(0,I.height*.5,0),i.rectArea[E]=W,E++}else if(I.isPointLight){let W=e.get(I);if(W.color.copy(I.color).multiplyScalar(I.intensity),W.distance=I.distance,W.decay=I.decay,I.castShadow){let Q=I.shadow,ee=t.get(I);ee.shadowIntensity=Q.intensity,ee.shadowBias=Q.bias,ee.shadowNormalBias=Q.normalBias,ee.shadowRadius=Q.radius,ee.shadowMapSize=Q.mapSize,ee.shadowCameraNear=Q.camera.near,ee.shadowCameraFar=Q.camera.far,i.pointShadow[f]=ee,i.pointShadowMap[f]=ne,i.pointShadowMatrix[f]=I.shadow.matrix,M++}i.point[f]=W,f++}else if(I.isHemisphereLight){let W=e.get(I);W.skyColor.copy(I.color).multiplyScalar(K),W.groundColor.copy(I.groundColor).multiplyScalar(K),i.hemi[w]=W,w++}}E>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=me.LTC_FLOAT_1,i.rectAreaLTC2=me.LTC_FLOAT_2):(i.rectAreaLTC1=me.LTC_HALF_1,i.rectAreaLTC2=me.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=m,i.ambient[2]=h;let L=i.hash;(L.sunLength!==g||L.directionalLength!==d||L.pointLength!==f||L.spotLength!==S||L.rectAreaLength!==E||L.hemiLength!==w||L.numSunShadows!==x||L.numDirectionalShadows!==A||L.numPointShadows!==M||L.numSpotShadows!==p||L.numSpotMaps!==b||L.numLightProbes!==C)&&(i.sun.length=g,i.directional.length=d,i.spot.length=S,i.rectArea.length=E,i.point.length=f,i.hemi.length=w,i.sunShadow.length=x,i.sunShadowMap.length=x,i.sunShadowMatrix.length=y,i.sunShadowCascade.length=y,i.directionalShadow.length=A,i.directionalShadowMap.length=A,i.directionalShadowMatrix.length=A,i.pointShadow.length=M,i.pointShadowMap.length=M,i.pointShadowMatrix.length=M,i.spotShadow.length=p,i.spotShadowMap.length=p,i.spotLightMatrix.length=p+b-U,i.spotLightMap.length=b,i.numSpotLightShadowsWithMaps=U,i.numLightProbes=C,L.sunLength=g,L.directionalLength=d,L.pointLength=f,L.spotLength=S,L.rectAreaLength=E,L.hemiLength=w,L.numSunShadows=x,L.numDirectionalShadows=A,L.numPointShadows=M,L.numSpotShadows=p,L.numSpotMaps=b,L.numLightProbes=C,i.version=ex++)}function l(c,u){let m=0,h=0,g=0,x=0,y=0,d=0,f=u.matrixWorldInverse;for(let S=0,E=c.length;S<E;S++){let w=c[S];if(w.isSunLight){let A=i.sun[m];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(f),m++}else if(w.isDirectionalLight){let A=i.directional[h];A.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(f),h++}else if(w.isSpotLight){let A=i.spot[x];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(f),A.direction.setFromMatrixPosition(w.matrixWorld),r.setFromMatrixPosition(w.target.matrixWorld),A.direction.sub(r),A.direction.transformDirection(f),x++}else if(w.isRectAreaLight){let A=i.rectArea[y];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(f),o.identity(),s.copy(w.matrixWorld),s.premultiply(f),o.extractRotation(s),A.halfWidth.set(w.width*.5,0,0),A.halfHeight.set(0,w.height*.5,0),A.halfWidth.applyMatrix4(o),A.halfHeight.applyMatrix4(o),y++}else if(w.isPointLight){let A=i.point[g];A.position.setFromMatrixPosition(w.matrixWorld),A.position.applyMatrix4(f),g++}else if(w.isHemisphereLight){let A=i.hemi[d];A.direction.setFromMatrixPosition(w.matrixWorld),A.direction.transformDirection(f),d++}}}return{setup:a,setupView:l,state:i}}function _u(n){let e=new nx(n),t=[],i=[],r=[];function s(m){u.camera=m,t.length=0,i.length=0,r.length=0}function o(m){m.isLightProbeGrid?r.push(m):t.push(m)}function a(m){i.push(m)}function l(){e.setup(t),r.sort((m,h)=>m.priority-h.priority||m.id-h.id)}function c(m){e.setupView(t,m)}let u={lightsArray:t,shadowsArray:i,lightProbeGridArray:r,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:u,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function ix(n){let e=new WeakMap;function t(r,s=0){let o=e.get(r),a;return o===void 0?(a=new _u(n),e.set(r,[a])):s>=o.length?(a=new _u(n),o.push(a)):a=o[s],a}function i(){e=new WeakMap}return{get:t,dispose:i}}var rx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sx=`uniform sampler2D shadow_pass;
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
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ox=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],ax=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],yu=new ut,Rr=new z,tl=new z;function lx(n,e,t){let i=new si,r=new Xe,s=new Xe,o=new ct,a=new Is,l=new Ls,c={},u=t.maxTextureSize,m={[$n]:Ut,[Ut]:$n,[vn]:vn},h=new nn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Xe},radius:{value:4}},vertexShader:rx,fragmentShader:sx}),g=h.clone();g.defines.HORIZONTAL_PASS=1;let x=new Wn;x.setAttribute("position",new mn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new tn(x,h),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_r;let f=this.type;this.render=function(M,p,b){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||M.length===0)return;this.type===pc&&(Ce("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=_r);let U=n.getRenderTarget(),C=n.getActiveCubeFace(),L=n.getActiveMipmapLevel(),k=n.state;k.setBlending(ai),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let Y=f!==this.type;Y&&p.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(q=>q.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,q=M.length;I<q;I++){let K=M[I],V=K.shadow;if(V===void 0){Ce("WebGLShadowMap:",K,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;r.copy(V.mapSize);let ne=V.getFrameExtents();r.multiply(ne),s.copy(V.mapSize),(r.x>u||r.y>u)&&(r.x>u&&(s.x=Math.floor(u/ne.x),r.x=s.x*ne.x,V.mapSize.x=s.x),r.y>u&&(s.y=Math.floor(u/ne.y),r.y=s.y*ne.y,V.mapSize.y=s.y));let W=n.state.buffers.depth.getReversed();if(V.camera._reversedDepth=W,V.map===null||Y===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Bi){if(K.isPointLight){Ce("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Nt(r.x,r.y,{format:Jn,type:Xt,minFilter:At,magFilter:At,generateMipmaps:!1}),V.map.texture.name=K.name+".shadowMap",V.map.depthTexture=new In(r.x,r.y,hn),V.map.depthTexture.name=K.name+".shadowMapDepth",V.map.depthTexture.format=Pn,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=mt,V.map.depthTexture.magFilter=mt}else K.isPointLight?(V.map=new Pr(r.x),V.map.depthTexture=new mr(r.x,un)):(V.map=new Nt(r.x,r.y),V.map.depthTexture=new In(r.x,r.y,un)),V.map.depthTexture.name=K.name+".shadowMap",V.map.depthTexture.format=Pn,this.type===_r?(V.map.depthTexture.compareFunction=W?qa:Wa,V.map.depthTexture.minFilter=At,V.map.depthTexture.magFilter=At):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=mt,V.map.depthTexture.magFilter=mt);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==r.x||V.map.height!==r.y)&&V.map.setSize(r.x,r.y);let Q=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();K.isPointLight!==!0&&V.updateMatrices(K,b);let ee=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:b.layers;for(let Me=0;Me<Q;Me++){let Ue=V.getCamera(Me);if(K.isPointLight){let J=V.camera,ge=V.matrix,ye=K.distance||J.far;ye!==J.far&&(J.far=ye,J.updateProjectionMatrix()),Rr.setFromMatrixPosition(K.matrixWorld),J.position.copy(Rr),tl.copy(J.position),tl.add(ox[Me]),J.up.copy(ax[Me]),J.lookAt(tl),J.updateMatrixWorld(),ge.makeTranslation(-Rr.x,-Rr.y,-Rr.z),yu.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),V._frustum.setFromProjectionMatrix(yu,J.coordinateSystem,J.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)n.setRenderTarget(V.map,Me),n.clear();else{Me===0&&(n.setRenderTarget(V.map),n.clear());let J=V.getViewport(Me);o.set(s.x*J.x,s.y*J.y,s.x*J.z,s.y*J.w),k.viewport(o)}i=V.getFrustum(Me),w(p,b,Ue,K,ee,this.type)}V.isPointLightShadow!==!0&&this.type===Bi&&S(V,b),V.needsUpdate=!1}f=this.type,d.needsUpdate=!1,n.setRenderTarget(U,C,L)};function S(M,p){let b=e.update(y);h.defines.VSM_SAMPLES!==M.blurSamples&&(h.defines.VSM_SAMPLES=M.blurSamples,g.defines.VSM_SAMPLES=M.blurSamples,h.needsUpdate=!0,g.needsUpdate=!0),M.mapPass===null?M.mapPass=new Nt(r.x,r.y,{format:Jn,type:Xt}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),h.uniforms.shadow_pass.value=M.map.depthTexture,h.uniforms.resolution.value.set(M.map.width,M.map.height),h.uniforms.radius.value=M.radius,n.setRenderTarget(M.mapPass),n.clear(),n.renderBufferDirect(p,null,b,h,y,null),g.uniforms.shadow_pass.value=M.mapPass.texture,g.uniforms.resolution.value.set(M.map.width,M.map.height),g.uniforms.radius.value=M.radius,n.setRenderTarget(M.map),n.clear(),n.renderBufferDirect(p,null,b,g,y,null)}function E(M,p,b,U){let C=null,L=b.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(L!==void 0)C=L;else if(C=b.isPointLight===!0?l:a,n.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let k=C.uuid,Y=p.uuid,I=c[k];I===void 0&&(I={},c[k]=I);let q=I[Y];q===void 0&&(q=C.clone(),I[Y]=q,p.addEventListener("dispose",A)),C=q}if(C.visible=p.visible,C.wireframe=p.wireframe,U===Bi?C.side=p.shadowSide!==null?p.shadowSide:p.side:C.side=p.shadowSide!==null?p.shadowSide:m[p.side],C.alphaMap=p.alphaMap,C.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,C.map=p.map,C.clipShadows=p.clipShadows,C.clippingPlanes=p.clippingPlanes,C.clipIntersection=p.clipIntersection,C.displacementMap=p.displacementMap,C.displacementScale=p.displacementScale,C.displacementBias=p.displacementBias,C.wireframeLinewidth=p.wireframeLinewidth,C.linewidth=p.linewidth,b.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let k=n.properties.get(C);k.light=b}return C}function w(M,p,b,U,C,L){if(M.visible===!1)return;if(M.layers.test(C)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&L===Bi)&&(!M.frustumCulled||M.intersectsFrustum(i))){M.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,M.matrixWorld);let I=e.update(M),q=M.material;if(Array.isArray(q)){let K=I.groups;for(let V=0,ne=K.length;V<ne;V++){let W=K[V],Q=q[W.materialIndex];if(Q&&Q.visible){let ee=E(M,Q,U,L);M.onBeforeShadow(n,M,p,b,I,ee,W),n.renderBufferDirect(b,null,I,ee,M,W),M.onAfterShadow(n,M,p,b,I,ee,W)}}}else if(q.visible){let K=E(M,q,U,L);M.onBeforeShadow(n,M,p,b,I,K,null),n.renderBufferDirect(b,null,I,K,M,null),M.onAfterShadow(n,M,p,b,I,K,null)}}let Y=M.children;for(let I=0,q=Y.length;I<q;I++)w(Y[I],p,b,U,C,L)}function A(M){M.target.removeEventListener("dispose",A);for(let b in c){let U=c[b],C=M.target.uuid;C in U&&(U[C].dispose(),delete U[C])}}}function cx(n,e){function t(){let R=!1,Z=new ct,H=null,ce=new ct(0,0,0,0);return{setMask:function(se){H!==se&&!R&&(n.colorMask(se,se,se,se),H=se)},setLocked:function(se){R=se},setClear:function(se,ae,Te,ke,ie){ie===!0&&(se*=ke,ae*=ke,Te*=ke),Z.set(se,ae,Te,ke),ce.equals(Z)===!1&&(n.clearColor(se,ae,Te,ke),ce.copy(Z))},reset:function(){R=!1,H=null,ce.set(-1,0,0,0)}}}function i(){let R=!1,Z=!1,H=null,ce=null,se=null;return{setReversed:function(ae){if(Z!==ae){let Te=e.get("EXT_clip_control");ae?Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.ZERO_TO_ONE_EXT):Te.clipControlEXT(Te.LOWER_LEFT_EXT,Te.NEGATIVE_ONE_TO_ONE_EXT),Z=ae;let ke=se;se=null,this.setClear(ke)}},getReversed:function(){return Z},setTest:function(ae){ae?xe(n.DEPTH_TEST):Oe(n.DEPTH_TEST)},setMask:function(ae){H!==ae&&!R&&(n.depthMask(ae),H=ae)},setFunc:function(ae){if(Z&&(ae=$c[ae]),ce!==ae){switch(ae){case fs:n.depthFunc(n.NEVER);break;case ds:n.depthFunc(n.ALWAYS);break;case ps:n.depthFunc(n.LESS);break;case Ri:n.depthFunc(n.LEQUAL);break;case ms:n.depthFunc(n.EQUAL);break;case gs:n.depthFunc(n.GEQUAL);break;case xs:n.depthFunc(n.GREATER);break;case vs:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}ce=ae}},setLocked:function(ae){R=ae},setClear:function(ae){se!==ae&&(se=ae,Z&&(ae=1-ae),n.clearDepth(ae))},reset:function(){R=!1,H=null,ce=null,se=null,Z=!1}}}function r(){let R=!1,Z=null,H=null,ce=null,se=null,ae=null,Te=null,ke=null,ie=null;return{setTest:function(Ee){R||(Ee?xe(n.STENCIL_TEST):Oe(n.STENCIL_TEST))},setMask:function(Ee){Z!==Ee&&!R&&(n.stencilMask(Ee),Z=Ee)},setFunc:function(Ee,Be,pe){(H!==Ee||ce!==Be||se!==pe)&&(n.stencilFunc(Ee,Be,pe),H=Ee,ce=Be,se=pe)},setOp:function(Ee,Be,pe){(ae!==Ee||Te!==Be||ke!==pe)&&(n.stencilOp(Ee,Be,pe),ae=Ee,Te=Be,ke=pe)},setLocked:function(Ee){R=Ee},setClear:function(Ee){ie!==Ee&&(n.clearStencil(Ee),ie=Ee)},reset:function(){R=!1,Z=null,H=null,ce=null,se=null,ae=null,Te=null,ke=null,ie=null}}}let s=new t,o=new i,a=new r,l={},c=new WeakMap,u={},m={},h={},g=new WeakMap,x=[],y=null,d=!1,f=null,S=null,E=null,w=null,A=null,M=null,p=null,b=new $e(0,0,0),U=0,C=!1,L=null,k=null,Y=null,I=null,q=null,K=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,ne=0,W=n.getParameter(n.VERSION);W.indexOf("WebGL")!==-1?(ne=parseFloat(/^WebGL (\d)/.exec(W)[1]),V=ne>=1):W.indexOf("OpenGL ES")!==-1&&(ne=parseFloat(/^OpenGL ES (\d)/.exec(W)[1]),V=ne>=2);let Q=null,ee={},Me=n.getParameter(n.SCISSOR_BOX),Ue=n.getParameter(n.VIEWPORT),J=new ct().fromArray(Me),ge=new ct().fromArray(Ue);function ye(R,Z,H,ce){let se=new Uint8Array(4),ae=n.createTexture();n.bindTexture(R,ae),n.texParameteri(R,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(R,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let Te=0;Te<H;Te++)R===n.TEXTURE_3D||R===n.TEXTURE_2D_ARRAY?n.texImage3D(Z,0,n.RGBA,1,1,ce,0,n.RGBA,n.UNSIGNED_BYTE,se):n.texImage2D(Z+Te,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,se);return ae}let Ae={};Ae[n.TEXTURE_2D]=ye(n.TEXTURE_2D,n.TEXTURE_2D,1),Ae[n.TEXTURE_CUBE_MAP]=ye(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),Ae[n.TEXTURE_2D_ARRAY]=ye(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),Ae[n.TEXTURE_3D]=ye(n.TEXTURE_3D,n.TEXTURE_3D,1,1),s.setClear(0,0,0,1),o.setClear(1),a.setClear(0),xe(n.DEPTH_TEST),o.setFunc(Ri),Bt(!1),at(ba),xe(n.CULL_FACE),Tt(ai);function xe(R){u[R]!==!0&&(n.enable(R),u[R]=!0)}function Oe(R){u[R]!==!1&&(n.disable(R),u[R]=!1)}function ft(R,Z){return h[R]!==Z?(n.bindFramebuffer(R,Z),h[R]=Z,R===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=Z),R===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=Z),!0):!1}function Pe(R,Z){let H=x,ce=!1;if(R){H=g.get(Z),H===void 0&&(H=[],g.set(Z,H));let se=R.textures;if(H.length!==se.length||H[0]!==n.COLOR_ATTACHMENT0){for(let ae=0,Te=se.length;ae<Te;ae++)H[ae]=n.COLOR_ATTACHMENT0+ae;H.length=se.length,ce=!0}}else H[0]!==n.BACK&&(H[0]=n.BACK,ce=!0);ce&&n.drawBuffers(H)}function Ke(R){return y!==R?(n.useProgram(R),y=R,!0):!1}let Qe={[li]:n.FUNC_ADD,[gc]:n.FUNC_SUBTRACT,[xc]:n.FUNC_REVERSE_SUBTRACT};Qe[vc]=n.MIN,Qe[_c]=n.MAX;let Ge={[yc]:n.ZERO,[bc]:n.ONE,[Sc]:n.SRC_COLOR,[Ta]:n.SRC_ALPHA,[Rc]:n.SRC_ALPHA_SATURATE,[Ec]:n.DST_COLOR,[wc]:n.DST_ALPHA,[Mc]:n.ONE_MINUS_SRC_COLOR,[Ea]:n.ONE_MINUS_SRC_ALPHA,[Ac]:n.ONE_MINUS_DST_COLOR,[Tc]:n.ONE_MINUS_DST_ALPHA,[Cc]:n.CONSTANT_COLOR,[Pc]:n.ONE_MINUS_CONSTANT_COLOR,[Ic]:n.CONSTANT_ALPHA,[Lc]:n.ONE_MINUS_CONSTANT_ALPHA};function Tt(R,Z,H,ce,se,ae,Te,ke,ie,Ee){if(R===ai){d===!0&&(Oe(n.BLEND),d=!1);return}if(d===!1&&(xe(n.BLEND),d=!0),R!==mc){if(R!==f||Ee!==C){if((S!==li||A!==li)&&(n.blendEquation(n.FUNC_ADD),S=li,A=li),Ee)switch(R){case ki:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Sa:n.blendFunc(n.ONE,n.ONE);break;case Ma:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case wa:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Ie("WebGLState: Invalid blending: ",R);break}else switch(R){case ki:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Sa:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case Ma:Ie("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wa:Ie("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ie("WebGLState: Invalid blending: ",R);break}E=null,w=null,M=null,p=null,b.set(0,0,0),U=0,f=R,C=Ee}return}se=se||Z,ae=ae||H,Te=Te||ce,(Z!==S||se!==A)&&(n.blendEquationSeparate(Qe[Z],Qe[se]),S=Z,A=se),(H!==E||ce!==w||ae!==M||Te!==p)&&(n.blendFuncSeparate(Ge[H],Ge[ce],Ge[ae],Ge[Te]),E=H,w=ce,M=ae,p=Te),(ke.equals(b)===!1||ie!==U)&&(n.blendColor(ke.r,ke.g,ke.b,ie),b.copy(ke),U=ie),f=R,C=!1}function xt(R,Z){R.side===vn?Oe(n.CULL_FACE):xe(n.CULL_FACE);let H=R.side===Ut;Z&&(H=!H),Bt(H),R.blending===ki&&R.transparent===!1?Tt(ai):Tt(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),o.setFunc(R.depthFunc),o.setTest(R.depthTest),o.setMask(R.depthWrite),s.setMask(R.colorWrite);let ce=R.stencilWrite;a.setTest(ce),ce&&(a.setMask(R.stencilWriteMask),a.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),a.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),bt(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?xe(n.SAMPLE_ALPHA_TO_COVERAGE):Oe(n.SAMPLE_ALPHA_TO_COVERAGE)}function Bt(R){L!==R&&(R?n.frontFace(n.CW):n.frontFace(n.CCW),L=R)}function at(R){R!==fc?(xe(n.CULL_FACE),R!==k&&(R===ba?n.cullFace(n.BACK):R===dc?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):Oe(n.CULL_FACE),k=R}function fn(R){R!==Y&&(V&&n.lineWidth(R),Y=R)}function bt(R,Z,H){R?(xe(n.POLYGON_OFFSET_FILL),(I!==Z||q!==H)&&(I=Z,q=H,o.getReversed()&&(Z=-Z,H=-H),n.polygonOffset(Z,H))):Oe(n.POLYGON_OFFSET_FILL)}function $t(R){R?xe(n.SCISSOR_TEST):Oe(n.SCISSOR_TEST)}function Jt(R){R===void 0&&(R=n.TEXTURE0+K-1),Q!==R&&(n.activeTexture(R),Q=R)}function Zt(R,Z,H){H===void 0&&(Q===null?H=n.TEXTURE0+K-1:H=Q);let ce=ee[H];ce===void 0&&(ce={type:void 0,texture:void 0},ee[H]=ce),(ce.type!==R||ce.texture!==Z)&&(Q!==H&&(n.activeTexture(H),Q=H),n.bindTexture(R,Z||Ae[R]),ce.type=R,ce.texture=Z)}function D(){let R=ee[Q];R!==void 0&&R.type!==void 0&&(n.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function Kt(){try{n.compressedTexImage2D(...arguments)}catch(R){Ie("WebGLState:",R)}}function st(){try{n.compressedTexImage3D(...arguments)}catch(R){Ie("WebGLState:",R)}}function ot(){try{n.texSubImage2D(...arguments)}catch(R){Ie("WebGLState:",R)}}function de(){try{n.texSubImage3D(...arguments)}catch(R){Ie("WebGLState:",R)}}function vt(){try{n.compressedTexSubImage2D(...arguments)}catch(R){Ie("WebGLState:",R)}}function Re(){try{n.compressedTexSubImage3D(...arguments)}catch(R){Ie("WebGLState:",R)}}function De(){try{n.texStorage2D(...arguments)}catch(R){Ie("WebGLState:",R)}}function T(){try{n.texStorage3D(...arguments)}catch(R){Ie("WebGLState:",R)}}function v(){try{n.texImage2D(...arguments)}catch(R){Ie("WebGLState:",R)}}function O(){try{n.texImage3D(...arguments)}catch(R){Ie("WebGLState:",R)}}function te(R){return m[R]!==void 0?m[R]:n.getParameter(R)}function j(R,Z){m[R]!==Z&&(n.pixelStorei(R,Z),m[R]=Z)}function oe(R){J.equals(R)===!1&&(n.scissor(R.x,R.y,R.z,R.w),J.copy(R))}function he(R){ge.equals(R)===!1&&(n.viewport(R.x,R.y,R.z,R.w),ge.copy(R))}function X(R,Z){let H=c.get(Z);H===void 0&&(H=new WeakMap,c.set(Z,H));let ce=H.get(R);ce===void 0&&(ce=n.getUniformBlockIndex(Z,R.name),n.uniformBlockBinding(Z,ce,ce),H.set(R,ce))}function $(R,Z,H){let se=c.get(Z).get(R);l[se]!==H&&(n.bindBufferBase(n.UNIFORM_BUFFER,se,H),l[se]=H)}function le(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},m={},Q=null,ee={},h={},l={},g=new WeakMap,x=[],y=null,d=!1,f=null,S=null,E=null,w=null,A=null,M=null,p=null,b=new $e(0,0,0),U=0,C=!1,L=null,k=null,Y=null,I=null,q=null,J.set(0,0,n.canvas.width,n.canvas.height),ge.set(0,0,n.canvas.width,n.canvas.height),s.reset(),o.reset(),a.reset()}return{buffers:{color:s,depth:o,stencil:a},enable:xe,disable:Oe,bindFramebuffer:ft,drawBuffers:Pe,useProgram:Ke,setBlending:Tt,setMaterial:xt,setFlipSided:Bt,setCullFace:at,setLineWidth:fn,setPolygonOffset:bt,setScissorTest:$t,activeTexture:Jt,bindTexture:Zt,unbindTexture:D,compressedTexImage2D:Kt,compressedTexImage3D:st,texImage2D:v,texImage3D:O,pixelStorei:j,getParameter:te,updateUBOMapping:X,uniformBlockBinding:$,texStorage2D:De,texStorage3D:T,texSubImage2D:ot,texSubImage3D:de,compressedTexSubImage2D:vt,compressedTexSubImage3D:Re,scissor:oe,viewport:he,reset:le}}function ux(n,e,t,i,r,s,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Xe,u=new WeakMap,m=new Set,h,g=new WeakMap,x=new Set,y=new FinalizationRegistry(T=>x.delete(T)),d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(T,v){return d?new OffscreenCanvas(T,v):cr("canvas")}function S(T,v,O){let te=1,j=De(T);if((j.width>O||j.height>O)&&(te=O/Math.max(j.width,j.height)),te<1)if(typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&T instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&T instanceof ImageBitmap||typeof VideoFrame<"u"&&T instanceof VideoFrame){let oe=Math.floor(te*j.width),he=Math.floor(te*j.height);h===void 0&&(h=f(oe,he));let X=v?f(oe,he):h;return X.width=oe,X.height=he,X.getContext("2d").drawImage(T,0,0,oe,he),Ce("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+oe+"x"+he+")."),X}else return"data"in T&&Ce("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),T;return T}function E(T){return T.generateMipmaps}function w(T){n.generateMipmap(T)}function A(T){return T.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:T.isWebGL3DRenderTarget?n.TEXTURE_3D:T.isWebGLArrayRenderTarget||T.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function M(T,v,O,te,j,oe=!1){if(T!==null){if(n[T]!==void 0)return n[T];Ce("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+T+"'")}let he;te&&(he=e.get("EXT_texture_norm16"),he||Ce("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=v;if(v===n.RED&&(O===n.FLOAT&&(X=n.R32F),O===n.HALF_FLOAT&&(X=n.R16F),O===n.UNSIGNED_BYTE&&(X=n.R8),O===n.UNSIGNED_SHORT&&he&&(X=he.R16_EXT),O===n.SHORT&&he&&(X=he.R16_SNORM_EXT)),v===n.RED_INTEGER&&(O===n.UNSIGNED_BYTE&&(X=n.R8UI),O===n.UNSIGNED_SHORT&&(X=n.R16UI),O===n.UNSIGNED_INT&&(X=n.R32UI),O===n.BYTE&&(X=n.R8I),O===n.SHORT&&(X=n.R16I),O===n.INT&&(X=n.R32I)),v===n.RG&&(O===n.FLOAT&&(X=n.RG32F),O===n.HALF_FLOAT&&(X=n.RG16F),O===n.UNSIGNED_BYTE&&(X=n.RG8),O===n.UNSIGNED_SHORT&&he&&(X=he.RG16_EXT),O===n.SHORT&&he&&(X=he.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(O===n.UNSIGNED_BYTE&&(X=n.RG8UI),O===n.UNSIGNED_SHORT&&(X=n.RG16UI),O===n.UNSIGNED_INT&&(X=n.RG32UI),O===n.BYTE&&(X=n.RG8I),O===n.SHORT&&(X=n.RG16I),O===n.INT&&(X=n.RG32I)),v===n.RGB_INTEGER&&(O===n.UNSIGNED_BYTE&&(X=n.RGB8UI),O===n.UNSIGNED_SHORT&&(X=n.RGB16UI),O===n.UNSIGNED_INT&&(X=n.RGB32UI),O===n.BYTE&&(X=n.RGB8I),O===n.SHORT&&(X=n.RGB16I),O===n.INT&&(X=n.RGB32I)),v===n.RGBA_INTEGER&&(O===n.UNSIGNED_BYTE&&(X=n.RGBA8UI),O===n.UNSIGNED_SHORT&&(X=n.RGBA16UI),O===n.UNSIGNED_INT&&(X=n.RGBA32UI),O===n.BYTE&&(X=n.RGBA8I),O===n.SHORT&&(X=n.RGBA16I),O===n.INT&&(X=n.RGBA32I)),v===n.RGB&&(O===n.UNSIGNED_SHORT&&he&&(X=he.RGB16_EXT),O===n.SHORT&&he&&(X=he.RGB16_SNORM_EXT),O===n.UNSIGNED_INT_5_9_9_9_REV&&(X=n.RGB9_E5),O===n.UNSIGNED_INT_10F_11F_11F_REV&&(X=n.R11F_G11F_B10F)),v===n.RGBA){let $=oe?ar:We.getTransfer(j);O===n.FLOAT&&(X=n.RGBA32F),O===n.HALF_FLOAT&&(X=n.RGBA16F),O===n.UNSIGNED_BYTE&&(X=$===Ze?n.SRGB8_ALPHA8:n.RGBA8),O===n.UNSIGNED_SHORT&&he&&(X=he.RGBA16_EXT),O===n.SHORT&&he&&(X=he.RGBA16_SNORM_EXT),O===n.UNSIGNED_SHORT_4_4_4_4&&(X=n.RGBA4),O===n.UNSIGNED_SHORT_5_5_5_1&&(X=n.RGB5_A1)}return(X===n.R16F||X===n.R32F||X===n.RG16F||X===n.RG32F||X===n.RGBA16F||X===n.RGBA32F)&&e.get("EXT_color_buffer_float"),X}function p(T,v){let O;return T?v===null||v===un||v===ui?O=n.DEPTH24_STENCIL8:v===hn?O=n.DEPTH32F_STENCIL8:v===Gi&&(O=n.DEPTH24_STENCIL8,Ce("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===un||v===ui?O=n.DEPTH_COMPONENT24:v===hn?O=n.DEPTH_COMPONENT32F:v===Gi&&(O=n.DEPTH_COMPONENT16),O}function b(T,v){return E(T)===!0||T.isFramebufferTexture&&T.minFilter!==mt&&T.minFilter!==At?Math.log2(Math.max(v.width,v.height))+1:T.mipmaps.length>0?T.mipmaps.length:T.isCompressedTexture&&Array.isArray(T.image)?v.mipmaps.length:1}function U(T){let v=new WeakRef(T);i.get(T).__ref=v,x.add(v),y.register(T,v,v)}function C(T){let v=i.get(T).__ref;v!==void 0&&(x.delete(v),y.unregister(v))}function L(T){Y(T.target)}function k(T){I(T.target)}function Y(T){T.removeEventListener("dispose",L),C(T),K(T),T.isVideoTexture&&u.delete(T),T.isHTMLTexture&&m.delete(T)}function I(T){T.removeEventListener("dispose",k),C(T),ne(T)}function q(){for(let T of x){let v=T.deref();v!==void 0&&(v.isRenderTarget===!0?I(v):Y(v))}x.clear(),m.clear()}function K(T){let v=i.get(T);if(v.__webglInit===void 0)return;let O=T.source,te=g.get(O);if(te){let j=te[v.__cacheKey];j.usedTimes--,j.usedTimes===0&&V(T),Object.keys(te).length===0&&g.delete(O)}i.remove(T)}function V(T){let v=i.get(T);n.deleteTexture(v.__webglTexture);let O=T.source,te=g.get(O);delete te[v.__cacheKey],o.memory.textures--}function ne(T){let v=i.get(T);v.__depthDisposeCallback&&v.__depthDisposeCallback();let O=T.depthTexture;if(O&&O.renderTarget===T&&Y(O),T.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(v.__webglFramebuffer[j]))for(let oe=0;oe<v.__webglFramebuffer[j].length;oe++)n.deleteFramebuffer(v.__webglFramebuffer[j][oe]);else n.deleteFramebuffer(v.__webglFramebuffer[j]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[j])}else{if(Array.isArray(v.__webglFramebuffer))for(let j=0;j<v.__webglFramebuffer.length;j++)n.deleteFramebuffer(v.__webglFramebuffer[j]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let j=0;j<v.__webglColorRenderbuffer.length;j++)v.__webglColorRenderbuffer[j]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[j]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let te=T.textures;for(let j=0,oe=te.length;j<oe;j++){let he=i.get(te[j]);he.__webglTexture&&(n.deleteTexture(he.__webglTexture),o.memory.textures--),i.remove(te[j])}i.remove(T)}let W=0;function Q(){W=0}function ee(){return W}function Me(T){W=T}function Ue(){let T=W;return T>=r.maxTextures&&Ce("WebGLTextures: Trying to use "+(T+1)+" texture units while this GPU supports only "+r.maxTextures),W+=1,T}function J(T){let v=[];return v.push(T.wrapS),v.push(T.wrapT),v.push(T.wrapR||0),v.push(T.magFilter),v.push(T.minFilter),v.push(T.anisotropy),v.push(T.internalFormat),v.push(T.format),v.push(T.type),v.push(T.generateMipmaps),v.push(T.mipmapsAutoUpdate),v.push(T.premultiplyAlpha),v.push(T.flipY),v.push(T.unpackAlignment),v.push(T.colorSpace),v.join()}function ge(T,v){let O=i.get(T);if(T.isVideoTexture&&vt(T),T.isRenderTargetTexture===!1&&T.isExternalTexture!==!0&&T.version>0&&O.__version!==T.version){let te=T.image;if(te===null)Ce("WebGLRenderer: Texture marked for update but no image data found.");else if(te.complete===!1)Ce("WebGLRenderer: Texture marked for update but image is incomplete");else{xt(O,T,v);return}}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,O.__webglTexture,n.TEXTURE0+v)}function ye(T,v){let O=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){xt(O,T,v);return}else T.isExternalTexture&&(O.__webglTexture=T.sourceTexture?T.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,O.__webglTexture,n.TEXTURE0+v)}function Ae(T,v){let O=i.get(T);if(T.isRenderTargetTexture===!1&&T.version>0&&O.__version!==T.version){xt(O,T,v);return}t.bindTexture(n.TEXTURE_3D,O.__webglTexture,n.TEXTURE0+v)}function xe(T,v){let O=i.get(T);if(T.version>0&&O.__version!==T.version){Bt(O,T,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,O.__webglTexture,n.TEXTURE0+v)}let Oe={[_s]:n.REPEAT,[pn]:n.CLAMP_TO_EDGE,[ys]:n.MIRRORED_REPEAT},ft={[mt]:n.NEAREST,[Uc]:n.NEAREST_MIPMAP_NEAREST,[yr]:n.NEAREST_MIPMAP_LINEAR,[At]:n.LINEAR,[Xs]:n.LINEAR_MIPMAP_NEAREST,[Ln]:n.LINEAR_MIPMAP_LINEAR},Pe={[kc]:n.NEVER,[Xa]:n.ALWAYS,[zc]:n.LESS,[Wa]:n.LEQUAL,[Gc]:n.EQUAL,[qa]:n.GEQUAL,[Vc]:n.GREATER,[Hc]:n.NOTEQUAL};function Ke(T,v){if(v.type===hn&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===At||v.magFilter===Xs||v.magFilter===yr||v.magFilter===Ln||v.minFilter===At||v.minFilter===Xs||v.minFilter===yr||v.minFilter===Ln)&&Ce("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(T,n.TEXTURE_WRAP_S,Oe[v.wrapS]),n.texParameteri(T,n.TEXTURE_WRAP_T,Oe[v.wrapT]),(T===n.TEXTURE_3D||T===n.TEXTURE_2D_ARRAY)&&n.texParameteri(T,n.TEXTURE_WRAP_R,Oe[v.wrapR]),n.texParameteri(T,n.TEXTURE_MAG_FILTER,ft[v.magFilter]),n.texParameteri(T,n.TEXTURE_MIN_FILTER,ft[v.minFilter]),v.compareFunction&&(n.texParameteri(T,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(T,n.TEXTURE_COMPARE_FUNC,Pe[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===mt||v.minFilter!==yr&&v.minFilter!==Ln||v.type===hn&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let O=e.get("EXT_texture_filter_anisotropic");n.texParameterf(T,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,r.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function Qe(T,v){let O=!1;T.__webglInit===void 0&&(T.__webglInit=!0,v.addEventListener("dispose",L),U(v));let te=v.source,j=g.get(te);j===void 0&&(j={},g.set(te,j));let oe=J(v);if(oe!==T.__cacheKey){j[oe]===void 0&&(j[oe]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,O=!0),j[oe].usedTimes++;let he=j[T.__cacheKey];he!==void 0&&(j[T.__cacheKey].usedTimes--,he.usedTimes===0&&V(v)),T.__cacheKey=oe,T.__webglTexture=j[oe].texture}return O}function Ge(T,v,O){return Math.floor(Math.floor(T/O)/v)}function Tt(T,v,O,te){let oe=T.updateRanges;if(oe.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,O,te,v.data);else{oe.sort((R,Z)=>R.start-Z.start);let he=0;for(let R=1;R<oe.length;R++){let Z=oe[he],H=oe[R],ce=Z.start+Z.count,se=Ge(H.start,v.width,4),ae=Ge(Z.start,v.width,4);H.start<=ce+1&&se===ae&&Ge(H.start+H.count-1,v.width,4)===se?Z.count=Math.max(Z.count,H.start+H.count-Z.start):(++he,oe[he]=H)}oe.length=he+1;let X=t.getParameter(n.UNPACK_ROW_LENGTH),$=t.getParameter(n.UNPACK_SKIP_PIXELS),le=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let R=0,Z=oe.length;R<Z;R++){let H=oe[R],ce=Math.floor(H.start/4),se=Math.ceil(H.count/4),ae=ce%v.width,Te=Math.floor(ce/v.width),ke=se,ie=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ae),t.pixelStorei(n.UNPACK_SKIP_ROWS,Te),t.texSubImage2D(n.TEXTURE_2D,0,ae,Te,ke,ie,O,te,v.data)}T.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,X),t.pixelStorei(n.UNPACK_SKIP_PIXELS,$),t.pixelStorei(n.UNPACK_SKIP_ROWS,le)}}function xt(T,v,O){let te=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(te=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(te=n.TEXTURE_3D);let j=Qe(T,v),oe=v.source;t.bindTexture(te,T.__webglTexture,n.TEXTURE0+O);let he=i.get(oe);if(oe.version!==he.__version||j===!0){if(t.activeTexture(n.TEXTURE0+O),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let ie=We.getPrimaries(We.workingColorSpace),Ee=v.colorSpace===Nn?null:We.getPrimaries(v.colorSpace),Be=v.colorSpace===Nn||ie===Ee?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Be)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let $=S(v.image,!1,r.maxTextureSize);$=Re(v,$);let le=s.convert(v.format,v.colorSpace),R=s.convert(v.type),Z=M(v.internalFormat,le,R,v.normalized,v.colorSpace,v.isVideoTexture);Ke(te,v);let H,ce=v.mipmaps,se=v.isVideoTexture!==!0,ae=he.__version===void 0||j===!0,Te=oe.dataReady,ke=b(v,$);if(v.isDepthTexture)Z=p(v.format===Dn,v.type),ae&&(se?t.texStorage2D(n.TEXTURE_2D,1,Z,$.width,$.height):t.texImage2D(n.TEXTURE_2D,0,Z,$.width,$.height,0,le,R,null));else if(v.isDataTexture)if(ce.length>0){se&&ae&&t.texStorage2D(n.TEXTURE_2D,ke,Z,ce[0].width,ce[0].height);for(let ie=0,Ee=ce.length;ie<Ee;ie++)H=ce[ie],se?Te&&t.texSubImage2D(n.TEXTURE_2D,ie,0,0,H.width,H.height,le,R,H.data):t.texImage2D(n.TEXTURE_2D,ie,Z,H.width,H.height,0,le,R,H.data);v.generateMipmaps=!1}else se?(ae&&t.texStorage2D(n.TEXTURE_2D,ke,Z,$.width,$.height),Te&&Tt(v,$,le,R)):t.texImage2D(n.TEXTURE_2D,0,Z,$.width,$.height,0,le,R,$.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){se&&ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,Z,ce[0].width,ce[0].height,$.depth);for(let ie=0,Ee=ce.length;ie<Ee;ie++)if(H=ce[ie],v.format!==Yt)if(le!==null)if(se){if(Te)if(v.layerUpdates.size>0){let Be=Qa(H.width,H.height,v.format,v.type);for(let pe of v.layerUpdates){let je=H.data.subarray(pe*Be/H.data.BYTES_PER_ELEMENT,(pe+1)*Be/H.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ie,0,0,pe,H.width,H.height,1,le,je)}}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,ie,0,0,0,H.width,H.height,$.depth,le,H.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,ie,Z,H.width,H.height,$.depth,0,H.data,0,0);else Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else se?Te&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,ie,0,0,0,H.width,H.height,$.depth,le,R,H.data):t.texImage3D(n.TEXTURE_2D_ARRAY,ie,Z,H.width,H.height,$.depth,0,le,R,H.data);v.layerUpdates.size>0&&v.clearLayerUpdates()}else{se&&ae&&t.texStorage2D(n.TEXTURE_2D,ke,Z,ce[0].width,ce[0].height);for(let ie=0,Ee=ce.length;ie<Ee;ie++)H=ce[ie],v.format!==Yt?le!==null?se?Te&&t.compressedTexSubImage2D(n.TEXTURE_2D,ie,0,0,H.width,H.height,le,H.data):t.compressedTexImage2D(n.TEXTURE_2D,ie,Z,H.width,H.height,0,H.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):se?Te&&t.texSubImage2D(n.TEXTURE_2D,ie,0,0,H.width,H.height,le,R,H.data):t.texImage2D(n.TEXTURE_2D,ie,Z,H.width,H.height,0,le,R,H.data)}else if(v.isDataArrayTexture)if(se){if(ae&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ke,Z,$.width,$.height,$.depth),Te)if(v.layerUpdates.size>0){let ie=Qa($.width,$.height,v.format,v.type);for(let Ee of v.layerUpdates){let Be=$.data.subarray(Ee*ie/$.data.BYTES_PER_ELEMENT,(Ee+1)*ie/$.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,Ee,$.width,$.height,1,le,R,Be)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,$.width,$.height,$.depth,le,R,$.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Z,$.width,$.height,$.depth,0,le,R,$.data);else if(v.isData3DTexture)se?(ae&&t.texStorage3D(n.TEXTURE_3D,ke,Z,$.width,$.height,$.depth),Te&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,$.width,$.height,$.depth,le,R,$.data)):t.texImage3D(n.TEXTURE_3D,0,Z,$.width,$.height,$.depth,0,le,R,$.data);else if(v.isFramebufferTexture){if(ae)if(se)t.texStorage2D(n.TEXTURE_2D,ke,Z,$.width,$.height);else{let ie=$.width,Ee=$.height;for(let Be=0;Be<ke;Be++)t.texImage2D(n.TEXTURE_2D,Be,Z,ie,Ee,0,le,R,null),ie>>=1,Ee>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let ie=n.canvas;if(ie.hasAttribute("layoutsubtree")||ie.setAttribute("layoutsubtree","true"),$.parentNode!==ie){ie.appendChild($),m.add(v),ie.onpaint=Ee=>{let Be=Ee.changedElements;for(let pe of m)Be.includes(pe.image)&&(pe.needsUpdate=!0)},ie.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,$);else{let Be=n.RGBA,pe=n.RGBA,je=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Be,pe,je,$)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(ce.length>0){if(se&&ae){let ie=De(ce[0]);t.texStorage2D(n.TEXTURE_2D,ke,Z,ie.width,ie.height)}for(let ie=0,Ee=ce.length;ie<Ee;ie++)H=ce[ie],se?Te&&t.texSubImage2D(n.TEXTURE_2D,ie,0,0,le,R,H):t.texImage2D(n.TEXTURE_2D,ie,Z,le,R,H);v.generateMipmaps=!1}else if(se){if(ae){let ie=De($);t.texStorage2D(n.TEXTURE_2D,ke,Z,ie.width,ie.height)}Te&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,le,R,$)}else t.texImage2D(n.TEXTURE_2D,0,Z,le,R,$);E(v)&&v.mipmapsAutoUpdate===!0&&w(te),he.__version=oe.version,v.onUpdate&&v.onUpdate(v)}T.__version=v.version}function Bt(T,v,O){if(v.image.length!==6)return;let te=Qe(T,v),j=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,T.__webglTexture,n.TEXTURE0+O);let oe=i.get(j);if(j.version!==oe.__version||te===!0){t.activeTexture(n.TEXTURE0+O);let he=We.getPrimaries(We.workingColorSpace),X=v.colorSpace===Nn?null:We.getPrimaries(v.colorSpace),$=v.colorSpace===Nn||he===X?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,$);let le=v.isCompressedTexture||v.image[0].isCompressedTexture,R=v.image[0]&&v.image[0].isDataTexture,Z=[];for(let pe=0;pe<6;pe++)!le&&!R?Z[pe]=S(v.image[pe],!0,r.maxCubemapSize):Z[pe]=R?v.image[pe].image:v.image[pe],Z[pe]=Re(v,Z[pe]);let H=Z[0],ce=s.convert(v.format,v.colorSpace),se=s.convert(v.type),ae=M(v.internalFormat,ce,se,v.normalized,v.colorSpace),Te=v.isVideoTexture!==!0,ke=oe.__version===void 0||te===!0,ie=j.dataReady,Ee=b(v,H);Ke(n.TEXTURE_CUBE_MAP,v);let Be;if(v.isDepthTexture){if(ae=p(v.format===Dn,v.type),ke)if(Te)t.texStorage2D(n.TEXTURE_CUBE_MAP,1,ae,H.width,H.height);else for(let pe=0;pe<6;pe++)t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,H.width,H.height,0,ce,se,null)}else if(le){Te&&ke&&t.texStorage2D(n.TEXTURE_CUBE_MAP,Ee,ae,H.width,H.height);for(let pe=0;pe<6;pe++){Be=Z[pe].mipmaps;for(let je=0;je<Be.length;je++){let St=Be[je];v.format!==Yt?ce!==null?Te?ie&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,0,0,St.width,St.height,ce,St.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,ae,St.width,St.height,0,St.data):Ce("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Te?ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,0,0,St.width,St.height,ce,se,St.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je,ae,St.width,St.height,0,ce,se,St.data)}}}else{if(Be=v.mipmaps,Te&&ke){Be.length>0&&Ee++;let pe=De(Z[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,Ee,ae,pe.width,pe.height)}for(let pe=0;pe<6;pe++)if(R){Te?ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,Z[pe].width,Z[pe].height,ce,se,Z[pe].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,Z[pe].width,Z[pe].height,0,ce,se,Z[pe].data);for(let je=0;je<Be.length;je++){let Un=Be[je].image[pe].image;Te?ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,0,0,Un.width,Un.height,ce,se,Un.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,ae,Un.width,Un.height,0,ce,se,Un.data)}}else{Te?ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,0,0,ce,se,Z[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,0,ae,ce,se,Z[pe]);for(let je=0;je<Be.length;je++){let St=Be[je];Te?ie&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,0,0,ce,se,St.image[pe]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+pe,je+1,ae,ce,se,St.image[pe])}}}E(v)&&v.mipmapsAutoUpdate===!0&&w(n.TEXTURE_CUBE_MAP),oe.__version=j.version,v.onUpdate&&v.onUpdate(v)}T.__version=v.version}function at(T,v,O,te,j,oe){let he=s.convert(O.format,O.colorSpace),X=s.convert(O.type),$=M(O.internalFormat,he,X,O.normalized,O.colorSpace),le=i.get(v),R=i.get(O);if(R.__renderTarget=v,!le.__hasExternalTextures){let Z=Math.max(1,v.width>>oe),H=Math.max(1,v.height>>oe);j===n.TEXTURE_3D||j===n.TEXTURE_2D_ARRAY?t.texImage3D(j,oe,$,Z,H,v.depth,0,he,X,null):t.texImage2D(j,oe,$,Z,H,0,he,X,null)}t.bindFramebuffer(n.FRAMEBUFFER,T),de(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,te,j,R.__webglTexture,0,ot(v)):(j===n.TEXTURE_2D||j>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,te,j,R.__webglTexture,oe),t.bindFramebuffer(n.FRAMEBUFFER,null)}function fn(T,v,O){if(n.bindRenderbuffer(n.RENDERBUFFER,T),v.depthBuffer){let te=v.depthTexture,j=te&&te.isDepthTexture?te.type:null,oe=p(v.stencilBuffer,j),he=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;de(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot(v),oe,v.width,v.height):O?n.renderbufferStorageMultisample(n.RENDERBUFFER,ot(v),oe,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,oe,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,he,n.RENDERBUFFER,T)}else{let te=v.textures;for(let j=0;j<te.length;j++){let oe=te[j],he=s.convert(oe.format,oe.colorSpace),X=s.convert(oe.type),$=M(oe.internalFormat,he,X,oe.normalized,oe.colorSpace);de(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,ot(v),$,v.width,v.height):O?n.renderbufferStorageMultisample(n.RENDERBUFFER,ot(v),$,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,$,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function bt(T,v,O){let te=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,T),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=i.get(v.depthTexture);j.__renderTarget=v;let oe=te?v.depthTexture.image[0]:v.depthTexture.image;(!j.__webglTexture||oe.width!==v.width||oe.height!==v.height)&&(oe.width=v.width,oe.height=v.height,v.depthTexture.needsUpdate=!0),te?xe(v.depthTexture,0):ge(v.depthTexture,0);let he=j.__webglTexture,X=ot(v),$=te?n.TEXTURE_CUBE_MAP_POSITIVE_X+O:n.TEXTURE_2D,le=v.depthTexture.format===Dn?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===Pn)de(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,$,he,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,le,$,he,0);else if(v.depthTexture.format===Dn)de(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,le,$,he,0,X):n.framebufferTexture2D(n.FRAMEBUFFER,le,$,he,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function $t(T){let v=i.get(T),O=T.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==T.depthTexture){let te=T.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),te){let j=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,te.removeEventListener("dispose",j)};te.addEventListener("dispose",j),v.__depthDisposeCallback=j}v.__boundDepthTexture=te}if(T.depthTexture&&!v.__autoAllocateDepthBuffer)if(O)for(let te=0;te<6;te++)bt(v.__webglFramebuffer[te],T,te);else T.texture.mipmaps.length>0?bt(v.__webglFramebuffer[0],T,0):bt(v.__webglFramebuffer,T,0);else if(O){v.__webglDepthbuffer=[];for(let te=0;te<6;te++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[te]),v.__webglDepthbuffer[te]===void 0)v.__webglDepthbuffer[te]=n.createRenderbuffer(),fn(v.__webglDepthbuffer[te],T,!1);else{let j=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer[te];n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,j,n.RENDERBUFFER,oe)}}else if(T.texture.mipmaps.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),fn(v.__webglDepthbuffer,T,!1);else{let j=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,oe=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,oe),n.framebufferRenderbuffer(n.FRAMEBUFFER,j,n.RENDERBUFFER,oe)}t.bindFramebuffer(n.FRAMEBUFFER,null)}function Jt(T,v,O){let te=i.get(T);v!==void 0&&at(te.__webglFramebuffer,T,T.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),O!==void 0&&$t(T)}function Zt(T){let v=T.texture,O=i.get(T),te=i.get(v);T.addEventListener("dispose",k),U(T);let j=T.textures,oe=T.isWebGLCubeRenderTarget===!0,he=j.length>1;if(he||(te.__webglTexture===void 0&&(te.__webglTexture=n.createTexture()),te.__version=v.version,o.memory.textures++),oe){O.__webglFramebuffer=[];for(let X=0;X<6;X++)if(v.mipmaps.length>0){O.__webglFramebuffer[X]=[];for(let $=0;$<v.mipmaps.length;$++)O.__webglFramebuffer[X][$]=n.createFramebuffer()}else O.__webglFramebuffer[X]=n.createFramebuffer()}else{if(v.mipmaps.length>0){O.__webglFramebuffer=[];for(let X=0;X<v.mipmaps.length;X++)O.__webglFramebuffer[X]=n.createFramebuffer()}else O.__webglFramebuffer=n.createFramebuffer();if(he)for(let X=0,$=j.length;X<$;X++){let le=i.get(j[X]);le.__webglTexture===void 0&&(le.__webglTexture=n.createTexture(),o.memory.textures++)}if(T.samples>0&&de(T)===!1){O.__webglMultisampledFramebuffer=n.createFramebuffer(),O.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let X=0;X<j.length;X++){let $=j[X];O.__webglColorRenderbuffer[X]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,O.__webglColorRenderbuffer[X]);let le=s.convert($.format,$.colorSpace),R=s.convert($.type),Z=M($.internalFormat,le,R,$.normalized,$.colorSpace,T.isXRRenderTarget===!0),H=ot(T);n.renderbufferStorageMultisample(n.RENDERBUFFER,H,Z,T.width,T.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+X,n.RENDERBUFFER,O.__webglColorRenderbuffer[X])}n.bindRenderbuffer(n.RENDERBUFFER,null),T.depthBuffer&&(O.__webglDepthRenderbuffer=n.createRenderbuffer(),fn(O.__webglDepthRenderbuffer,T,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(oe){t.bindTexture(n.TEXTURE_CUBE_MAP,te.__webglTexture),Ke(n.TEXTURE_CUBE_MAP,v);for(let X=0;X<6;X++)if(v.mipmaps.length>0)for(let $=0;$<v.mipmaps.length;$++)at(O.__webglFramebuffer[X][$],T,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+X,$);else at(O.__webglFramebuffer[X],T,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);E(v)?w(n.TEXTURE_CUBE_MAP):v.mipmaps.length>0&&n.texParameteri(n.TEXTURE_CUBE_MAP,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}else if(he){for(let X=0,$=j.length;X<$;X++){let le=j[X],R=i.get(le),Z=n.TEXTURE_2D;(T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(Z=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Z,R.__webglTexture),Ke(Z,le),at(O.__webglFramebuffer,T,le,n.COLOR_ATTACHMENT0+X,Z,0),E(le)&&w(Z)}t.unbindTexture()}else{let X=n.TEXTURE_2D;if((T.isWebGL3DRenderTarget||T.isWebGLArrayRenderTarget)&&(X=T.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(X,te.__webglTexture),Ke(X,v),v.mipmaps.length>0)for(let $=0;$<v.mipmaps.length;$++)at(O.__webglFramebuffer[$],T,v,n.COLOR_ATTACHMENT0,X,$);else at(O.__webglFramebuffer,T,v,n.COLOR_ATTACHMENT0,X,0);E(v)?w(X):v.mipmaps.length>0&&n.texParameteri(X,n.TEXTURE_MAX_LEVEL,v.mipmaps.length-1),t.unbindTexture()}T.depthBuffer&&$t(T)}function D(T){let v=T.textures;for(let O=0,te=v.length;O<te;O++){let j=v[O];if(E(j)&&j.mipmapsAutoUpdate===!0){let oe=A(T),he=i.get(j).__webglTexture;t.bindTexture(oe,he),w(oe),t.unbindTexture()}}}let Kt=[];function st(T){if(T.samples>0){if(de(T)===!1){let v=T.textures,O=T.width,te=T.height,j=n.COLOR_BUFFER_BIT,oe=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,he=i.get(T),X=v.length>1;if(X)for(let le=0;le<v.length;le++)t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,he.__webglMultisampledFramebuffer),T.texture.mipmaps.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let le=0;le<v.length;le++){if(T.resolveDepthBuffer&&(T.depthBuffer&&(j|=n.DEPTH_BUFFER_BIT),T.stencilBuffer&&T.resolveStencilBuffer&&(j|=n.STENCIL_BUFFER_BIT)),X){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let R=i.get(v[le]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,R,0)}n.blitFramebuffer(0,0,O,te,0,0,O,te,j,n.NEAREST),l===!0&&(Kt.length=0,Kt.push(n.COLOR_ATTACHMENT0+le),T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&Kt.push(oe),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Kt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),X)for(let le=0;le<v.length;le++){t.bindFramebuffer(n.FRAMEBUFFER,he.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.RENDERBUFFER,he.__webglColorRenderbuffer[le]);let R=i.get(v[le]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,he.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+le,n.TEXTURE_2D,R,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,he.__webglMultisampledFramebuffer)}else if(T.depthBuffer&&T.storeMultisampledDepthBuffer===!1&&l){let v=T.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function ot(T){return Math.min(r.maxSamples,T.samples)}function de(T){let v=i.get(T);return T.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function vt(T){let v=o.render.frame;u.get(T)!==v&&(u.set(T,v),T.update())}function Re(T,v){let O=T.colorSpace,te=T.format,j=T.type;return T.isCompressedTexture===!0||T.isVideoTexture===!0||O!==or&&O!==Nn&&(We.getTransfer(O)===Ze?(te!==Yt||j!==qt)&&Ce("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ie("WebGLTextures: Unsupported texture color space:",O)),v}function De(T){return typeof HTMLImageElement<"u"&&T instanceof HTMLImageElement?(c.width=T.naturalWidth||T.width,c.height=T.naturalHeight||T.height):typeof VideoFrame<"u"&&T instanceof VideoFrame?(c.width=T.displayWidth,c.height=T.displayHeight):(c.width=T.width,c.height=T.height),c}this.allocateTextureUnit=Ue,this.resetTextureUnits=Q,this.getTextureUnits=ee,this.setTextureUnits=Me,this.setTexture2D=ge,this.setTexture2DArray=ye,this.setTexture3D=Ae,this.setTextureCube=xe,this.rebindTextures=Jt,this.setupRenderTarget=Zt,this.updateRenderTargetMipmap=D,this.updateMultisampleRenderTarget=st,this.setupDepthRenderbuffer=$t,this.setupFrameBufferTexture=at,this.useMultisampledRTT=de,this.dispose=q}function hx(n,e){function t(i,r=Nn){let s,o=We.getTransfer(r);if(i===qt)return n.UNSIGNED_BYTE;if(i===$s)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Js)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Ba)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===ka)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Fa)return n.BYTE;if(i===Oa)return n.SHORT;if(i===Gi)return n.UNSIGNED_SHORT;if(i===Ys)return n.INT;if(i===un)return n.UNSIGNED_INT;if(i===hn)return n.FLOAT;if(i===Xt)return n.HALF_FLOAT;if(i===za)return n.ALPHA;if(i===Ga)return n.RGB;if(i===Yt)return n.RGBA;if(i===Pn)return n.DEPTH_COMPONENT;if(i===Dn)return n.DEPTH_STENCIL;if(i===Va)return n.RED;if(i===Zs)return n.RED_INTEGER;if(i===Jn)return n.RG;if(i===Ks)return n.RG_INTEGER;if(i===js)return n.RGBA_INTEGER;if(i===br||i===Sr||i===Mr||i===wr)if(o===Ze)if(s=e.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===br)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===Sr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===Mr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===wr)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=e.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===br)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===Sr)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===Mr)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===wr)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Qs||i===eo||i===to||i===no)if(s=e.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===Qs)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===eo)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===to)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===no)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===io||i===ro||i===so||i===oo||i===ao||i===Tr||i===lo)if(s=e.get("WEBGL_compressed_texture_etc"),s!==null){if(i===io||i===ro)return o===Ze?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===so)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===oo)return s.COMPRESSED_R11_EAC;if(i===ao)return s.COMPRESSED_SIGNED_R11_EAC;if(i===Tr)return s.COMPRESSED_RG11_EAC;if(i===lo)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===co||i===uo||i===ho||i===fo||i===po||i===mo||i===go||i===xo||i===vo||i===_o||i===yo||i===bo||i===So||i===Mo)if(s=e.get("WEBGL_compressed_texture_astc"),s!==null){if(i===co)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===uo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===ho)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===fo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===po)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===mo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===go)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===xo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===vo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===_o)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===yo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===bo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===So)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Mo)return o===Ze?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===wo||i===To||i===Eo)if(s=e.get("EXT_texture_compression_bptc"),s!==null){if(i===wo)return o===Ze?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===To)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Eo)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Ao||i===Ro||i===Er||i===Co)if(s=e.get("EXT_texture_compression_rgtc"),s!==null){if(i===Ao)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Ro)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===Er)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Co)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ui?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}var fx=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,dx=`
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

}`,ll=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new gr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new nn({vertexShader:fx,fragmentShader:dx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new tn(new oi(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},cl=class extends gn{constructor(e,t){super();let i=this,r=null,s=1,o=null,a="local-floor",l=1,c=null,u=null,m=null,h=null,g=null,x=null,y=typeof XRWebGLBinding<"u",d=new ll,f={},S=t.getContextAttributes(),E=null,w=null,A=[],M=[],p=new Xe,b=null,U=null,C=new Ht;C.viewport=new ct;let L=new Ht;L.viewport=new ct;let k=[C,L],Y=new Hs,I=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let ge=A[J];return ge===void 0&&(ge=new Li,A[J]=ge),ge.getTargetRaySpace()},this.getControllerGrip=function(J){let ge=A[J];return ge===void 0&&(ge=new Li,A[J]=ge),ge.getGripSpace()},this.getHand=function(J){let ge=A[J];return ge===void 0&&(ge=new Li,A[J]=ge),ge.getHandSpace()};function K(J){let ge=M.indexOf(J.inputSource);if(ge===-1)return;let ye=A[ge];ye!==void 0&&(ye.update(J.inputSource,J.frame,c||o),ye.dispatchEvent({type:J.type,data:J.inputSource}))}function V(){r.removeEventListener("select",K),r.removeEventListener("selectstart",K),r.removeEventListener("selectend",K),r.removeEventListener("squeeze",K),r.removeEventListener("squeezestart",K),r.removeEventListener("squeezeend",K),r.removeEventListener("end",V),r.removeEventListener("inputsourceschange",ne);for(let J=0;J<A.length;J++){let ge=M[J];ge!==null&&(M[J]=null,A[J].disconnect(ge))}I=null,q=null,d.reset();for(let J in f)delete f[J];if(e.setRenderTarget(E),g=null,h=null,m=null,r=null,w=null,Ue.stop(),i.isPresenting=!1,e.setPixelRatio(b),e.setSize(p.width,p.height,!1),U!==null){let J=U.camera;J.fov=U.fov,J.zoom=U.zoom,J.updateProjectionMatrix(),U=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){s=J,i.isPresenting===!0&&Ce("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){a=J,i.isPresenting===!0&&Ce("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return h!==null?h:g},this.getBinding=function(){return m===null&&y&&(m=new XRWebGLBinding(r,t)),m},this.getFrame=function(){return x},this.getSession=function(){return r},this.setSession=async function(J){if(r=J,r!==null){if(E=e.getRenderTarget(),r.addEventListener("select",K),r.addEventListener("selectstart",K),r.addEventListener("selectend",K),r.addEventListener("squeeze",K),r.addEventListener("squeezestart",K),r.addEventListener("squeezeend",K),r.addEventListener("end",V),r.addEventListener("inputsourceschange",ne),S.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(p),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let ye=null,Ae=null,xe=null;S.depth&&(xe=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,ye=S.stencil?Dn:Pn,Ae=S.stencil?ui:un);let Oe={colorFormat:t.RGBA8,depthFormat:xe,scaleFactor:s};m=this.getBinding(),h=m.createProjectionLayer(Oe),r.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),w=new Nt(h.textureWidth,h.textureHeight,{format:Yt,type:qt,depthTexture:new In(h.textureWidth,h.textureHeight,Ae,void 0,void 0,void 0,void 0,void 0,void 0,ye),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let ye={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:s};g=new XRWebGLLayer(r,t,ye),r.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),w=new Nt(g.framebufferWidth,g.framebufferHeight,{format:Yt,type:qt,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await r.requestReferenceSpace(a),Ue.setContext(r),Ue.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return d.getDepthTexture()};function ne(J){for(let ge=0;ge<J.removed.length;ge++){let ye=J.removed[ge],Ae=M.indexOf(ye);Ae>=0&&(M[Ae]=null,A[Ae].disconnect(ye))}for(let ge=0;ge<J.added.length;ge++){let ye=J.added[ge],Ae=M.indexOf(ye);if(Ae===-1){for(let Oe=0;Oe<A.length;Oe++)if(Oe>=M.length){M.push(ye),Ae=Oe;break}else if(M[Oe]===null){M[Oe]=ye,Ae=Oe;break}if(Ae===-1)break}let xe=A[Ae];xe&&xe.connect(ye)}}function W(J,ge){ge===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(ge.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(r===null)return;let ge=J.near,ye=J.far;d.texture!==null&&(d.depthNear>0&&(ge=d.depthNear),d.depthFar>0&&(ye=d.depthFar)),Y.near=L.near=C.near=ge,Y.far=L.far=C.far=ye,(I!==Y.near||q!==Y.far)&&(r.updateRenderState({depthNear:Y.near,depthFar:Y.far}),I=Y.near,q=Y.far),Y.layers.mask=J.layers.mask|6,C.layers.mask=Y.layers.mask&-5,L.layers.mask=Y.layers.mask&-3;let Ae=J.parent,xe=Y.cameras;W(Y,Ae);for(let Oe=0;Oe<xe.length;Oe++)W(xe[Oe],Ae);Y.projectionMatrix.copy(C.projectionMatrix),Y.projectionMatrixInverse.copy(C.projectionMatrixInverse),U===null&&J.isPerspectiveCamera&&(U={camera:J,fov:J.fov,zoom:J.zoom}),Q(J,Y,Ae)};function Q(J,ge,ye){ye===null?J.matrix.copy(ge.matrixWorld):(J.matrix.copy(ye.matrixWorld),J.matrix.invert(),J.matrix.multiply(ge.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(ge.projectionMatrix),J.projectionMatrixInverse.copy(ge.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=Ss*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return Y},this.getFoveation=function(){if(!(h===null&&g===null))return l},this.setFoveation=function(J){l=J,h!==null&&(h.fixedFoveation=J),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=J)},this.hasDepthSensing=function(){return d.texture!==null},this.getDepthSensingMesh=function(){return d.getMesh(Y)},this.getCameraTexture=function(J){return f[J]};let ee=null;function Me(J,ge){if(u=ge.getViewerPose(c||o),x=ge,u!==null){let ye=u.views;g!==null&&(e.setRenderTargetFramebuffer(w,g.framebuffer),e.setRenderTarget(w));let Ae=!1;ye.length!==Y.cameras.length&&(Y.cameras.length=0,Ae=!0);for(let Pe=0;Pe<ye.length;Pe++){let Ke=ye[Pe],Qe=null;if(g!==null)Qe=g.getViewport(Ke);else{let Tt=m.getViewSubImage(h,Ke);Qe=Tt.viewport,Pe===0&&(e.setRenderTargetTextures(w,Tt.colorTexture,Tt.depthStencilTexture),e.setRenderTarget(w))}let Ge=k[Pe];Ge===void 0&&(Ge=new Ht,Ge.layers.enable(Pe),Ge.viewport=new ct,k[Pe]=Ge),Ge.matrix.fromArray(Ke.transform.matrix),Ge.matrix.decompose(Ge.position,Ge.quaternion,Ge.scale),Ge.projectionMatrix.fromArray(Ke.projectionMatrix),Ge.projectionMatrixInverse.copy(Ge.projectionMatrix).invert(),Ge.viewport.set(Qe.x,Qe.y,Qe.width,Qe.height),Pe===0&&(Y.matrix.copy(Ge.matrix),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale)),Ae===!0&&Y.cameras.push(Ge)}let xe=r.enabledFeatures;if(xe&&xe.includes("depth-sensing")&&r.depthUsage=="gpu-optimized"&&y){m=i.getBinding();let Pe=m.getDepthInformation(ye[0]);Pe&&Pe.isValid&&Pe.texture&&d.init(Pe,r.renderState)}if(xe&&xe.includes("camera-access")&&y){e.state.unbindTexture(),m=i.getBinding();for(let Pe=0;Pe<ye.length;Pe++){let Ke=ye[Pe].camera;if(Ke){let Qe=f[Ke];Qe||(Qe=new gr,f[Ke]=Qe);let Ge=m.getCameraImage(Ke);Qe.sourceTexture=Ge}}}}for(let ye=0;ye<A.length;ye++){let Ae=M[ye],xe=A[ye];Ae!==null&&xe!==void 0&&xe.update(Ae,ge,c||o)}ee&&ee(J,ge),ge.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ge}),x=null}let Ue=new bu;Ue.setAnimationLoop(Me),this.setAnimationLoop=function(J){ee=J},this.dispose=function(){}}},px=new ut,Iu=new Le;Iu.set(-1,0,0,0,1,0,0,0,1);function mx(n,e){function t(d,f){d.matrixAutoUpdate===!0&&d.updateMatrix(),f.value.copy(d.matrix)}function i(d,f){f.color.getRGB(d.fogColor.value,Za(n)),f.isFog?(d.fogNear.value=f.near,d.fogFar.value=f.far):f.isFogExp2&&(d.fogDensity.value=f.density)}function r(d,f,S,E,w){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?s(d,f):f.isMeshLambertMaterial?(s(d,f),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(s(d,f),m(d,f)):f.isMeshPhongMaterial?(s(d,f),u(d,f),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(s(d,f),h(d,f),f.isMeshPhysicalMaterial&&g(d,f,w)):f.isMeshMatcapMaterial?(s(d,f),x(d,f)):f.isMeshDepthMaterial?s(d,f):f.isMeshDistanceMaterial?(s(d,f),y(d,f)):f.isMeshNormalMaterial?s(d,f):f.isLineBasicMaterial?(o(d,f),f.isLineDashedMaterial&&a(d,f)):f.isPointsMaterial?l(d,f,S,E):f.isSpriteMaterial?c(d,f):f.isShadowMaterial?(d.color.value.copy(f.color),d.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function s(d,f){d.opacity.value=f.opacity,f.color&&d.diffuse.value.copy(f.color),f.emissive&&d.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(d.map.value=f.map,t(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.bumpMap&&(d.bumpMap.value=f.bumpMap,t(f.bumpMap,d.bumpMapTransform),d.bumpScale.value=f.bumpScale,f.side===Ut&&(d.bumpScale.value*=-1)),f.normalMap&&(d.normalMap.value=f.normalMap,t(f.normalMap,d.normalMapTransform),d.normalScale.value.copy(f.normalScale),f.side===Ut&&d.normalScale.value.negate()),f.displacementMap&&(d.displacementMap.value=f.displacementMap,t(f.displacementMap,d.displacementMapTransform),d.displacementScale.value=f.displacementScale,d.displacementBias.value=f.displacementBias),f.emissiveMap&&(d.emissiveMap.value=f.emissiveMap,t(f.emissiveMap,d.emissiveMapTransform)),f.specularMap&&(d.specularMap.value=f.specularMap,t(f.specularMap,d.specularMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest);let S=e.get(f),E=S.envMap,w=S.envMapRotation;E&&(d.envMap.value=E,d.envMapRotation.value.setFromMatrix4(px.makeRotationFromEuler(w)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&d.envMapRotation.value.premultiply(Iu),d.reflectivity.value=f.reflectivity,d.ior.value=f.ior,d.refractionRatio.value=f.refractionRatio),f.lightMap&&(d.lightMap.value=f.lightMap,d.lightMapIntensity.value=f.lightMapIntensity,t(f.lightMap,d.lightMapTransform)),f.aoMap&&(d.aoMap.value=f.aoMap,d.aoMapIntensity.value=f.aoMapIntensity,t(f.aoMap,d.aoMapTransform))}function o(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,f.map&&(d.map.value=f.map,t(f.map,d.mapTransform))}function a(d,f){d.dashSize.value=f.dashSize,d.totalSize.value=f.dashSize+f.gapSize,d.scale.value=f.scale}function l(d,f,S,E){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.size.value=f.size*S,d.scale.value=E*.5,f.map&&(d.map.value=f.map,t(f.map,d.uvTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function c(d,f){d.diffuse.value.copy(f.color),d.opacity.value=f.opacity,d.rotation.value=f.rotation,f.map&&(d.map.value=f.map,t(f.map,d.mapTransform)),f.alphaMap&&(d.alphaMap.value=f.alphaMap,t(f.alphaMap,d.alphaMapTransform)),f.alphaTest>0&&(d.alphaTest.value=f.alphaTest)}function u(d,f){d.specular.value.copy(f.specular),d.shininess.value=Math.max(f.shininess,1e-4)}function m(d,f){f.gradientMap&&(d.gradientMap.value=f.gradientMap)}function h(d,f){d.metalness.value=f.metalness,f.metalnessMap&&(d.metalnessMap.value=f.metalnessMap,t(f.metalnessMap,d.metalnessMapTransform)),d.roughness.value=f.roughness,f.roughnessMap&&(d.roughnessMap.value=f.roughnessMap,t(f.roughnessMap,d.roughnessMapTransform)),f.envMap&&(d.envMapIntensity.value=f.envMapIntensity)}function g(d,f,S){d.ior.value=f.ior,f.diffuseRoughness>0&&(d.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(d.diffuseRoughnessMap.value=f.diffuseRoughnessMap,t(f.diffuseRoughnessMap,d.diffuseRoughnessMapTransform))),f.sheen>0&&(d.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),d.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(d.sheenColorMap.value=f.sheenColorMap,t(f.sheenColorMap,d.sheenColorMapTransform)),f.sheenRoughnessMap&&(d.sheenRoughnessMap.value=f.sheenRoughnessMap,t(f.sheenRoughnessMap,d.sheenRoughnessMapTransform))),f.clearcoat>0&&(d.clearcoat.value=f.clearcoat,d.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(d.clearcoatMap.value=f.clearcoatMap,t(f.clearcoatMap,d.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,t(f.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(d.clearcoatNormalMap.value=f.clearcoatNormalMap,t(f.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===Ut&&d.clearcoatNormalScale.value.negate())),f.dispersion>0&&(d.dispersion.value=f.dispersion),f.retroreflectivity>0&&(d.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(d.iridescence.value=f.iridescence,d.iridescenceIOR.value=f.iridescenceIOR,d.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,d.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(d.iridescenceMap.value=f.iridescenceMap,t(f.iridescenceMap,d.iridescenceMapTransform)),f.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=f.iridescenceThicknessMap,t(f.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),f.transmission>0&&(d.transmission.value=f.transmission,d.transmissionSamplerMap.value=S.texture,d.transmissionSamplerSize.value.set(S.width,S.height),f.transmissionMap&&(d.transmissionMap.value=f.transmissionMap,t(f.transmissionMap,d.transmissionMapTransform)),d.thickness.value=f.thickness,f.thicknessMap&&(d.thicknessMap.value=f.thicknessMap,t(f.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=f.attenuationDistance,d.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(d.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(d.anisotropyMap.value=f.anisotropyMap,t(f.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=f.specularIntensity,d.specularColor.value.copy(f.specularColor),f.specularColorMap&&(d.specularColorMap.value=f.specularColorMap,t(f.specularColorMap,d.specularColorMapTransform)),f.specularIntensityMap&&(d.specularIntensityMap.value=f.specularIntensityMap,t(f.specularIntensityMap,d.specularIntensityMapTransform))}function x(d,f){f.matcap&&(d.matcap.value=f.matcap)}function y(d,f){let S=e.get(f).light;d.referencePosition.value.setFromMatrixPosition(S.matrixWorld),d.nearDistance.value=S.shadow.camera.near,d.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:r}}function gx(n,e,t,i){let r={},s={};function o(S,E){let w=E.program;i.uniformBlockBinding(S,w,r[S.id])}function a(S,E){let w=r[S.id];w===void 0&&(x(S),w=l(S),r[S.id]=w,S.addEventListener("dispose",d));let A=E.program;i.updateUBOMapping(S,A);let M=e.render.frame;s[S.id]!==M&&(c(S),s[S.id]=M)}function l(S){let E=n.createBuffer(),w=S.__size,A=S.usage;return n.bindBuffer(n.UNIFORM_BUFFER,E),n.bufferData(n.UNIFORM_BUFFER,w,A),n.bindBuffer(n.UNIFORM_BUFFER,null),E}function c(S){let E=r[S.id],w=S.uniforms,A=S.__cache;n.bindBuffer(n.UNIFORM_BUFFER,E);for(let M=0,p=w.length;M<p;M++){let b=w[M];if(Array.isArray(b))for(let U=0,C=b.length;U<C;U++)u(b[U],M,U,A);else u(b,M,0,A)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function u(S,E,w,A){if(h(S,E,w,A)===!0){let M=S.__offset,p=S.value;if(Array.isArray(p)){let b=0;for(let U=0;U<p.length;U++){let C=p[U],L=y(C,!0);m(C,S.__data,b),b+=L.storage/Float32Array.BYTES_PER_ELEMENT}}else m(p,S.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,M,S.__data)}}function m(S,E,w){typeof S=="number"||typeof S=="boolean"?E[w]=S:S.isMatrix3?(E[w]=S.elements[0],E[w+1]=S.elements[1],E[w+2]=S.elements[2],E[w+3]=0,E[w+4]=S.elements[3],E[w+5]=S.elements[4],E[w+6]=S.elements[5],E[w+7]=0,E[w+8]=S.elements[6],E[w+9]=S.elements[7],E[w+10]=S.elements[8],E[w+11]=0):ArrayBuffer.isView(S)?E.set(S.subarray(0,E.length-w),w):S.toArray(E,w)}function h(S,E,w,A){let M=S.value,p=E+"_"+w;if(Array.isArray(M)){A[p]===void 0&&(A[p]=[]);let b=A[p],U=!1;for(let C=0;C<M.length;C++)g(M[C],b,C)===!0&&(U=!0);return U}return g(M,A,p)}function g(S,E,w){if(E[w]===void 0)return typeof S=="number"||typeof S=="boolean"?E[w]=S:ArrayBuffer.isView(S)?E[w]=S.slice():E[w]=S.clone(),!0;{let A=E[w];if(typeof S=="number"||typeof S=="boolean"){if(A!==S)return E[w]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(A.equals(S)===!1)return A.copy(S),!0}}return!1}function x(S){let E=S.uniforms,w=0,A=16;for(let p=0,b=E.length;p<b;p++){let U=Array.isArray(E[p])?E[p]:[E[p]];for(let C=0,L=U.length;C<L;C++){let k=U[C],Y=Array.isArray(k.value)?k.value:[k.value],I=Array.isArray(E[p])||Array.isArray(k.value),q=w;for(let V=0,ne=Y.length;V<ne;V++){let W=Y[V],Q=y(W,I),ee=w%A,Me=ee%Q.boundary,Ue=ee+Me;w+=Me,Ue!==0&&A-Ue<Q.storage&&(w+=A-Ue),V===0&&(q=w),w+=Q.storage}let K=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new K((w-q)/Float32Array.BYTES_PER_ELEMENT),k.__offset=q}}let M=w%A;return M>0&&(w+=A-M),S.__size=w,S.__cache={},this}function y(S,E){let w={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(w.boundary=4,w.storage=4):S.isVector2?(w.boundary=8,w.storage=8):S.isVector3||S.isColor?(w.boundary=16,w.storage=12):S.isVector4?(w.boundary=16,w.storage=16):S.isMatrix3?(w.boundary=16,w.storage=48):S.isMatrix4?(w.boundary=16,w.storage=64):S.isTexture?Ce("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(w.boundary=16,w.storage=S.byteLength):Ce("WebGLRenderer: Unsupported uniform value type.",S),E===!0&&(w.boundary=16,w.storage=Math.ceil(w.storage/16)*16),w}function d(S){let E=S.target;E.removeEventListener("dispose",d),n.deleteBuffer(r[E.id]),delete r[E.id],delete s[E.id]}function f(){for(let S in r)n.deleteBuffer(r[S]);r={},s={}}return{bind:o,update:a,dispose:f}}var xx=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),yn=null;function vx(){return yn===null&&(yn=new Rs(xx,16,16,Jn,Xt),yn.name="DFG_LUT",yn.minFilter=At,yn.magFilter=At,yn.wrapS=pn,yn.wrapT=pn,yn.generateMipmaps=!1,yn.needsUpdate=!0),yn}var Do=class{constructor(e={}){let{canvas:t=qc(),context:i=null,depth:r=!0,stencil:s=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:h=!1,outputBufferType:g=qt}=e;this.isWebGLRenderer=!0;let x;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=i.getContextAttributes().alpha}else x=o;let y=g,d=new Set([js,Ks,Zs]),f=new Set([qt,un,Gi,ui,$s,Js]),S=new Uint32Array(4),E=new Int32Array(4),w={textures:[],min:[],max:[],resolution:[]},A=null,M=null,p=[],b=[],U=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=_n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,L=!1,k=null,Y=null,I=null,q=null;this._outputColorSpace=Vt;let K=0,V=0,ne=null,W=-1,Q=null,ee=new ct,Me=new ct,Ue=null,J=new $e(0),ge=0,ye=t.width,Ae=t.height,xe=1,Oe=null,ft=null,Pe=new ct(0,0,ye,Ae),Ke=new ct(0,0,ye,Ae),Qe=!1,Ge=new si,Tt=new Cs,xt=!1,Bt=!1,at=new ut,fn=new z,bt=new ct,$t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Jt=!1;function Zt(){return ne===null?xe:1}let D=i;function Kt(_,P){return t.getContext(_,P)}let st,ot,de,vt,Re,De,T,v,O,te,j,oe,he,X,$,le,R,Z,H,ce,se,ae,Te;try{let _={alpha:!0,depth:r,stencil:s,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",Ee,!1),t.addEventListener("webglcontextrestored",Be,!1),t.addEventListener("webglcontextcreationerror",pe,!1),D===null){let P="webgl2";if(D=Kt(P,_),D===null)throw Kt(P)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ke()}catch(_){throw t.removeEventListener("webglcontextlost",Ee,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),Ie("WebGLRenderer: "+_.message),_}function ke(){st=new Cg(D),st.init(),se=new hx(D,st),ot=new vg(D,st,e,se),de=new cx(D,st),ot.reversedDepthBuffer&&h&&de.buffers.depth.setReversed(!0),Y=D.createFramebuffer(),I=D.createFramebuffer(),q=D.createFramebuffer(),vt=new Lg(D),Re=new J0,De=new ux(D,st,de,Re,ot,se,vt),T=new Rg(C),v=new Nd(D),ae=new gg(D,v),O=new Pg(D,v,vt,ae),te=new Ng(D,O,v,ae,vt),Z=new Dg(D,ot,De),$=new _g(Re),j=new $0(C,T,st,ot,ae,$),oe=new mx(C,Re),he=new K0,X=new ix(st),R=new mg(C,T,de,te,x,l),le=new lx(C,te,ot),Te=new gx(D,vt,ot,de),H=new xg(D,st,vt),ce=new Ig(D,st,vt),vt.programs=j.programs,C.capabilities=ot,C.extensions=st,C.properties=Re,C.renderLists=he,C.shadowMap=le,C.state=de,C.info=vt}y!==qt&&(U=new Fg(y,t.width,t.height,a,r,s));let ie=new cl(C,D);this.xr=ie,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let _=st.get("WEBGL_lose_context");_&&_.loseContext()},this.forceContextRestore=function(){let _=st.get("WEBGL_lose_context");_&&_.restoreContext()},this.getPixelRatio=function(){return xe},this.setPixelRatio=function(_){_!==void 0&&(xe=_,this.setSize(ye,Ae,!1))},this.getSize=function(_){return _.set(ye,Ae)},this.setSize=function(_,P,G=!0){if(ie.isPresenting){Ce("WebGLRenderer: Can't change size while VR device is presenting.");return}ye=_,Ae=P,t.width=Math.floor(_*xe),t.height=Math.floor(P*xe),G===!0&&(t.style.width=_+"px",t.style.height=P+"px"),U!==null&&U.setSize(t.width,t.height),this.setViewport(0,0,_,P)},this.getDrawingBufferSize=function(_){return _.set(ye*xe,Ae*xe).floor()},this.setDrawingBufferSize=function(_,P,G){ye=_,Ae=P,xe=G,t.width=Math.floor(_*G),t.height=Math.floor(P*G),this.setViewport(0,0,_,P)},this.setEffects=function(_){if(y===qt){Ie("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(_){for(let P=0;P<_.length;P++)if(_[P].isOutputPass===!0){Ce("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}U.setEffects(_||[])},this.getCurrentViewport=function(_){return _.copy(ee)},this.getViewport=function(_){return _.copy(Pe)},this.setViewport=function(_,P,G,F){_.isVector4?Pe.set(_.x,_.y,_.z,_.w):Pe.set(_,P,G,F),de.viewport(ee.copy(Pe).multiplyScalar(Zt()).round())},this.getScissor=function(_){return _.copy(Ke)},this.setScissor=function(_,P,G,F){_.isVector4?Ke.set(_.x,_.y,_.z,_.w):Ke.set(_,P,G,F),de.scissor(Me.copy(Ke).multiplyScalar(Zt()).round())},this.getScissorTest=function(){return Qe},this.setScissorTest=function(_){de.setScissorTest(Qe=_)},this.setOpaqueSort=function(_){Oe=_},this.setTransparentSort=function(_){ft=_},this.getClearColor=function(_){return _.copy(R.getClearColor())},this.setClearColor=function(){R.setClearColor(...arguments)},this.getClearAlpha=function(){return R.getClearAlpha()},this.setClearAlpha=function(){R.setClearAlpha(...arguments)},this.clear=function(_=!0,P=!0,G=!0){let F=0;if(_){let B=!1;if(ne!==null){let fe=ne.texture.format;B=d.has(fe)}if(B){let fe=ne.texture.type,_e=f.has(fe),ue=R.getClearColor(),ve=R.getClearAlpha(),we=ue.r,Fe=ue.g,Ve=ue.b;_e?(S[0]=we,S[1]=Fe,S[2]=Ve,S[3]=ve,D.clearBufferuiv(D.COLOR,0,S)):(E[0]=we,E[1]=Fe,E[2]=Ve,E[3]=ve,D.clearBufferiv(D.COLOR,0,E))}else F|=D.COLOR_BUFFER_BIT}P&&(F|=D.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(F|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F!==0&&D.clear(F)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(_){_.setRenderer(this),k=_},this.dispose=function(){t.removeEventListener("webglcontextlost",Ee,!1),t.removeEventListener("webglcontextrestored",Be,!1),t.removeEventListener("webglcontextcreationerror",pe,!1),R.dispose(),he.dispose(),X.dispose(),De.dispose(),Re.dispose(),T.dispose(),te.dispose(),O.dispose(),ae.dispose(),Te.dispose(),j.dispose(),ie.dispose(),ie.removeEventListener("sessionstart",Il),ie.removeEventListener("sessionend",Ll),Zn.stop()};function Ee(_){_.preventDefault(),$a("WebGLRenderer: Context Lost."),L=!0}function Be(){$a("WebGLRenderer: Context Restored."),L=!1;let _=vt.autoReset,P=le.enabled,G=le.autoUpdate,F=le.needsUpdate,B=le.type;ke(),vt.autoReset=_,le.enabled=P,le.autoUpdate=G,le.needsUpdate=F,le.type=B}function pe(_){Ie("WebGLRenderer: A WebGL context could not be created. Reason: ",_.statusMessage)}function je(_){let P=_.target;P.removeEventListener("dispose",je),St(P)}function St(_){Un(_),Re.remove(_)}function Un(_){let P=Re.get(_).programs;P!==void 0&&(P.forEach(function(G){j.releaseProgram(G)}),_.isShaderMaterial&&j.releaseShaderCache(_))}this.renderBufferDirect=function(_,P,G,F,B,fe){P===null&&(P=$t);let _e=B.isMesh&&B.matrixWorld.determinantAffine()<0,ue=Nf(_,P,G,F,B);de.setMaterial(F,_e);let ve=G.index,we=1;if(F.wireframe===!0){if(ve=O.getWireframeAttribute(G),ve===void 0)return;we=2}let Fe=G.drawRange,Ve=G.attributes.position,be=Fe.start*we,He=(Fe.start+Fe.count)*we;fe!==null&&(be=Math.max(be,fe.start*we),He=Math.min(He,(fe.start+fe.count)*we)),ve!==null?(be=Math.max(be,0),He=Math.min(He,ve.count)):Ve!=null&&(be=Math.max(be,0),He=Math.min(He,Ve.count));let dt=He-be;if(dt<0||dt===1/0)return;ae.setup(B,F,ue,G,ve);let tt,et=H;if(ve!==null&&(tt=v.get(ve),et=ce,et.setIndex(tt)),B.isMesh)F.wireframe===!0?(de.setLineWidth(F.wireframeLinewidth*Zt()),et.setMode(D.LINES)):et.setMode(D.TRIANGLES);else if(B.isLine){let Rt=F.linewidth;Rt===void 0&&(Rt=1),de.setLineWidth(Rt*Zt()),B.isLineSegments?et.setMode(D.LINES):B.isLineLoop?et.setMode(D.LINE_LOOP):et.setMode(D.LINE_STRIP)}else B.isPoints?et.setMode(D.POINTS):B.isSprite&&et.setMode(D.TRIANGLES);if(B.isBatchedMesh)if(st.get("WEBGL_multi_draw"))et.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else{let Rt=B._multiDrawStarts,Se=B._multiDrawCounts,Dt=B._multiDrawCount,Je=ve?v.get(ve).bytesPerElement:1,Kn=Re.get(F).currentProgram.getUniforms();for(let Ct=0;Ct<Dt;Ct++)Kn.setValue(D,"_gl_DrawID",Ct),et.render(Rt[Ct]/Je,Se[Ct])}else if(B.isInstancedMesh)et.renderInstances(be,dt,B.count);else if(G.isInstancedBufferGeometry){let Rt=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,Se=Math.min(G.instanceCount,Rt);et.renderInstances(be,dt,Se)}else et.render(be,dt)};function Pl(_,P,G,F){k!==null&&_.isNodeMaterial&&k.setObject(F,_),xt===!0&&$.setState(_,G,!1),_.transparent===!0&&_.side===vn&&_.forceSinglePass===!1?(_.side=Ut,_.needsUpdate=!0,Qi(_,P,F),_.side=$n,_.needsUpdate=!0,Qi(_,P,F),_.side=vn):Qi(_,P,F)}this.compile=function(_,P,G=null){G===null&&(G=_),k!==null&&k.renderStart(_,P,G),M=X.get(G),M.init(P),b.push(M),G.traverseVisible(function(B){B.isLight&&B.layers.test(P.layers)&&(M.pushLight(B),B.castShadow&&M.pushShadow(B))}),_!==G&&_.traverseVisible(function(B){B.isLight&&B.layers.test(P.layers)&&(M.pushLight(B),B.castShadow&&M.pushShadow(B))}),M.setupLights(),k!==null&&k.updateLights(M.state.lightsArray),Bt=this.localClippingEnabled,xt=$.init(this.clippingPlanes,Bt),xt===!0&&$.setGlobalState(this.clippingPlanes,P),k!==null&&le.render(M.state.shadowsArray,G,P);let F=new Set;return _.traverse(function(B){if(!(B.isMesh||B.isPoints||B.isLine||B.isSprite))return;let fe=B.material;if(fe)if(Array.isArray(fe))for(let _e=0;_e<fe.length;_e++){let ue=fe[_e];Pl(ue,G,P,B),F.add(ue)}else Pl(fe,G,P,B),F.add(fe)}),M=b.pop(),k!==null&&k.renderEnd(),F},this.compileAsync=function(_,P,G=null){let F=this.compile(_,P,G);return new Promise(B=>{function fe(){if(F.forEach(function(_e){let ve=Re.get(_e).currentProgram;(ve===void 0||ve.isReady())&&F.delete(_e)}),F.size===0){B(_);return}setTimeout(fe,10)}st.get("KHR_parallel_shader_compile")!==null?fe():setTimeout(fe,10)})};let Wo=null;function Lf(_){Wo&&Wo(_)}function Il(){Zn.stop()}function Ll(){Zn.start()}let Zn=new bu;Zn.setAnimationLoop(Lf),typeof self<"u"&&Zn.setContext(self),this.setAnimationLoop=function(_){Wo=_,ie.setAnimationLoop(_),_===null?Zn.stop():Zn.start()},ie.addEventListener("sessionstart",Il),ie.addEventListener("sessionend",Ll),this.render=function(_,P){if(P!==void 0&&P.isCamera!==!0){Ie("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(L===!0)return;k!==null&&k.renderStart(_,P);let G=ie.enabled===!0&&ie.isPresenting===!0,F=U!==null&&(ne===null||G)&&U.begin(C,ne);if(_.matrixWorldAutoUpdate===!0&&_.updateMatrixWorld(),P.parent===null&&P.matrixWorldAutoUpdate===!0&&P.updateMatrixWorld(),ie.enabled===!0&&ie.isPresenting===!0&&(U===null||U.isCompositing()===!1)&&(ie.cameraAutoUpdate===!0&&ie.updateCamera(P),P=ie.getCamera()),_.isScene===!0&&_.onBeforeRender(C,_,P,ne),M=X.get(_,b.length),M.init(P),M.state.textureUnits=De.getTextureUnits(),b.push(M),at.multiplyMatrices(P.projectionMatrix,P.matrixWorldInverse),P.isArrayCamera?Tt.setFromArrayCamera(P):Ge.setFromProjectionMatrix(at,Qt,P.reversedDepth),Bt=this.localClippingEnabled,xt=$.init(this.clippingPlanes,Bt),A=he.get(_,p.length),A.init(),p.push(A),this.info.render.frame++,ie.enabled===!0&&ie.isPresenting===!0){let _e=C.xr.getDepthSensingMesh();_e!==null&&qo(_e,P,-1/0,C.sortObjects)}qo(_,P,0,C.sortObjects),A.finish(),k!==null&&k.updateLights(M.state.lightsArray),C.sortObjects===!0&&A.sort(Oe,ft),Jt=ie.enabled===!1||ie.isPresenting===!1||ie.hasDepthSensing()===!1,Jt&&R.addToRenderList(A,_),this.info.autoReset===!0&&this.info.reset(),xt===!0&&$.beginShadows();let B=M.state.shadowsArray;if(le.render(B,_,P),xt===!0&&$.endShadows(),(F&&U.hasRenderPass())===!1){let _e=A.opaque,ue=A.transmissive;if(M.setupLights(),P.isArrayCamera){let ve=P.cameras;if(ue.length>0)for(let we=0,Fe=ve.length;we<Fe;we++){let Ve=ve[we];Nl(_e,ue,_,Ve)}Jt&&R.render(_);for(let we=0,Fe=ve.length;we<Fe;we++){let Ve=ve[we];Dl(A,_,Ve,Ve.viewport)}}else ue.length>0&&Nl(_e,ue,_,P),Jt&&R.render(_),Dl(A,_,P)}ne!==null&&V===0&&(De.updateMultisampleRenderTarget(ne),De.updateRenderTargetMipmap(ne)),F&&U.end(C),_.isScene===!0&&_.onAfterRender(C,_,P),ae.resetDefaultState(),W=-1,Q=null,b.pop(),b.length>0?(M=b[b.length-1],De.setTextureUnits(M.state.textureUnits),xt===!0&&$.setGlobalState(C.clippingPlanes,M.state.camera)):M=null,p.pop(),p.length>0?A=p[p.length-1]:A=null,k!==null&&k.renderEnd()};function qo(_,P,G,F){if(_.visible===!1)return;if(_.layers.test(P.layers)){if(_.isGroup)G=_.renderOrder;else if(_.isLOD)_.autoUpdate===!0&&_.update(P);else if(_.isLight)M.pushLight(_),_.castShadow&&M.pushShadow(_);else if(_.isSprite){let _e=P.isArrayCamera?Tt:Ge;if(!_.frustumCulled||_.intersectsFrustum(_e)){F&&bt.setFromMatrixPosition(_.matrixWorld).applyMatrix4(at);let ue=te.update(_),ve=_.material;ve.visible&&A.push(_,ue,ve,G,bt.z,null,P)}}else if(_.isMesh||_.isLine||_.isPoints){let _e=P.isArrayCamera?Tt:Ge;if(!_.frustumCulled||_.intersectsFrustum(_e)){let ue=te.update(_),ve=_.material;if(F&&(_.boundingSphere!==void 0?(_.boundingSphere===null&&_.computeBoundingSphere(),bt.copy(_.boundingSphere.center)):(ue.boundingSphere===null&&ue.computeBoundingSphere(),bt.copy(ue.boundingSphere.center)),bt.applyMatrix4(_.matrixWorld).applyMatrix4(at)),Array.isArray(ve)){let we=ue.groups;for(let Fe=0,Ve=we.length;Fe<Ve;Fe++){let be=we[Fe],He=ve[be.materialIndex];He&&He.visible&&A.push(_,ue,He,G,bt.z,be,P)}}else ve.visible&&A.push(_,ue,ve,G,bt.z,null,P)}}}let fe=_.children;for(let _e=0,ue=fe.length;_e<ue;_e++)qo(fe[_e],P,G,F)}function Dl(_,P,G,F){let{opaque:B,transmissive:fe,transparent:_e}=_;M.setupLightsView(G),xt===!0&&$.setGlobalState(C.clippingPlanes,G),F&&de.viewport(ee.copy(F)),B.length>0&&kr(B,P,G),fe.length>0&&kr(fe,P,G),_e.length>0&&kr(_e,P,G),de.buffers.depth.setTest(!0),de.buffers.depth.setMask(!0),de.buffers.color.setMask(!0),de.setPolygonOffset(!1)}function Nl(_,P,G,F){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[F.id]===void 0){let be=st.has("EXT_color_buffer_half_float")||st.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[F.id]=new Nt(1,1,{generateMipmaps:!0,type:be?Xt:qt,minFilter:Ln,samples:Math.max(4,ot.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:We.workingColorSpace})}let fe=M.state.transmissionRenderTarget[F.id],_e=F.viewport||ee;fe.setSize(_e.z*C.transmissionResolutionScale,_e.w*C.transmissionResolutionScale);let ue=C.getRenderTarget(),ve=C.getActiveCubeFace(),we=C.getActiveMipmapLevel();C.setRenderTarget(fe),C.getClearColor(J),ge=C.getClearAlpha(),ge<1&&C.setClearColor(16777215,.5),C.clear(),Jt&&R.render(G);let Fe=C.toneMapping;C.toneMapping=_n;let Ve=F.viewport;if(F.viewport!==void 0&&(F.viewport=void 0),M.setupLightsView(F),xt===!0&&$.setGlobalState(C.clippingPlanes,F),kr(_,G,F),De.updateMultisampleRenderTarget(fe),De.updateRenderTargetMipmap(fe),st.has("WEBGL_multisampled_render_to_texture")===!1){let be=!1;for(let He=0,dt=P.length;He<dt;He++){let tt=P[He],{object:et,geometry:Rt,material:Se,group:Dt}=tt;if(Se.side===vn&&et.layers.test(F.layers)){let Je=Se.side;Se.side=Ut,Se.needsUpdate=!0,Ul(et,G,F,Rt,Se,Dt),Se.side=Je,Se.needsUpdate=!0,be=!0}}be===!0&&(De.updateMultisampleRenderTarget(fe),De.updateRenderTargetMipmap(fe))}C.setRenderTarget(ue,ve,we),C.setClearColor(J,ge),Ve!==void 0&&(F.viewport=Ve),C.toneMapping=Fe}function kr(_,P,G){let F=P.isScene===!0?P.overrideMaterial:null;for(let B=0,fe=_.length;B<fe;B++){let _e=_[B],{object:ue,geometry:ve,group:we}=_e,Fe=_e.material;Fe.allowOverride===!0&&F!==null&&(Fe=F),ue.layers.test(G.layers)&&Ul(ue,P,G,ve,Fe,we)}}function Ul(_,P,G,F,B,fe){k!==null&&B.isNodeMaterial&&k.setObject(_,B),_.onBeforeRender(C,P,G,F,B,fe),_.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,_.matrixWorld),_.normalMatrix.getNormalMatrix(_.modelViewMatrix),B.onBeforeRender(C,P,G,F,_,fe),B.transparent===!0&&B.side===vn&&B.forceSinglePass===!1?(B.side=Ut,B.needsUpdate=!0,C.renderBufferDirect(G,P,F,B,_,fe),B.side=$n,B.needsUpdate=!0,C.renderBufferDirect(G,P,F,B,_,fe),B.side=vn):C.renderBufferDirect(G,P,F,B,_,fe),_.onAfterRender(C,P,G,F,B,fe)}function Fl(_){let P=0;for(let G of _)G.texture!==null&&P++;return P}function Qi(_,P,G){P.isScene!==!0&&(P=$t);let F=Re.get(_),B=M.state.lights,fe=M.state.shadowsArray,_e=B.state.version,ue=j.getParameters(_,B.state,fe,P,G,M.state.lightProbeGridArray),ve=j.getProgramCacheKey(ue),we=F.programs;F.environment=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?P.environment:null,F.fog=P.fog;let Fe=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap;F.envMap=T.get(_.envMap||F.environment,Fe),F.envMapRotation=F.environment!==null&&_.envMap===null?P.environmentRotation:_.envMapRotation,we===void 0&&(_.addEventListener("dispose",je),we=new Map,F.programs=we,F.programVariants=new Map);let Ve=we.get(ve);if(Ve!==void 0){if(F.currentProgram===Ve&&F.lightsStateVersion===_e)return Bl(_,ue),Ve}else ue.uniforms=j.getUniforms(_),k!==null&&_.isNodeMaterial&&k.build(_,G,ue),_.onBeforeCompile(ue,C),Ve=j.acquireProgram(ue,ve),we.set(ve,Ve),F.uniforms=ue.uniforms;let be=F.uniforms;return(!_.isShaderMaterial&&!_.isRawShaderMaterial||_.clipping===!0)&&(be.clippingPlanes=$.uniform),Bl(_,ue),F.needsLights=Ff(_),F.lightsStateVersion=_e,F.needsLights&&(be.ambientLightColor.value=B.state.ambient,be.lightProbe.value=B.state.probe,be.sunLights.value=B.state.sun,be.sunLightShadows.value=B.state.sunShadow,be.directionalLights.value=B.state.directional,be.directionalLightShadows.value=B.state.directionalShadow,be.spotLights.value=B.state.spot,be.spotLightShadows.value=B.state.spotShadow,be.rectAreaLights.value=B.state.rectArea,be.ltc_1.value=B.state.rectAreaLTC1,be.ltc_2.value=B.state.rectAreaLTC2,be.pointLights.value=B.state.point,be.pointLightShadows.value=B.state.pointShadow,be.hemisphereLights.value=B.state.hemi,be.sunShadowMatrix.value=B.state.sunShadowMatrix,be.sunShadowCascade.value=B.state.sunShadowCascade,be.directionalShadowMatrix.value=B.state.directionalShadowMatrix,be.spotLightMatrix.value=B.state.spotLightMatrix,be.spotLightMap.value=B.state.spotLightMap,be.pointShadowMatrix.value=B.state.pointShadowMatrix),F.numLightProbeGrids=Fl(M.state.lightProbeGridArray),F.currentProgram=Ve,F.uniformsList=null,Ve}function Df(_,P,G,F,B){let fe=Re.get(_),_e=fe.currentProgram.id+","+F+","+B,ue=fe.programVariants.get(_e);return ue===void 0?(ue=Qi(_,P,G),fe.programVariants.set(_e,ue)):(fe.currentProgram=ue,fe.uniformsList=null,fe.outputColorSpace=F,fe.toneMapping=B),ue}function Ol(_){if(_.uniformsList===null){let P=_.currentProgram.getUniforms();_.uniformsList=Vi.seqWithValue(P.seq,_.uniforms)}return _.uniformsList}function Bl(_,P){let G=Re.get(_);G.outputColorSpace=P.outputColorSpace,G.batching=P.batching,G.batchingColor=P.batchingColor,G.instancing=P.instancing,G.instancingColor=P.instancingColor,G.instancingMorph=P.instancingMorph,G.skinning=P.skinning,G.morphTargets=P.morphTargets,G.morphNormals=P.morphNormals,G.morphColors=P.morphColors,G.morphTargetsCount=P.morphTargetsCount,G.numClippingPlanes=P.numClippingPlanes,G.numIntersection=P.numClipIntersection,G.vertexAlphas=P.vertexAlphas,G.vertexTangents=P.vertexTangents,G.toneMapping=P.toneMapping}function Nf(_,P,G,F,B){P.isScene!==!0&&(P=$t),De.resetTextureUnits();let fe=P.fog,_e=F.isMeshStandardMaterial||F.isMeshLambertMaterial||F.isMeshPhongMaterial?P.environment:null,ue=ne===null?C.outputColorSpace:ne.isXRRenderTarget===!0?ne.texture.colorSpace:We.workingColorSpace,ve=F.isMeshStandardMaterial||F.isMeshLambertMaterial&&!F.envMap||F.isMeshPhongMaterial&&!F.envMap,we=T.get(F.envMap||_e,ve),Fe=F.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ve=!!G.attributes.tangent&&(!!F.normalMap||F.anisotropy>0),be=!!G.morphAttributes.position,He=!!G.morphAttributes.normal,dt=!!G.morphAttributes.color,tt=_n;F.toneMapped&&(ne===null||ne.isXRRenderTarget===!0)&&(tt=C.toneMapping);let et=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Rt=et!==void 0?et.length:0,Se=Re.get(F),Dt=M.state.lights;if(xt===!0&&(Bt===!0||_!==Q)){let lt=_===Q&&F.id===W;$.setState(F,_,lt)}let Je=!1,Kn=!1;F.version===Se.__version?Se.needsLights&&Se.lightsStateVersion!==Dt.state.version||B.isBatchedMesh&&Se.batching===!1||!B.isBatchedMesh&&Se.batching===!0||B.isBatchedMesh&&Se.batchingColor===!0&&B._colorsTexture===null||B.isBatchedMesh&&Se.batchingColor===!1&&B._colorsTexture!==null||B.isInstancedMesh&&Se.instancing===!1||!B.isInstancedMesh&&Se.instancing===!0||B.isSkinnedMesh&&Se.skinning===!1||!B.isSkinnedMesh&&Se.skinning===!0||B.isInstancedMesh&&Se.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Se.instancingColor===!1&&B.instanceColor!==null||B.isInstancedMesh&&Se.instancingMorph===!0&&B.morphTexture===null||B.isInstancedMesh&&Se.instancingMorph===!1&&B.morphTexture!==null||Se.envMap!==we||F.fog===!0&&Se.fog!==fe||Se.numClippingPlanes!==void 0&&(Se.numClippingPlanes!==$.numPlanes||Se.numIntersection!==$.numIntersection)||Se.vertexAlphas!==Fe||Se.vertexTangents!==Ve||Se.morphTargets!==be||Se.morphNormals!==He||Se.morphColors!==dt||Se.morphTargetsCount!==Rt||Se.numLightProbeGrids!==Fl(M.state.lightProbeGridArray)?Je=!0:(Se.outputColorSpace!==ue||Se.toneMapping!==tt)&&(Kn=!0):(Je=!0,Se.__version=F.version);let Ct=Se.currentProgram;(Je===!0||Kn===!0)&&(Ct=Kn===!0?Df(F,P,B,ue,tt):Qi(F,P,B),k&&F.isNodeMaterial&&k.onUpdateProgram(F,Ct,Se));let zr=!1,Fn=!1,jn=!1,Ye=Ct.getUniforms(),Et=Se.uniforms;if(de.useProgram(Ct.program)&&(zr=!0,Fn=!0,jn=!0),F.id!==W&&(W=F.id,Fn=!0),zr||Q!==_){de.buffers.depth.getReversed()&&_.reversedDepth!==!0&&(_._reversedDepth=!0,_.updateProjectionMatrix()),Ye.setValue(D,"projectionMatrix",_.projectionMatrix),Ye.setValue(D,"viewMatrix",_.matrixWorldInverse);let Mt=Ye.map.cameraPosition;Mt!==void 0&&Mt.setValue(D,fn.setFromMatrixPosition(_.matrixWorld)),ot.logarithmicDepthBuffer&&Ye.setValue(D,"logDepthBufFC",2/(Math.log(_.far+1)/Math.LN2)),(F.isMeshPhongMaterial||F.isMeshToonMaterial||F.isMeshLambertMaterial||F.isMeshBasicMaterial||F.isMeshStandardMaterial||F.isShaderMaterial)&&Ye.setValue(D,"isOrthographic",_.isOrthographicCamera===!0),Q!==_&&(Q=_,Fn=!0,jn=!0)}if(Se.needsLights&&(Dt.state.sunShadowMap.length>0&&Ye.setValue(D,"sunShadowMap",Dt.state.sunShadowMap,De),Dt.state.directionalShadowMap.length>0&&Ye.setValue(D,"directionalShadowMap",Dt.state.directionalShadowMap,De),Dt.state.spotShadowMap.length>0&&Ye.setValue(D,"spotShadowMap",Dt.state.spotShadowMap,De),Dt.state.pointShadowMap.length>0&&Ye.setValue(D,"pointShadowMap",Dt.state.pointShadowMap,De)),B.isSkinnedMesh){Ye.setOptional(D,B,"bindMatrix"),Ye.setOptional(D,B,"bindMatrixInverse");let lt=B.skeleton;lt&&(lt.boneTexture===null&&lt.computeBoneTexture(),Ye.setValue(D,"boneTexture",lt.boneTexture,De))}B.isBatchedMesh&&(Ye.setOptional(D,B,"batchingTexture"),Ye.setValue(D,"batchingTexture",B._matricesTexture,De),Ye.setOptional(D,B,"batchingIdTexture"),Ye.setValue(D,"batchingIdTexture",B._indirectTexture,De),Ye.setOptional(D,B,"batchingColorTexture"),B._colorsTexture!==null&&Ye.setValue(D,"batchingColorTexture",B._colorsTexture,De));let rn=G.morphAttributes;if((rn.position!==void 0||rn.normal!==void 0||rn.color!==void 0)&&Z.update(B,G,Ct),(Fn||Se.receiveShadow!==B.receiveShadow)&&(Se.receiveShadow=B.receiveShadow,Ye.setValue(D,"receiveShadow",B.receiveShadow)),(F.isMeshStandardMaterial||F.isMeshLambertMaterial||F.isMeshPhongMaterial)&&F.envMap===null&&P.environment!==null&&(Et.envMapIntensity.value=P.environmentIntensity),Et.dfgLUT!==void 0&&(Et.dfgLUT.value=vx()),Fn){if(Ye.setValue(D,"toneMappingExposure",C.toneMappingExposure),Se.needsLights&&Uf(Et,jn),fe&&F.fog===!0&&oe.refreshFogUniforms(Et,fe),oe.refreshMaterialUniforms(Et,F,xe,Ae,M.state.transmissionRenderTarget[_.id]),Se.needsLights&&Se.numLightProbeGrids>0){let lt=w,Mt=0;for(let Sn of M.state.lightProbeGridArray)Sn.texture!==null&&(lt.textures[Mt]=Sn.texture,lt.min[Mt]=Sn.boundingBox.min,lt.max[Mt]=Sn.boundingBox.max,lt.resolution[Mt]=Sn.resolution,Mt++);for(let Sn in lt)lt[Sn].length=Mt;Et.probesSH.value=lt.textures,Et.probesMin.value=lt.min,Et.probesMax.value=lt.max,Et.probesResolution.value=lt.resolution}Vi.upload(D,Ol(Se),Et,De)}if(F.isShaderMaterial&&F.uniformsNeedUpdate===!0&&(Vi.upload(D,Ol(Se),Et,De),F.uniformsNeedUpdate=!1),F.isSpriteMaterial&&Ye.setValue(D,"center",B.center),Ye.setValue(D,"modelViewMatrix",B.modelViewMatrix),Ye.setValue(D,"normalMatrix",B.normalMatrix),Ye.setValue(D,"modelMatrix",B.matrixWorld),F.uniformsGroups!==void 0){let lt=F.uniformsGroups;for(let Mt=0,Sn=lt.length;Mt<Sn;Mt++){let zl=lt[Mt];Te.update(zl,Ct),Te.bind(zl,Ct)}}return Ct}function Uf(_,P){_.ambientLightColor.needsUpdate=P,_.lightProbe.needsUpdate=P,_.sunLights.needsUpdate=P,_.sunLightShadows.needsUpdate=P,_.directionalLights.needsUpdate=P,_.directionalLightShadows.needsUpdate=P,_.pointLights.needsUpdate=P,_.pointLightShadows.needsUpdate=P,_.spotLights.needsUpdate=P,_.spotLightShadows.needsUpdate=P,_.rectAreaLights.needsUpdate=P,_.hemisphereLights.needsUpdate=P}function Ff(_){return _.isMeshLambertMaterial||_.isMeshToonMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isShadowMaterial||_.isShaderMaterial&&_.lights===!0}this.getActiveCubeFace=function(){return K},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return ne},this.setRenderTargetTextures=function(_,P,G){let F=Re.get(_);F.__autoAllocateDepthBuffer=_.resolveDepthBuffer===!1,F.__autoAllocateDepthBuffer===!1&&(F.__useRenderToTexture=!1),Re.get(_.texture).__webglTexture=P,Re.get(_.depthTexture).__webglTexture=F.__autoAllocateDepthBuffer?void 0:G,F.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(_,P){let G=Re.get(_);G.__webglFramebuffer=P,G.__useDefaultFramebuffer=P===void 0},this.setRenderTarget=function(_,P=0,G=0){ne=_,K=P,V=G;let F=null,B=!1,fe=!1;if(_){let ue=Re.get(_);if(ue.__useDefaultFramebuffer!==void 0){de.bindFramebuffer(D.FRAMEBUFFER,ue.__webglFramebuffer),ee.copy(_.viewport),Me.copy(_.scissor),Ue=_.scissorTest,de.viewport(ee),de.scissor(Me),de.setScissorTest(Ue),W=-1;return}else if(ue.__webglFramebuffer===void 0)De.setupRenderTarget(_);else if(ue.__hasExternalTextures)De.rebindTextures(_,Re.get(_.texture).__webglTexture,Re.get(_.depthTexture).__webglTexture);else if(_.depthBuffer){let Fe=_.depthTexture;if(ue.__boundDepthTexture!==Fe){if(Fe!==null&&Re.has(Fe)&&(_.width!==Fe.image.width||_.height!==Fe.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");De.setupDepthRenderbuffer(_)}}let ve=_.texture;(ve.isData3DTexture||ve.isDataArrayTexture||ve.isCompressedArrayTexture)&&(fe=!0);let we=Re.get(_).__webglFramebuffer;_.isWebGLCubeRenderTarget?(Array.isArray(we[P])?F=we[P][G]:F=we[P],B=!0):_.samples>0&&De.useMultisampledRTT(_)===!1?F=Re.get(_).__webglMultisampledFramebuffer:Array.isArray(we)?F=we[G]:F=we,ee.copy(_.viewport),Me.copy(_.scissor),Ue=_.scissorTest}else ee.copy(Pe).multiplyScalar(xe).floor(),Me.copy(Ke).multiplyScalar(xe).floor(),Ue=Qe;if(G!==0&&(F=Y),de.bindFramebuffer(D.FRAMEBUFFER,F)&&de.drawBuffers(_,F),de.viewport(ee),de.scissor(Me),de.setScissorTest(Ue),B){let ue=Re.get(_.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+P,ue.__webglTexture,G)}else if(fe){let ue=P;for(let ve=0;ve<_.textures.length;ve++){let we=Re.get(_.textures[ve]);D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0+ve,we.__webglTexture,G,ue)}}else if(_!==null&&G!==0){let ue=Re.get(_.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,ue.__webglTexture,G)}W=-1};function kl(_){let P=Re.get(_);return(P.__readFormat!==_.format||P.__readType!==_.type)&&(P.__readFormat=_.format,P.__readType=_.type,P.__formatReadable=ot.textureFormatReadable(_.format),P.__typeReadable=ot.textureTypeReadable(_.type)),P}this.readRenderTargetPixels=function(_,P,G,F,B,fe,_e,ue=0){if(!(_&&_.isWebGLRenderTarget)){Ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ve=Re.get(_).__webglFramebuffer;if(_.isWebGLCubeRenderTarget&&_e!==void 0&&(ve=ve[_e],Array.isArray(ve)&&(ve=ve[0])),ve){de.bindFramebuffer(D.FRAMEBUFFER,ve);try{let we=_.textures[ue],Fe=we.format,Ve=we.type;_.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+ue);let be=kl(we);if(be.__formatReadable===!1){Ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(be.__typeReadable===!1){Ie("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}P>=0&&P<=_.width-F&&G>=0&&G<=_.height-B&&D.readPixels(P,G,F,B,se.convert(Fe),se.convert(Ve),fe)}finally{let we=ne!==null?Re.get(ne).__webglFramebuffer:null;de.bindFramebuffer(D.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(_,P,G,F,B,fe,_e,ue=0){if(!(_&&_.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ve=Re.get(_).__webglFramebuffer;if(_.isWebGLCubeRenderTarget&&_e!==void 0&&(ve=ve[_e],Array.isArray(ve)&&(ve=ve[0])),ve)if(P>=0&&P<=_.width-F&&G>=0&&G<=_.height-B){de.bindFramebuffer(D.FRAMEBUFFER,ve);let we=_.textures[ue],Fe=we.format,Ve=we.type;_.textures.length>1&&D.readBuffer(D.COLOR_ATTACHMENT0+ue);let be=kl(we);if(be.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(be.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let He=D.createBuffer();D.bindBuffer(D.PIXEL_PACK_BUFFER,He),D.bufferData(D.PIXEL_PACK_BUFFER,fe.byteLength,D.STREAM_READ),D.readPixels(P,G,F,B,se.convert(Fe),se.convert(Ve),0),D.bindBuffer(D.PIXEL_PACK_BUFFER,null);let dt=ne!==null?Re.get(ne).__webglFramebuffer:null;de.bindFramebuffer(D.FRAMEBUFFER,dt);let tt=D.fenceSync(D.SYNC_GPU_COMMANDS_COMPLETE,0);return D.flush(),await Yc(D,tt,4),D.bindBuffer(D.PIXEL_PACK_BUFFER,He),D.getBufferSubData(D.PIXEL_PACK_BUFFER,0,fe),D.bindBuffer(D.PIXEL_PACK_BUFFER,null),D.deleteBuffer(He),D.deleteSync(tt),fe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(_,P=null,G=0){let F=Math.pow(2,-G),B=Math.floor(_.image.width*F),fe=Math.floor(_.image.height*F),_e=P!==null?P.x:0,ue=P!==null?P.y:0;De.setTexture2D(_,0),D.copyTexSubImage2D(D.TEXTURE_2D,G,0,0,_e,ue,B,fe),de.unbindTexture()},this.copyTextureToTexture=function(_,P,G=null,F=null,B=0,fe=0){let _e,ue,ve,we,Fe,Ve,be,He,dt,tt=_.isCompressedTexture?_.mipmaps[fe]:_.image;if(G!==null)_e=G.max.x-G.min.x,ue=G.max.y-G.min.y,ve=G.isBox3?G.max.z-G.min.z:1,we=G.min.x,Fe=G.min.y,Ve=G.isBox3?G.min.z:0;else{let Ye=Math.pow(2,-B);_e=Math.floor(tt.width*Ye),ue=Math.floor(tt.height*Ye),_.isDataArrayTexture?ve=tt.depth:_.isData3DTexture?ve=Math.floor(tt.depth*Ye):ve=1,we=0,Fe=0,Ve=0}F!==null?(be=F.x,He=F.y,dt=F.z):(be=0,He=0,dt=0);let et=se.convert(P.format),Rt=se.convert(P.type),Se;P.isData3DTexture?(De.setTexture3D(P,0),Se=D.TEXTURE_3D):P.isDataArrayTexture||P.isCompressedArrayTexture?(De.setTexture2DArray(P,0),Se=D.TEXTURE_2D_ARRAY):(De.setTexture2D(P,0),Se=D.TEXTURE_2D),de.activeTexture(D.TEXTURE0),de.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,P.flipY),de.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),de.pixelStorei(D.UNPACK_ALIGNMENT,P.unpackAlignment);let Dt=de.getParameter(D.UNPACK_ROW_LENGTH),Je=de.getParameter(D.UNPACK_IMAGE_HEIGHT),Kn=de.getParameter(D.UNPACK_SKIP_PIXELS),Ct=de.getParameter(D.UNPACK_SKIP_ROWS),zr=de.getParameter(D.UNPACK_SKIP_IMAGES);de.pixelStorei(D.UNPACK_ROW_LENGTH,tt.width),de.pixelStorei(D.UNPACK_IMAGE_HEIGHT,tt.height),de.pixelStorei(D.UNPACK_SKIP_PIXELS,we),de.pixelStorei(D.UNPACK_SKIP_ROWS,Fe),de.pixelStorei(D.UNPACK_SKIP_IMAGES,Ve);let Fn=_.isDataArrayTexture||_.isData3DTexture,jn=P.isDataArrayTexture||P.isData3DTexture;if(_.isDepthTexture){let Ye=Re.get(_),Et=Re.get(P),rn=Re.get(Ye.__renderTarget),lt=Re.get(Et.__renderTarget);de.bindFramebuffer(D.READ_FRAMEBUFFER,rn.__webglFramebuffer),de.bindFramebuffer(D.DRAW_FRAMEBUFFER,lt.__webglFramebuffer);for(let Mt=0;Mt<ve;Mt++)Fn&&(D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Re.get(_).__webglTexture,B,Ve+Mt),D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Re.get(P).__webglTexture,fe,dt+Mt)),D.blitFramebuffer(we,Fe,we+_e,Fe+ue,be,He,be+_e,He+ue,D.DEPTH_BUFFER_BIT,D.NEAREST);de.bindFramebuffer(D.READ_FRAMEBUFFER,null),de.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else if(B!==0||_.isRenderTargetTexture||Re.has(_)){let Ye=Re.get(_),Et=Re.get(P);de.bindFramebuffer(D.READ_FRAMEBUFFER,I),de.bindFramebuffer(D.DRAW_FRAMEBUFFER,q);for(let rn=0;rn<ve;rn++)Fn?D.framebufferTextureLayer(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Ye.__webglTexture,B,Ve+rn):D.framebufferTexture2D(D.READ_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Ye.__webglTexture,B),jn?D.framebufferTextureLayer(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,Et.__webglTexture,fe,dt+rn):D.framebufferTexture2D(D.DRAW_FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_2D,Et.__webglTexture,fe),B!==0?D.blitFramebuffer(we,Fe,we+_e,Fe+ue,be,He,be+_e,He+ue,D.COLOR_BUFFER_BIT,D.NEAREST):jn?D.copyTexSubImage3D(Se,fe,be,He,dt+rn,we,Fe,_e,ue):D.copyTexSubImage2D(Se,fe,be,He,we,Fe,_e,ue);de.bindFramebuffer(D.READ_FRAMEBUFFER,null),de.bindFramebuffer(D.DRAW_FRAMEBUFFER,null)}else jn?_.isDataTexture||_.isData3DTexture?D.texSubImage3D(Se,fe,be,He,dt,_e,ue,ve,et,Rt,tt.data):P.isCompressedArrayTexture?D.compressedTexSubImage3D(Se,fe,be,He,dt,_e,ue,ve,et,tt.data):D.texSubImage3D(Se,fe,be,He,dt,_e,ue,ve,et,Rt,tt):_.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,fe,be,He,_e,ue,et,Rt,tt.data):_.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,fe,be,He,tt.width,tt.height,et,tt.data):D.texSubImage2D(D.TEXTURE_2D,fe,be,He,_e,ue,et,Rt,tt);de.pixelStorei(D.UNPACK_ROW_LENGTH,Dt),de.pixelStorei(D.UNPACK_IMAGE_HEIGHT,Je),de.pixelStorei(D.UNPACK_SKIP_PIXELS,Kn),de.pixelStorei(D.UNPACK_SKIP_ROWS,Ct),de.pixelStorei(D.UNPACK_SKIP_IMAGES,zr),fe===0&&P.generateMipmaps===!0&&P.mipmapsAutoUpdate===!0&&D.generateMipmap(Se),de.unbindTexture()},this.initRenderTarget=function(_){Re.get(_).__webglFramebuffer===void 0&&De.setupRenderTarget(_)},this.initTexture=function(_){_.isCubeTexture?De.setTextureCube(_,0):_.isData3DTexture?De.setTexture3D(_,0):_.isDataArrayTexture||_.isCompressedArrayTexture?De.setTexture2DArray(_,0):De.setTexture2D(_,0),de.unbindTexture()},this.resetState=function(){K=0,V=0,ne=null,de.reset(),ae.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Qt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=We._getDrawingBufferColorSpace(e),t.unpackColorSpace=We._getUnpackColorSpace()}};N();N();var Lu=n=>n,Lr={full:{octaves:4,scale:1,maxPixels:25e5,fps:60},phone:{octaves:2,scale:.75,maxPixels:7e5,fps:30}},Dr=n=>"u"+n.charAt(0).toUpperCase()+n.slice(1);var Du=Lu({id:"fluid-gradient",title:"Fluid gradient",kind:"surface",pointer:!0,stillTime:2,fallback:{stops:["#12306b","#6a3df0","#f2557f","#ffb86b"],angle:135},uniforms:{a:{type:"vec3",value:[.07,.19,.42],note:"blob one"},b:{type:"vec3",value:[.42,.24,.94],note:"blob two"},c:{type:"vec3",value:[.95,.33,.5],note:"blob three"},d:{type:"vec3",value:[1,.72,.42],note:"blob four"},speed:{type:"float",value:[.35],min:0,max:2,note:"orbit"},soft:{type:"float",value:[2.4],min:.5,max:6,note:"falloff"},pull:{type:"float",value:[.25],min:0,max:1,note:"pointer"}},glsl:`
vec4 shade(vec2 uv){
vec2 k=vec2(uRes.x/uRes.y,1.);vec2 p=uv*k;
float t=uTime*uSpeed*uMotion;
vec2 m=uPointer*k;
vec2 b1=vec2(.5+.3*sin(t),.5+.3*cos(t*1.3))*k;
vec2 b2=vec2(.5+.35*cos(t*.8+2.),.5+.3*sin(t*1.1+1.))*k;
vec2 b3=vec2(.5+.3*sin(t*1.2+4.),.5+.35*cos(t*.7+3.))*k;
vec2 b4=mix(vec2(.5+.25*cos(t*.9+5.),.5+.3*sin(t*1.4+2.))*k,m,uPull);
float w1=exp(-distance(p,b1)*uSoft),w2=exp(-distance(p,b2)*uSoft);
float w3=exp(-distance(p,b3)*uSoft),w4=exp(-distance(p,b4)*uSoft);
vec3 c=(uA*w1+uB*w2+uC*w3+uD*w4)/(w1+w2+w3+w4+1e-4);
c+=(hash(gl_FragCoord.xy)-.5)*.02;
return vec4(c,1.);}`});N();var Nu=n=>`linear-gradient(${n.angle}deg, ${n.stops.join(", ")})`;function Fo(n){return n.coarsePointer||n.width<700||n.lowMemory?"phone":"full"}N();N();var _x=`
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);
return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;
for(int i=0;i<OCT;i++){s+=a*vnoise(p);p=p*2.03+17.1;a*=.5;}return s;}
`,yx=`
vec4 source(vec2 uv){
if(uHasTex>.5)return texture2D(uTex,uv);
vec3 a=vec3(.08,.12,.30),b=vec3(.96,.56,.28);
float s=smoothstep(.15,.85,uv.y+.12*sin(uv.x*6.));
float g=step(.5,fract(uv.x*8.))*step(.5,fract(uv.y*8.))*.1;
return vec4(mix(a,b,s)+g,1.);}
`,bx=(n,e)=>`uniform ${e.type} ${Dr(n)};`;function Sx(n,e){let t=Object.entries(n.uniforms).map(([i,r])=>bx(i,r)).join(`
`);return`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define OCT ${Lr[e].octaves}
uniform vec2 uRes;uniform float uTime;uniform vec2 uPointer;
uniform float uMotion;uniform float uRtl;uniform vec3 uPulse;
uniform sampler2D uTex;uniform float uHasTex;
varying vec2 vUv;varying vec3 vN;varying vec3 vV;
${t}`}var Uu=(n,e)=>[Sx(n,e),_x,yx,n.glsl,"void main(){gl_FragColor=shade(vUv);}"].join(`
`),Fu=`attribute vec2 p;
varying vec2 vUv;varying vec3 vN;varying vec3 vV;
void main(){vUv=p*.5+.5;
vN=normalize(vec3(p*.8,sqrt(max(0.,1.-dot(p,p)*.64))));
vV=vec3(0.,0.,1.);gl_Position=vec4(p,0.,1.);}`;N();N();function Ou(n){let e=/^#([0-9a-f]{6})$/i.exec(n);if(!e)throw new Error(`not a six-digit hex colour: ${n}`);let t=parseInt(e[1],16);return[t>>16&255,t>>8&255,t&255]}function Bu(n){return typeof n=="string"?Ou(n).map(e=>e/255):typeof n=="number"?n:[...n]}function ku(n,e,t){let i=n.createShader(e);if(n.shaderSource(i,t),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS))throw new Error(n.getShaderInfoLog(i)??"shader failed");return i}function Mx(n,e,t){let i=n.createProgram();if(n.attachShader(i,ku(n,n.VERTEX_SHADER,Fu)),n.attachShader(i,ku(n,n.FRAGMENT_SHADER,Uu(e,t))),n.linkProgram(i),!n.getProgramParameter(i,n.LINK_STATUS))throw new Error(n.getProgramInfoLog(i)??"link failed");n.useProgram(i),n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let r=n.getAttribLocation(i,"p");return n.enableVertexAttribArray(r),n.vertexAttribPointer(r,2,n.FLOAT,!1,0,0),i}function zu(n,e,t,i){if(!e)return;let r=Bu(i),s=typeof r=="number"?[r]:r;t==="float"?n.uniform1f(e,s[0]):t==="vec2"?n.uniform2fv(e,s):t==="vec3"?n.uniform3fv(e,s):n.uniform4fv(e,s)}function wx(n,e){n.activeTexture(n.TEXTURE0),n.bindTexture(n.TEXTURE_2D,n.createTexture()),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,1),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,e);for(let[t,i]of[[n.TEXTURE_MIN_FILTER,n.LINEAR],[n.TEXTURE_MAG_FILTER,n.LINEAR],[n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE],[n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE]])n.texParameteri(n.TEXTURE_2D,t,i)}function Tx(n,e,t,i){let r=Lr[i],s=Vr(t)*r.scale,o=n*e*s*s;return o>r.maxPixels&&(s*=Math.sqrt(r.maxPixels/o)),[Math.max(1,Math.round(n*s)),Math.max(1,Math.round(e*s))]}function Gu(n,e,t,i={}){let r=Fo(t);if(n.style.background=Nu(e.fallback),n.dataset.shader=e.id,n.dataset.shaderTier=r,n.dataset.shaderState="fallback",!t.webgl||t.saveData)return null;let s=n.ownerDocument.createElement("canvas");s.setAttribute("aria-hidden","true"),s.style.cssText="position:absolute;inset:0;width:100%;height:100%";let o=s.getContext("webgl",{antialias:!1,premultipliedAlpha:!0});if(!o)return null;try{return Ex(n,s,o,Mx(o,e,r),e,t,r,i)}catch{return null}}function Ex(n,e,t,i,r,s,o,a){let l=C=>t.getUniformLocation(i,C),c=s.reducedMotion,u=c?"still":"live",m=performance.now(),h={x:.5,y:.5,tx:.5,ty:.5},g=[.5,.5,-1],x=0,y=0,d=!1,f=0;for(let[C,L]of Object.entries(r.uniforms)){let k=a.values?.[C]??(L.type==="float"?L.value[0]:L.value);zu(t,l(Dr(C)),L.type,k)}a.source&&wx(t,a.source),t.uniform1i(l("uTex"),0),t.uniform1f(l("uHasTex"),a.source?1:0),t.uniform1f(l("uMotion"),c?0:1),t.uniform1f(l("uRtl"),Hl(n)?1:0);let S=()=>{let[C,L]=Tx(e.clientWidth,e.clientHeight,s,o);(e.width!==C||e.height!==L)&&(e.width=C,e.height=L,t.viewport(0,0,C,L)),h.x+=(h.tx-h.x)*.12,h.y+=(h.ty-h.y)*.12;let k=c?r.stillTime:(performance.now()-m)/1e3;t.uniform2f(l("uRes"),C,L),t.uniform1f(l("uTime"),k),t.uniform2f(l("uPointer"),h.x,h.y),t.uniform3fv(l("uPulse"),g),t.drawArrays(t.TRIANGLES,0,3),x++},E=C=>{y=0,d&&(y=requestAnimationFrame(E),!(C-f<1e3/Lr[o].fps-2)&&(f=C,S()))},w=C=>{let L=n.getBoundingClientRect();h.tx=(C.clientX-L.left)/Math.max(1,L.width),h.ty=1-(C.clientY-L.top)/Math.max(1,L.height)},A=C=>{w(C),g=[h.tx,h.ty,(performance.now()-m)/1e3]};n.append(e),n.dataset.shaderState=u;let M=()=>{c&&S()},p=new ResizeObserver(M);p.observe(n),c&&S();let b=new IntersectionObserver(C=>{d=C.some(L=>L.isIntersecting),d&&!y&&!c&&(y=requestAnimationFrame(E))});b.observe(n),r.pointer&&!c&&(n.addEventListener("pointermove",w),n.addEventListener("pointerdown",A));let U=()=>{d=!1,cancelAnimationFrame(y),b.disconnect(),p.disconnect(),e.remove(),n.removeEventListener("pointermove",w),n.removeEventListener("pointerdown",A),n.dataset.shaderState="fallback"};return e.addEventListener("webglcontextlost",C=>{C.preventDefault(),U()}),{tier:o,state:u,frames:()=>x,stop:U,set:(C,L)=>{let k=r.uniforms[C];if(!k)throw new Error(`no uniform ${C} in ${r.id}`);zu(t,l(Dr(C)),k.type,L),M()}}}N();N();var Vu=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,Hu=`precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity,uSource;
uniform vec2 uTexel;uniform float uDt,uFade;
void main(){
vec2 v=texture2D(uVelocity,vUv).xy;
vec2 back=clamp(vUv-uDt*v*uTexel,vec2(0.),vec2(1.));
gl_FragColor=texture2D(uSource,back)/(1.+uFade*uDt);}`,Wu=`precision highp float;
varying vec2 vUv;
uniform sampler2D uBase;
uniform vec2 uPoint;uniform vec3 uValue;uniform float uAspect,uRadius;
void main(){
vec2 p=vUv-uPoint;p.x*=uAspect;
float w=exp(-dot(p,p)/uRadius);
gl_FragColor=vec4(texture2D(uBase,vUv).xyz+uValue*w,1.);}`,qu=`precision highp float;
varying vec2 vUv;
uniform sampler2D uVelocity;uniform vec2 uTexel;
void main(){
vec2 c=texture2D(uVelocity,vUv).xy;
float l=texture2D(uVelocity,vUv-vec2(uTexel.x,0.)).x;
float r=texture2D(uVelocity,vUv+vec2(uTexel.x,0.)).x;
float b=texture2D(uVelocity,vUv-vec2(0.,uTexel.y)).y;
float t=texture2D(uVelocity,vUv+vec2(0.,uTexel.y)).y;
if(vUv.x-uTexel.x<0.)l=-c.x;
if(vUv.x+uTexel.x>1.)r=-c.x;
if(vUv.y-uTexel.y<0.)b=-c.y;
if(vUv.y+uTexel.y>1.)t=-c.y;
gl_FragColor=vec4(.5*(r-l+t-b),0.,0.,1.);}`,Xu=`precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure,uDivergence;uniform vec2 uTexel;
void main(){
float l=texture2D(uPressure,clamp(vUv-vec2(uTexel.x,0.),0.,1.)).x;
float r=texture2D(uPressure,clamp(vUv+vec2(uTexel.x,0.),0.,1.)).x;
float b=texture2D(uPressure,clamp(vUv-vec2(0.,uTexel.y),0.,1.)).x;
float t=texture2D(uPressure,clamp(vUv+vec2(0.,uTexel.y),0.,1.)).x;
float d=texture2D(uDivergence,vUv).x;
gl_FragColor=vec4((l+r+b+t-d)*.25,0.,0.,1.);}`,Yu=`precision highp float;
varying vec2 vUv;
uniform sampler2D uPressure,uVelocity;uniform vec2 uTexel;
void main(){
float l=texture2D(uPressure,clamp(vUv-vec2(uTexel.x,0.),0.,1.)).x;
float r=texture2D(uPressure,clamp(vUv+vec2(uTexel.x,0.),0.,1.)).x;
float b=texture2D(uPressure,clamp(vUv-vec2(0.,uTexel.y),0.,1.)).x;
float t=texture2D(uPressure,clamp(vUv+vec2(0.,uTexel.y),0.,1.)).x;
vec2 v=texture2D(uVelocity,vUv).xy-.5*vec2(r-l,t-b);
gl_FragColor=vec4(v,0.,1.);}`,$u=`precision highp float;
varying vec2 vUv;
uniform sampler2D uDye;uniform vec3 uInk,uBase;uniform float uGain;
void main(){
float k=1.-exp(-uGain*texture2D(uDye,vUv).x);
vec3 c=mix(uBase,uInk,k);
gl_FragColor=vec4(c,1.);}`;var Ju=(n,e)=>e>=1?[Math.round(n*e),n]:[n,Math.round(n/e)];function hl(n,e,t){let i=t?At:mt;return new Nt(n,e,{type:Xt,format:Yt,minFilter:i,magFilter:i,depthBuffer:!1})}function ul(n,e,t){let i={read:hl(n,e,t),write:hl(n,e,t),swap(){[i.read,i.write]=[i.write,i.read]}};return i}var Wi=(n,e)=>new nn({vertexShader:Vu,fragmentShader:n,uniforms:e,depthTest:!1,depthWrite:!1}),ht=n=>({value:n});function Zu(n,e){let[t,i]=Ju(e.sim,e.aspect),[r,s]=Ju(e.dye,e.aspect),o=ul(t,i,!0),a=ul(t,i,!1),l=hl(t,i,!1),c=ul(r,s,!0),u=new Fi(-1,1,1,-1,0,1),m=new tn(new oi(2,2));m.frustumCulled=!1;let h=new Xe(1/t,1/i),g=new Xe(1/r,1/s),x={advect:Wi(Hu,{uVelocity:ht(null),uSource:ht(null),uTexel:ht(h),uDt:ht(0),uFade:ht(0)}),splat:Wi(Wu,{uBase:ht(null),uPoint:ht(new Xe),uValue:ht(new z),uAspect:ht(e.aspect),uRadius:ht(.0012)}),div:Wi(qu,{uVelocity:ht(null),uTexel:ht(h)}),pre:Wi(Xu,{uPressure:ht(null),uDivergence:ht(null),uTexel:ht(h)}),proj:Wi(Yu,{uPressure:ht(null),uVelocity:ht(null),uTexel:ht(h)}),show:Wi($u,{uDye:ht(null),uInk:ht(new z),uBase:ht(new z),uGain:ht(1)})},y=(M,p)=>{m.material=M;let b=n.getRenderTarget();n.setRenderTarget(p),n.render(m,u),n.setRenderTarget(b)},d=[],f=M=>{d.push(M),d.length>64&&d.shift()},S=(M,p,b,U)=>{x.advect.uniforms.uVelocity.value=o.read.texture,x.advect.uniforms.uSource.value=M.read.texture,x.advect.uniforms.uTexel.value=p,x.advect.uniforms.uDt.value=b,x.advect.uniforms.uFade.value=U,y(x.advect,M.write),M.swap()},E=(M,p,b,U)=>{x.splat.uniforms.uBase.value=M.read.texture,x.splat.uniforms.uPoint.value.set(p,b),x.splat.uniforms.uValue.value.copy(U),y(x.splat,M.write),M.swap()},w=()=>{f("divergence"),x.div.uniforms.uVelocity.value=o.read.texture,y(x.div,l),f("pressure"),x.pre.uniforms.uDivergence.value=l.texture;for(let M=0;M<e.iterations;M++)x.pre.uniforms.uPressure.value=a.read.texture,y(x.pre,a.write),a.swap();f("project"),x.proj.uniforms.uPressure.value=a.read.texture,x.proj.uniforms.uVelocity.value=o.read.texture,y(x.proj,o.write),o.swap()},A=M=>{let p=new Uint16Array(M.width*M.height*4);return n.readRenderTargetPixels(M,0,0,M.width,M.height,p),{buf:p,w:M.width,h:M.height}};return{stepsRun:d,dyeTexture:()=>c.read.texture,splat(M,p,b,U,C){f("splat"),E(o,M,p,new z(b,U,0)),E(c,M,p,new z(C,C,C))},step(M){f("advect-velocity"),S(o,h,M,e.drag??.6),w(),f("advect-dye"),S(c,g,M,e.fade??.4)},display(M,p,b,U){x.show.uniforms.uDye.value=c.read.texture,x.show.uniforms.uInk.value.fromArray(p),x.show.uniforms.uBase.value.fromArray(b),x.show.uniforms.uGain.value=U,y(x.show,M)},divergence(){x.div.uniforms.uVelocity.value=o.read.texture,y(x.div,l);let{buf:M}=A(l),p=0;for(let b=0;b<M.length;b+=4)p=Math.max(p,Math.abs(Di.fromHalfFloat(M[b])));return p},dyeMass(){let{buf:M,w:p,h:b}=A(c.read),U=0,C=0;for(let L=0;L<p*b;L++){let k=Di.fromHalfFloat(M[L*4]);U+=k,C+=k*(L%p+.5)/p}return{sum:U,x:U>0?C/U:.5}},dispose(){for(let M of[o.read,o.write,a.read,a.write,l,c.read,c.write])M.dispose();Object.values(x).forEach(M=>M.dispose()),m.geometry.dispose()}}}var Ax={full:{sim:192,dye:768},phone:{sim:96,dye:384}};function Rx(n,e={}){let t=Ax[n],i=(r,s)=>Math.max(16,Math.min(s,Math.round(r??s)));return{sim:i(e.sim,t.sim),dye:i(e.dye,t.dye)}}function Ku(n,e,t={}){let i=Fo(n),r=Rx(i,t),s={tier:i,...r,iterations:i==="phone"?12:20,pixelRatio:Math.min(Vr(n),1.5)},o=a=>({...s,mode:"fallback",reason:a});return n.webgl?n.saveData?o("data saver"):!e||!e.webgl2?o("no WebGL2"):e.halfFloat?{...s,mode:n.reducedMotion?"still":"live",reason:n.reducedMotion?"reduced motion":"ready"}:o("no half-float render target"):o("no WebGL")}var ju=n=>{let e=parseInt(n.replace("#",""),16);return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]};function Cx(n){let e=n.ownerDocument.createElement("canvas");e.setAttribute("aria-hidden","true"),e.style.cssText="position:absolute;inset:0;width:100%;height:100%";try{let t=new Do({canvas:e,antialias:!1});return n.append(e),t}catch{return null}}var Px=n=>({webgl2:n.capabilities.isWebGL2,halfFloat:n.extensions.has("EXT_color_buffer_float")||n.extensions.has("EXT_color_buffer_half_float")});function Qu(n,e,t={}){n.style.position||="relative";let i=ju(t.ink??"#7a5cff"),r=ju(t.base??"#0b1020"),s=Ku(e,null,t),o=s.mode==="fallback"&&!e.webgl?null:Cx(n),a=o?Ku(e,Px(o),t):s;if(n.dataset.fluid=a.mode,n.dataset.fluidWhy=a.reason,a.mode==="fallback"||!o){o?.domElement.remove(),o?.dispose();let l=Gu(n,Du,e);return{plan:a,frames:()=>l?.frames()??0,solver:()=>null,fallback:()=>l,stir:()=>{},stop:()=>l?.stop()}}return Ix(n,o,a,e,{ink:i,base:r,force:t.force??1})}function Ix(n,e,t,i,r){let s=()=>n.getBoundingClientRect(),o=Math.max(.25,s().width/Math.max(1,s().height)||1.6);e.setPixelRatio(t.pixelRatio),e.setSize(Math.max(1,s().width),Math.max(1,s().height),!1);let a=Zu(e,{sim:t.sim,dye:t.dye,iterations:t.iterations,aspect:o}),l=0,c=0,u=!0,m=!1,h=0,g=()=>a.display(null,r.ink,r.base,1.6),x=(S,E,w,A)=>{a.splat(S,E,w*60*r.force,A*60*r.force,.5)};if(t.mode==="still"){for(let[S,E,w]of[[.3,.5,0],[.6,.45,3]]){x(S,E,Math.cos(w)*.4,Math.sin(w)*.4);for(let A=0;A<24;A++)a.step(1/30)}g(),l=1}let y=S=>{if(c=requestAnimationFrame(y),!u||m)return;let E=Math.min(.033,(S-(h||S))/1e3||.016);h=S,a.step(E),g(),l++},d=null,f=null;if(t.mode==="live"){let S=-1,E=-1;f=w=>{let A=s(),M=(w.clientX-A.left)/A.width,p=1-(w.clientY-A.top)/A.height;S>=0&&x(M,p,M-S,p-E),S=M,E=p},n.addEventListener("pointermove",f),d=new IntersectionObserver(w=>{u=w.some(A=>A.isIntersecting)}),d.observe(n),c=requestAnimationFrame(y)}return{plan:t,frames:()=>l,solver:()=>a,fallback:()=>null,stir:x,stop(){m=!0,cancelAnimationFrame(c),d?.disconnect(),f&&n.removeEventListener("pointermove",f),a.dispose(),e.dispose()}}}var eh=(n,e,t)=>{Qu(n,t,{sim:e.sim,dye:e.dye,ink:e.ink,base:e.base,force:e.force})};N();N();N();function th(n,e,t){n.setTransform(t.dpr,0,0,t.dpr,0,0),n.clearRect(0,0,t.width,t.height),n.fillStyle=t.colour,n.beginPath();for(let i=0;i<e.n;i++){let r=e.x[i],s=e.y[i];n.moveTo(r+t.size,s),n.arc(r,s,t.size,0,Math.PI*2)}n.fill()}N();N();N();N();function nh(n){let e=n>>>0;return()=>{e=e+1831565813>>>0;let t=e;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}}var ih=1/120,fl=class{n;x;y;vx;vy;hx;hy;angle;o;constructor(e,t={}){this.n=e.length/2;let i=()=>new Float32Array(this.n);this.x=i(),this.y=i(),this.vx=i(),this.vy=i(),this.hx=i(),this.hy=i(),this.angle=i(),this.o={radius:t.radius??90,push:t.push??9e3,spring:t.spring??26,damping:t.damping??7};let r=nh(t.seed??1);for(let s=0;s<this.n;s++){this.hx[s]=e[2*s],this.hy[s]=e[2*s+1],this.angle[s]=r()*Math.PI*2;let o=t.start==="scattered";this.x[s]=o?r()*(t.width??1):this.hx[s],this.y[s]=o?r()*(t.height??1):this.hy[s]}}step(e,t){for(let i=Math.max(0,e);i>1e-9;i-=ih)this.sub(Math.min(i,ih),t);!t&&this.nearHome()&&this.snap()}sub(e,t){let{spring:i,damping:r,radius:s,push:o}=this.o,a=Math.exp(-r*e),l=s*s;for(let c=0;c<this.n;c++){let u=i*(this.hx[c]-this.x[c]),m=i*(this.hy[c]-this.y[c]);if(t){let h=this.x[c]-t.x,g=this.y[c]-t.y,x=h*h+g*g;if(x<l){let y=Math.sqrt(x),d=1-y/s,f=y>.001?h/y:Math.cos(this.angle[c]),S=y>.001?g/y:Math.sin(this.angle[c]);u+=f*o*d*d,m+=S*o*d*d}}this.vx[c]=(this.vx[c]+u*e)*a,this.vy[c]=(this.vy[c]+m*e)*a,this.x[c]=this.x[c]+this.vx[c]*e,this.y[c]=this.y[c]+this.vy[c]*e}}displacement(){let e=0;for(let t=0;t<this.n;t++)e+=Math.hypot(this.x[t]-this.hx[t],this.y[t]-this.hy[t]);return this.n?e/this.n:0}nearHome(){for(let e=0;e<this.n;e++){let t=this.x[e]-this.hx[e],i=this.y[e]-this.hy[e];if(t*t+i*i>.25||Math.abs(this.vx[e])+Math.abs(this.vy[e])>2)return!1}return!0}settled(){return this.nearHome()}snap(){this.x.set(this.hx),this.y.set(this.hy),this.vx.fill(0),this.vy.fill(0)}},rh=(n,e)=>new fl(n,e);var Lx=()=>typeof matchMedia=="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;function sh(n,e,t={}){let i=n.getContext("2d"),r=Math.min(globalThis.devicePixelRatio||1,t.dprCap??2);n.width=Math.round(e.width*r),n.height=Math.round(e.height*r),n.style.width=`${e.width}px`,n.style.height=`${e.height}px`,n.style.touchAction="pan-y",t.label&&(n.setAttribute("role","img"),n.setAttribute("aria-label",t.label));let s=t.reducedMotion??Lx(),o=rh(e.home,{...t,width:e.width,height:e.height,start:s?"formed":t.start??"scattered"}),a={colour:t.colour??"#ffffff",size:t.size??1.5,dpr:r,width:e.width,height:e.height},l=null,c=0,u=0,m=!0,h=!1,g=()=>{i&&th(i,o,a)},x=p=>{c=0;let b=u?Math.min(.05,(p-u)/1e3):1/60;u=p,o.step(b,l),g(),l||!o.settled()?y():u=0};function y(){!c&&!s&&m&&!h&&(c=requestAnimationFrame(x))}let d=p=>{let b=n.getBoundingClientRect();return{x:(p.clientX-b.left)*e.width/(b.width||1),y:(p.clientY-b.top)*e.height/(b.height||1)}},f=p=>{s||(l=d(p),y())},S=()=>{l=null,y()},E=()=>{s=!0,l=null,o.snap(),g()},w=typeof matchMedia=="function"&&t.reducedMotion===void 0?matchMedia("(prefers-reduced-motion: reduce)"):null,A=()=>{w.matches&&E()};n.addEventListener("pointermove",f),n.addEventListener("pointerdown",f);for(let p of["pointerleave","pointercancel","pointerup"])n.addEventListener(p,S);w?.addEventListener("change",A);let M=typeof IntersectionObserver=="function"?new IntersectionObserver(p=>{m=p[p.length-1].isIntersecting,m&&y()}):null;return M?.observe(n),g(),y(),{stats:()=>({displacement:o.displacement(),still:s,running:c!==0}),pointer:p=>{s||(l=p,y())},dispose:()=>{h=!0,cancelAnimationFrame(c),c=0,n.removeEventListener("pointermove",f),n.removeEventListener("pointerdown",f);for(let p of["pointerleave","pointercancel","pointerup"])n.removeEventListener(p,S);w?.removeEventListener("change",A),M?.disconnect()}}}var oh=(n,e,t,i)=>{if(!i)throw new Error("no shape for the word");let r=i;sh(Hr(n),{...r,home:Float32Array.from(r.home)},{colour:e.colour,size:e.size,radius:e.radius,push:e.push,start:e.start,seed:e.seed,label:e.label,reducedMotion:t.reducedMotion})};N();N();N();N();var Dx=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;function Nx(n){let e=Dx.exec(n.trim());if(!e)throw new Error(`not a hex colour: ${n}`);let t=e[1];t.length===3&&(t=[...t].map(r=>r+r).join(""));let i=parseInt(t,16);return[i>>16&255,i>>8&255,i&255].map(r=>Math.round(r/255*1e4)/1e4)}function ah(n){return"#"+n.map(e=>Math.round(e*255).toString(16).padStart(2,"0")).join("")}function Nr(n){if(n.length<1)throw new Error("at least one colour needed");let e=n.slice(0,6).map(Nx);if(e.length===1){let[t,i,r]=e[0];e.push([t+(1-t)*.35,i+(1-i)*.35,r+(1-r)*.35])}return e}N();var Ux=2,Fx=2;function Ox(n){return n.lowPower||n.saveData||n.deviceMemoryGb!==void 0&&n.deviceMemoryGb<=Ux?!0:n.hardwareConcurrency!==void 0&&n.hardwareConcurrency<=Fx}function Ur(n){return n.webgl?n.reducedMotion?{mode:"static",reason:"reduced-motion"}:Ox(n)?{mode:"static",reason:"low-power"}:{mode:"shader",reason:null}:{mode:"static",reason:"no-webgl"}}function qi(n){let e=Nr(n).map(ah),t=e[0];return[...e.slice(1).map((r,s,o)=>{let a=Math.round((s+1)/(o.length+1)*100),l=s%2===0?25:75;return`radial-gradient(circle at ${a}% ${l}%, ${r} 0%, transparent 60%)`}),t].join(", ")}function Fr(n,e){let t=n.navigator??{},i=t.connection,r={webgl:e,reducedMotion:n.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1};return i?.saveData&&(r.saveData=!0),typeof t.deviceMemory=="number"&&(r.deviceMemoryGb=t.deviceMemory),typeof t.hardwareConcurrency=="number"&&(r.hardwareConcurrency=t.hardwareConcurrency),r}N();var fi=class{frameMs;window;maxSlow;last=null;recent=[];hidden=!1;over=!1;constructor(e={}){this.frameMs=e.frameMs??24,this.window=e.window??30,this.maxSlow=e.maxSlow??12}get state(){return this.over?"tripped":this.hidden?"paused":"running"}setHidden(e){this.hidden=e,this.last=null,e&&(this.recent=[])}frame(e){return this.hidden||this.over?this.state:(this.last!==null&&this.note(e-this.last>this.frameMs),this.last=e,this.state)}note(e){this.recent.push(e),this.recent.length>this.window&&this.recent.shift();let t=this.recent.filter(Boolean).length;this.recent.length>=this.window&&t>=this.maxSlow&&(this.over=!0)}};N();N();N();N();N();var Or=`vec3 pic(vec3 d){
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
return c*smoothstep(1.9,.2,length(p));}
`,Bx=`${Or}
float sd(vec3 p,float k){
float t=u_time*.5;
float d=length(p)-1.;
float an=atan(p.z,p.x);
float pm=smoothstep(.0,.4,length(p.xz));
d+=k*sin(an*3.+p.y*2.4+t*1.2)*smoothstep(1.4,.2,abs(p.y))*pm;
d+=k*.5*sin(p.x*1.6+t)*sin(p.y*1.5-t*.8);
d+=k*.25*sin(p.y*4.+an*2.-t*1.5)*pm;
return d*.6;}
vec3 nrm(vec3 p,float k){vec2 e=vec2(.004,-.004);
return normalize(e.xyy*sd(p+e.xyy,k)+e.yyx*sd(p+e.yyx,k)
+e.yxy*sd(p+e.yxy,k)+e.xxx*sd(p+e.xxx,k));}
float strip(float az,float at,float w){
float d=abs(mod(az-at+3.14159,6.28318)-3.14159);
return smoothstep(w,w*.4,d);}
vec3 env(vec3 d){
if(u_hasTex>.5)return pic(d);
float a=u_time*.4;
float az=atan(d.x,d.z);
float vert=smoothstep(-.35,-.1,d.y)*smoothstep(.95,.55,d.y);
vec3 s=mix(pal(1.)*.12,pal(1.)*.5+pal(2.)*.25,smoothstep(-.2,.9,d.y));
s+=pal(1.)*.7*smoothstep(.12,.0,abs(d.y+.02));
s+=mix(pal(3.),vec3(1.),.3)*strip(az,a,.34)*vert*2.6;
s+=vec3(1.)*strip(az,a+2.1,.14)*vert*2.4;
s+=mix(pal(2.),vec3(1.),.25)*strip(az,a+4.2,.3)*vert*2.2;
s+=pal(4.)*smoothstep(.5,.0,length(d.xz))*smoothstep(.2,.95,d.y)*1.6;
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
if(cov<.5)cov=smoothstep(.02,.0,md);
rdo=rd;return qm;}
`,qS=`${Bx}
vec3 studio(vec3 d){
if(u_hasTex>.5)return pic(d);
float y=d.y*.5+.5;
vec3 s=mix(pal(1.)*.12,pal(1.)*.6,smoothstep(.2,.5,y));
s=mix(s,mix(pal(2.),vec3(1.),.5),smoothstep(.62,.95,y));
s+=vec3(1.)*smoothstep(.2,.0,length(d.xy-vec2(-.55,.5)))*1.2;
s+=mix(pal(3.),vec3(1.),.4)*smoothstep(.3,.0,length(d.xy-vec2(.7,.1)));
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
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.02,1.);}`;var lh=`${Or}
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
return smoothstep(w,w*.3,f);}
vec3 field(vec2 p){
vec3 warm=mix(u_c[2],u_c[4],.12);
float t=u_time*.12;
vec3 s=u_c[0]*.2;
s+=warm*.2*smoothstep(1.2,.0,length(p-vec2(-.7+.3*sin(t),.35)));
s+=u_c[3]*.14*smoothstep(1.2,.0,length(p-vec2(.75,-.45+.2*cos(t*1.3))));
float sw=p.x*.9+p.y*.35-1.1*sin(t*.9);
s+=mix(warm,u_c[3],clamp(.5+.5*p.x,0.,1.))*.22*smoothstep(1.1,.0,length(p));
s+=mix(warm,u_c[4],.3)*smoothstep(.1,.02,abs(sw))*2.4;
s+=u_c[3]*smoothstep(.03,.0,abs(sw+.3))*1.4;
s+=u_c[4]*smoothstep(.012,.0,abs(sw-.22))*1.4;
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
float inside=smoothstep(px,-px,d);
float b1=1.-smoothstep(.0,.1,depth);
float b2=0.;
float slope=b1*b1*1.4;
vec2 off=-g*slope*.12-p*.04*inside;
float ca=.09;
vec3 c=vec3(field(p+off*(1.-ca)).r,field(p+off).g,
field(p+off*(1.+ca)).b);
c*=mix(vec3(1.),u_c[3]*1.1,.3*inside)*mix(1.,.62,inside*(1.-b1));
float gl=abs(p.x*.6+p.y-.15*sin(u_time*.3));
c+=mix(u_c[3],u_c[4],.5)*smoothstep(.1,.0,gl)*.22*inside*(1.-b1);
vec3 wc=mix(u_c[2],u_c[4],.1)*.14;
float gx=clamp(.5+.8*(p.x+p.y*.4),0.,1.);
c+=mix(wc,u_c[3]*.1,gx)*inside*(1.-b1);
float eng=smoothstep(px*1.6,0.,abs(depth-.24));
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
gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.012,1.);}`;N();var ch=`${Or}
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
return smoothstep(w,w*.35,d);}
vec3 envA(vec3 d){
float az=atan(d.x,d.z);
float y=d.y;
vec3 s=mix(u_c[0]*.5+pal(1.)*.05,pal(1.)*.34+pal(2.)*.12,
smoothstep(-.5,.9,y));
float band=smoothstep(-.3,-.05,y)*smoothstep(.9,.5,y);
s+=vec3(1.)*strip(az,-.9,.2)*band*2.6;
s+=mix(pal(2.),vec3(1.),.5)*strip(az,2.2,.12)*band*2.2;
s+=mix(pal(3.),vec3(1.),.55)*strip(az,4.4,.28)*band*1.1;
s+=vec3(1.)*smoothstep(.6,.1,length(vec2(d.x*.7,d.z+.25)))
*smoothstep(.45,.92,y)*3.1;
s+=pal(1.)*smoothstep(.3,-.9,y)*.55;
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
float cov=hit>.5?1.:smoothstep(.016,.0,md);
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
gl_FragColor=vec4(col,1.);}`;N();N();var Ft=`float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;
return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 dunes(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(b*1.15,a*.8,smoothstep(-.5,.5,q.y));
float sd=length((q-vec2(.12*sin(id),.18))*vec2(1.,1.));
col=mix(col,vec3(1.,.96,.88),smoothstep(.14,.13,sd));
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
col=mix(col,dc,smoothstep(.006,-.004,q.y-y));}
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
col=mix(col,a*.35,smoothstep(.0,-.4,q.y)*.6);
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
vec3 col=mix(a*.5,b*.8,smoothstep(.6,.0,d));
float ring=abs(d-.32)-.012;
col=mix(col,c,smoothstep(.01,.0,ring));
col=mix(col,mix(c,vec3(1.),.12)*.95,smoothstep(.008,.0,star)*.8
*smoothstep(.0,.02,-star+.2));
float hole=abs(star)-.008;col=mix(col,a*.3,smoothstep(.006,.0,hole)*.7);
col+=c*.2*exp(-abs(star)*30.);
float g=smoothstep(.02,.0,abs(fract(d*10.)-.5)-.46)*.18;
col+=g*mix(c,vec3(1.),.5);
return col;}
vec3 ribbons(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a*.4,b*.7,smoothstep(.5,-.5,q.y));
for(int i=0;i<4;i++){float k=float(i);
float y=-.25+.17*k+.12*sin(q.x*5.+id+k*1.3+u_time*.2);
float t=(q.y-y)/.085;
if(abs(t)<1.){float n=sqrt(1.-t*t);
vec3 rc=mix(mix(b,c,k*.35),vec3(1.),.12);
vec3 m=rc*(.35+.75*n)+vec3(1.)*pow(n,14.)*.5*(.4+.6*h1(k+id));
col=mix(col,m,smoothstep(1.,.93,abs(t)));}}
return col;}
vec3 panel(vec2 q,float id){
vec3 a=pal(id),b=pal(id+1.),c=pal(id+2.);
vec3 col=mix(a,b,smoothstep(-.5,.5,q.x+q.y*.6));
float sh=smoothstep(.12,.0,rb(q-vec2(.0,-.03),vec2(.27,.38),.05))*.35;
col*=1.-sh;
float pn=rb(q,vec2(.26,.38),.05);
vec3 pc=mix(vec3(.97),c*.2+.8,.1);
col=mix(col,pc,smoothstep(.004,-.004,pn));
float ring=abs(length(q-vec2(.0,.12))-.12)-.025;
float an=atan(q.y-.12,q.x);
float arc=step(an,-3.14159+6.28*(.35+.5*h1(id)));
col=mix(col,mix(b,a,.3),smoothstep(.004,-.004,ring)*smoothstep(-.4,.4,pn));
col=mix(col,b,smoothstep(.004,-.004,ring)*arc*step(pn,0.));
float t1=rb(q-vec2(-.05,.32),vec2(.13,.012),.01);
col=mix(col,vec3(.12),smoothstep(.003,-.003,t1)*step(pn,-.04));
for(int i=0;i<3;i++){float k=float(i);
float bw=.08+.15*h1(id+k*3.);
float bar=rb(q-vec2(-.2+bw*.5,-.1-.07*k),vec2(bw*.5,.018),.016);
col=mix(col,mix(a,c,k*.4),smoothstep(.003,-.003,bar)*step(pn,-.04));}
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
return art(uv,id);}`,uh=`${Ft}
void main(){
gl_FragColor=vec4(art(gl_FragCoord.xy/u_res,u_scroll),1.);}`;var hh=`${Ft}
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
float hx=smoothstep(1.6,1.15,u_res.x/u_res.y);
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
float m=smoothstep(.0035,-.0035,sdf)*(1.-o*smoothstep(.8,1.17,abs(th)));
vec3 col=face(cuv,id)*(1.-.16*pa*(1.-pop));
col*=1.-o*.5*smoothstep(.2,1.3,abs(th));
col+=pop*.05;
float sw=th+cuv.y*.25-(fract(u_time*.14)*3.2-1.6);
col+=pa*exp(-sw*sw*25.)*.15*vec3(1.,.97,.9);
float gl=smoothstep(.0,1.,1.-cuv.y)*.1;
col+=gl*smoothstep(.6,.0,abs(cuv.x-.3-.5*sin(id)))*.6;
return vec4(col,m);}
vec3 ground(vec2 p){return mix(u_c[0]*1.02,u_c[0]*.93,smoothstep(.2,1.8,
length(p*vec2(.6,1.))));}`,kx=`
vec3 plate(vec2 uv,float id){
float k=mod(floor(id/3.),3.);
vec3 c=k<.5?pal(2.):k<1.5?pal(1.):pal(4.);
vec3 ink=k<1.5?pal(4.):pal(1.);
vec3 col=c;
vec2 q=uv-vec2(.5,.5);
float dot1=length(q-vec2(.18,.26))-.1;
col=mix(col,ink,smoothstep(.01,-.01,dot1));
float by=abs(q.y+.12)-.035;float bx=abs(q.x+.05)-.3;
col=mix(col,ink,smoothstep(.01,-.01,max(bx,by))*.95);
float b2=max(abs(q.x+.15)-.2,abs(q.y+.27)-.02);
col=mix(col,ink,smoothstep(.01,-.01,b2)*.8);
float b3=max(abs(q.x+.2)-.12,abs(q.y+.35)-.02);
col=mix(col,ink,smoothstep(.01,-.01,b3)*.8);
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
float m=smoothstep(.006,-.006,sdf);
vec2 uv=lp/(hs*2.)+.5;
vec3 f=mod(id,3.)<1.?plate(uv,id):face(uv,id);
f*=.78+.24*dp;
f+=exp(-pow((xs*.8+ly*.3-(fract(u_time*.1)*3.-1.5)),2.)*14.)*.12;
float sh=smoothstep(.04,-.03,rb(lp-vec2(.01,.03),hs,.04))*.22;
vec3 col=g;
col=mix(col,pal(1.),smoothstep(.008,.0,abs(p.y-yc)-.003)*.55);
col*=1.-sh;
return mix(col,f,m);}
`,fh=`${hh}${kx}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
float hx=smoothstep(1.6,1.15,u_res.x/u_res.y);
if(u_res.x/u_res.y<1.7){
vec2 pr=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
vec3 gr=ground(pr*.5);
float sr=length((pr-vec2(.0,.1))*vec2(.7,1.))-.62;
gr=mix(gr,mix(gr,pal(2.),.55),.2*smoothstep(.02,-.02,sr));
vec3 cr=ribbon(pr,gr)+(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(cr,1.);return;}
p/=1.+1.2*hx;
float yf=mix(-.2,-.36,hx);
vec3 g=ground(p);
float sd=length((p-vec2(.0,.16))*vec2(.78,1.))-.5;
g=mix(g,mix(g,pal(2.),.55),.2*smoothstep(.02,-.02,sd));
g=mix(g,g*vec3(.95,.92,.86),smoothstep(yf+.03,yf-.16,p.y));
g*=1.-.14*exp(-abs(p.y-yf)*9.);
vec4 rf=gal(vec2(p.x,2.*yf-p.y),1.,1.);
float fd=step(p.y,yf)*exp((p.y-yf)*3.2)*.34;
g=mix(g,rf.rgb*.92+g*.08,rf.a*fd);
vec4 s=gal(p,1.,1.);
vec3 col=mix(g,s.rgb,s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,dh=`${hh}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
p/=1.+1.2*smoothstep(1.6,1.15,u_res.x/u_res.y);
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
gl_FragColor=vec4(col,1.);}`;N();var ph=`${Ft}
float on(float m,float i){return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return smoothstep(.06,-.06,max(d.x,d.y));}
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
sky=mix(sky,vec3(1.),smoothstep(.15,.135,d)*.95);
sky+=pal(id+2.)*.5*exp(-d*3.);
vec3 col=sky;
for(int i=0;i<3;i++){float k=float(i);
float y=hill(uv,id,k);
vec3 hc=mix(pal(id+2.+k)*.9,u_c[0],.2+.22*k);
hc=mix(hc,sky,.28*(2.-k)*smoothstep(.0,.6,uv.y));
col=mix(col,hc,smoothstep(.012,.0,uv.y-y));}
return col;}
vec4 strip(vec2 p,float yc,float speed,float seed,float a,float sc){
float w=1.05,e=exp(-p.x*p.x/(w*w));
float u=p.x*(1.-a*e)/sc;
float dd=1.-a*e*(1.-2.*p.x*p.x/(w*w));
vec2 q=vec2(u,(p.y-yc)*dd/sc);
float sh=.9;
float body=smoothstep(.012,-.012,abs(q.y)-sh*.5);
float fw=.92,sp=1.02;
float stp=u_time/2.4+u_scroll;
float hop=sp*(floor(stp)+smoothstep(.4,1.,fract(stp)))+sp*.5;
float x=q.x+seed*3.+mix(u_time*speed+u_scroll*sp,hop,step(.01,a));
float id=floor(x/sp);float fx=fract(x/sp)*sp;
vec2 fq=vec2(fx-sp*.5,q.y);
vec2 half2=vec2(fw*.5,.3);
vec2 mp=(u_mouse*2.-1.)*vec2(u_res.x/u_res.y,1.);
float near=smoothstep(.7,.0,length(vec2(p.x-mp.x,p.y-mp.y)*vec2(.5,1.)));
near*=smoothstep(.6,.0,abs(mp.y-yc))*step(.01,a);
vec2 d=abs(fq)-half2*(1.+.07*near)+.03;
float sdf=length(max(d,0.))-.03+min(max(d.x,d.y),0.);
float fm=smoothstep(.006,-.006,sdf);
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
float hole=smoothstep(.012,.0,length(max(abs(hq)-vec2(.04,.022),0.))
-.012);
col=mix(col,u_c[0]*.9+vec3(.04),hole*step(abs(hq.y),.05));
float nm=num(vec2(fq.x+.28,fq.y+sh*.5-.085),mod(id,100.)+1.,.04)*step(.01,a);
col=mix(col,pal(2.)*1.1,nm*.9);
float hero=step(.01,a)*exp(-p.x*p.x*16.);
float wt=max(near,hero);
vec2 bq=fq-vec2(-.3,-.17);
float disc=smoothstep(.058,.052,length(bq));
float tri=step(abs(bq.y),.03-(bq.x+.014)*.55)*step(-.014,bq.x)
*step(bq.x,.028);
col=mix(col,mix(col,vec3(1.),.9),disc*wt*fm);
col=mix(col,u_c[0],tri*wt*fm);
vec2 sq=vec2(fq.x-.22,fq.y+sh*.5-.075);
float bar=smoothstep(.004,.0015,abs(sq.y))*step(abs(sq.x),.22);
float pr=fract(u_time*.08)*.44-.22;
float knob=smoothstep(.016,.01,length(vec2(sq.x-pr,sq.y)));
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
gl_FragColor=vec4(col,1.);}`;N();var mh=`float on(float m,float i){
return mod(floor(m/exp2(i)),2.);}
float bx(vec2 q,vec2 c,vec2 e){vec2 d=abs(q-c)-e;
return smoothstep(.05,-.05,max(d.x,d.y));}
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
return smoothstep(.22,.14,dd)*(.4+.6*step(fract(u_time),.5));}
return seg(u,digit(u_time,i));}
vec2 rot(vec2 q,float a){float c=cos(a),s=sin(a);
return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
vec3 ringc(vec2 pp,float Rr,float ca,float ph,float sp,float k,float fr){
vec2 q=rot(pp,ph);vec2 ab=vec2(Rr,Rr*ca);
float e=length(q/ab);
vec2 gq=q/(ab*ab);
float gl=length(gq)/max(e,.001);
float ds=(e-1.)/max(gl,.001);
float nf=smoothstep(.02,-.02,q.y);
float hf=mix(1.-nf,nf,fr);
float an=atan(q.y/ab.y,q.x/ab.x);
float th=u_time*sp+k;
float tr=exp(-mod(th-an,6.2832)*1.5);
vec3 ac=pal(2.),lt=pal(u_n-1.);
float w=.0115,s=ds/w;
float al=smoothstep(1.,.8,abs(s));
vec3 nn=vec3(rot(normalize(gq+.00001),-ph)*s,sqrt(max(1.-s*s,0.)));
vec3 L=normalize(vec3(-.5,.6,.6));
float df=max(dot(nn,L),0.);
float sp2=pow(max(dot(reflect(-L,nn),vec3(0.,0.,1.)),0.),22.);
vec3 c=(ac*(.2+1.*df)*(.7+1.2*tr)+lt*sp2*1.1)*al*hf*(.5+.5*hf);
c+=ac*.3*tr*exp(-abs(ds)*60.)*hf;
vec2 bp=vec2(cos(th)*ab.x,sin(th)*ab.y);
float bd=length(q-bp);
float bf=smoothstep(.15,-.15,sin(th));
vec3 bc=mix(ac,lt,.7)*(smoothstep(.022,.008,bd)*1.6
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
float gr=max(smoothstep(.05,.0,abs(fract(lon)-.5)-.45),
smoothstep(.05,.0,abs(fract(lat)-.5)-.45));
core+=mt*gr*.1*smoothstep(.0,.5,z);
core+=mix(ac,lt,.4)*pow(fr,1.5);
core+=lt*smoothstep(.05,.0,abs(r-R*.995))*.5*(.5+.5*n.y);
core+=lt*pow(max(dot(n,normalize(vec3(-.45,.6,.65))),0.),40.)*.35;
float edge=smoothstep(R,R-.008,r);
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
float tk=smoothstep(.2,.1,abs(fract(k)-.5))
*step(D-.014-.06*nz*nz-.012*mj,r)*step(r,D);
float lit=exp(-mod(u_time*.5-ang,6.2832)*1.1);
col+=mix(mt*.5,ac*1.3,min(lit+nz*nz,1.))*(tk*(.5+.5*mj)
+smoothstep(.004,.001,abs(r-D))*.35);
vec2 b=abs(p0)-ar+.07;
col+=mt*.7*max(smoothstep(.005,.002,abs(b.y))*step(-.12,b.x)
*step(b.x,.005),smoothstep(.005,.002,abs(b.x))*step(-.12,b.y)
*step(b.y,.005));
float hy=max(c.y-D-.17,-ar.y+.14);
col+=mix(lt,ac,.35)*hud(p0-vec2(0.,hy))*.85;
vec2 rq2=p0-vec2(0.,hy-.09);
float rk=floor(rq2.x/.014+.5);
float rl=step(abs(rk),20.)*smoothstep(.003,.0012,abs(rq2.x-rk*.014))
*step(abs(rq2.y+.005*step(.5,mod(rk,5.))),.012+.012*(1.-step(.5,
mod(rk,5.))));
float notch=smoothstep(.01,.003,abs(rq2.x-(fract(u_time*.1)*2.-1.)*.28))
*step(abs(rq2.y),.03);
col+=mt*.55*rl+ac*1.4*notch;
col+=(h(gl_FragCoord.xy+t)-.5)*.02;
gl_FragColor=vec4(col,1.);}`;N();var gh=`${Ft}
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
float al=smoothstep(.012,-.012,m)*step(abs(ts),.65);
float id=zi*2.+side;
vec2 uv=vec2(clamp((q.y/2.1)+.5,0.,1.),clamp(side>.5?a:1.-a,0.,1.));
vec3 c=face(uv,id);
float edge=smoothstep(.0,.09,-m);
c*=.9+.1*edge;
c=mix(c*1.04,c,smoothstep(.2,.9,uv.y));
c+=vec3(1.)*smoothstep(.02,.0,abs(m+.012))*.07;
float sp=fract(u_time*.2+h1(id)*3.)*2.6-.8;
c+=vec3(1.,.97,.9)*smoothstep(.16,.0,abs(uv.x*.9+uv.y*.5-sp))*.16*al;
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
float shd=smoothstep(.55,.0,mm)*(1.-cd.a)*.2*clamp(far*1.4,0.,1.);
vec3 col=mix(gnd*(1.-shd*(.6+.4*dk)),cd.rgb,cd.a*clamp(far*1.25,0.,1.));
vec3 haze=mix(gnd,vec3(1.),.55*(1.-dk)+.12*dk);
col=mix(col,haze,exp(-rad*3.2)*.18*(1.-far*cd.a*.6));
float vg=smoothstep(.9,2.2,rad);
col=mix(col,gnd*(1.-.12*(1.-dk)),vg*.5);
col+=(h(gl_FragCoord.xy)-.5)*.014;
gl_FragColor=vec4(col,1.);}`;N();var xh=`void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/min(u_res.x,u_res.y);
p.x+=(u_mouse.x-.5)*.25*p.y;
vec3 col=u_c[0]*(.9+.3*smoothstep(1.4,0.,length(p-vec2(0.,.2))));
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
gl_FragColor=vec4(col,1.);}`;N();var vh=`${Ft}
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
float mk=smoothstep(.01,-.01,rb(lp,vec2(cw,ch)*.43,.06));
vec2 uv=(vec2(fx,fy)-.5)/.86+.5;
vec3 f=face(uv,ri*3.+ci);
f*=.78+.3*fy;
float sh=smoothstep(.08,-.04,rb(lp-vec2(.03,-.05),vec2(cw,ch)*.43,.06));
vec3 g=u_c[0]*mix(.5,1.,smoothstep(-1.6,.8,p.y));
vec3 col=g*(1.-.5*sh)+f*0.;
col=mix(col,f,mk);
float fog=smoothstep(-1.5,-.1,p.y)*.6+.4;
col=mix(g,col,clamp(fog,0.,1.));
col*=1.-.4*smoothstep(.8,1.9,length(p));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,_h=`${Ft}
vec4 card(vec2 p,float pos,float id){
float ab=abs(pos);
float sc=mix(1.,.66,smoothstep(0.,1.5,ab));
vec2 c=vec2(pos*.5*(1.-.12*smoothstep(0.,1.,ab)),0.);
vec2 hs=vec2(.26,.38)*sc;
vec2 q=p-c;
float mk=smoothstep(.006,-.006,rb(q,hs,.05*sc));
vec3 f=face(q/(hs*2.)+.5,id);
f*=1.-.32*smoothstep(0.,1.6,ab);
float sh=smoothstep(.14,-.03,rb(q-vec2(.02,-.05),hs,.05*sc))*.35;
return vec4(f,mk)+vec4(0.,0.,0.,0.)*sh+vec4(0.,0.,0.,0.);}
void main(){
vec2 p=(gl_FragCoord.xy*2.-u_res)/max(u_res.x/1.6,u_res.y);
vec3 col=mix(u_c[0]*1.03,u_c[0]*.88,smoothstep(.2,1.8,length(p*vec2(.6,1.))));
float s=u_time*.32+u_scroll+(u_mouse.x-.5)*.0;
float base=floor(s);float fe=smoothstep(.15,.85,s-base);
for(int i=0;i<5;i++){float a=4.-float(i);
float sh1=smoothstep(.2,-.05,rb(p-vec2((a-fe)*.5,-.04),vec2(.26,.38)*.7,.05));
vec4 c1=card(p,a-fe,base+a);
col*=1.-.25*sh1*step(.5,a);col=mix(col,c1.rgb,c1.a);
if(a>.5){vec4 c2=card(p,-a-fe,base-a);col=mix(col,c2.rgb,c2.a);}}
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;N();var yh=`vec3 ground(vec2 p){return mix(u_c[0]*1.03,u_c[0]*.88,
smoothstep(.0,1.6,length(p)));}`,bh=`${Ft}${yh}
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
col*=1.-.28*smoothstep(.12,-.2,rb(sp,vec2(.6,.84),.12));
vec2 q=plane(p,ax,ay,0.);
vec2 hs=vec2(.62,.88);
float mk=smoothstep(.006,-.006,rb(q,hs,.09));
vec2 uv=q/(hs*2.)+.5;
vec3 f=face(uv,floor(u_scroll)+3.);
float gl=exp(-length(uv-(u_mouse*.6+.2))*3.2);
f+=vec3(1.)*gl*.28;
f*=.85+.2*smoothstep(1.,0.,uv.y);
col=mix(col,f,mk);
vec2 c=plane(p,ax,ay,.3);
float chip=rb(c-vec2(.32,-.5),vec2(.3,.1),.1);
vec3 cc=mix(vec3(.97),pal(1.),.08);
col=mix(col,col*.78,smoothstep(.1,-.02,chip-.04)*.5);
col=mix(col,cc,smoothstep(.006,-.006,chip));
float bar=rb(c-vec2(.2,-.5),vec2(.11,.016),.016);
col=mix(col,pal(1.),smoothstep(.004,-.004,bar));
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`,Sh=`${Ft}${yh}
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
mk=smoothstep(.006,-.006,rb(q,hs,.08));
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
float shadow=smoothstep(.2,-.1,rb(p-c-sh,vec2(.5,.7),.1));
col*=1.-.3*shadow*(1.-mk0);
col=mix(col,f0,mk0);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;N();var Mh=`${Ft}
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
float edge=smoothstep(.0015,-.003,sdf);
float rim=smoothstep(.014,.0,abs(sdf+.004));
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
float fade=smoothstep(2.2,1.0,abs(p.y+p.x*.6)*.6);
col=mix(g,col,.35+.65*fade+.0*s.a);
col+=(h(gl_FragCoord.xy)-.5)*.015;
gl_FragColor=vec4(col,1.);}`;N();var wh=`float sd(vec3 p){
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
float b1=smoothstep(.3,.0,abs(sin(az*1.5+u_time*.25)))
*smoothstep(-.05,.25,y)*(1.-smoothstep(.5,.85,y));
s+=mix(vec3(1.),u_c[2],.35)*b1*2.4;
s+=vec3(1.)*smoothstep(.12,.0,abs(y+.45))*.9;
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
float cov=hit>.5?1.:smoothstep(.012,.0,md);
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
gl_FragColor=vec4(col,1.);}`;N();var Th=`const float HB=.55;
float arch(vec2 p,float w){
vec2 q=vec2(abs(p.x)+w,max(p.y,0.));
return max(length(q)-2.*w,-(p.y+HB));}
float wedge(vec2 p,vec2 o,float a,float hw,float fall){
vec2 v=p-o;vec2 d=vec2(cos(a),sin(a));
float al=dot(v,d),ac=dot(v,vec2(-d.y,d.x));
float k=abs(ac)/max(al,.001);
return smoothstep(hw+.012,hw-.012,k)*smoothstep(.0,.25,al)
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
float inside=smoothstep(px,-px,band);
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
float mote=smoothstep(.07,.0,length(fract(gp)-.5+(vec2(h(gc+7.),
h(gc+3.))-.5)*.6))*step(.7,hh)*(.5+.5*sin(T*2.+hh*40.));
col+=mix(u_c[2],u_c[4],.5)*mote*lum(lit)*1.6;
float dC=arch(pc,.085);
float core=smoothstep(px,-px,dC);
float cg=.3+.7*smoothstep(.45,-.5,pc.y);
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
*(.3+lum(col)*3.)*smoothstep(1.1,.2,abs(p.x));}
else{col+=mix(u_c[3],u_c[2],.5)*exp(-abs(p.y+HB)*120.)*.07
*smoothstep(.7,.0,abs(p.x));}
col+=u_c[0]*.3;
col+=u_c[2]*.07*exp(-length(p-vec2(.55,.25))*1.4)
+u_c[3]*.07*exp(-length(p-vec2(-.6,-.2))*1.4);
col+=u_c[2]*.05*exp(-length(p-vec2(0.,.1))*1.8);
col=1.-exp(-col*1.35);
col*=1.-.35*smoothstep(.6,1.9,length(p));
col+=(h(gl_FragCoord.xy+u_time)-.5)*.012;
gl_FragColor=vec4(max(col,0.),1.);}`;N();var Eh=`float sdStar(vec2 p){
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
gc+=mix(u_c[3],u_c[4],.5)*smoothstep(.09,.0,abs(sw))*.4*edge;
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
float fade=smoothstep(.0,.5,k)*smoothstep(1.6,.7,k)*(.35+.65*k);
vec3 lc=mix(u_c[2],u_c[3],clamp(float(i)*.2+.15,0.,1.));
hv+=lc*smoothstep(.012*k+.004,.0,sd)*fade*.9
+lc*exp(-sd*28./k)*fade*.07;}
hv*=.3+.7*smoothstep(.0,.14,-hole);
vec3 col=u_c[0]*(.75-.4*length(p));
col+=mix(u_c[2],u_c[3],.3)*exp(-max(d,0.)*5.5)*.2*step(0.,fr);
col=mix(col,hv,smoothstep(.003,-.003,hole)*step(fr,0.));
col=mix(col,gc,smoothstep(.003,-.003,d));
col+=u_c[2]*exp(-abs(d)*44.)*.16+u_c[4]*smoothstep(.005,.0,abs(d))*.5;
return col;}
vec3 dialFx(vec2 b,float T){
float rr=length(b);
float tk=abs(fract(atan(b.y,b.x)*7.639)-.5);
float dial=smoothstep(.006,.0,abs(rr-1.05));
vec3 c=u_c[3]*(dial*.16+smoothstep(.1,.0,tk)
*smoothstep(.02,.0,abs(rr-1.09))*.3);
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
dots+=smoothstep(.006,.0,dd)*(.35+.65*act);}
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
col+=mix(u_c[2],u_c[3],.4)*smoothstep(.004,.0,abs(p.y-hz))*.35
*smoothstep(1.1,.0,abs(p.x));
col+=dialFx(b,T)+motes(T)+pager(p0,T);
col=1.-exp(-col*1.05);
col=pow(col,vec3(1.04,1.08,1.14));
col+=(h(gl_FragCoord.xy+T)-.5)*.018;
gl_FragColor=vec4(col,1.);}`;var Ah={orb:mh,blob:ch,glass:lh,gallery:fh,tunnel:gh,chroma:dh,film:ph,tilt:bh,beams:xh,marquee:vh,wobble:Sh,carousel:_h,helix:Mh,sculpt:wh,glow:Th,star:Eh,plate:uh};var Gx=`void main(){vec2 uv=gl_FragCoord.xy/u_res;vec3 c=u_c[0];
for(int i=1;i<${6};i++){if(float(i)<u_n){float a=float(i)*2.1
+u_time*.15;vec2 q=vec2(.5+.4*cos(a),.5+.4*sin(a*.8));
c=mix(c,u_c[i],smoothstep(.7,.0,distance(uv,q)));}}
gl_FragColor=vec4(c,1.);}`,Vx=`void main(){vec2 uv=gl_FragCoord.xy/u_res*3.;
float t=u_time*.08;float v=vn(uv+t)*.6+vn(uv*2.-t)*.4;
gl_FragColor=vec4(ramp(v),1.);}`,Hx=`void main(){vec2 uv=gl_FragCoord.xy/u_res;
float v=uv.y*.7+vn(uv*2.+u_time*.05)*.3;
float g=h(gl_FragCoord.xy+floor(u_time*12.))-.5;
gl_FragColor=vec4(ramp(v)+g*.12,1.);}`,ZM={mesh:Gx,noise:Vx,grain:Hx,...Ah};N();N();N();N();N();var v2=["/opt/pw-browsers/chromium",re.CHROMIUM_PATH??""].filter(Boolean);N();N();N();N();N();N();var Ph=`#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`,Xx=`#version 300 es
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
`,Yx=`
void main(){vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y/u_scale;
vec3 c=shade(p);
c+=(hs(gl_FragCoord.xy)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
`,pl=n=>Xx+n+Yx;function Lh(n,e,t){let i=n.createShader(e);if(!i)throw new Error("no shader object");if(n.shaderSource(i,t),n.compileShader(i),!n.getShaderParameter(i,n.COMPILE_STATUS))throw new Error(`shader failed: ${n.getShaderInfoLog(i)??""}`);return i}function $x(n,e){let t=n.createProgram();if(!t)throw new Error("no program object");if(n.attachShader(t,Lh(n,n.VERTEX_SHADER,Ph)),n.attachShader(t,Lh(n,n.FRAGMENT_SHADER,pl(e.body))),n.linkProgram(t),!n.getProgramParameter(t,n.LINK_STATUS))throw new Error(`link failed: ${n.getProgramInfoLog(t)??""}`);return t}function Jx(n){let e=Array.from({length:5},(i,r)=>String(n[`colour${r}`])),t=new Float32Array(15);return Nr(e).forEach((i,r)=>t.set(i,r*3)),t}var Dh=(n,e)=>n*e/12*Math.PI*2;function Br(n,e){let t=$x(n,e);n.useProgram(t),n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),n.STATIC_DRAW);let i=n.getAttribLocation(t,"p");n.enableVertexAttribArray(i),n.vertexAttribPointer(i,2,n.FLOAT,!1,0,0);let r=s=>n.getUniformLocation(t,s);return{draw(s,o){let a=n.canvas;n.viewport(0,0,a.width,a.height),n.uniform3fv(r("u_c"),Jx(o)),n.uniform2f(r("u_res"),a.width,a.height),n.uniform1f(r("u_a"),Dh(s,Number(o.speed))),n.uniform1f(r("u_scale"),Number(o.scale)),n.uniform1f(r("u_i"),Number(o.intensity)),n.uniform1f(r("u_x"),Number(o[e.extra.key])),n.drawArrays(n.TRIANGLE_STRIP,0,4)}}}N();N();N();var gl="#10151c",Zx="#232b36",Nh="#2b3fff",Uh="#7d8cff",Fh="#f7c948",xl="#f4f6f8",gt=[gl,Nh,Uh,Fh,xl],Ot=[gl,"#3a2f6b","#d9822b",Fh,xl],rt=[gl,Zx,Nh,Uh,xl];var Oh=[{id:"dawn-sky",name:"Dawn sky",family:"sky",about:"Soft clouds drifting over a sunrise gradient.",colours:Ot,stillAt:3,extra:{key:"cloud",label:"Cloud cover",min:0,max:1,step:.05,default:.6},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(pow(1.-clamp(y,0.,1.),1.5)*.9);
float cl=fl(vec2(p.x*1.3,p.y*3.),vec2(1.3,0.));
cl=smoothstep(.62-u_x*.25,.85,cl)*(1.-y*.6);
c=mix(c,u_c[4],cl*.55*u_i);
float g=exp(-length(p-vec2(.45,-.55))*2.2);
return c+u_c[3]*g*.5*u_i;}`},{id:"stellar-sky",name:"Stellar sky",family:"sky",about:"Twinkling stars across a night band of gas.",colours:rt,stillAt:2,extra:{key:"density",label:"Star density",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.12*(p.y*.5+.5));
vec2 g=p*(10.+u_x*10.);vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);vec2 o2=(vec2(hs(id+3.1),hs(id+7.7))-.5)*.6;
float tw=.5+.5*sin(u_a*floor(1.+r*3.)+r*TAU);
float s=smoothstep(.1,.0,length(f-o2))*step(.8,r)*(.35+.65*tw);
vec2 q=rot(.5)*p;
float band=exp(-q.y*q.y*2.5)*fbm(q*3.+lp(.4));
c+=ramp(.7)*band*.6*u_i;
return c+u_c[4]*s*u_i;}`},{id:"mist-horizon",name:"Mist horizon",family:"sky",about:"Layered ridges fading into morning mist.",colours:gt,stillAt:4,extra:{key:"mist",label:"Mist",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.82-.2*(p.y*.5+.5));
c=mix(c,u_c[3],exp(-length(p-vec2(.3,.1))*2.)*.5*u_i);
for(int i=0;i<5;i++){float f=float(i);
float h=.3-f*.2+.2*(vn(vec2(p.x*(1.2+f*.5)+f*9.,f*3.7)+lp(.5))-.5);
vec3 lc=mix(ramp(.55),u_c[0],f/4.);
float m=smoothstep(h+.012,h-.012,p.y);
c=mix(c,lc,m);
c=mix(c,u_c[4],exp(-abs(p.y-h)*5.)*.3*u_x*u_i*(1.-m*.6));}
return c;}`},{id:"arc-horizon",name:"Arc horizon",family:"sky",about:"A glowing planetary arc over a gridded plain.",colours:rt,stillAt:3,extra:{key:"grid",label:"Grid lines",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
float d=length(p-vec2(0.,-1.6));
float R=1.55+.03*sin(u_a);
c+=u_c[2]*exp(-abs(d-R)*9.)*.9*u_i;
c+=u_c[3]*smoothstep(.015,.0,abs(d-R))*.8;
c=mix(c,u_c[0],smoothstep(R,R-.02,d)*.92);
float hz=-.3;
if(p.y<hz){float z=1./(hz-p.y);
float gz=abs(fract(z*.9+u_a/TAU)-.5);
float gx=abs(fract(p.x*z*.5*u_x*.5+.5)-.5);
float ln=smoothstep(.06,.0,min(gz*.5,gx*(.55/z+.15)));
c=mix(u_c[0],u_c[1],.4)+u_c[2]*ln*exp(-z*.25)*u_i;}
return c;}`}];N();var Bh=[{id:"curtain-aurora",name:"Curtain aurora",family:"aurora",about:"Three rippling curtains of light over a dark sky.",colours:rt,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.2,max:2,step:.1,default:1},body:`vec3 shade(vec2 p){vec3 c=ramp(.05+.06*(p.y*.5+.5));
for(int i=0;i<3;i++){float f=float(i);
float w=(vn(vec2(p.x*1.1+f*4.,f)+lp(.55))-.5)*.9*u_x;
float yb=-.25+f*.18+w;
float a=smoothstep(yb-.03,yb,p.y)*exp(-(p.y-yb)*2.6);
float ray=.5+.5*vn(vec2(p.x*22.+f*9.,lp(.8).x*.5));
c+=ramp(.45+.2*f+.15*p.y)*a*ray*.75*u_i;}
return c;}`},{id:"veil-aurora",name:"Veil aurora",family:"aurora",about:"Six layers of thin glowing veil, deep and volumetric.",colours:gt,stillAt:5,extra:{key:"depth",label:"Depth",min:.5,max:1.5,step:.05,default:1},body:`vec3 shade(vec2 p){vec3 acc=vec3(0.);
for(int k=0;k<6;k++){float z=float(k);
vec2 q=p*(1.+.12*z*u_x)+vec2(z*.17,0.);
float ph=q.x*1.3+z*1.1+1.6*vn(vec2(q.x*.9,z)+lp(.5));
float yy=q.y-.28*sin(ph)-.12*(z-2.5);
float ray=.4+.6*vn(vec2(q.x*14.+z*5.,lp(.9).y*.5+yy*1.5));
float b=(smoothstep(-.04,0.,yy)*exp(-max(yy,0.)*2.4)
+.3*exp(-abs(yy)*8.))*ray;
acc+=ramp(.3+z*.11)*b/(1.+z*.3);}
return u_c[0]+acc*.5*u_i;}`},{id:"dome-aurora",name:"Dome aurora",family:"aurora",about:"Rays and rings arching over the pole like a dome.",colours:rt,stillAt:4,extra:{key:"rays",label:"Ray count",min:4,max:20,step:1,default:10},body:`vec3 shade(vec2 p){vec2 q=p-vec2(0.,-.9);
float r=length(q);float a=atan(q.x,q.y);
float P=floor(u_x+.5)*4.;
float rays=smoothstep(.3,.9,vp(vec2(a/TAU*P,r*2.)+lp(.6)*vec2(0.,1.),P));
float ring=.5+.5*sin(r*9.-u_a*2.+rays*3.);
float m=smoothstep(.15,.5,r)*smoothstep(1.8,1.1,r);
vec3 c=ramp(.06+.08*r);
c+=ramp(.4+.5*rays)*m*(.25+.75*ring)*(.25+rays)*1.2*u_i;
c+=u_c[4]*smoothstep(.03,.0,abs(r-1.1-.04*sin(u_a)))*.5*u_i;
return c;}`},{id:"barcode-curtain",name:"Barcode curtain",family:"aurora",about:"Vertical bars of light rising and falling in waves.",colours:gt,stillAt:2,extra:{key:"bars",label:"Bar count",min:8,max:40,step:1,default:20},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
float g=p.x*u_x*.5;float id=floor(g);float f=fract(g);
float ph=hs(vec2(id,1.))*TAU;
float h=.55+.4*sin(u_a+ph)*sin(u_a*2.+id*.7);
float bar=smoothstep(.5,.4,abs(f-.5));
float top=smoothstep(h,h-.02,p.y+.9-.9);
float y=p.y*.5+.5;
float body2=smoothstep(h+.02,h-.4,y);
c+=ramp(.2+.7*y+hs(vec2(id,2.))*.2)*bar*body2*u_i;
c+=u_c[4]*bar*smoothstep(.03,.0,abs(y-h))*.8*u_i;
return c*(1.-.25*top*0.);}`}];N();var kh=[{id:"caustic-lagoon",name:"Caustic lagoon",family:"water",about:"Sunlit caustic nets on a shallow lagoon floor.",colours:gt,stillAt:3,extra:{key:"warp",label:"Warp",min:.3,max:1.2,step:.05,default:.7},body:`vec3 shade(vec2 p){vec2 q=p*2.6;float v=0.;
for(int i=0;i<3;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.3+u_a*f+f),cos(q.x*1.1-u_a*f+f*2.));
v+=.34*(1.-abs(sin(q.x+q.y*.6)*cos(q.y*.9-q.x*.4)));}
float cs=pow(v,5.);
vec3 c=ramp(.12+.25*(p.y*.5+.5));
return c+u_c[4]*cs*.9*u_i+u_c[2]*cs*.25;}`},{id:"depth-lagoon",name:"Depth lagoon",family:"water",about:"Light shafts falling into deep water, marine snow.",colours:rt,stillAt:4,extra:{key:"shafts",label:"Shafts",min:2,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.5*y*y+.04);
float x=p.x+p.y*.4;
float sh=smoothstep(.4,.95,vn(vec2(x*u_x,lp(.7).x)));
c+=ramp(.85)*sh*smoothstep(-.7,1.,p.y)*.75*u_i;
vec2 g=p*14.+vec2(0.,u_a/TAU*14.);
vec2 id=floor(g);id.y=mod(id.y,14.);float r=hs(id);
float d=length(fract(g)-.5-(vec2(hs(id+1.),hs(id+2.))-.5)*.5);
c+=u_c[4]*smoothstep(.07,.0,d)*step(.85,r)*.8*u_i;
return c;}`},{id:"wave-tank",name:"Wave tank",family:"water",about:"Two sources of ripples crossing in an interference net.",colours:gt,stillAt:2,extra:{key:"gap",label:"Source gap",min:.1,max:.8,step:.05,default:.4},body:`vec3 shade(vec2 p){
float d1=length(p-vec2(-u_x,-1.1)),d2=length(p-vec2(u_x,-1.1));
float v=sin(d1*14.-u_a*3.)+sin(d2*14.-u_a*3.);
float k=abs(v)*.5;
vec3 c=ramp(.1+.75*pow(k,1.4)*u_i);
c+=u_c[4]*smoothstep(.9,1.,k)*.35*u_i;
return c*(1.-.35*smoothstep(0.,1.6,length(p)));}`},{id:"ribbon-wave",name:"Ribbon wave",family:"water",about:"Glowing sine ribbons weaving through one another.",colours:Ot,stillAt:3,extra:{key:"ribbons",label:"Width",min:.02,max:.12,step:.01,default:.05},body:`vec3 shade(vec2 p){vec3 c=ramp(.04);
for(int i=0;i<6;i++){float f=float(i);
float y=.4*sin(p.x*(1.1+.22*f)+u_a*(1.+mod(f,3.))+f*1.7)
+.12*sin(p.x*3.+u_a*2.+f);
float d=abs(p.y-y*(.6+.1*f)-(f-2.5)*.1);
float m=smoothstep(u_x,0.,d)+.3*exp(-d*14.);
c+=ramp(.25+f*.13)*m*.55*u_i;}
return c;}`}];N();var zh=`vec3 lit(vec2 p,float k){
float e=.012;
float hx=hgt(p+vec2(e,0.))-hgt(p-vec2(e,0.));
float hy=hgt(p+vec2(0.,e))-hgt(p-vec2(0.,e));
vec3 n=normalize(vec3(-hx*k,-hy*k,2.*e));
vec3 l=normalize(vec3(cos(u_a)*.5,.6,.7));
float d=clamp(dot(n,l),0.,1.);
float s=pow(clamp(dot(reflect(-l,n),vec3(0.,0.,1.)),0.,1.),18.);
return vec3(d,s,hgt(p));}
`,Gh=[{id:"satin-silk",name:"Satin silk",family:"fabric",about:"Smooth satin drifting in long, lit folds.",colours:rt,stillAt:3,extra:{key:"fold",label:"Fold depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.7+lp(.4)),
vn(p*.7+4.+lp(.4)))*2.-1.;p+=w*1.3;
return .5+.5*sin(p.x*1.7+p.y*.8+w.x*2.);}
${zh}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.3);
vec3 c=ramp(.15+.6*r.x*r.z+.2*r.z);
return c*(.5+.7*r.x)+u_c[4]*r.y*.7*u_i;}`},{id:"folded-silk",name:"Folded silk",family:"fabric",about:"Crisp creases in a warm, folded sheet.",colours:Ot,stillAt:3,extra:{key:"creases",label:"Crease depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.8+lp(.4)),
vn(p*.8+7.+lp(.4)))*2.-1.;p+=w*1.4;
return 1.-abs(sin(p.x*1.5+p.y*.9+w.y*2.));}
${zh}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.25);
vec3 c=ramp(.1+.6*r.x+.15*r.z);
return c*(.55+.6*r.x)+u_c[4]*r.y*.5*u_i;}`},{id:"shell-nacre",name:"Shell nacre",family:"fabric",about:"Pearly thin-film shimmer, like the inside of a shell.",colours:gt,stillAt:4,extra:{key:"shimmer",label:"Shimmer",min:.5,max:4,step:.1,default:2},body:`vec3 shade(vec2 p){
float t=fbm(p*.9+lp(.4))*2.2+p.x*.3;
float film=.5+.5*sin(t*u_x*2.+u_a);
float sheen=.5+.5*sin(p.x*7.+t*5.+p.y*3.);
vec3 c=mix(u_c[4],ramp(film),.55*u_i);
c=mix(c,u_c[2],sheen*.18);
return mix(u_c[0],c,.35+.65*smoothstep(-1.2,.6,p.y+t*.3));}`},{id:"brushed-disc",name:"Brushed disc",family:"fabric",about:"A turning disc of brushed metal with a conic glint.",colours:rt,stillAt:2,extra:{key:"brush",label:"Brush fineness",min:40,max:200,step:5,default:110},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float gr=vn(vec2(r*u_x,3.))*.5+vn(vec2(r*u_x*2.7,9.))*.5;
float sp=pow(.5+.5*cos(2.*(a-u_a)),5.);
float sp2=pow(.5+.5*cos(2.*(a+u_a*2.)+1.),9.);
vec3 c=ramp(.2+.25*gr+.55*sp*u_i);
c+=u_c[4]*sp2*.35*(gr+.3)*u_i;
float disc=smoothstep(.92,.9,r)*smoothstep(.12,.14,r);
float rim=smoothstep(.02,.0,abs(r-.9));
vec3 bg=u_c[0]*(1.-.5*r*.5);
return mix(bg,c,disc)+u_c[4]*rim*.4;}`}];N();var Vh=[{id:"spiral-vortex",name:"Spiral vortex",family:"vortex",about:"Spiral arms winding into a bright centre.",colours:gt,stillAt:2,extra:{key:"arms",label:"Arms",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float sw=a*u_x+log(r+.04)*3.5-u_a*2.;
sw+=(fbm(p*2.+lp(.3))-.5)*1.4;
float v=.5+.5*sin(sw);
vec3 c=ramp(.12+.6*v*smoothstep(1.8,.1,r));
c+=u_c[3]*exp(-r*5.)*.9*u_i;
return c*(1.-.4*smoothstep(.8,2.,r));}`},{id:"bloom-vortex",name:"Bloom vortex",family:"vortex",about:"Petals that twist open and closed around the centre.",colours:Ot,stillAt:3,extra:{key:"petals",label:"Petals",min:3,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float r=length(p);
vec2 q=rot(2.4*exp(-r*1.4)*sin(u_a)+u_a)*p;
float a=atan(q.y,q.x);
float pet=pow(abs(cos(a*u_x*.5)),2.)*(.6+.4*sin(r*7.-u_a*2.));
float m=smoothstep(1.3,.1,r);
vec3 c=ramp(.1+.8*pet*m*u_i);
c+=u_c[3]*exp(-r*7.)*.8*u_i;
return c;}`},{id:"kelvin-shear",name:"Kelvin shear",family:"vortex",about:"Two fluid streams sliding past, rolling into billows.",colours:rt,stillAt:3,extra:{key:"billow",label:"Billow",min:.5,max:3,step:.1,default:1.5},body:`vec3 shade(vec2 p){float per=1.5;
float cx=(fract(p.x/per+.5+u_a/TAU)-.5)*per;
vec2 d=vec2(cx,p.y);
float ang=2.8*exp(-dot(d,d)*10.);
vec2 e=rot(ang)*d;
float bands=.5+.5*sin(e.y*u_x*9.+fbm(p*2.+lp(.3))*1.5);
float side=smoothstep(-.3,.3,p.y);
vec3 c=ramp(.08+.8*bands*u_i*(.75+.25*side));
c+=u_c[4]*smoothstep(.05,.0,abs(e.y-.0))*.35;
return c*(1.-.5*smoothstep(.6,1.4,abs(p.y)));}`},{id:"hyperdrive-tunnel",name:"Hyperdrive tunnel",family:"vortex",about:"Streaks rushing down a tunnel towards the viewer.",colours:rt,stillAt:2,extra:{key:"streaks",label:"Streaks",min:6,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float z=1./(r+.08);float w=u_a/TAU;float P=floor(u_x+.5);
vec2 q=vec2(a/TAU*P,z*.7);
float st=mix(vp(q-vec2(0.,2.1)*w,P),vp(q-vec2(0.,2.1)*(w-1.),P),w);
st=pow(st,3.);
float ring=smoothstep(.1,.0,abs(fract(z*.9+w)-.5)-.4);
vec3 c=ramp(.05+.8*st*exp(-r*.6)*u_i);
c+=u_c[2]*ring*.3*exp(-r);
c+=u_c[4]*exp(-r*6.)*.8;
return c;}`}];N();var Hh=[{id:"searchlight-sweep",name:"Searchlight sweep",family:"light",about:"A lamp low in the corner sweeping a cone across hazy air.",colours:rt,stillAt:3,extra:{key:"spread",label:"Beam width",min:.05,max:.4,step:.01,default:.3},body:`vec3 shade(vec2 p){vec3 c=ramp(.04+.06*(p.y*.5+.5));
vec2 s=p-vec2(-1.3,-.9);float a=atan(s.y,s.x);float r=length(s);
float aim=.55+.45*sin(u_a);
float cone=smoothstep(u_x,0.,abs(a-aim))*exp(-r*.45);
float haze=fbm(p*2.+lp(.5));
c+=ramp(.55+.4*cone)*cone*(.4+.9*haze)*u_i;
c+=u_c[4]*smoothstep(.03,.0,abs(a-aim))*exp(-r*.8)*.5*u_i;
c+=u_c[3]*exp(-r*6.)*.9*u_i;
return c;}`},{id:"louver-laser",name:"Louver laser",family:"light",about:"A laser sweeping across rows of slatted louvers.",colours:rt,stillAt:2,extra:{key:"slats",label:"Slats",min:6,max:20,step:1,default:11},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float slat=smoothstep(.0,.15,f)*smoothstep(1.,.85,f);
float ph=hs(vec2(id,4.))*TAU;
float beam=pow(.5+.5*sin(p.x*3.-u_a+ph),8.);
vec3 c=mix(u_c[0],u_c[1],.3)*(.4+.6*slat);
c+=ramp(.4+.5*beam)*beam*slat*1.3*u_i;
c+=u_c[4]*pow(beam,3.)*slat*.5*u_i;
return c;}`},{id:"solar-flare",name:"Solar flare",family:"light",about:"A corona with rays that breathe in and out.",colours:Ot,stillAt:2,extra:{key:"rays",label:"Rays",min:3,max:14,step:1,default:7},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float P=floor(u_x+.5)*4.;
float rays=pow(vp(vec2(a/TAU*P,0.)+lp(1.4)*vec2(0.,1.)+vec2(0.,5.),P),2.5);
float cor=exp(-r*(2.4-rays*.8))*(1.+.15*sin(u_a*2.));
vec3 c=ramp(.05+.9*cor*u_i);
c+=u_c[3]*rays*exp(-r*1.4)*.5*u_i;
float core=smoothstep(.34+.02*sin(u_a),.3,r);
return mix(c,u_c[4],core*.95);}`},{id:"ember-plume",name:"Ember plume",family:"light",about:"A plume of heat rising and curling into the dark.",colours:Ot,stillAt:3,extra:{key:"height",label:"Plume height",min:.5,max:2,step:.05,default:1.2},body:`vec3 shade(vec2 p){vec2 q=vec2(p.x*1.5,(p.y+1.)*.9/u_x);
float n=fl(q*1.8,vec2(0.,1.8));
float w=exp(-p.x*p.x*(2.+(p.y+1.)*2.5));
float f=n*w*smoothstep(-1.1,-.6,p.y)*(1.3-(p.y+1.)*.35/u_x);
vec3 c=ramp(f*1.5*u_i);
c+=u_c[3]*exp(-length(p-vec2(0.,-1.))*2.)*.3*u_i;
return c;}`}];N();var Wh=[{id:"topo-contours",name:"Topo contours",family:"pattern",about:"Map contour lines on a slowly breathing landscape.",colours:gt,stillAt:3,extra:{key:"lines",label:"Line count",min:5,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float h=fbm(p*1.5+lp(.5));
float f=abs(fract(h*u_x)-.5);
float ln=smoothstep(.06,.02,f);
vec3 c=ramp(.05+.55*h);
return mix(c,u_c[4],ln*.85*u_i);}`},{id:"rosette-halftone",name:"Rosette halftone",family:"pattern",about:"Three print screens at three angles, overlapping.",colours:rt,stillAt:3,extra:{key:"dots",label:"Dot size",min:4,max:24,step:1,default:10},body:`float scr(vec2 p,float ang,float v){
vec2 g=rot(ang)*p*u_x*.5;float d=length(fract(g)-.5);
return smoothstep(.5*sqrt(v)+.04,.5*sqrt(v)-.04,d)*step(.02,v);}
vec3 shade(vec2 p){vec3 c=u_c[4];
float a=fbm(p*1.3+lp(.4));
float b=fbm(p*1.3+5.+lp(.4));
float k=fbm(p*1.3+11.-lp(.4));
c=mix(c,u_c[2],scr(p,.26,a*u_i)*.9);
c=mix(c,u_c[3],scr(p,.79,b*u_i)*.9)*(1.-.0);
c*=mix(vec3(1.),u_c[1]*1.6,scr(p,1.31,k*u_i)*.8);
return clamp(c,0.,1.);}`},{id:"chladni-plate",name:"Chladni plate",family:"pattern",about:"Sand lines on a vibrating plate, mode by mode.",colours:rt,stillAt:2,extra:{key:"mode",label:"Mode",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float n=u_x,m=u_x+2.;
float k=3.14159*.9;
float v=cos(n*k*p.x)*cos(m*k*p.y)
-cos(m*k*p.x)*cos(n*k*p.y)*cos(u_a)
+.5*sin(n*k*p.y)*sin(m*k*p.x)*sin(u_a);
float sand=smoothstep(.2,.0,abs(v));
vec3 c=ramp(.1+.2*(.5+.5*v));
c+=u_c[4]*sand*.9*u_i;
c*=smoothstep(1.75,1.2,length(p*vec2(.7,1.)));
return c;}`},{id:"lissajous-scope",name:"Lissajous scope",family:"pattern",about:"A phosphor trace tracing looping figures on a scope.",colours:rt,stillAt:2,extra:{key:"ratio",label:"Frequency ratio",min:2,max:7,step:1,default:3},body:`vec3 shade(vec2 p){float g=0.;vec2 a=vec2(0.);vec2 b=a;
for(int i=0;i<121;i++){float f=float(i)/120.;float t=f*TAU;
b=vec2(sin(u_x*t+u_a),sin((u_x+1.)*t))*vec2(1.1,.7);
if(i>0){vec2 pa=p-a,ba=b-a;
float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);float d=length(pa-ba*h);
float br=.2+.8*fract(f-u_a/TAU);
g=max(g,(exp(-d*d*1500.)+.08*exp(-d*9.))*br);}
a=b;}
vec3 c=u_c[0];
vec2 gr=abs(fract(p*3.)-.5);
c+=u_c[1]*.25*smoothstep(.02,.0,min(gr.x,gr.y));
g=clamp(g,0.,1.6);
return c+ramp(.45+.4*g)*g*u_i;}`}];N();var qh=[{id:"crystal-hopper",name:"Crystal hopper",family:"solid",about:"Stepped, iridescent terraces of a hopper crystal.",colours:Ot,stillAt:3,extra:{key:"steps",label:"Steps",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){p=rot(.2*sin(u_a))*p;
float d=max(abs(p.x),abs(p.y*1.1));
float s=d*u_x*.7;float id=floor(s);float f=fract(s);
vec2 dir=abs(p.x)>abs(p.y*1.1)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
float bevel=mix(.45,1.,smoothstep(0.,.35,f))*(.7+.3*dot(dir,vec2(-.7,.7)));
vec3 c=ramp(fract(id*.19+.15*sin(u_a+id)+.1));
return c*bevel*(.6+.4*u_i)+u_c[4]*smoothstep(.06,.0,f)*.4;}`},{id:"origami-fold",name:"Origami fold",family:"solid",about:"Mirror-folded facets turning like folded paper.",colours:gt,stillAt:3,extra:{key:"folds",label:"Folds",min:2,max:6,step:1,default:4},body:`vec3 shade(vec2 p){vec2 q=p*1.2;float k=0.;
for(int i=0;i<6;i++){if(float(i)>=u_x)break;
q=abs(q)-vec2(.42,.24);
q=rot(.62+.3*sin(u_a+float(i)))*q;k+=1.;}
vec2 g=q*1.5;vec2 id=floor(g);vec2 f=fract(g);
float v=hs(id+k*7.);
vec3 c=ramp(.1+.8*v);
float lit=.55+.45*dot(normalize(f-.5+1e-3),vec2(-.7,.7));
float edge=smoothstep(.05,.0,min(min(f.x,f.y),min(1.-f.x,1.-f.y)));
c*=(.6+.5*lit*u_i);
return mix(c,u_c[0],edge*.8);}`},{id:"fresnel-lens",name:"Fresnel lens",family:"solid",about:"Concentric lens facets bending a moving field.",colours:rt,stillAt:3,extra:{key:"rings",label:"Rings",min:4,max:20,step:1,default:9},body:`vec3 shade(vec2 p){float r=length(p);
float f=fract(r*u_x*.7);
vec2 q=p+normalize(p+1e-4)*(f-.5)*.45*u_i;
float b=fbm(q*1.6+lp(.5));
vec3 c=ramp(.1+.8*b);
c*=.75+.25*f;
c=mix(c,u_c[0],smoothstep(.03,.0,f)*.7);
return c*smoothstep(1.9,1.3,r);}`},{id:"frost-glaze",name:"Frost glaze",family:"solid",about:"Horizontal frosted glass strips over a soft light.",colours:gt,stillAt:3,extra:{key:"strips",label:"Strips",min:4,max:16,step:1,default:8},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float off=(hs(vec2(id,2.))-.5)*3.;
vec2 q=vec2(p.x*.8+off,p.y*.9+(f-.5)*.5);
float n=fbm(q+lp(.4));
vec3 c=ramp(clamp((n-.25)*1.7,0.,1.));
float gl=smoothstep(0.,.2,f)*smoothstep(1.,.8,f);
c=mix(c,u_c[4],(1.-gl)*.4*u_i);
c+=u_c[4]*smoothstep(.04,.0,f)*.35;
c*=.75+.25*gl;
c+=(hs(floor(p*160.))-.5)*.07;
return c*(1.-.35*smoothstep(.8,1.8,length(p)));}`}];N();var Xh=[{id:"mercury-pool",name:"Mercury pool",family:"water",about:"A slow pool of liquid metal, lit from above.",colours:rt,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.5,max:2.5,step:.1,default:1.4},body:`float mh(vec2 q,vec2 w){return fbm(q*u_x+w);}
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
return c*(1.-.35*smoothstep(.9,2.,length(p)));}`},{id:"oil-film",name:"Oil film",family:"water",about:"A thin film of oil, its colours sliding as it thins.",colours:gt,stillAt:4,extra:{key:"bands",label:"Bands",min:1,max:5,step:.25,default:2.5},body:`vec3 shade(vec2 p){vec2 w=vec2(fbm(p*1.5+lp(.35)),
fbm(p*1.5+vec2(3.1,7.7)-lp(.35)));
float th=fbm(p*1.1+(w-.5)*2.+lp(.2))*u_x;
float t=u_a*2.;
float a=.5+.5*sin(TAU*th+t),b=.5+.5*sin(TAU*th+t+2.1);
float d=.5+.5*sin(TAU*th+t+4.2);
vec3 c=vec3(ramp(a).r,ramp(b).g,ramp(d).b);
c=mix(ramp(.1+.3*th/u_x),c,.35+.65*u_i*.66);
float rim=smoothstep(.1,.0,abs(fract(th)-.5)-.44);
return c+u_c[4]*rim*.18*u_i;}`},{id:"lava-lamp",name:"Lava lamp",family:"water",about:"Soft blobs that merge, part and rise in a lit column.",colours:Ot,stillAt:5,extra:{key:"size",label:"Blob size",min:.5,max:1.6,step:.05,default:1},body:`vec3 shade(vec2 p){float f=0.;
for(int i=0;i<6;i++){float k=float(i);
vec2 b=vec2(sin(u_a*(1.+mod(k,2.))+k*1.9)*.55,
sin(u_a*(1.+mod(k+1.,3.))+k*2.7)*.85);
float d=dot(p-b,p-b);float s=u_x*(.09+.035*mod(k,3.));
f+=s/(d+.012);}
float m=smoothstep(.9,1.25,f);
float glow=smoothstep(.2,.9,f);
vec3 c=ramp(.06+.18*(.5+.5*p.y)+.2*glow);
c=mix(c,ramp(.55+.35*smoothstep(1.2,3.,f)),m*u_i);
c+=u_c[4]*smoothstep(1.3,1.0,f)*m*.25;
return c*(1.-.4*smoothstep(1.,1.8,abs(p.x)));}`},{id:"ink-marble",name:"Ink marble",family:"water",about:"Ink folded through water into veined marbling.",colours:gt,stillAt:6,extra:{key:"fold",label:"Fold",min:.2,max:1.2,step:.05,default:.6},body:`vec3 shade(vec2 p){vec2 q=p*2.1;
for(int i=0;i<4;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.7+u_a*f+f),cos(q.x*1.5-u_a*f+f*2.));}
float v=.5+.5*sin(q.x*2.6+q.y*1.7+fbm(q*.6)*2.);
vec3 c=ramp(.1+.75*smoothstep(.15,.85,v)*u_i);
float vein=smoothstep(.07,.0,abs(v-.5));
c+=u_c[4]*vein*.4*u_i+u_c[3]*vein*.1;
return c*(1.-.35*smoothstep(.8,2.,length(p)));}`}];var Xi=[...Oh,...Bh,...kh,...Gh,...Vh,...Hh,...Wh,...qh,...Xh],Yi=n=>{let e=Xi.find(t=>t.id===n);if(!e)throw new Error(`no such shader: ${n}`);return e};N();var Kx=/^#[0-9a-f]{6}$/i;function $i(n){let e=typeof n=="string"?Yi(n):n,t=[...e.colours.map((i,r)=>({kind:"colour",key:`colour${r}`,default:i,exported:!0})),{kind:"range",key:"speed",min:0,max:2,step:.25,default:1,exported:!0},{kind:"range",key:"scale",min:.5,max:2,step:.05,default:1,exported:!0},{kind:"range",key:"intensity",min:0,max:1.5,step:.05,default:1,exported:!0},{kind:"range",key:e.extra.key,min:e.extra.min,max:e.extra.max,step:e.extra.step,default:e.extra.default,exported:!0},{kind:"range",key:"maxDpr",min:1,max:2,step:.25,default:1.5,exported:!0},{kind:"toggle",key:"budget",default:!0,exported:!0},{kind:"toggle",key:"paused",default:!1,exported:!1},{kind:"range",key:"time",min:0,max:120,step:.5,default:0,exported:!1}];return{id:e.id,controls:t}}function Ji(n){return Object.fromEntries(n.controls.map(e=>[e.key,e.default]))}function jx(n,e){let t=()=>new Error(`bad value for ${n.key}`);switch(n.kind){case"colour":if(typeof e!="string"||!Kx.test(e))throw t();return e.toLowerCase();case"range":if(typeof e!="number"||!Number.isFinite(e))throw t();return Math.min(n.max,Math.max(n.min,e));case"toggle":if(typeof e!="boolean")throw t();return e}}function Zi(n,e){if(typeof e!="object"||e===null||Array.isArray(e))throw new Error("settings must be an object");let t=Ji(n),i=new Map(n.controls.map(r=>[r.key,r]));for(let[r,s]of Object.entries(e)){let o=i.get(r);if(!o)throw new Error(`unknown setting: ${r}`);t[r]=jx(o,s)}return t}function Qx(n,e){let t=Math.min(e,globalThis.devicePixelRatio||1),i=Math.max(1,Math.round(n.clientWidth*t)),r=Math.max(1,Math.round(n.clientHeight*t));n.width!==i&&(n.width=i),n.height!==r&&(n.height=r)}function Oo(n,e,t={}){let i=Yi(e),r=$i(i),s=Zi(r,t.settings??Ji(r)),o=n.getContext("webgl2",{preserveDrawingBuffer:!0}),a={...Fr(globalThis,o!==null),...t.hints,webgl:o!==null&&t.hints?.webgl!==!1},l=Ur(a),c={mode:"shader",reason:l.reason,frames:0},u=0,m=!1,h=new fi(t.budget),g=()=>{n.style.background=qi(i.colours),c.mode="gradient"};if(!o||l.reason==="no-webgl")return g(),{get mode(){return c.mode},get reason(){return c.reason},frames:0,update:()=>{},stop:()=>{}};let x=Br(o,i),y=E=>{Qx(n,Number(s.maxDpr)),x.draw(E,s),c.frames++},d=()=>{y(i.stillAt),c.mode="still"},f=E=>{if(!m){if(s.paused?y(Number(s.time)):y(E/1e3),s.budget&&h.frame(E)==="tripped"){c.reason="slow",d();return}u=requestAnimationFrame(f)}},S=()=>{let E=document.visibilityState==="hidden";h.setHidden(E),cancelAnimationFrame(u),!E&&c.mode==="shader"&&!m&&(u=requestAnimationFrame(f))};return l.mode==="static"?d():(document.addEventListener("visibilitychange",S),u=requestAnimationFrame(f)),{get mode(){return c.mode},get reason(){return c.reason},get frames(){return c.frames},update(E){s=Zi(r,E),c.mode==="still"&&d()},stop(){m=!0,cancelAnimationFrame(u),document.removeEventListener("visibilitychange",S)}}}N();N();N();N();var ff=Xo(lf(),1);var _v=Xo(Tl(),1);N();N();N();N();var zo=(n,e,t={})=>({type:"string",default:n,description:e,...t}),di=(n,e,t,i)=>({type:"number",default:n,minimum:e,maximum:t,description:i});var pf=(n,e,t)=>({type:"string",default:n,enum:e,description:t}),El=n=>({type:"object",properties:n,additionalProperties:!1}),df="^#[0-9a-fA-F]{6}$",mf="@payroll/marketing-shader-library",yv=[...new Set(Xi.map(n=>n.family))],bv=n=>{let e=Xi.filter(t=>t.family===n).map(t=>t.id);return{id:`shader-${n}`,package:mf,family:"shaders",kind:"mount",mount:"marketingMountShader",what:`A full-frame WebGL2 ${n} shader: ${e.join(", ")}.`,props:El({shader:pf(e[0]??"",e,`Which ${n} shader`),speed:di(1,0,4,"Animation speed"),scale:di(1,.25,4,"Pattern scale"),intensity:di(1,0,2,"Brightness of the effect"),maxDpr:di(1.5,1,3,"Ceiling on device pixels per CSS pixel"),colour1:zo("#3a2f6b","Second palette colour",{pattern:df}),colour2:zo("#d9822b","Third palette colour",{pattern:df})}),budget:{gzipBytes:31e3,frameMs:8},reducedMotion:"One still frame (the shader's own still time).",rtl:{supported:!0,how:"No text; the picture is direction free."},fallback:"A CSS gradient or SVG still of the same palette in the box.",needs:["none"]}},Sv=[...yv.map(bv),{id:"scene-variables",package:mf,family:"shaders",kind:"mount",mount:"createSceneVariables",what:"Named number, colour and switch variables with variants that drive any shader from a page control, a clock or audio.",props:El({variant:zo("","Name of the variant to start on"),variables:{type:"array",minItems:1,maxItems:16,description:"The variable list",default:[{name:"glow",kind:"number",min:0,max:1.5,default:.8}],items:El({name:zo("glow","Variable name"),kind:pf("number",["number","colour","boolean"],"Type"),min:di(0,-1e3,1e3,"Lowest value of a number"),max:di(1,-1e3,1e3,"Highest value of a number"),default:di(0,-1e3,1e3,"Starting value")})}}),budget:{gzipBytes:1e3},reducedMotion:"Values apply once; a clock binding stays at zero.",rtl:{supported:!0,how:"No text; variables are values only."},fallback:"The shader's CSS still; variables change nothing without script.",needs:["none"]}];N();N();N();var Al="#10151c",Mv="#232b36",gf="#2b3fff",xf="#7d8cff",vf="#f7c948",Rl="#f4f6f8",Go=[Al,gf,xf,vf,Rl],_f=[Al,"#3a2f6b","#d9822b",vf,Rl],Vo=[Al,Mv,gf,xf,Rl];var yf={id:"melt-metaballs",name:"Melt metaballs",family:"metaballs",about:"Soft blobs drifting and melting into one another.",colours:Go,stillAt:3,extra:{key:"blobs",label:"Blobs",min:3,max:7,step:1,default:5},body:`vec3 shade(vec2 p){float f=0.;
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
return c;}`};N();var bf={id:"slide-colour-panels",name:"Slide colour panels",family:"colour-panels",about:"Slanted bands of colour that slide and trade shades.",colours:Vo,stillAt:2,extra:{key:"panels",label:"Panels",min:3,max:9,step:1,default:6},body:`vec3 shade(vec2 p){vec2 q=rot(.5)*p;
float x=q.x*u_x*.45+.8*sin(u_a);
float id=floor(x);float f=fract(x);
float yy=q.y*.8;
float a=.5+.5*sin(id*2.1+u_a+yy);
float b=.5+.5*sin((id+1.)*2.1+u_a+yy);
float v=mix(a,b,smoothstep(.82,1.,f));
v+=(vn(p*38.)-.5)*.05;
vec3 c=ramp(.04+.9*v*(.4+.6*u_i));
c+=u_c[4]*(1.-smoothstep(0.,.04,f))*.14*u_i;
return c*(1.-.35*smoothstep(.7,1.8,length(p)));}`};N();var Sf={id:"grid-dot-orbit",name:"Grid dot orbit",family:"dot-orbit",about:"A field of dots, each circling its own cell in a wave.",colours:_f,stillAt:1,extra:{key:"density",label:"Density",min:8,max:40,step:1,default:18},body:`vec3 shade(vec2 p){vec2 g=p*u_x*.5;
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
return c;}`};N();var Mf={id:"frame-pulsing-border",name:"Frame pulsing border",family:"pulsing-border",about:"A glowing frame sending rings outward, a spark circling it.",colours:Go,stillAt:2,extra:{key:"rings",label:"Rings",min:1,max:6,step:1,default:3},body:`float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;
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
return c;}`};N();var wf={id:"facet-gem-smoke",name:"Facet gem smoke",family:"gem-smoke",about:"Drifting smoke cut into glassy, colour-stepped facets.",colours:Vo,stillAt:4,extra:{key:"facets",label:"Facets",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){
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
return c*(1.-.4*smoothstep(.6,1.8,length(p)));}`};var wv=[yf,bf,Sf,Mf,wf],Ho=n=>{let e=wv.find(t=>t.id===n);if(!e)throw new Error(`no such extra shader: ${n}`);return e};var Tf=n=>n,Ef=n=>$i(Tf(Ho(n))),Af=n=>Ji(Ef(n)),Cl=(n,e)=>Zi(Ef(n),e),Rf=(n,e)=>Br(n,Tf(e));function Tv(n,e){let t=Math.min(e,globalThis.devicePixelRatio||1),i=Math.max(1,Math.round(n.clientWidth*t)),r=Math.max(1,Math.round(n.clientHeight*t));n.width!==i&&(n.width=i),n.height!==r&&(n.height=r)}function Cf(n,e,t={}){let i=Ho(e),r=Cl(e,t.settings??Af(e)),s=n.getContext("webgl2",{preserveDrawingBuffer:!0}),o={...Fr(globalThis,s!==null),...t.hints,webgl:s!==null&&t.hints?.webgl!==!1},a=Ur(o),l={mode:"shader",reason:a.reason,frames:0},c=0,u=!1,m=new fi(t.budget);if(!s||a.reason==="no-webgl")return n.style.background=qi(i.colours),l.mode="gradient",{get mode(){return l.mode},get reason(){return l.reason},frames:0,update:()=>{},stop:()=>{}};let h=Rf(s,i),g=f=>{Tv(n,Number(r.maxDpr)),h.draw(f,r),l.frames++},x=()=>{g(i.stillAt),l.mode="still"},y=f=>{if(!u){if(g(r.paused?Number(r.time):f/1e3),r.budget&&m.frame(f)==="tripped"){l.reason="slow",x();return}c=requestAnimationFrame(y)}},d=()=>{let f=document.visibilityState==="hidden";m.setHidden(f),cancelAnimationFrame(c),!f&&l.mode==="shader"&&!u&&(c=requestAnimationFrame(y))};return a.mode==="static"?x():(document.addEventListener("visibilitychange",d),c=requestAnimationFrame(y)),{get mode(){return l.mode},get reason(){return l.reason},get frames(){return l.frames},update(f){r=Cl(e,f),l.mode==="still"&&x()},stop(){u=!0,cancelAnimationFrame(c),document.removeEventListener("visibilitychange",d)}}}var Pf=n=>(e,t,i)=>{let{shader:r,...s}=t;n(Hr(e),r,{settings:s,reducedMotion:i.reducedMotion})},If=Pf(Oo),LT=Pf(Cf);Wl({"fluid-ink":eh,"particle-form":oh,"shader-sky":If},{2:{width:480,height:200,home:[12,154.8,468,98.1,12,43.6,177.2,156.4,57.6,150.3,54.9,141.4,52.1,132.4,49.4,123.5,46.6,114.5,43.9,105.5,41.1,96.6,38.4,87.6,35.6,78.7,32.9,69.7,31.9,74.2,32.4,83.5,32.8,92.9,33,102.2,33,111.6,33,121,33,130.3,33,139.7,33,149.1,29.4,154.8,20,154.8,12,153.4,12,144.1,12,134.7,12,125.3,12,115.9,12,106.6,12,97.2,12,87.8,12,78.5,12,69.1,12,59.7,12,50.4,14.6,43.6,24,43.6,33.4,43.6,42.8,43.6,46.5,51.3,49.2,60.3,52,69.2,54.8,78.2,57.5,87.1,60.3,96.1,63.1,105,65.8,114,68.6,122.9,71.8,125.9,74.7,117,77.6,108.1,80.5,99.2,83.4,90.3,86.4,81.4,89.3,72.5,92.2,63.6,95.1,54.6,98,45.7,105.9,43.6,115.2,43.6,124.6,43.6,130.8,46.8,130.8,56.2,130.8,65.6,130.8,74.9,130.8,84.3,130.8,93.7,130.8,103,130.8,112.4,130.8,121.8,130.8,131.2,130.8,140.5,130.8,149.9,126.3,154.8,117,154.8,108.8,153.6,108.8,144.2,108.8,134.8,108.8,125.4,108.8,116.1,108.8,106.7,108.9,97.3,109.1,88,109.5,78.6,109.9,69.2,107,74.7,104.1,83.6,101.2,92.5,98.2,101.4,95.3,110.3,92.4,119.2,89.5,128.1,86.5,137,83.6,145.9,80.7,154.8,71.3,154.8,62,154.8,200.6,68.6,209.7,70.6,217.8,75.2,223.7,82.4,226.5,91.3,227,100.7,227,110,227,119.4,227,128.8,227,138.2,227,147.5,224.9,154.8,215.5,154.8,209,150.6,205,143.9,198.3,150.5,190,154.8,180.8,156.3,171.5,155.9,162.7,152.8,155.6,146.7,151.9,138.2,151,128.9,152.8,119.7,157.9,112,165.7,106.9,174.6,104,183.9,102.6,193.2,102.1,202.6,101.7,203,93.4,197.2,86.6,188,85.5,178.8,87.2,170,90.4,164.5,86.4,160.8,77.8,166.5,72.9,175.4,70.2,184.7,68.7,194,68.2,185.6,116.9,177.5,121.2,175.1,130,179.6,137.7,188.7,139.1,197.3,135.8,202.8,128.4,203.6,119.2,198,115.7,302.5,68.7,305.1,75.2,304.1,84.5,300.8,90.6,291.4,90.3,282.5,93,275.8,99.4,273.1,108.3,272.9,117.7,272.9,127,272.9,136.4,272.9,145.8,272.6,154.8,263.2,154.8,253.9,154.8,249.4,149.9,249.4,140.5,249.4,131.1,249.4,121.8,249.4,112.4,249.4,103,249.4,93.7,249.4,84.3,249.4,74.9,253.7,69.8,263,69.8,268.5,74.7,270.7,83.9,276.6,77.7,283.8,71.7,292.5,68.5,378.8,135.2,375.4,143.8,368.8,150.5,360.4,154.3,351.2,156,341.8,156.3,332.5,155.8,323.2,154.1,315,150.7,315,141.4,315,132,323.6,135.3,332.6,137.7,341.9,138.9,351.2,138,357,131.5,351.7,124.4,343.2,120.5,334.5,117,326.2,112.6,319.1,106.6,315.3,98.1,315,88.8,318.2,80,325,73.7,333.6,70.1,342.8,68.5,352.2,68.3,361.5,69.4,370.5,71.8,377.9,75.7,374.2,84.3,369.3,89.9,360.5,86.8,351.3,84.9,342,85.4,337.2,92.3,344,98.2,352.6,101.9,361.2,105.5,369.5,110,376,116.6,379,125.4,440.2,68.4,449.3,70.2,457.7,74.3,464,81.2,467.2,89.9,468,99.3,468,108.6,468,118,468,127.4,468,136.7,468,146.1,467.3,154.8,458,154.8,450.5,152,447.1,143.3,440.4,149.6,432.4,154.3,423.2,156.2,413.9,156.1,404.9,153.5,397.5,147.8,393.3,139.5,392,130.3,393.3,121,397.9,113,405.5,107.5,414.2,104.3,423.5,102.7,432.8,102.1,442.2,101.8,444.3,94.8,439.5,87.2,430.4,85.4,421.2,86.8,412.3,89.8,406,87.7,402.3,79.1,406.1,73.4,415,70.6,424.3,68.9,433.6,68.3,428,116.6,419.5,120.1,416,128.6,419.4,136.9,428.2,139.2,437.2,136.6,443.3,129.8,444.6,120.6,440.5,115.6,17.6,48.7,19.5,45.5,453.4,150.1,34.3,48.4,36.1,46.3,103.4,48.9,107.4,48.8,118.2,43.7,123,45.9,129.9,46.4,16.5,49.7,22.4,52.4,25.7,50.8,34.5,54.5,36.4,51.1,44.3,54.7,99.6,53.3,105.3,50.3,111.6,54.7,114.1,54.1,124.2,51.7,128.1,52.6,12.4,57.5,21.2,60.7,328.8,152.8,29.8,58,38.5,56,46.3,56.3,95.4,61.1,103.3,60.6,108.4,57.3,417.4,150.8,124.7,60.9,127.4,56,14.3,62.4,22.4,65.2,27,64.8,425.2,152.6,41.4,65.6,44,64.6,48.3,65.2,99.2,64.1,104.9,64.1,108.8,63.2,113.8,63.2,122.3,66.4,124.8,63,15.6,72.3,20.6,151.1,29.3,67.6,30.8,71.4,39,72.7,45.9,72.5,91.2,70.3,99.5,72.7,106.4,71.9,107.1,72,458.2,154,122.1,69.9,127.9,72.2,183.4,70.8,188,68.6,192.3,70.8,198,71.5,207.7,73.1,252.4,72.7,292,73.3,300.9,68.7,331.6,72.9,338.4,72.7,341.7,69.6,346.2,68.7,349.6,153.9,416.1,73,436.1,69.6,449.2,70.5,465.4,148.7,23.4,75.1,24.8,77.6,40.3,76.5,45,76,52.6,77.9,94.8,78,100.7,75.1,106.5,74.8,115.9,79.1,118.9,74.6,128,78.7,165.3,74.8,167.3,75.7,176.2,78,179.5,78.3,186.4,76.3,196,76.3,196.6,74.9,206.7,74.7,210.6,73.9,218.1,76.1,252.4,78.4,258.7,76,262.1,77.6,268.5,78.2,281.9,74.7,290.6,77.4,293.5,78.2,120.4,151.4,326,75.8,326.7,74,336.5,74.3,341.7,76.5,344.7,75.2,355.4,74.2,357,75.2,365.6,73.8,374,74.5,402.2,76.4,404.6,77.9,412.2,73.6,416.9,77.9,424.8,76.3,429.2,73.7,436.5,75.1,439.5,78.7,450.7,74.2,454.6,78.4,460.9,78.2,15.1,84.5,18.5,81.6,24.4,79.9,43.2,84.1,49.3,85,88.9,82.4,90.3,81.8,97.1,81,101.1,84.7,113.5,84.4,120.5,81.2,125,81.9,167.4,81.7,176,83.8,181.3,81.2,185.2,82,195.6,82.3,198.3,80.8,206.3,84.3,217.9,151.6,214.7,82.8,222.8,81.8,249.9,83.5,256.5,84.8,262,79.9,268.6,80,277.8,81.5,284.5,80.5,289,81.6,293.8,83.9,301.7,81.5,303.3,85,321,81.7,353.2,154,335.2,84.6,340,84.8,345.8,80.3,355.9,84.6,361.1,81.5,367.5,80.1,373.8,83.1,406.4,83.9,411,84,420.7,80.9,421.7,79.9,431.5,80.6,436.9,81.2,443.7,81.1,266.2,151.4,452.3,83.6,459,84,14.3,88.6,342.4,154.6,24.8,88.6,326.5,153,39.7,89.3,47.2,86,49.5,87.9,55,90.6,88.2,86.1,89.6,85.3,98.9,87.4,116.6,87.7,121,89,130.5,88.9,172,86.1,202.8,86.7,209.1,89.4,216.2,88.4,222,85.7,250.6,86.8,260.8,90.2,264.1,88.3,267.7,87.8,274.1,87.9,282.1,89.8,287.7,86.7,292.9,86.3,298.3,86.2,316.8,88.4,322,88.1,332.5,88.4,337,85.9,366.9,87.3,368.9,88.5,408.7,90,409.8,86.3,417,87.4,436,85.6,445.8,87.1,453,89.7,459.8,88.1,16,94.4,22.7,93.2,23.9,96.6,414.1,155,43.4,93.4,48.9,96.8,56.7,91.7,87.2,94.2,92.8,92.7,99.5,92.2,110.9,94.2,114.6,91.8,122.6,95.2,130.1,93.7,205.7,94.5,209.5,95.6,217.8,96.1,220.6,95.3,253.7,96,260.3,92.1,263.2,95.5,271,96.8,15.1,151.2,318.1,96.3,321.5,97.1,331.1,97,334.3,93.6,446.2,94.8,452.5,93.2,462.5,94.5,465.2,94.2,17.6,101.9,20.2,97.6,24.2,102,45.8,100.4,48.4,101.4,58,99,82.8,102.6,87.5,99.1,90,100.3,197.1,150.8,113,101,121.9,101.1,128.2,97.2,197.7,101.9,59.1,154.5,211,97.7,216.7,100.4,220.5,101.9,357.3,151.1,255.9,99.2,267,100.3,271.4,100.1,316,98.1,325.1,98.1,330.8,99.2,335.3,100,340.8,100.8,347.3,101.1,448.6,102.1,453.1,102,458,102.4,466.9,102.1,15.4,108.9,21.2,106.3,28,107.4,46.2,107.9,53.4,107.1,57.6,108.4,86.4,107.5,94.1,104.3,111.4,104.8,114.8,105.6,120,107.6,125.2,103.4,169.3,107.4,176.2,104.4,183.3,106.9,223.9,152.5,193.2,107.4,196.6,104.4,207.8,103.4,210.3,104.5,218.8,105.9,225.5,108.7,254.2,106.2,258.7,104.7,262.9,105.5,270.4,104.5,320.5,103.9,321.6,103.9,330.4,105.3,332.6,107.7,341.3,107.4,347.8,105.1,172.8,153.4,413.6,106.1,416.8,108.5,425.5,105.4,431.2,105.4,110.5,153.9,443.6,108.9,450.5,105.7,453.5,103.5,461.3,107.1,463.1,147.2,21.3,110.8,29.3,114.8,453.9,150.9,47.2,110.9,51.7,109.9,55.6,112.9,61.4,112.3,77.7,114.1,87.2,109,95,109.6,112.5,113.8,117.9,114.6,120.1,110.8,129.8,110.9,156.4,114.2,165.3,153.6,170.2,111.2,174.6,111.2,182.8,113.8,187.1,111.2,191,112.8,196.8,114.8,204.7,111.6,211.4,111.8,217.7,109.9,220.9,109.9,252.2,112.7,260.2,109,265.2,112,269.6,109.9,331.7,112.9,338.3,110,343.8,112.1,347.9,113.5,355.5,109.1,358.4,114.5,364.1,114.8,368.9,109.7,399.2,112.3,406.6,112.7,412,111.6,421.2,109.5,425.6,114,428.6,112.9,436.6,112,440.8,110,446.5,111.9,455.1,112.8,460.9,110.2,465.9,113.7,14.3,117,19.6,117.4,27,115.3,32.9,120.4,54.3,118.6,61.6,115.7,75.3,118.2,81.4,114.9,88.1,118,112.4,116.2,117,116.7,122.1,115,128.6,117.8,163,119.7,168.3,117.9,175.8,115.6,180.9,115,189.6,115.5,204.7,118.8,210.5,120.3,215.6,116.3,78.2,153.8,253.9,118.8,257.3,117.5,261.6,120.7,270.9,116.2,349.3,115.4,351.9,115.6,360.4,117.9,211.9,150.8,372.8,115.8,401.7,120.4,406.6,115.2,415,119.8,416.9,115.9,434.4,115.1,445.9,116.1,455.2,115.9,457.5,116.3,14.2,122.1,22.7,125.8,26.4,123.3,58.6,123,63.9,153.6,73.2,124.2,80.2,124.6,86.2,126,113,126.7,122.9,124,126.1,124.2,155.7,122.9,23.9,154.6,169.4,126.2,174.7,120.9,205.3,126.5,211.1,121.3,214.6,121,221.4,126.2,226.8,124,253.6,126.3,259.7,123,262,123.4,270.1,124.1,352.1,123.8,360.5,123.2,365.9,121.9,370.8,126.3,376.2,126.4,396.4,123.1,400.5,123.3,408.6,120.9,415.6,121.6,450.5,120.9,452,125,457.5,125.6,465.2,122.6,13.7,130.6,21.8,130.9,27.3,129.5,56.5,129.7,63.3,129.4,66.6,131.2,72.1,130.7,80.7,129.2,83.5,127,118.3,129.1,121.7,132.3,125.8,130.1,153.6,132.1,155.6,129,164.2,130.4,167.5,131.4,204.3,129,211.6,130.6,215.4,131.2,224.6,131.8,252.4,130,256.5,129.2,261.6,130.5,269.1,127,190.5,154.1,362.9,131.8,370.4,127.8,397.3,128.2,184.4,154,407.6,132.2,410.5,129,443.1,132.3,449,131.4,453.4,132.3,183.4,151.9,466.2,127.3,15.7,134.7,19.7,133.6,25.2,133.4,32.6,133.1,58.2,138.1,60,137.1,332.7,154.4,76.2,133.7,81.5,137,85.3,133.8,109.6,136.1,113.1,133.8,124,138.3,129.5,133,154.1,135.7,156.1,136.4,160.7,136.3,167.9,135.6,172.9,136.2,204.1,133.3,212.2,134,214.9,132.9,222.5,133.6,249.7,138.3,260.2,138,263.3,137.1,268,133.3,325.8,136.5,356.3,134.5,357.3,137.9,362.4,137.9,371.5,134.8,375.3,136.4,397.1,135.2,398.2,136.1,408.6,137.7,414.2,135.2,436.8,138,443,136.3,451.2,136.6,452.4,136.8,457.9,135.8,466,137.2,12.7,140.9,20,143.5,27.4,141.9,56.9,139.3,62,142.6,68.7,139.4,76.6,143.2,79.1,143.9,85.1,140.3,109.9,144.1,113.9,142,122.2,144,129.1,142.5,158.8,139.8,166,138.9,170.3,140.6,177.5,143.1,182.5,144.3,189.9,143.3,193.6,143.6,199.3,141.7,206.7,143.9,213.5,140.9,217.8,141.9,223,143.8,226.7,139.2,253.3,138.7,256.1,143.9,261.4,139.5,268.3,142,319.3,141.5,326.3,144,327.5,142.4,338.1,142.4,341,142.2,350.2,143.3,352.6,139.4,357.7,139.1,366.6,139.3,368.5,140.1,374.7,142.4,366.5,151.1,403.7,140.9,407.4,142.8,414.4,142.8,418.9,142.4,432.7,143,437.5,139,440.5,144.1,448.8,143.6,456.1,141.9,461.4,142.9,464.1,139.5,16.4,146.6,21.6,149.3,28.6,145.8,32.9,150,57.7,144.7,62,149.7,66.8,149.8,72.4,147.5,82.5,148.6,112.1,148.9,118.8,144.8,119.5,149.6,126,148.5,130.6,154.6,171.4,145.5,173.4,149.9,179.5,149.6,189.9,149.2,193.2,149.8,197.9,147,210.9,148.5,215.8,146.7,220,146.6,227,148.2,252.1,144.9,256.2,149.4,264.7,146.3,271.4,146,320,146.4,322.2,150.2,330.1,146,334.4,144.9,341.6,150.4,346.6,147.5,352.8,146.1,361.4,146.4,367.5,147.4,401.9,148.7,408.5,148.2,412.8,148.7,417,147.7,425.7,149.5,432.5,148.1,435.9,145.5,439.9,146.6]}});})();
