(()=>{var An=Object.create;var yt=Object.defineProperty;var Tn=Object.getOwnPropertyDescriptor;var Cn=Object.getOwnPropertyNames;var Rn=Object.getPrototypeOf,Ln=Object.prototype.hasOwnProperty;var wt=(e,t,o)=>()=>{if(o)throw o[0];try{return e&&(t=e(e=0)),t}catch(r){throw o=[r],r}};var be=(e,t)=>()=>{try{return t||e((t={exports:{}}).exports,t),t.exports}catch(o){throw t=0,o}};var Pn=(e,t,o,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of Cn(t))!Ln.call(e,n)&&n!==o&&yt(e,n,{get:()=>t[n],enumerable:!(r=Tn(t,n))||r.enumerable});return e};var Me=(e,t,o)=>(o=e!=null?An(Rn(e)):{},Pn(t||!e||!e.__esModule?yt(o,"default",{value:e,enumerable:!0}):o,e));var l,i=wt(()=>{l={}});function On(e=document){try{let t=e.createElement("canvas");return!!(t.getContext("webgl2")||t.getContext("webgl"))}catch{return!1}}function kt(e=window){let t=r=>e.matchMedia(r).matches,o=e.navigator;return{reducedMotion:t("(prefers-reduced-motion: reduce)"),coarsePointer:t("(pointer: coarse)"),saveData:o.connection?.saveData===!0||t("(prefers-reduced-data: reduce)"),webgl:On(e.document),lowMemory:(o.deviceMemory??8)<=2,width:e.innerWidth,dpr:e.devicePixelRatio||1}}var _t=wt(()=>{"use strict";i()});var Ur=be(f=>{"use strict";i();var ot=Symbol.for("react.transitional.element"),Li=Symbol.for("react.portal"),Pi=Symbol.for("react.fragment"),qi=Symbol.for("react.strict_mode"),Oi=Symbol.for("react.profiler"),Di=Symbol.for("react.consumer"),zi=Symbol.for("react.context"),$i=Symbol.for("react.forward_ref"),Ni=Symbol.for("react.suspense"),Ii=Symbol.for("react.memo"),$r=Symbol.for("react.lazy"),Fi=Symbol.for("react.activity"),Hi=Symbol.for("react.view_transition"),qr=Symbol.iterator;function Bi(e){return e===null||typeof e!="object"?null:(e=qr&&e[qr]||e["@@iterator"],typeof e=="function"?e:null)}var Nr={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Ir=Object.assign,Fr={};function ne(e,t,o){this.props=e,this.context=t,this.refs=Fr,this.updater=o||Nr}ne.prototype.isReactComponent={};ne.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};ne.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Hr(){}Hr.prototype=ne.prototype;function rt(e,t,o){this.props=e,this.context=t,this.refs=Fr,this.updater=o||Nr}var nt=rt.prototype=new Hr;nt.constructor=rt;Ir(nt,ne.prototype);nt.isPureReactComponent=!0;var Or=Array.isArray;function tt(){}var y={H:null,A:null,T:null,S:null},Br=Object.prototype.hasOwnProperty;function at(e,t,o){var r=o.ref;return{$$typeof:ot,type:e,key:t,ref:r!==void 0?r:null,props:o}}function Vi(e,t){return at(e.type,t,e.props)}function it(e){return typeof e=="object"&&e!==null&&e.$$typeof===ot}function Wi(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(o){return t[o]})}var Dr=/\/+/g;function et(e,t){return typeof e=="object"&&e!==null&&e.key!=null?Wi(""+e.key):t.toString(36)}function Ui(e){switch(e.status){case"fulfilled":return e.value;case"rejected":throw e.reason;default:switch(typeof e.status=="string"?e.then(tt,tt):(e.status="pending",e.then(function(t){e.status==="pending"&&(e.status="fulfilled",e.value=t)},function(t){e.status==="pending"&&(e.status="rejected",e.reason=t)})),e.status){case"fulfilled":return e.value;case"rejected":throw e.reason}}throw e}function re(e,t,o,r,n){var a=typeof e;(a==="undefined"||a==="boolean")&&(e=null);var s=!1;if(e===null)s=!0;else switch(a){case"bigint":case"string":case"number":s=!0;break;case"object":switch(e.$$typeof){case ot:case Li:s=!0;break;case $r:return s=e._init,re(s(e._payload),t,o,r,n)}}if(s)return n=n(e),s=r===""?"."+et(e,0):r,Or(n)?(o="",s!=null&&(o=s.replace(Dr,"$&/")+"/"),re(n,t,o,"",function(m){return m})):n!=null&&(it(n)&&(n=Vi(n,o+(n.key==null||e&&e.key===n.key?"":(""+n.key).replace(Dr,"$&/")+"/")+s)),t.push(n)),1;s=0;var c=r===""?".":r+":";if(Or(e))for(var u=0;u<e.length;u++)r=e[u],a=c+et(r,u),s+=re(r,t,o,a,n);else if(u=Bi(e),typeof u=="function")for(e=u.call(e),u=0;!(r=e.next()).done;)r=r.value,a=c+et(r,u++),s+=re(r,t,o,a,n);else if(a==="object"){if(typeof e.then=="function")return re(Ui(e),t,o,r,n);throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.")}return s}function we(e,t,o){if(e==null)return e;var r=[],n=0;return re(e,r,"","",function(a){return t.call(o,a,n++)}),r}function Gi(e){if(e._status===-1){var t=e._result,o=t();o.then(function(r){(e._status===0||e._status===-1)&&(e._status=1,e._result=r,o.status===void 0&&(o.status="fulfilled",o.value=r))},function(r){(e._status===0||e._status===-1)&&(e._status=2,e._result=r,o.status===void 0&&(o.status="rejected",o.reason=r))}),e._status===-1&&(e._status=0,e._result=o)}if(e._status===1)return e._result.default;throw e._result}var zr=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var t=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(t))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)};function Vr(e){var t=y.T,o={};o.types=t!==null?t.types:null,y.T=o;try{var r=e(),n=y.S;n!==null&&n(o,r),typeof r=="object"&&r!==null&&typeof r.then=="function"&&r.then(tt,zr)}catch(a){zr(a)}finally{t!==null&&o.types!==null&&(t.types=o.types),y.T=t}}function Wr(e){var t=y.T;if(t!==null){var o=t.types;o===null?t.types=[e]:o.indexOf(e)===-1&&o.push(e)}else Vr(Wr.bind(null,e))}var ji={map:we,forEach:function(e,t,o){we(e,function(){t.apply(this,arguments)},o)},count:function(e){var t=0;return we(e,function(){t++}),t},toArray:function(e){return we(e,function(t){return t})||[]},only:function(e){if(!it(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};f.Activity=Fi;f.Children=ji;f.Component=ne;f.Fragment=Pi;f.Profiler=Oi;f.PureComponent=rt;f.StrictMode=qi;f.Suspense=Ni;f.ViewTransition=Hi;f.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=y;f.__COMPILER_RUNTIME={__proto__:null,c:function(e){return y.H.useMemoCache(e)}};f.addTransitionType=Wr;f.cache=function(e){return function(){return e.apply(null,arguments)}};f.cacheSignal=function(){return null};f.cloneElement=function(e,t,o){if(e==null)throw Error("The argument must be a React element, but you passed "+e+".");var r=Ir({},e.props),n=e.key;if(t!=null)for(a in t.key!==void 0&&(n=""+t.key),t)!Br.call(t,a)||a==="key"||a==="__self"||a==="__source"||a==="ref"&&t.ref===void 0||(r[a]=t[a]);var a=arguments.length-2;if(a===1)r.children=o;else if(1<a){for(var s=Array(a),c=0;c<a;c++)s[c]=arguments[c+2];r.children=s}return at(e.type,n,r)};f.createContext=function(e){return e={$$typeof:zi,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null},e.Provider=e,e.Consumer={$$typeof:Di,_context:e},e};f.createElement=function(e,t,o){var r,n={},a=null;if(t!=null)for(r in t.key!==void 0&&(a=""+t.key),t)Br.call(t,r)&&r!=="key"&&r!=="__self"&&r!=="__source"&&(n[r]=t[r]);var s=arguments.length-2;if(s===1)n.children=o;else if(1<s){for(var c=Array(s),u=0;u<s;u++)c[u]=arguments[u+2];n.children=c}if(e&&e.defaultProps)for(r in s=e.defaultProps,s)n[r]===void 0&&(n[r]=s[r]);return at(e,a,n)};f.createRef=function(){return{current:null}};f.forwardRef=function(e){return{$$typeof:$i,render:e}};f.isValidElement=it;f.lazy=function(e){return{$$typeof:$r,_payload:{_status:-1,_result:e},_init:Gi}};f.memo=function(e,t){return{$$typeof:Ii,type:e,compare:t===void 0?null:t}};f.startTransition=Vr;f.unstable_useCacheRefresh=function(){return y.H.useCacheRefresh()};f.use=function(e){return y.H.use(e)};f.useActionState=function(e,t,o){return y.H.useActionState(e,t,o)};f.useCallback=function(e,t){return y.H.useCallback(e,t)};f.useContext=function(e){return y.H.useContext(e)};f.useDebugValue=function(){};f.useDeferredValue=function(e,t){return y.H.useDeferredValue(e,t)};f.useEffect=function(e,t){return y.H.useEffect(e,t)};f.useEffectEvent=function(e){return y.H.useEffectEvent(e)};f.useId=function(){return y.H.useId()};f.useImperativeHandle=function(e,t,o){return y.H.useImperativeHandle(e,t,o)};f.useInsertionEffect=function(e,t){return y.H.useInsertionEffect(e,t)};f.useLayoutEffect=function(e,t){return y.H.useLayoutEffect(e,t)};f.useMemo=function(e,t){return y.H.useMemo(e,t)};f.useOptimistic=function(e,t){return y.H.useOptimistic(e,t)};f.useReducer=function(e,t,o){return y.H.useReducer(e,t,o)};f.useRef=function(e){return y.H.useRef(e)};f.useState=function(e){return y.H.useState(e)};f.useSyncExternalStore=function(e,t,o){return y.H.useSyncExternalStore(e,t,o)};f.useTransition=function(){return y.H.useTransition()};f.version="19.3.1"});var jr=be((wf,Gr)=>{"use strict";i();Gr.exports=Ur()});var Yr=be(ke=>{"use strict";i();var Ki=Symbol.for("react.transitional.element"),Yi=Symbol.for("react.fragment");function Kr(e,t,o){var r=null;if(o!==void 0&&(r=""+o),t.key!==void 0&&(r=""+t.key),"key"in t){o={};for(var n in t)n!=="key"&&(o[n]=t[n])}else o=t;return t=o.ref,{$$typeof:Ki,type:e,key:r,ref:t!==void 0?t:null,props:o}}ke.Fragment=Yi;ke.jsx=Kr;ke.jsxs=Kr});var st=be((Ef,Xr)=>{"use strict";i();Xr.exports=Yr()});i();i();_t();i();i();var St={motion:{dotsLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u0646\u0642\u0627\u0637",barLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u0634\u0631\u064A\u0637",ringLoader:"\u0645\u0624\u0634\u0631 \u0627\u0644\u062D\u0644\u0642\u0629",thinkingState:"\u062D\u0627\u0644\u0629 \u0627\u0644\u062A\u0641\u0643\u064A\u0631",assistantPill:"\u0632\u0631 \u0627\u0644\u0645\u0633\u0627\u0639\u062F",orb:"\u0643\u0631\u0629 \u0645\u062A\u0648\u0647\u062C\u0629",glowCard:"\u0628\u0637\u0627\u0642\u0629 \u0645\u062A\u0648\u0647\u062C\u0629",animatedChartBars:"\u0623\u0639\u0645\u062F\u0629 \u0628\u064A\u0627\u0646\u064A\u0629 \u0645\u062A\u062D\u0631\u0643\u0629",loading:"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644",thinking:"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0641\u0643\u064A\u0631",askTheAssistant:"\u0627\u0633\u0623\u0644 \u0627\u0644\u0645\u0633\u0627\u0639\u062F",weeklyReport:"\u062A\u0642\u0631\u064A\u0631 \u0627\u0644\u0623\u0633\u0628\u0648\u0639",campaignsLive:"\u0663 \u062D\u0645\u0644\u0627\u062A \u0646\u0634\u0637\u0629",enquiries:"\u0627\u0644\u0627\u0633\u062A\u0641\u0633\u0627\u0631\u0627\u062A","day.sat":"\u0627\u0644\u0633\u0628\u062A","day.sun":"\u0627\u0644\u0623\u062D\u062F","day.mon":"\u0627\u0644\u0625\u062B\u0646\u064A\u0646","day.tue":"\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621","day.wed":"\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621"},"site-words":{"ar-button":"\u0627\u0639\u0631\u0636\u0647 \u0641\u064A \u0645\u0633\u0627\u062D\u062A\u0643","ar-hint":"\u0627\u0633\u062D\u0628 \u0644\u062A\u062F\u0648\u064A\u0631 \u0627\u0644\u0646\u0645\u0648\u0630\u062C","ar-loading":"\u062C\u0627\u0631\u064D \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0639\u0631\u0636 \u062B\u0644\u0627\u062B\u064A \u0627\u0644\u0623\u0628\u0639\u0627\u062F","ar-failed":"\u062A\u0639\u0630\u0651\u0631 \u062A\u062D\u0645\u064A\u0644 \u0627\u0644\u0639\u0631\u0636 \u062B\u0644\u0627\u062B\u064A \u0627\u0644\u0623\u0628\u0639\u0627\u062F","sound-on":"\u0627\u0644\u0635\u0648\u062A \u064A\u0639\u0645\u0644","sound-off":"\u0627\u0644\u0635\u0648\u062A \u0645\u062A\u0648\u0642\u0641","play-film":"\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0641\u064A\u0644\u0645","loader-busy":"\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u062D\u0645\u064A\u0644","loader-skip":"\u062A\u062E\u0637\u0651\u064A","loader-done":"\u0627\u0643\u062A\u0645\u0644 \u0627\u0644\u062A\u062D\u0645\u064A\u0644","percent-arabic":"\u066A"},"fx-globe":{label:"\u062E\u0631\u064A\u0637\u0629 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062A \u0645\u0639 \u062F\u0628\u0627\u0628\u064A\u0633 \u0648\u0623\u0642\u0648\u0627\u0633 \u0628\u064A\u0646 \u0625\u0645\u0627\u0631\u0627\u062A\u0647\u0627"},"fx-tactile":{digits:"\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669",holdHint:"\u0627\u0636\u063A\u0637 \u0628\u0627\u0633\u062A\u0645\u0631\u0627\u0631 \u0645\u062F\u0629 {s} \u062B\u0648\u0627\u0646\u064D",holdDone:"\u062A\u0645 \u0627\u0644\u062A\u0623\u0643\u064A\u062F",holdCancel:"\u062A\u0645 \u0627\u0644\u0625\u0644\u063A\u0627\u0621\u060C \u0627\u0636\u063A\u0637 \u0645\u062F\u0629 \u0623\u0637\u0648\u0644",slideHint:"\u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0623\u0633\u0647\u0645 \u0644\u0644\u0648\u0635\u0648\u0644 \u0625\u0644\u0649 \u0627\u0644\u0646\u0647\u0627\u064A\u0629",slideDone:"\u062A\u0645 \u0627\u0644\u062A\u0623\u0643\u064A\u062F",switchOn:"\u0645\u0641\u0639\u0651\u0644",switchOff:"\u0645\u062A\u0648\u0642\u0641",scrubHint:"\u0627\u0633\u062D\u0628 \u0623\u0648 \u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u0623\u0633\u0647\u0645 \u0623\u0648 \u0627\u0643\u062A\u0628 \u0631\u0642\u0645\u064B\u0627"},"fx-webcam":{on:"\u062A\u0634\u063A\u064A\u0644 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627",off:"\u0625\u064A\u0642\u0627\u0641 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627",again:"\u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u0623\u062E\u0631\u0649",note:"\u062A\u0628\u0642\u0649 \u0635\u0648\u0631\u062A\u0643 \u0639\u0644\u0649 \u062C\u0647\u0627\u0632\u0643. \u0644\u0627 \u064A\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0623\u064A \u0634\u064A\u0621 \u0623\u0648 \u0625\u0631\u0633\u0627\u0644\u0647.",label:"\u0635\u0648\u0631\u0629 \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u0631\u0633\u0648\u0645\u0629 \u0639\u0644\u0649 \u0634\u0643\u0644 \u0634\u0628\u0643\u0629 \u0645\u0646 \u0627\u0644\u0645\u0631\u0628\u0639\u0627\u062A",stillLabel:"\u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629 \u0645\u0631\u0633\u0648\u0645\u0629 \u0639\u0644\u0649 \u0634\u0643\u0644 \u0634\u0628\u0643\u0629 \u0645\u0646 \u0627\u0644\u0645\u0631\u0628\u0639\u0627\u062A",idle:"\u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629. \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0648\u0642\u0641\u0629.",asking:"\u0641\u064A \u0627\u0646\u062A\u0638\u0627\u0631 \u0631\u062F\u0651\u0643 \u0641\u064A \u0627\u0644\u0645\u062A\u0635\u0641\u062D...",live:"\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0642\u064A\u062F \u0627\u0644\u062A\u0634\u063A\u064A\u0644.",snapshot:"\u062A\u0645 \u0627\u0644\u062A\u0642\u0627\u0637 \u0635\u0648\u0631\u0629 \u0648\u0627\u062D\u062F\u0629. \u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0648\u0642\u0641\u0629.",denied:"\u0644\u0645 \u064A\u062A\u0645 \u0627\u0644\u0633\u0645\u0627\u062D \u0628\u0627\u0644\u0643\u0627\u0645\u064A\u0631\u0627. \u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629.",unavailable:"\u0644\u0627 \u062A\u0648\u062C\u062F \u0643\u0627\u0645\u064A\u0631\u0627 \u0645\u062A\u0627\u062D\u0629. \u062A\u0638\u0647\u0631 \u0635\u0648\u0631\u0629 \u0646\u0645\u0648\u0630\u062C\u064A\u0629."},consent:{title:"\u062E\u064A\u0627\u0631\u0643 \u0628\u0634\u0623\u0646 \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",description:["\u0646\u0633\u062A\u062E\u062F\u0645 \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637 \u0627\u0644\u0644\u0627\u0632\u0645\u0629 \u0644\u0639\u0645\u0644 ","\u0627\u0644\u0645\u0648\u0642\u0639. \u0648\u0628\u0645\u0648\u0627\u0641\u0642\u062A\u0643 \u0646\u0642\u064A\u0633 \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A \u0648\u0646\u0639\u0631\u0636 ","\u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0645\u0646\u0627\u0633\u0628\u0629. \u0644\u0627 \u064A\u0639\u0645\u0644 \u0634\u064A\u0621 \u0622\u062E\u0631 \u062D\u062A\u0649 \u062A\u062E\u062A\u0627\u0631."],acceptAll:"\u0642\u0628\u0648\u0644 \u0627\u0644\u0643\u0644",rejectAll:"\u0631\u0641\u0636 \u0627\u0644\u0643\u0644",manage:"\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u062E\u064A\u0627\u0631\u0627\u062A",prefsTitle:"\u062E\u064A\u0627\u0631\u0627\u062A \u0645\u0644\u0641\u0627\u062A \u062A\u0639\u0631\u064A\u0641 \u0627\u0644\u0627\u0631\u062A\u0628\u0627\u0637",save:"\u062D\u0641\u0638 \u062E\u064A\u0627\u0631\u0627\u062A\u064A",close:"\u0625\u063A\u0644\u0627\u0642",accept:"\u0642\u0628\u0648\u0644 \u0627\u0644\u0643\u0644","necessary.title":"\u0645\u0627 \u064A\u0644\u0632\u0645 \u0644\u0639\u0645\u0644 \u0627\u0644\u0645\u0648\u0642\u0639","necessary.description":["\u062A\u064F\u0628\u0642\u064A \u0627\u0644\u0645\u0648\u0642\u0639 \u064A\u0639\u0645\u0644 \u0648\u062A\u062D\u0641\u0638 \u0647\u0630\u0627 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631. ","\u0645\u0641\u0639\u0651\u0644\u0629 \u062F\u0627\u0626\u0645\u064B\u0627."],"analytics.title":"\u0642\u064A\u0627\u0633 \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A","analytics.description":"\u062A\u062D\u0635\u064A \u0627\u0644\u0632\u064A\u0627\u0631\u0627\u062A \u0648\u0627\u0644\u0635\u0641\u062D\u0627\u062A \u0644\u0646\u062D\u0633\u0651\u0646 \u0627\u0644\u0645\u0648\u0642\u0639.","marketing.title":"\u0627\u0644\u0625\u0639\u0644\u0627\u0646\u0627\u062A","marketing.description":["\u062A\u062A\u064A\u062D \u0644\u0646\u0627 \u0642\u064A\u0627\u0633 \u0625\u0639\u0644\u0627\u0646\u0627\u062A\u0646\u0627 \u0648\u0639\u0631\u0636 \u0625\u0639\u0644\u0627\u0646\u0627\u062A \u0645\u0646\u0627\u0633\u0628\u0629 ","\u0644\u0643\u060C \u0648\u0645\u0646\u0647\u0627 \u0625\u0631\u0633\u0627\u0644 \u0623\u062D\u062F\u0627\u062B \u0627\u0644\u062A\u0633\u062C\u064A\u0644 \u0648\u0627\u0644\u0634\u0631\u0627\u0621 \u0625\u0644\u0649 ","\u0645\u0646\u0635\u0627\u062A \u0627\u0644\u0625\u0639\u0644\u0627\u0646."],"preferences.title":"\u0625\u0639\u062F\u0627\u062F\u0627\u062A\u0643","preferences.description":"\u062A\u062D\u0641\u0638 \u062E\u064A\u0627\u0631\u0627\u062A \u0645\u062B\u0644 \u0627\u0644\u0644\u063A\u0629."},"ui-words":{menu:"\u0627\u0644\u0642\u0627\u0626\u0645\u0629",closeMenu:"\u0625\u063A\u0644\u0627\u0642 \u0627\u0644\u0642\u0627\u0626\u0645\u0629",close:"\u0625\u063A\u0644\u0627\u0642",previous:"\u0627\u0644\u0633\u0627\u0628\u0642",next:"\u0627\u0644\u062A\u0627\u0644\u064A",play:"\u062A\u0634\u063A\u064A\u0644",pause:"\u0625\u064A\u0642\u0627\u0641 \u0645\u0624\u0642\u062A",skip:"\u0627\u0646\u062A\u0642\u0644 \u0625\u0644\u0649 \u0627\u0644\u0645\u062D\u062A\u0648\u0649",mostChosen:"\u0627\u0644\u0623\u0643\u062B\u0631 \u0627\u062E\u062A\u064A\u0627\u0631\u064B\u0627",required:"\u0645\u0637\u0644\u0648\u0628",sent:"\u0634\u0643\u0631\u064B\u0627 \u0644\u0643. \u0627\u0633\u062A\u0644\u0645\u0646\u0627 \u0637\u0644\u0628\u0643.",dismiss:"\u062A\u062C\u0627\u0647\u0644",breadcrumb:"\u0645\u0633\u0627\u0631 \u0627\u0644\u062A\u0635\u0641\u062D",pages:"\u0627\u0644\u0635\u0641\u062D\u0627\u062A",page:"\u0635\u0641\u062D\u0629",slide:"\u0634\u0631\u064A\u062D\u0629",of:"\u0645\u0646",zoom:"\u0639\u0631\u0636 \u0623\u0643\u0628\u0631",compare:"\u0642\u0627\u0631\u0646 \u0628\u064A\u0646 \u0642\u0628\u0644 \u0648\u0628\u0639\u062F",accept:"\u0645\u0648\u0627\u0641\u0642",decline:"\u0631\u0641\u0636",days:"\u0623\u064A\u0627\u0645",hours:"\u0633\u0627\u0639\u0627\u062A",minutes:"\u062F\u0642\u0627\u0626\u0642",seconds:"\u062B\u0648\u0627\u0646\u064D",ends:"\u064A\u0646\u062A\u0647\u064A \u0627\u0644\u0639\u0631\u0636 \u0628\u0639\u062F",language:"\u0627\u0644\u0644\u063A\u0629",included:"\u0645\u0634\u0645\u0648\u0644",notIncluded:"\u063A\u064A\u0631 \u0645\u0634\u0645\u0648\u0644",stepOf:"\u0627\u0644\u062E\u0637\u0648\u0629",total:"\u0627\u0644\u0645\u062C\u0645\u0648\u0639",before:"\u0642\u0628\u0644",after:"\u0628\u0639\u062F",oneDay:"\u0644\u0645\u062F\u0629 \u064A\u0648\u0645 \u0648\u0627\u062D\u062F",twoDays:"\u0644\u0645\u062F\u0629 \u064A\u0648\u0645\u064A\u0646",fewDays:"\u0644\u0645\u062F\u0629 {n} \u0623\u064A\u0627\u0645",manyDays:"\u0644\u0645\u062F\u0629 {n} \u064A\u0648\u0645\u064B\u0627"}};var Et={motion:{dotsLoader:"Dots loader",barLoader:"Bar loader",ringLoader:"Ring loader",thinkingState:"Thinking state",assistantPill:"Assistant pill",orb:"Orb",glowCard:"Glow card",animatedChartBars:"Animated chart bars",loading:"Loading",thinking:"Thinking",askTheAssistant:"Ask the assistant",weeklyReport:"Weekly report",campaignsLive:"3 campaigns live",enquiries:"Enquiries","day.sat":"Sat","day.sun":"Sun","day.mon":"Mon","day.tue":"Tue","day.wed":"Wed"},"site-words":{"ar-button":"View in your space","ar-hint":"Drag to turn the model","ar-loading":"Loading the 3D view","ar-failed":"The 3D view could not load","sound-on":"Sound on","sound-off":"Sound off","play-film":"Play film","loader-busy":"Loading","loader-skip":"Skip","loader-done":"Loaded","percent-arabic":"%"},"fx-globe":{label:"Map of the UAE with pins and arcs between its emirates"},"fx-tactile":{digits:"0123456789",holdHint:"Hold Enter or press and hold for {s} seconds",holdDone:"Confirmed",holdCancel:"Cancelled, hold for longer",slideHint:"Use the arrow keys to slide to the end",slideDone:"Confirmed",switchOn:"On",switchOff:"Off",scrubHint:"Drag, use the arrow keys, or type a number"},"fx-webcam":{on:"Turn on camera",off:"Turn off camera",again:"Take another",note:"Your picture stays on this device. Nothing is recorded or sent.",label:"Your camera picture drawn as a grid of squares",stillLabel:"A sample picture drawn as a grid of squares",idle:"Showing a sample picture. The camera is off.",asking:"Waiting for your answer in the browser...",live:"The camera is on.",snapshot:"One picture taken. The camera is off.",denied:"The camera was not allowed. Showing a sample picture.",unavailable:"No camera is available. Showing a sample picture."},consent:{title:"Your choice about cookies",description:["We use cookies the site needs to work. With ","your agreement we also measure visits and ","show relevant adverts. Nothing else runs ","until you choose."],acceptAll:"Accept all",rejectAll:"Reject all",manage:"Manage choices",prefsTitle:"Cookie choices",save:"Save my choices",close:"Close",accept:"Accept all","necessary.title":"Needed for the site","necessary.description":["Keeps the site working and remembers this ","choice. Always on."],"analytics.title":"Measuring visits","analytics.description":["Counts visits and pages so we can improve ","the site."],"marketing.title":"Adverts","marketing.description":["Lets us measure our adverts and show you ","relevant ones, including by sending sign-up ","and purchase events to advertising ","platforms."],"preferences.title":"Your settings","preferences.description":"Remembers choices such as language."},"ui-words":{menu:"Menu",closeMenu:"Close menu",close:"Close",previous:"Previous",next:"Next",play:"Play",pause:"Pause",skip:"Skip to content",mostChosen:"Most chosen",required:"required",sent:"Thank you. We received it.",dismiss:"Dismiss",breadcrumb:"Breadcrumb",pages:"Pages",page:"Page",slide:"Slide",of:"of",zoom:"View larger",compare:"Compare before and after",accept:"Accept",decline:"Decline",days:"days",hours:"hours",minutes:"minutes",seconds:"seconds",ends:"Offer ends in",language:"Language",included:"Included",notIncluded:"Not included",stepOf:"Step",total:"Total",before:"Before",after:"After",oneDay:"for 1 day",twoDays:"for 2 days",fewDays:"for {n} days",manyDays:"for {n} days"}};var Ae={note:"Groups with a passing gate record (4me)",written:"tools/arabic-gate.mjs gated",gated:["ads","ads-close","ads-commerce","ads-core","ads-crisis","ads-listen","ads-order","ads-preflight","ads-preview","ads-replies","ads-replies-door","ads-report","ads-roi","ads-run","app-finish","app-orders","app-setup","app-start-ads","app-start-social","app-study","brand-guide","cities","client-questions","consent","delay","editor-words","element-words","email-footer","expectation","finish-controls","fx-globe","fx-webcam","guide-ae","guide-check","guide-cloudflare","guide-cloudflare-pages","guide-dns","guide-github-pages","guide-godaddy","guide-hostinger","guide-https","guide-namecheap","guide-netlify","guide-porkbun","guide-squarespace","guide-start","guide-vercel","hosting","intake-logo-identity","intake-paid","invoice","live","logo","logo-guide","logo-readme","logo-watch","occasions","order","order-notes","outside","piece","print-labels","refusal","rounds","scene-chat","schedule-order","search","sectors","service-chats","service-names","site-blog","site-empty","site-shop","site-words","social","social-report-roi","support-answer","support-decide","support-entry","terms-plain","ui-words","watermark","zip"]};var Te={note:["Client lines held in English (LEDGER 4wa): lines added after their","group passed the Arabic gate. The group stays gated and unchanged;","a held line is shown in English in both languages until its Arabic","is written in the weekly upgrade, when it moves into ar.json,","en.json or the group file and leaves this file. Keyed like the","store: group, then key. English only, never Arabic letters."],lines:{"intake-logo-identity":{"q.naming":["Do you want help choosing the business name? If so, say ","who the name is for and what it must say."],"q.oldmark":["Are you changing from an old name or mark? If so, tell ","me what it is and what you want to keep."]},logo:{"auto.naming":["your positioning page and name shortlist"]},"logo-readme":{strategy:[`Your positioning page and a shortlist of ten names in
`,`English and Arabic. Words only: no domain has been checked
`,`or held for any name. With an old mark, a page maps old to
`,"new."]},social:{"lines.month-making":["Payment received. We are making your whole month, ","{count} posts, now. It will be ready within 24 hours, by ","{by}, and your first post is planned for {first}."],"lines.month-ready":["Your month is ready: {count} posts, each with its ","caption, hashtags, date and time. Sign in to approve them or ","tell us what to change. Posts with no answer in {hours} hours ","are approved for you."],"lines.month-reminder":["A reminder: {count} of your posts are still ","waiting for you. With no answer they are approved for you in ","{left} hours."],"lines.month-silence":["You did not answer in {hours} hours, so ","{count} of your posts were approved as agreed."],"lines.month-late":["Your month is taking longer than the 24 hours we ","promised: {made} of {total} posts are ready. We are sorry. The ","rest will follow as soon as they are made."],"lines.slot-moved":["Your post for {day} on {platform} was not ","approved in time, so it was not published. It moves to {to} at ","{time}."],"lines.first-day-moved":["Your first publishing day is now {first}, so ","that it stays 5 working days after your payment."],"month.title":["Your month"],"month.lead":["Every post of your month is made and has its date and ","time. Approve a post or tell us what to change. A post with no ","answer in 48 hours is approved for you."],"month.calendar":["Calendar"],"month.list":["Posts"],"month.approve":["Approve"],"month.change":["What should change?"],"month.send":["Send your change"],"month.hashtags":["Hashtags"],"month.story":["Also shared as a story"],"month.film":["Video"],"month.at":["{day} at {time}"],"month.status.waiting":["Waiting for you"],"month.status.approved":["Approved"],"month.status.revising":["Being changed"],"month.status.held":["Still being made"],"month.progress":["{made} of {total} posts are made."],"month.deadline":["Your month is due by {by}."],"month.empty":["Your month is not ready yet. It is made within 24 ","hours of payment."],"month.moved":["Moved to a new slot because it was not approved in ","time."],"month.first":["First post"],"month.review":["Review closes {by}"],"month.help":["Tap a day to jump to its post."],"month.standin":["A placeholder picture stands in for this post."],"start.firstday":["First publishing day"],"start.firstday.after":["5 working days after you pay"],"start.firstday.hint":["Choose the day your first post goes out, in ","Dubai time. It cannot be sooner than 5 working days after you ","pay (weekends and UAE public holidays do not count)."],"start.firstday.save":["Save the day"],"start.split":["Your 16 videos"],"start.split.hint":["Choose how many of your 16 videos a month are ","motion reels and how many are cinematic reels. They must add up ","to 16. We use 8 and 8 if you do not choose."],"start.split.motion":["Motion reels"],"start.split.cinematic":["Cinematic reels"],"start.split.save":["Save my split"],"month.time.insights":["Time chosen from your account's own results."],"month.time.default":["A starting time: we learn your best hours as ","your posts earn results."],"lines.scripts-open":["Your month plan is ready. It shows every post with its day, ","time, hook, caption and hashtags. {count} video scripts wait for ","you: approve or edit each one by {by}. A script with no answer by ","then is approved as written. No video is made before its script is ","approved."],"lines.scripts-closed":["The time for your video scripts has closed. {count} scripts ","with no answer were approved as written, and those videos are ","now being made."],"lines.script-returned":["Your edit to the script for {day} on {platform} did not ","pass our checks, so it was not used: {why}. The script stays as ","it was. You can edit it again or approve it."],"lines.script-approved":["Your script for {day} on {platform} is approved. The ","video is being made now."],"lines.script-settled":["The script for {day} on {platform} is already ","approved, so this change was not used."],"lines.month-making-plan":["Payment received. We are making your month plan now: ","every post with its day, time, hook, caption and hashtags, and ","the script of every video. Posts without a video will be ready ","within 24 hours, by {by}. Each video is made only after you ","approve its script. Your first post is planned for {first}."],"month.plan.title":["Your month plan"],"month.plan.lead":["Every post with its day, time, hook, caption and hashtags. ","Posts without a video are already made. A video is made only ","after you approve its script."],"month.plan.window":["Approve or edit each video script by {by}. A script with ","no answer by then is approved as written."],"month.script.label":["Video script"],"month.script.approve":["Approve this script"],"month.script.edit":["Or edit the script"],"month.script.send":["Send my edit"],"month.script.approved":["Script approved"],"month.script.silence":["Approved as written: no answer in time"],"month.script.returned":["Your last edit did not pass our checks and was not used: {why}."]},"ads-order":{belowMinimum:["Your {name} ads were not set up: the share of your budget ","for {name} is AED {daily} a day, and {name} needs at least ","AED {minimum} a day. Nothing was spent. Please raise the ","monthly budget so every platform you chose reaches its ","minimum, or drop {name}. We will then make a new plan and ","ask you to approve it."],retired:["Stopped, replaced by the new plan."]},"ads-run":{costClick:["Your {name} ads were paused after {days} days: each click ","was dearer than we expected, with AED {spent} of your own ","budget spent so far. Nothing was deleted. Tell us if you ","want them started again."],costThousand:["Your {name} ads were paused after {days} days: showing them ","was dearer than we expected, with AED {spent} of your own ","budget spent so far. Nothing was deleted. Tell us if you ","want them started again."]},"intake-website":{"q.exports":["Would you like a video file of a moving scene to keep in your ","hand-off folder? Name the format (MP4 or WebM), the width (1280 ","or 1920) and the frames a second (24, 30, 60 or 120). Big, fast ","files make the build much longer and heavier (1920 at 120 is the ","most we make). Say none if you do not need one."]},"fx-marquee":{pause:["Pause moving text"],play:["Play moving text"]},notices:{siteDeliveredTitle:["Your website is ready to download"],siteDeliveredBody:["It comes as a zip with simple steps to put it ","online."]}}};var In=e=>e===void 0?"":typeof e=="string"?e:e.join(""),Mt=(e,t,o)=>{let r=t.indexOf("."),n=In(e[t.slice(0,r)]?.[t.slice(r+1)]);if(n==="")throw new Error(`no client line ${t}`);return n.replace(/\{(\w+)\}/g,(a,s)=>String(o[s]??a))};function E(e,t={}){let o=e.indexOf("."),r=e.slice(0,o),n=e.slice(o+1),a=Te.lines[r]?.[n]!==void 0,s=Mt(a?Te.lines:Et,e,t),c=!a&&Ae.gated.includes(r);return{en:s,ar:c?Mt(St,e,t):s}}var Fn=e=>Ae.gated.includes(e.slice(0,e.indexOf("."))),le=(e,t)=>e==="ar"&&Fn(t)?"ar":"en",At=(e,t)=>le(e,t)==="ar"?"rtl":"ltr";var Tt="ui-words.",X=!1,ue=new Map,Ct=2e9,Rt=!1,Lt=new Set,Ce=0,Pt=0;function qt(){if(Rt)return;Rt=!0;let e=window.requestAnimationFrame.bind(window),t=window.cancelAnimationFrame.bind(window);window.requestAnimationFrame=o=>X?(ue.set(Ct+=1,o),Ct):e(r=>o(r-Ce)),window.cancelAnimationFrame=o=>{ue.delete(o)||t(o)},window.__mfRaf=e,window.__mfHeld=()=>ue.size}function Hn(e){X=e;let t=window.__mfRaf;if(e)Pt=performance.now();else{Ce+=performance.now()-Pt;let o=ue;ue=new Map,o.forEach(r=>t(n=>r(n-Ce)))}for(let o of document.getAnimations())if(o instanceof CSSAnimation)try{e?o.pause():o.play()}catch{}for(let o of document.querySelectorAll("video"))e&&!o.paused?(Lt.add(o),o.pause()):!e&&Lt.delete(o)&&o.play().catch(()=>{});document.documentElement.toggleAttribute("data-mf-paused",e)}var Bn="[data-mf-pause]{position:fixed;inset-block-end:16px;inset-inline-end:16px;z-index:2147483000;min-block-size:44px;min-inline-size:44px;padding:0 16px;border-radius:22px;border:1px solid rgba(255,255,255,.7);background:rgba(0,0,0,.78);color:#fff;font:600 14px/1 system-ui,-apple-system,sans-serif;cursor:pointer}[data-mf-pause]:focus-visible{outline:3px solid #fff;outline-offset:3px}";function Ot(e){if(document.querySelector("[data-mf-pause]")?.remove(),!e)return null;let t=le(document.documentElement.lang==="ar"?"ar":"en",`${Tt}pause`),o=a=>E(`${Tt}${a}`)[t],r=document.createElement("button");r.type="button",r.setAttribute("data-mf-pause",""),r.setAttribute("aria-pressed",String(X));let n=()=>{r.textContent=o(X?"play":"pause"),r.setAttribute("aria-pressed",String(X))};if(n(),r.addEventListener("click",()=>{Hn(!X),n()}),!document.querySelector("style[data-mf-pause-css]")){let a=document.createElement("style");a.setAttribute("data-mf-pause-css",""),a.textContent=Bn,document.head.append(a)}return document.body.append(r),r}var Re=(e,t,o="")=>{e.setAttribute("data-mf-state",t),o&&e.setAttribute("data-mf-why",o.slice(0,120))};async function Vn(e,t,o,r){let n=e.getAttribute("data-mf-block")??"",a=t[n];if(!a)return Re(e,"fallback","no adapter");try{let s=JSON.parse(e.getAttribute("data-mf-props")||"{}");e.style.position||="relative",e.style.isolation="isolate";let c=await a(e,s,r,o[e.getAttribute("data-mf-at")??""]);return Re(e,"mounted"),c}catch(s){console.warn(`[mf] ${n} kept its fallback: ${s?.message??s}`),Re(e,"fallback",String(s?.message??s))}}function Dt(e){let t=document.createElement("canvas");return t.setAttribute("aria-hidden","true"),t.style.cssText="position:absolute;inset:0;z-index:-1;width:100%;height:100%;pointer-events:none",e.prepend(t),t}var Wn="[data-mf-block] :is(a[href],button,input,select,textarea,summary){position:relative;z-index:1}";function Un(){if(document.querySelector("style[data-mf-stack]"))return;let e=document.createElement("style");e.setAttribute("data-mf-stack",""),e.textContent=Wn,document.head.append(e)}function zt(e,t){qt(),Un();let o=matchMedia("(prefers-reduced-motion: reduce)"),r=window.__mf={reduced:o.matches,mounted:0,total:0,remounts:0,done:!1},n=[...document.querySelectorAll("[data-mf-block]")];r.total=n.length;let a=new Map,s=new Map(n.map(u=>[u,[...u.childNodes].map(m=>m.cloneNode(!0))])),c=u=>{let m={...kt(),reducedMotion:u};return r.reduced=u,r.done=!1,Promise.all(n.map(async p=>{a.set(p,await Vn(p,e,t,m))})).then(()=>{r.mounted=n.filter(p=>p.getAttribute("data-mf-state")==="mounted").length,r.done=!0,Ot(!u&&n.some(p=>p.querySelector("canvas")))})};o.addEventListener?.("change",u=>{for(let m of n){try{a.get(m)?.dispose?.()}catch{}m.replaceChildren(...s.get(m).map(p=>p.cloneNode(!0)))}r.remounts+=1,c(u.matches)}),c(o.matches)}i();i();i();var Gn=["necessary","analytics","marketing","preferences"],Le="mf_consent";function J(){return{version:1,decided:!1,at:null,categories:{necessary:!0,analytics:!1,marketing:!1,preferences:!1}}}function jn(e,t=new Date){let o=J();for(let r of Gn)r!=="necessary"&&e[r]===!0&&(o.categories[r]=!0);return o.decided=!0,o.at=t.toISOString(),o}function $t(e,t){return t==="necessary"?!0:!!e&&e.decided&&e.categories[t]===!0}function Nt(e){return encodeURIComponent(JSON.stringify(e))}function It(e){if(!e)return J();try{let t=JSON.parse(decodeURIComponent(e));if(t.version!==1||typeof t.categories!="object"||t.categories===null)return J();let o=jn(t.categories);return o.decided=t.decided===!0,o.at=typeof t.at=="string"?t.at:null,o.decided?o:J()}catch{return J()}}i();var Ft="mf:consent",Kn=3600*24*182;function Yn(e){for(let t of e.cookie.split(";")){let o=t.indexOf("=");if(o>0&&t.slice(0,o).trim()===Le)return t.slice(o+1).trim()}return null}function Pe(e=document){let t=It(Yn(e)),o=new Set;return{get:()=>t,allows:n=>$t(t,n),set(n){t=n;let a=e.location.protocol==="https:"?";Secure":"";e.cookie=`${Le}=${Nt(n)};Path=/;Max-Age=${Kn};SameSite=Lax${a}`;for(let s of o)s(n);e.dispatchEvent(new CustomEvent(Ft,{detail:n}))},subscribe(n){return o.add(n),()=>{o.delete(n)}}}}i();i();i();var Ht=(e,t=0,o=1)=>Math.min(o,Math.max(t,e));function Bt(e,t,o){let r=t-o;return r>0?Ht(e/r):0}function qe(e,t,o={}){let r=e.defaultView,n=o.rtl??r.getComputedStyle(e.documentElement).direction==="rtl",a=e.createElement("div");a.setAttribute("role","progressbar"),a.setAttribute("aria-label",o.label??"Reading progress"),a.setAttribute("aria-valuemin","0"),a.setAttribute("aria-valuemax","100");let s=a.style;s.cssText=`position:fixed;top:0;inset-inline:0;z-index:2147483000;height:${o.height??3}px;pointer-events:none;background:${o.colour??"currentColor"};transform-origin:${n?"right":"left"} center;transform:scaleX(0)`+(t.reducedMotion?"":";transition:transform 80ms linear"),e.body.append(a);let c=0,u=()=>{c=0;let p=e.documentElement,d=Bt(r.scrollY,p.scrollHeight,r.innerHeight);s.transform=`scaleX(${d})`,a.setAttribute("aria-valuenow",String(Math.round(d*100)))},m=()=>{c||(c=r.requestAnimationFrame(u))};return r.addEventListener("scroll",m,{passive:!0}),r.addEventListener("resize",m,{passive:!0}),u(),{el:a,dispose:()=>{r.removeEventListener("scroll",m),r.removeEventListener("resize",m),r.cancelAnimationFrame(c),a.remove()}}}i();function Vt(e,t,o,r={}){let n=r.threshold??6,a=r.revealAt??80;if(t<=a)return!1;let s=t-e;return Math.abs(s)<n?o:s>0}function Oe(e,t,o={}){let r=e.ownerDocument,n=r.defaultView,a=e.style,s=r.defaultView.getComputedStyle(e).position==="static",c={position:a.position,top:a.top};s&&(a.position="sticky",a.top||="0"),a.transition=t.reducedMotion?"none":"transform 220ms ease";let u=n.scrollY,m=!1,p=0,d=w=>{m=w,a.transform=w?"translateY(-100%)":"translateY(0)",e.toggleAttribute("data-hidden",w)},h=()=>{p=0;let w=n.scrollY,M=e.contains(r.activeElement);d(M?!1:Vt(u,w,m,o)),(M||w<=(o.revealAt??80)||Math.abs(w-u)>=(o.threshold??6))&&(u=w)},v=()=>{p||(p=n.requestAnimationFrame(h))},S=()=>d(!1);return n.addEventListener("scroll",v,{passive:!0}),e.addEventListener("focusin",S),{hidden:()=>m,dispose:()=>{n.removeEventListener("scroll",v),e.removeEventListener("focusin",S),n.cancelAnimationFrame(p),a.transform="",a.transition="",e.removeAttribute("data-hidden"),s&&(a.position=c.position,a.top=c.top)}}}i();function Wt(e){let t=e.navigator,o=e.document;return{share:typeof t.share=="function"?r=>t.share(r):void 0,canShare:typeof t.canShare=="function"?r=>t.canShare(r):void 0,writeText:t.clipboard?.writeText?r=>t.clipboard.writeText(r):void 0,execCopy:r=>{let n=o.activeElement,a=o.createElement("textarea");a.value=r,a.setAttribute("readonly",""),a.style.cssText="position:fixed;opacity:0;top:0",o.body.append(a),a.select();try{return o.execCommand("copy")}catch{return!1}finally{a.remove(),n?.focus?.({preventScroll:!0})}}}}async function Ut(e,t){if(t.share&&(!t.canShare||t.canShare(e)))try{return await t.share(e),"shared"}catch(o){if(o.name==="AbortError")return"cancelled"}if(t.writeText)try{return await t.writeText(e.url),"copied"}catch{}try{if(t.execCopy?.(e.url))return"copied"}catch{}return"failed"}function De(e,t,o){let r=e.ownerDocument.defaultView,n=!1,a=()=>{n||(n=!0,Ut(t(),Wt(r)).then(s=>{e.dataset.shareResult=s,o?.(s)}).finally(()=>{n=!1}))};return e.addEventListener("click",a),{dispose:()=>e.removeEventListener("click",a)}}i();var Xn=new Set(["INPUT","TEXTAREA","SELECT"]),Jn=new Set(["textbox","searchbox","combobox","spinbutton"]);function Gt(e){let t=e;if(!t||!t.tagName)return!1;if(Xn.has(t.tagName)||t.isContentEditable)return!0;let o=t.getAttribute?.("contenteditable");return o!=null&&o!=="false"?!0:Jn.has(t.getAttribute?.("role")??"")}function jt(e){return e.ctrlKey||e.metaKey||e.altKey||e.isComposing||Gt(e.target)?null:Zn(e)??(e.key.length===1?e.key.toLowerCase():e.key)}function Zn(e){if(e.key.length===0||/^[\x00-\x7f]/.test(e.key)||!e.code)return null;let t=/^Key([A-Z])$/.exec(e.code);return t?t[1].toLowerCase():e.code==="Slash"&&!e.shiftKey?"/":null}function ze(e,t){let o=r=>{if(r.defaultPrevented)return;let n=r.composedPath?.()[0],a=jt({key:r.key,code:r.code,shiftKey:r.shiftKey,ctrlKey:r.ctrlKey,metaKey:r.metaKey,altKey:r.altKey,isComposing:r.isComposing,target:n??r.target}),s=a===null?void 0:t[a];s&&(r.preventDefault(),s(r))};return e.addEventListener("keydown",o),{dispose:()=>e.removeEventListener("keydown",o)}}i();function Kt(e,t){return e.relatedTarget===null&&e.clientY<=t}function $e(e,t,o){let r=o.edge??8,n=!1;if(e.defaultView?.matchMedia?.("(hover: none)").matches)return{fired:()=>!1,dispose:()=>{}};let a=s=>{n||!t.get().decided||!Kt(s,r)||(n=!0,o.show(),e.removeEventListener("mouseout",a))};return e.addEventListener("mouseout",a),{fired:()=>n,dispose:()=>e.removeEventListener("mouseout",a)}}i();function Qn(e,t,o){let r=[];for(let n=0;n<=o;n++){let a=n/o*(Math.PI/2),s=Math.cos(a)**(2/t),c=Math.sin(a)**(2/t);r.push([e-e*s,e-e*c])}return r}function Yt(e,t,o={}){let r=Math.max(0,Math.min(o.radius??Math.min(e,t)*.28,e/2,t/2)),n=Number.isFinite(o.n)?Math.max(.5,o.n):4,a=Number.isFinite(o.steps)?Math.max(1,Math.floor(o.steps)):12,s=Qn(r,n,a),c=[...s].reverse();return[...s,...c.map(([u,m])=>[e-u,m]),...s.map(([u,m])=>[e-u,t-m]),...c.map(([u,m])=>[u,t-m])]}function Xt(e,t,o={}){let r=n=>`${Math.round(n*100)/100}px`;return"polygon("+Yt(e,t,o).map(([n,a])=>`${r(n)} ${r(a)}`).join(", ")+")"}function Ne(e,t={}){let o=e.style.clipPath,r=()=>{let a=e.offsetWidth,s=e.offsetHeight;a>0&&s>0&&(e.style.clipPath=Xt(a,s,t))};r();let n=typeof ResizeObserver>"u"?null:new ResizeObserver(r);return n?.observe(e),{dispose:()=>{n?.disconnect(),e.style.clipPath=o}}}i();var xe=e=>(e.textContent??"").replace(/\s+/g," ").trim();function Jt(e,t){let o=e.innerHTML,r=xe(e);e.textContent="";try{return t(r)}catch(n){throw e.innerHTML=o,n}}function ea(e){let t=e.ownerDocument,o=e.style.cssText,r=t.activeElement;e.hidden=!0;let n=e.querySelector("button")??Object.assign(t.createElement("button"),{type:"button",textContent:"\xD7"});n.isConnected||(n.setAttribute("aria-label","Close"),e.append(n));let a=()=>{e.hidden=!0,e.style.cssText=o,e.tabIndex=-1,r?.focus?.()},s=u=>{u.key==="Escape"&&a()};n.addEventListener("click",a),e.addEventListener("keydown",s);let c=$e(t,{get:()=>Pe(t).get()},{show(){e.setAttribute("role","dialog"),e.setAttribute("aria-label",xe(e).slice(0,80)),e.style.cssText=`${o};position:fixed;inset-block-start:1rem;inset-inline:0;margin-inline:auto;z-index:2147483000;inline-size:min(28rem,calc(100vw - 2rem))`+(getComputedStyle(e).backgroundColor==="rgba(0, 0, 0, 0)"?";background:Canvas;color:CanvasText":""),e.hidden=!1,e.tabIndex=-1,e.focus()}});return{dispose(){c.dispose(),n.removeEventListener("click",a),e.removeEventListener("keydown",s),e.hidden=!1,e.style.cssText=o,e.removeAttribute("role"),e.removeAttribute("aria-label")}}}var Zt=(e,t,o)=>{let r=e.ownerDocument;if(t.mode==="progress")return{dispose:qe(r,o,{colour:t.colour,height:t.height,label:xe(e)||void 0}).dispose};if(t.mode==="exit")return ea(e);if(t.mode==="hide")return{dispose:Oe(e,o).dispose};if(t.mode==="keys"){let n=r.defaultView,a=()=>Math.round(n.innerHeight*.8),s=r.querySelector("input[type=search],input[type=text],input:not([type])"),c={j:()=>n.scrollBy({top:a(),behavior:"auto"}),k:()=>n.scrollBy({top:-a(),behavior:"auto"})};return s&&(c["/"]=()=>s.focus()),{dispose:ze(r,c).dispose}}return t.mode==="squircle"?{dispose:Ne(e,{radius:t.radius}).dispose}:Jt(e,n=>{let a=r.createElement("button");a.type="button",a.textContent=n,e.append(a);let s=De(a,()=>({title:r.title,url:location.href}));return{dispose(){s.dispose(),a.remove()}}})};i();i();i();function Qt(e=4,t=30){let o=[];return{ms:e,record(r){o.push(r>e),o.length>t&&o.shift()},over:()=>o.filter(Boolean).length,tooSlow:()=>o.length>=t&&o.filter(Boolean).length>t/2,reset:()=>{o.length=0}}}function eo(e,t,o){let r=0,n=0,a=!1,s=u=>{if(r=0,a)return;let m=performance.now(),p=e(u,n?u-n:16);n=u,t.record(performance.now()-m),t.tooSlow()&&(t.reset(),o?.()),p?r=requestAnimationFrame(s):n=0},c=()=>{!r&&!a&&(r=requestAnimationFrame(s))};return c(),Object.assign((()=>{a=!0,cancelAnimationFrame(r)}),{wake:c})}i();var ta={audio:!1,video:{facingMode:"user",width:{ideal:640},height:{ideal:480}}},oa=new Set(["NotAllowedError","SecurityError","PermissionDeniedError"]),ra=e=>oa.has(e?.name??""),na=()=>typeof navigator>"u"?null:navigator.mediaDevices??null;function to(e={}){let t=e.media===void 0?na():e.media,o="idle",r=null,n=0,a=new Set,s=d=>{if(d!==o){o=d;for(let h of a)h(d)}},c=d=>d.getTracks().forEach(h=>h.stop());function u(){n++,r&&c(r),r=null,(o==="live"||o==="asking")&&s("idle")}async function m(d){if(!d.isTrusted||d.type!=="click")return null;if(o==="live"||o==="asking")return r;if(!t)return s("unavailable"),null;let h=++n;s("asking");try{let v=await t.getUserMedia(ta);return h!==n?(c(v),null):(r=v,s("live"),v.getTracks().forEach(S=>S.addEventListener?.("ended",()=>{r===v&&u()},{once:!0})),v)}catch(v){return h===n&&s(ra(v)?"denied":"unavailable"),null}}let p=e.store?.subscribe(d=>{d.decided||u()});return{state:()=>o,request:m,stop:u,subscribe(d){return a.add(d),()=>{a.delete(d)}},dispose(){p?.(),u(),a.clear()}}}i();var ro=e=>e.lowMemory||e.saveData?18:e.width<600?12:14;function no(e,t){let o=Math.min(96,Math.max(8,Math.round(e/t)));return{cols:o,rows:Math.max(6,Math.round(o*3/4))}}function aa(e,t,o,r,n,a){let s=0,c=0,u=0,m=0;for(let p=a[0];p<a[1];p++)for(let d=n[0];d<n[1];d++){let h=(p*r+d)*4;s+=o[h],c+=o[h+1],u+=o[h+2],m++}e[t]=s/m,e[t+1]=c/m,e[t+2]=u/m}function ao(e,t,o,r,n=!0){let a=new Uint8ClampedArray(r.cols*r.rows*3),s=(c,u,m)=>{let p=Math.floor(c*m/u);return[p,Math.max(p+1,Math.floor((c+1)*m/u))]};for(let c=0;c<r.rows;c++)for(let u=0;u<r.cols;u++){let m=n?r.cols-1-u:u;aa(a,(c*r.cols+u)*3,e,t,s(m,r.cols,t),s(c,r.rows,o))}return a}function io(e,t,o){let r=new Uint8ClampedArray(o.cols*o.rows*3);if(e.length!==t.cols*t.rows*3)return r;for(let n=0;n<o.rows;n++){let a=Math.min(t.rows-1,Math.floor(n*t.rows/o.rows));for(let s=0;s<o.cols;s++){let c=Math.min(t.cols-1,Math.floor(s*t.cols/o.cols)),u=(a*t.cols+c)*3,m=(n*o.cols+s)*3;r[m]=e[u],r[m+1]=e[u+1],r[m+2]=e[u+2]}}return r}function so(e,t){let o=Math.max(2,t)-1;for(let r=0;r<e.length;r++)e[r]=Math.round(e[r]/255*o)/o*255;return e}var ia=e=>Math.round(e*.35);function sa(e,t,o=.45){return t<=0||e<0||e>=t?0:o*(1-e/t)**2}function oo(e,t,o,r,n,a){let s=(r*n+o)*3;e.fillStyle=`rgb(${t[s]},${t[s+1]},${t[s+2]})`,e.fillRect(a[0],a[1],a[2],a[3])}function co(e,t,o,r,n={}){let a=n.gap??1,{cols:s,rows:c}=o,u=n.reflect?ia(c):0,m=r.w/s,p=r.h/(c+u);e.globalAlpha=1,e.fillStyle="#08080A",e.fillRect(0,0,r.w,r.h);for(let d=0;d<c;d++)for(let h=0;h<s;h++)oo(e,t,h,d,s,[h*m+a/2,d*p+a/2,m-a,p-a]);for(let d=0;d<u;d++){e.globalAlpha=sa(d,u);for(let h=0;h<s;h++)oo(e,t,h,c-1-d,s,[h*m+a/2,(c+d)*p+a/2,m-a,p-a])}e.globalAlpha=1}i();var Ie=(e,t,o)=>e+(t-e)*o;function lo(e,t){let o=e*374761393+t*668265263|0;return o=Math.imul(o^o>>>13,1274126177),((o^o>>>16)>>>0)/4294967295}function ca(e){let t=[14,30,64],o=[238,150,84],r=Math.min(1,e/.72);return[Ie(t[0],o[0],r),Ie(t[1],o[1],r),Ie(t[2],o[2],r)]}function uo(e){let{cols:t,rows:o}=e,r=new Uint8ClampedArray(t*o*3);for(let n=0;n<o;n++)for(let a=0;a<t;a++){let s=n/o,c=(n*t+a)*3,u=ca(s);Math.hypot((a/t-.68)*1.33,s-.5)<.13&&(u=[255,222,150]);let p=.1+.4*lo(Math.floor(a/2),7);s>1-p&&(u=lo(a,n)>.82?[250,200,110]:[10,16,34]),r[c]=u[0],r[c+1]=u[1],r[c+2]=u[2]}return r}i();var la=["on","off","again","note","label","stillLabel","idle","asking","live","snapshot","denied","unavailable"],mo=e=>({dir:At(e,"fx-webcam.on"),...Object.fromEntries(la.map(t=>[t,E(`fx-webcam.${t}`)[e]]))}),ua=mo("en"),ma=mo("ar"),po=e=>e==="ar"?ma:ua;i();var fo=`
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
`;function pa(e){if(e.querySelector("style[data-wcg]"))return;let t=e.createElement("style");t.dataset.wcg="",t.textContent=fo,e.head.append(t)}function U(e,t,o){let r=document.createElement(e);return r.className=t,o?.append(r),r}function ho(e,t){let o=po(t.lang??"en");pa(document);let r=U("div","wcg",e);r.dir=o.dir;let n=U("div","wcg__view",r),a=U("canvas","wcg__canvas",n);a.setAttribute("role","img");let s=U("video","wcg__video",n);s.muted=!0,s.playsInline=!0,s.setAttribute("aria-hidden","true");let c=U("button","wcg__btn",r);c.type="button";let u=U("p","wcg__status",r);u.setAttribute("role","status"),U("p","wcg__note",r).textContent=o.note;let m=to({...t.media!==void 0?{media:t.media}:{},...t.store?{store:t.store}:{}}),p=document.createElement("canvas"),d=p.getContext("2d",{willReadFrequently:!0}),h=a.getContext("2d"),v={cols:8,rows:6},S=new Uint8ClampedArray(0),w="idle",M=0,g=null,A=()=>({w:a.width,h:a.height}),z=()=>co(h,S,v,A(),{reflect:!0,gap:Math.max(1,a.width/400)}),se=()=>{S=uo(v),z()},ve={idle:o.idle,asking:o.asking,live:o.live,snapshot:o.snapshot,denied:o.denied,unavailable:o.unavailable};function T(_){w=_;let N=_==="live";u.textContent=ve[_],c.textContent=N?o.off:_==="snapshot"?o.again:o.on,c.disabled=_==="asking",a.setAttribute("aria-label",N||_==="snapshot"?o.label:o.stillLabel),!N&&_!=="snapshot"&&_!=="asking"&&se()}function ce(){let _=Math.max(160,Math.round(n.clientWidth||320)),N=Math.min(2,t.env.dpr||1),xt=no(_,ro({...t.env,width:_}));S.length&&(S=io(S,v,xt)),v=xt,a.width=Math.round(_*N),a.height=Math.round(_*.75*N),p.width=v.cols,p.height=v.rows,d.imageSmoothingQuality="high",w==="live"||w==="snapshot"?z():se()}function Sn(){if(s.readyState<2||s.videoWidth===0)return!0;d.drawImage(s,0,0,v.cols,v.rows);let _=d.getImageData(0,0,v.cols,v.rows).data;return S=so(ao(_,v.cols,v.rows,v),8),z(),M++,t.env.reducedMotion?(En(),!1):!0}function En(){w="snapshot",Y(),T("snapshot")}function Y(){g?.(),g=null,m.stop(),s.srcObject=null}async function Mn(_){s.srcObject=_;try{await s.play()}catch{}m.state()==="live"&&(g=eo(Sn,Qt(12)))}m.subscribe(_=>{if(_==="live"){T("live");return}_==="idle"&&w==="snapshot"||(_==="idle"&&(g?.(),g=null,s.srcObject=null),T(_))}),c.addEventListener("click",_=>{if(m.state()==="live"){Y();return}m.request(_).then(N=>{N&&Mn(N)})});let gt=()=>Y(),vt=()=>{document.hidden&&Y()};addEventListener("pagehide",gt),document.addEventListener("visibilitychange",vt);let bt=typeof ResizeObserver>"u"?null:new ResizeObserver(()=>ce());return bt?.observe(n),ce(),T("idle"),{canvas:a,button:c,state:()=>w,frames:()=>M,stop:Y,destroy(){Y(),m.dispose(),bt?.disconnect(),removeEventListener("pagehide",gt),document.removeEventListener("visibilitychange",vt),r.remove()}}}var go=(e,t,o)=>{let r=ho(e,{env:o,lang:t.lang});return{dispose:()=>r.destroy()}};i();i();i();var vo=`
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
`.trim(),da={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"},Z=e=>e.replace(/[&<>"]/g,t=>da[t]??t),fa=new RegExp("^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\\([\\d\\s.,%]+\\)|hsla?\\([\\d\\s.,%deg]+\\))$","i"),bo=(e,t)=>e!==void 0&&fa.test(e.trim())?e.trim():t;i();var ha={loading:E("motion.loading"),thinking:E("motion.thinking"),ask:E("motion.askTheAssistant")},G=(e,t,o)=>Z(o??ha[e]?.[t]??e),xo=`
@keyframes mfu-bob{0%,80%,100%{transform:scale(.5);opacity:.35}40%{transform:scale(1);opacity:1}}`,ga=`
.mfu-dots i{width:.6em;height:.6em;border-radius:50%;
background:var(--mfu-accent);animation:mfu-bob 1.2s ease-in-out infinite both}
.mfu-dots i:nth-child(2){animation-delay:.15s}
.mfu-dots i:nth-child(3){animation-delay:.3s}
`+xo,va=`
.mfu-bar b{position:relative;display:block;width:9em;height:.32em;
border-radius:1em;background:var(--mfu-soft);overflow:hidden}
.mfu-bar b::after{content:"";position:absolute;inset:0;width:40%;
border-radius:inherit;background:var(--mfu-accent);
animation:mfu-slide 1.4s ease-in-out infinite}
@keyframes mfu-slide{from{transform:translateX(calc(-100% * var(--mfu-dir)))}
to{transform:translateX(calc(250% * var(--mfu-dir)))}}`,ba=`
.mfu-ring b{width:1.6em;height:1.6em;border-radius:50%;
border:.2em solid var(--mfu-soft);border-top-color:var(--mfu-accent);
animation:mfu-spin .9s linear infinite}
[dir=rtl] .mfu-ring b{animation-direction:reverse}
@keyframes mfu-spin{to{transform:rotate(360deg)}}`,xa=`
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
.mfu-think i:nth-of-type(3){animation-delay:.3s}`,ya=`
.mfu-pill{padding:.45em 1.1em .45em .6em;border-radius:2em;
background:var(--mfu-ink);color:#fff;padding-inline:.6em 1.1em}
.mfu-pill u{position:relative;width:1.5em;height:1.5em;border-radius:50%;
background:var(--mfu-accent);text-decoration:none}
.mfu-pill u::after{content:"";position:absolute;inset:0;border-radius:50%;
background:var(--mfu-accent);opacity:0;animation:mfu-ping 2s ease-out infinite}
@keyframes mfu-ping{from{transform:scale(1);opacity:.6}
to{transform:scale(2.2);opacity:0}}`,yo={"loader-dots":{css:ga,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-dots" role="status" aria-label="${G("loading",t,e.label)}"><i></i><i></i><i></i></div>`},"loader-bar":{css:va,animates:["transform"],html:(e,t)=>`<div class="mfu mfu-bar" role="status" aria-label="${G("loading",t,e.label)}"><b></b></div>`},"loader-ring":{css:ba,animates:["transform"],html:(e,t)=>`<div class="mfu mfu-ring" role="status" aria-label="${G("loading",t,e.label)}"><b></b></div>`},thinking:{css:xa+xo,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-think" role="status"><i></i><i></i><i></i><span>${G("thinking",t,e.label)}\u2026</span></div>`},"assistant-pill":{css:ya,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-pill" role="button" tabindex="0"><u></u><span>${G("ask",t,e.label)}</span></div>`}};i();var wa=`
.mfu-orb{position:relative;width:7em;height:7em;border-radius:50%;
justify-content:center;background:radial-gradient(circle at 35% 30%,#fff,
var(--mfu-accent) 45%,#1e3a8a);box-shadow:0 0 2.5em var(--mfu-accent)}
.mfu-orb::before,.mfu-orb::after{content:"";position:absolute;inset:0;
border-radius:50%;border:2px solid var(--mfu-accent);
animation:mfu-halo 3s ease-out infinite}
.mfu-orb::after{animation-delay:1.5s}
@keyframes mfu-halo{from{transform:scale(1);opacity:.7}
to{transform:scale(1.7);opacity:0}}`,ka=`
.mfu-card{position:relative;display:block;width:16em;padding:1.2em 1.4em;
border-radius:1em;background:#0f172a;color:#f8fafc;overflow:hidden}
.mfu-card::before{content:"";position:absolute;inset:-40% -40% auto auto;
inset-inline:auto -40%;width:70%;height:90%;border-radius:50%;
background:var(--mfu-accent);opacity:.45;filter:blur(2.2em);
animation:mfu-drift 6s ease-in-out infinite alternate}
.mfu-card>*{position:relative}.mfu-card strong{display:block}
@keyframes mfu-drift{from{transform:translateX(calc(-30% * var(--mfu-dir)))
scale(.8);opacity:.2}to{transform:translateX(0) scale(1);opacity:.45}}`,_a=`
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
to{transform:scaleY(1);opacity:1}}`,Sa=(e,t)=>new Intl.NumberFormat(t?"ar-AE":"en-AE").format(e),Ea=e=>["sat","sun","mon","tue","wed"].map(t=>E(`motion.day.${t}`)[e]),wo={orb:{css:wa,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-orb" role="img" aria-label="${G("thinking",t,e.label)}"></div>`},"glow-card":{css:ka,animates:["transform","opacity"],html:(e,t)=>`<div class="mfu mfu-card"><strong>${Z(e.label??E("motion.weeklyReport")[t])}</strong><span>${E("motion.campaignsLive")[t]}</span></div>`},"chart-bars":{css:_a,animates:["transform","opacity"],html:(e,t)=>{let o=(e.values??[40,65,50,85,70]).map(a=>Math.min(100,Math.max(0,Math.round(a)))),r=e.names??Ea(t),n=o.map((a,s)=>`<div style="--n:${s}"><i style="height:${a}%"></i><span>${Z(r[s]??"")} ${Sa(a,t==="ar")}</span></div>`).join("");return`<div class="mfu mfu-chart" role="img" aria-label="${Z(e.label??E("motion.enquiries")[t])}">${n}</div>`}}};i();var ko=(e,t,o={})=>({type:"string",default:e,description:t,...o});var Ma=(e,t)=>({type:"boolean",default:e,description:t}),_o=(e,t,o)=>({type:"string",default:e,enum:t,description:o}),Aa=e=>({type:"object",properties:e,additionalProperties:!1});var So=e=>[{id:"ui-motion-piece",package:"@payroll/marketing-ui-motion",family:"ui",kind:"markup",mount:"uiMotionPiece",what:"Small motion pieces (the id prop) as plain HTML and CSS.",props:Aa({id:_o(e[0]??"",e,"Which piece"),lang:_o("en",["en","ar"],"Language and direction"),label:ko("","Replaces the default words"),accent:ko("#2b6cb0","Accent colour as a plain CSS colour"),still:Ma(!1,"Show the finished picture, no animation")}),budget:{gzipBytes:1e3},reducedMotion:"Animation is off; the finished picture shows.",rtl:{supported:!0,how:"Arabic sets dir=rtl; slides and spins flip."},fallback:"The piece is plain HTML and CSS; no script is needed.",needs:["none"]}];var Ta={...yo,...wo},Ca=[{id:"loader-dots",group:"loaders",title:E("motion.dotsLoader")},{id:"loader-bar",group:"loaders",title:E("motion.barLoader")},{id:"loader-ring",group:"loaders",title:E("motion.ringLoader")},{id:"thinking",group:"thinking",title:E("motion.thinkingState")},{id:"assistant-pill",group:"assistant",title:E("motion.assistantPill")},{id:"orb",group:"orbs",title:E("motion.orb")},{id:"glow-card",group:"cards",title:E("motion.glowCard")},{id:"chart-bars",group:"charts",title:E("motion.animatedChartBars")}],Ra=Ca.map(e=>e.id);function Eo(e,t={}){let o=Ta[e];if(!o)throw new Error(`unknown ui-motion piece: ${e}`);let r=le(t.lang??"en","motion.loading"),n=o.html({...t,lang:r},r).replace('class="mfu',`class="mfu${t.still?" mfu-still":""}`);return n=n.replace('<div class="mfu',`<div dir="${r==="ar"?"rtl":"ltr"}" lang="${r}" style="--mfu-accent:${bo(t.accent,"#3b82f6")}" class="mfu`),{id:e,lang:r,html:n,css:`${vo}
${o.css}`.trim(),animates:o.animates}}var dl=So(Ra);i();i();var La=[{id:"rise",label:"Rise",ease:"expo",dur:.6,each:.04,hidden:()=>({opacity:0,y:.6})},{id:"drop",label:"Drop",ease:"out",dur:.55,each:.045,hidden:()=>({opacity:0,y:-.7})},{id:"fade",label:"Fade",ease:"smooth",dur:.5,each:.05,hidden:()=>({opacity:0})},{id:"blur",label:"Blur",ease:"out",dur:.7,each:.05,hidden:()=>({opacity:0,blur:.3})},{id:"pop",label:"Pop",ease:"back",dur:.5,each:.04,hidden:()=>({opacity:0,scale:.2})},{id:"spin",label:"Spin",ease:"expo",dur:.7,each:.05,hidden:e=>({opacity:0,rotate:e.i%2?-80:80,scale:.6})},{id:"slide",label:"Slide",ease:"expo",dur:.6,each:.04,hidden:e=>({opacity:0,x:-e.sign*.8})},{id:"wave",label:"Wave",ease:"out",dur:.7,each:.05,hidden:e=>({opacity:0,y:.7*Math.sin(e.i*.9+.6)})},{id:"zoom",label:"Zoom",ease:"out",dur:.7,each:.05,order:"centre",hidden:()=>({opacity:0,scale:2.2,blur:.15})},{id:"wipe",label:"Wipe",ease:"inOut",dur:.5,each:.05,hidden:()=>({wipe:0})}];function Mo(e,t){return{id:`${e.id}-${t}`,family:e.id,kind:t,ease:e.ease,dur:e.dur,each:e.each,order:e.order??"first",label:`${e.label} ${t}`,frame:o=>t==="in"?{from:e.hidden(o),to:{}}:{from:{},to:e.hidden(o)}}}var Ao=La.flatMap(e=>[Mo(e,"in"),Mo(e,"out")]),Fe=Ao.map(e=>e.id);i();i();var To=`#version 300 es
in vec2 p;
void main(){gl_Position=vec4(p,0.,1.);}`,Pa=`#version 300 es
precision highp float;
uniform float u_a;uniform vec2 u_res;uniform float u_scale;
uniform float u_i;uniform float u_x;uniform vec3 u_c[5];
uniform vec3 u_p;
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
`,qa=`
void main(){vec2 p=(gl_FragCoord.xy*2.-u_res)/u_res.y/u_scale;
vec2 d=p-u_p.xy;float f=u_p.z*exp(-dot(d,d)*1.8);
p+=d*f*.3;
vec3 c=shade(p);
c+=f*.08*u_i*(c+.15);
c+=(hs(gl_FragCoord.xy)-.5)/255.;
o=vec4(clamp(c,0.,1.),1.);}
`,He=e=>Pa+e+qa;i();i();i();var Be=9,Na=Be*10.8,Ll=`
.tp{position:absolute;inset:0;display:flex;flex-wrap:wrap;gap:0 .3em;
align-content:center;justify-content:center;text-align:center;
padding:0 8%;color:var(--ink);font:700 calc(var(--u)*${Be})/1.35
var(--display)}
.tp.rtl{letter-spacing:0;line-height:1.7}
.tp .w{display:inline-block;white-space:nowrap}
.tp .g{display:inline-block;will-change:transform,opacity}
.tp .hot{color:var(--accent)}`;i();var Ia=(e,t,o={})=>({type:"string",default:e,description:t,...o}),Fa=(e,t,o,r)=>({type:"number",default:e,minimum:t,maximum:o,description:r});var Ha=(e,t,o)=>({type:"string",default:e,enum:t,description:o}),Ba=e=>({type:"object",properties:e,additionalProperties:!1});var Va=[{id:"text-preset",package:"@payroll/marketing-text-presets",family:"type",kind:"markup",mount:"textPiece",what:"Twenty named per-glyph headline presets, ten in and ten out, returned as page CSS and markup.",props:Ba({text:Ia("Dubai","The headline"),preset:Ha("rise-in",Fe,"Which preset"),start:Fa(.25,0,10,"Seconds before it begins")}),budget:{gzipBytes:1e3},reducedMotion:"The finished headline shows; no animation runs.",rtl:{supported:!0,how:"Glyph order and travel flip; cursive text moves whole."},fallback:"The headline as plain HTML text, fully visible.",needs:["none"]}];i();i();var Ga=new Set(["input","img","br","hr","source","meta","link","wbr"]),ja={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"\u2019",lsquo:"\u2018",rdquo:"\u201D",ldquo:"\u201C",sbquo:"\u201A",bdquo:"\u201E",mdash:"\u2014",ndash:"\u2013",hellip:"\u2026",middot:"\xB7",bull:"\u2022",copy:"\xA9",reg:"\xAE",trade:"\u2122",laquo:"\xAB",raquo:"\xBB",times:"\xD7",deg:"\xB0",euro:"\u20AC"},Ro=e=>e.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(t,o)=>{if(o[0]==="#"){let r=o[1].toLowerCase()==="x"?parseInt(o.slice(2),16):parseInt(o.slice(1),10);return Number.isInteger(r)&&r>0&&r<=1114111&&!(r>=55296&&r<=57343)?String.fromCodePoint(r):t}return ja[o.toLowerCase()]??t});function Ka(e){let t={},o=/([^\s=/>"']+)(?:\s*=\s*("([^"]*)"|'([^']*)'|[^\s>]+))?/g;for(let r=o.exec(e);r;r=o.exec(e))t[r[1].toLowerCase()]=Ro(r[3]??r[4]??r[2]??"");return t}function Lo(e){let t={tag:"#",attrs:{},kids:[]},o=[t],r=/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)([^>]*)>|[^<]+|</g;for(let n=r.exec(e);n;n=r.exec(e)){let a=o[o.length-1];if(n[2]===void 0)n[0].startsWith("<!--")||a.kids.push(Ro(n[0]));else if(n[1]){let s=o.map(c=>c.tag).lastIndexOf(n[2].toLowerCase());s>0&&(o.length=s)}else{let s={tag:n[2].toLowerCase(),attrs:Ka(n[3]),kids:[]};a.kids.push(s),!Ga.has(s.tag)&&!/\/\s*$/.test(n[3])&&o.push(s)}}return t.kids}var Ya=new Set(["script","style","input","select","option","button","textarea"]);function k(e,t=Ya){let o=[];for(let r of e)typeof r=="string"?o.push(r):t.has(r.tag)||o.push(" ",k(r.kids,t)," ");return o.join("").replace(/\s+/g," ").trim()}function C(e,...t){let o=[];for(let r of e)typeof r!="string"&&(t.includes(r.tag)&&o.push(r),o.push(...C(r.kids,...t)));return o}i();i();var R=e=>({ok:!0,props:e}),q=e=>({ok:!1,why:e});var Ve=e=>e.replace(/\s+/g," ").trim(),Xa=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,Po={orb:'orbs used to mean "smart"',thinking:'"thinking" dots where nothing is being made',"loader-dots":'"thinking" dots where nothing is being made',"assistant-pill":'a pill that stands for "smart" and does nothing'};function Ja(e,t,o){let r=o.id??"loader-bar";if(Po[r])return q(`${e}: "${r}" is refused by the UI bans (ui-bans-2, part C): ${Po[r]}`);let n=C(t,"p","h2","h3","h4","strong","span","small","figcaption","caption").map(c=>k(c.kids)).filter(Boolean),a=String(o.label??"")||n[0]||k(t.filter(c=>typeof c=="string"));if(!a)return q(`${e}: the piece needs the client's own words (the label prop, or a first line in the fallback)`);if(r==="glow-card")return n.length<2?q(`${e}: glow-card needs two lines in its fallback (a title and a note), both the client's own`):R({label:n[0],note:n[1]});if(r!=="chart-bars")return R({label:a});let s=C(t,"li").map(c=>({name:k(c.kids),v:Xa(c.attrs["data-value"])}));return s.length<2||s.some(c=>!c.name||c.v===void 0)?q(`${e}: chart-bars needs two or more <li data-value="0-100">name</li> bars of the client's own figures`):R({label:a,names:s.map(c=>c.name),values:s.map(c=>c.v)})}function Za(e,t,o){let r=Ve(String(o.text??""));if(!r)return q(`${e}: "text" must be the client's own headline (the sample "Dubai" is never used)`);let n=Ve(k(t));return n===r?R({text:r}):q(`${e}: the fallback must read the same headline as "text" ("${r}"); it reads "${n}"`)}function Qa(e,t,o){let r=o.layers??[],n=p=>r.filter(d=>d.kind===p).length,a=r.find(p=>p.kind==="scene"&&!["sdf-solid","env-scene"].includes(p.scene??"sdf-solid"));if(a)return q(`${e}: scene layer "${a.id}" must name sdf-solid or env-scene`);let s=C(t,"video").map(p=>p.attrs.src??C(p.kids,"source")[0]?.attrs.src??"");if(s.length<n("video")||s.some(p=>!p))return q(`${e}: ${n("video")} video layer(s) need that many <video src="..."> of the order's own clips in the fallback`);let c=C(t,"img").map(p=>p.attrs.src??""),u=C(t,"p","h2","h3","h4","figcaption").map(p=>k(p.kids)).filter(Boolean);if(c.length<n("image")||c.some(p=>!p))return q(`${e}: ${n("image")} image layer(s) need that many <img src="..."> of the order's own pictures in the fallback`);if(u.length<n("text"))return q(`${e}: ${n("text")} text layer(s) need that many lines of the client's own words in the fallback`);let m=C(t,"img").map(p=>Ve(p.attrs.alt??""));return R({images:c.slice(0,n("image")),words:u.slice(0,n("text")),alts:m.filter(Boolean),videos:s.slice(0,n("video")),files:[...c.slice(0,n("image")),...s.slice(0,n("video"))]})}var We={"ui-motion-piece":Ja,"text-preset":Za,"layer-stack":Qa};var Ue=e=>e!==void 0&&e!==""&&Number.isFinite(Number(e))?Number(e):void 0,I=(e,...t)=>C(e,...t)[0],F=(e,t)=>q(`${e} needs ${t} in its fallback markup`),Do=(e,t)=>{let o=k(t);return o||F(e,"the client's own label text")},zo=e=>typeof e!="string";function qo(e,t){let o=Do(e,t);if(zo(o))return o;let r=C(t,"input").some(n=>"checked"in n.attrs);return R({label:o,defaultChecked:r})}function Oo(e,t,o){let r=Do(e,t);if(zo(r))return r;let n=C(t,"input").find(c=>c.attrs.type===o);if(!n)return F(e,`an <input type="${o}">`);let a={};for(let c of["min","max","step"]){let u=Ue(n.attrs[c]);u!==void 0&&(a[c]=u)}let s=Ue(n.attrs.value);return R({label:r,tune:a,...s===void 0?{}:{defaultValue:s}})}function ei(e,t){let o=I(t,"input"),r=I(t,"label"),n=r?k(r.kids):k(t);if(!n)return F(e,"a <label> with the client's own words");let a=I(t,"small","p"),s=["tel","email"].includes(o?.attrs.type??"")?o.attrs.type:"text";return R({label:n,type:s,ltr:s!=="text",...a?{hint:k(a.kids)}:{},...o?.attrs.value?{defaultValue:o.attrs.value}:{}})}function ti(e,t){let o=C(t,"option").map(a=>({label:k(a.kids),value:a.attrs.value??k(a.kids),on:"selected"in a.attrs})),r=I(t,"label","legend");if(o.length<2||!r||!k(r.kids))return F(e,"a <label> and a <select> of at least two <option>s");let n=o.find(a=>a.on);return R({label:k(r.kids),options:o.map(({label:a,value:s})=>({label:a,value:s})),...n?{defaultValue:n.value}:{}})}function oi(e,t){let o=I(t,"button","a","abbr"),r=I(t,"span","small","p")?.kids??[],n=k(r)||o?.attrs.title||"",a=o?k(o.kids,new Set(["script","style"])):"";return!a||!n?F(e,"a <button> (the trigger) and a <span> (the tip)"):R({trigger:a,tip:n})}function ri(e,t){let o=C(t,"a","li","button").map(a=>({e:a,v:Ue(k(a.kids))})).filter(a=>a.v!==void 0);if(!o.length)return F(e,"page numbers as links (1 2 3 ...)");let r=Math.max(...o.map(a=>a.v)),n=o.find(a=>"aria-current"in a.e.attrs);return R({total:r,...n?{defaultPage:n.v}:{}})}function ni(e,t){let o=C(t,"li").map(r=>({label:k(r.kids),href:I(r.kids,"a")?.attrs.href})).filter(r=>r.label).map(r=>r.href?r:{label:r.label});return o.length<2?F(e,"two or more <li> steps of the path"):R({items:o})}function ai(e,t){let o=C(t,"details").map(r=>({title:k(I(r.kids,"summary")?.kids??[]),body:k(r.kids.filter(n=>typeof n=="string"||n.tag!=="summary"))})).filter(r=>r.title&&r.body);return o.length?R({items:o}):F(e,"<details><summary>question</summary>answer</details>")}function ii(e,t){let[o,r]=C(t,"button").map(s=>k(s.kids)),n=I(t,"h2","h3","h4"),a=k(t.filter(s=>typeof s=="string"||!["button","h2","h3","h4"].includes(s.tag)));return!o||!n||!a?F(e,"a <button> to open, a heading and the text"):R({open:o,title:k(n.kids),body:a,...r?{confirm:r}:{}})}var $o={"ui-micro-switch":qo,"ui-micro-checkbox":qo,"ui-micro-range":(e,t)=>Oo(e,t,"range"),"ui-micro-stepper":(e,t)=>Oo(e,t,"number"),"ui-micro-input":ei,"ui-micro-selector":ti,"ui-micro-tooltip":oi,"ui-micro-pagination":ri,"ui-micro-breadcrumb":ni,"ui-micro-accordion":ai,"ui-micro-modal":ii};function No(e,t,o={}){let r=$o[e]??We[e];return r?r(e,Lo(t),o):R({})}var cu=[...Object.keys($o),...Object.keys(We)];i();function Io(e,t,o){let r=document.createElement("div");r.hidden=!0,r.setAttribute("data-mf-fallback",""),r.append(...e.childNodes);let n=document.createElement("div");n.setAttribute("dir",/^ar(-|$)/i.test(t)?"rtl":"ltr"),n.setAttribute("lang",t),e.append(r,n);try{if(o(n),!n.firstElementChild)throw new Error("nothing was drawn")}catch(a){throw e.replaceChildren(...r.childNodes),a}return n}function Fo(e,t){let o=`mf-css-${e}`;if(document.getElementById(o))return;let r=document.createElement("style");r.id=o,r.textContent=t,document.head.append(r)}var Ho=(e,t,o)=>{let r=No("ui-motion-piece",e.innerHTML,t);if(!r.ok)throw new Error(r.why);let n=t.lang==="ar"?"ar":"en",a=Eo(t.id,{lang:n,label:r.props.label,accent:t.accent,still:t.still||o.reducedMotion,values:r.props.values,names:r.props.names});Fo(`motion-${t.id}`,a.css),Io(e,n,s=>{s.innerHTML=a.html;let c=s.querySelector(".mfu-card span");c&&r.props.note&&(c.textContent=r.props.note)})};i();i();i();i();var si=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;function ci(e){let t=si.exec(e.trim());if(!t)throw new Error(`not a hex colour: ${e}`);let o=t[1];o.length===3&&(o=[...o].map(n=>n+n).join(""));let r=parseInt(o,16);return[r>>16&255,r>>8&255,r&255].map(n=>Math.round(n/255*1e4)/1e4)}function Bo(e){return"#"+e.map(t=>Math.round(t*255).toString(16).padStart(2,"0")).join("")}function me(e){if(e.length<1)throw new Error("at least one colour needed");let t=e.slice(0,6).map(ci);if(t.length===1){let[o,r,n]=t[0];t.push([o+(1-o)*.35,r+(1-r)*.35,n+(1-n)*.35])}return t}i();var li=2,ui=2;function mi(e){return e.lowPower||e.saveData||e.deviceMemoryGb!==void 0&&e.deviceMemoryGb<=li?!0:e.hardwareConcurrency!==void 0&&e.hardwareConcurrency<=ui}function pe(e){return e.webgl?e.reducedMotion?{mode:"static",reason:"reduced-motion"}:mi(e)?{mode:"static",reason:"low-power"}:{mode:"shader",reason:null}:{mode:"static",reason:"no-webgl"}}function Q(e){let t=me(e).map(Bo),o=t[0];return[...t.slice(1).map((n,a,s)=>{let c=Math.round((a+1)/(s.length+1)*100),u=a%2===0?25:75;return`radial-gradient(circle at ${c}% ${u}%, ${n} 0%, transparent 60%)`}),o].join(", ")}function de(e,t){let o=e.navigator??{},r=o.connection,n={webgl:t,reducedMotion:e.matchMedia?.("(prefers-reduced-motion: reduce)").matches??!1};return r?.saveData&&(n.saveData=!0),typeof o.deviceMemory=="number"&&(n.deviceMemoryGb=o.deviceMemory),typeof o.hardwareConcurrency=="number"&&(n.hardwareConcurrency=o.hardwareConcurrency),n}i();var j=class{frameMs;window;maxSlow;last=null;recent=[];hidden=!1;over=!1;constructor(t={}){this.frameMs=t.frameMs??24,this.window=t.window??30,this.maxSlow=t.maxSlow??12}get state(){return this.over?"tripped":this.hidden?"paused":"running"}setHidden(t){this.hidden=t,this.last=null,t&&(this.recent=[])}frame(t){return this.hidden||this.over?this.state:(this.last!==null&&this.note(t-this.last>this.frameMs),this.last=t,this.state)}note(t){this.recent.push(t),this.recent.length>this.window&&this.recent.shift();let o=this.recent.filter(Boolean).length;this.recent.length>=this.window&&o>=this.maxSlow&&(this.over=!0)}};i();i();i();i();i();var fe=`vec3 pic(vec3 d){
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
`,pi=`${fe}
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
`,Tu=`${pi}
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
gl_FragColor=vec4(o+(h(gl_FragCoord.xy)-.5)*.02,1.);}`;var Vo=`${fe}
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
gl_FragColor=vec4(col+(h(gl_FragCoord.xy)-.5)*.012,1.);}`;i();var Wo=`${fe}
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
gl_FragColor=vec4(col,1.);}`;i();i();var P=`float rb(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;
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
return art(uv,id);}`,Uo=`${P}
void main(){
gl_FragColor=vec4(art(gl_FragCoord.xy/u_res,u_scroll),1.);}`;var Go=`${P}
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
length(p*vec2(.6,1.))));}`,di=`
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
`,jo=`${Go}${di}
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
gl_FragColor=vec4(col,1.);}`,Ko=`${Go}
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
gl_FragColor=vec4(col,1.);}`;i();var Yo=`${P}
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
gl_FragColor=vec4(col,1.);}`;i();var Xo=`float on(float m,float i){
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
gl_FragColor=vec4(col,1.);}`;i();var Jo=`${P}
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
gl_FragColor=vec4(col,1.);}`;i();var Zo=`void main(){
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
gl_FragColor=vec4(col,1.);}`;i();var Qo=`${P}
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
gl_FragColor=vec4(col,1.);}`,er=`${P}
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
gl_FragColor=vec4(col,1.);}`;i();var tr=`vec3 ground(vec2 p){return mix(u_c[0]*1.03,u_c[0]*.88,
smoothstep(.0,1.6,length(p)));}`,or=`${P}${tr}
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
gl_FragColor=vec4(col,1.);}`,rr=`${P}${tr}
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
gl_FragColor=vec4(col,1.);}`;i();var nr=`${P}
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
gl_FragColor=vec4(col,1.);}`;i();var ar=`float sd(vec3 p){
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
gl_FragColor=vec4(col,1.);}`;i();var ir=`const float HB=.55;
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
gl_FragColor=vec4(max(col,0.),1.);}`;i();var sr=`float sdStar(vec2 p){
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
gl_FragColor=vec4(col,1.);}`;var cr={orb:Xo,blob:Wo,glass:Vo,gallery:jo,tunnel:Jo,chroma:Ko,film:Yo,tilt:or,beams:Zo,marquee:Qo,wobble:rr,carousel:er,helix:nr,sculpt:ar,glow:ir,star:sr,plate:Uo};var hi=`void main(){vec2 uv=gl_FragCoord.xy/u_res;vec3 c=u_c[0];
for(int i=1;i<${6};i++){if(float(i)<u_n){float a=float(i)*2.1
+u_time*.15;vec2 q=vec2(.5+.4*cos(a),.5+.4*sin(a*.8));
c=mix(c,u_c[i],(1.-smoothstep(.0,.7,distance(uv,q))));}}
gl_FragColor=vec4(c,1.);}`,gi=`void main(){vec2 uv=gl_FragCoord.xy/u_res*3.;
float t=u_time*.08;float v=vn(uv+t)*.6+vn(uv*2.-t)*.4;
gl_FragColor=vec4(ramp(v),1.);}`,vi=`void main(){vec2 uv=gl_FragCoord.xy/u_res;
float v=uv.y*.7+vn(uv*2.+u_time*.05)*.3;
float g=h(gl_FragCoord.xy+floor(u_time*12.))-.5;
gl_FragColor=vec4(ramp(v)+g*.12,1.);}`,qm={mesh:hi,noise:gi,grain:vi,...cr};i();i();i();i();i();var tp=["/opt/pw-browsers/chromium",l.CHROMIUM_PATH??""].filter(Boolean);i();i();i();i();i();i();function pr(e,t,o){let r=e.createShader(t);if(!r)throw new Error("no shader object");if(e.shaderSource(r,o),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS)){let n=e.getShaderInfoLog(r)??"";throw e.deleteShader(r),new Error(`shader failed: ${n}`)}return r}function yi(e,t){let o=e.createProgram();if(!o)throw new Error("no program object");let r=[];try{if(r.push(pr(e,e.VERTEX_SHADER,To)),r.push(pr(e,e.FRAGMENT_SHADER,He(t.body))),r.forEach(n=>e.attachShader(o,n)),e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw new Error(`link failed: ${e.getProgramInfoLog(o)??""}`);return o}catch(n){throw e.deleteProgram(o),n}finally{r.forEach(n=>e.deleteShader(n))}}function wi(e){let t=Array.from({length:5},(r,n)=>String(e[`colour${n}`])),o=new Float32Array(15);return me(t).forEach((r,n)=>o.set(r,n*3)),o}function dr(e,t,o,r,n){return[(e*2-1)*(o/r)/n,(1-t*2)/n]}var fr=(e,t)=>e*t/12*Math.PI*2;function he(e,t){let o=yi(e,t);e.useProgram(o);let r=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,r),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);let n=e.getAttribLocation(o,"p");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0);let a=s=>e.getUniformLocation(o,s);return{draw(s,c,u){let m=e.canvas;e.viewport(0,0,m.width,m.height),e.uniform3fv(a("u_c"),wi(c)),e.uniform2f(a("u_res"),m.width,m.height),e.uniform1f(a("u_a"),fr(s,Number(c.speed))),e.uniform1f(a("u_scale"),Number(c.scale)),e.uniform1f(a("u_i"),Number(c.intensity)),e.uniform1f(a("u_x"),Number(c[t.extra.key]));let[p,d]=u?dr(u.x,u.y,m.width,m.height,Number(c.scale)):[0,0];e.uniform3f(a("u_p"),p,d,u?u.k:0),e.drawArrays(e.TRIANGLE_STRIP,0,4)},dispose(){e.getParameter(e.CURRENT_PROGRAM)===o&&e.useProgram(null),e.deleteBuffer(r),e.deleteProgram(o)}}}i();i();i();var Ke="#10151c",ki="#232b36",hr="#2b3fff",gr="#7d8cff",vr="#f7c948",Ye="#f4f6f8",x=[Ke,hr,gr,vr,Ye],L=[Ke,"#3a2f6b","#d9822b",vr,Ye],b=[Ke,ki,hr,gr,Ye],$=["#14100c","#3b2a1d","#a8743c","#e0b872","#f4ede0"],ee=["#06141c","#0f3a4a","#2a7f86","#8fcfc4","#eef7f3"],te=["#17101a","#3d1f3a","#9a4a63","#e3a38f","#f7efe9"];var br=[{id:"dawn-sky",name:"Dawn sky",family:"sky",about:"Soft clouds drifting over a sunrise gradient.",colours:L,stillAt:3,extra:{key:"cloud",label:"Cloud cover",min:0,max:1,step:.05,default:.6},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(pow(1.-clamp(y,0.,1.),1.5)*.9);
float cl=fl(vec2(p.x*1.3,p.y*3.),vec2(1.3,0.));
cl=smoothstep(.62-u_x*.25,.85,cl)*(1.-y*.6);
c=mix(c,u_c[4],cl*.55*u_i);
float g=exp(-length(p-vec2(.45,-.55))*2.2);
return c+u_c[3]*g*.5*u_i;}`},{id:"stellar-sky",name:"Stellar sky",family:"sky",about:"Twinkling stars across a night band of gas.",colours:b,stillAt:2,extra:{key:"density",label:"Star density",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.12*(p.y*.5+.5));
vec2 g=p*(10.+u_x*10.);vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);vec2 o2=(vec2(hs(id+3.1),hs(id+7.7))-.5)*.6;
float tw=.5+.5*sin(u_a*floor(1.+r*3.)+r*TAU);
float s=(1.-smoothstep(.0,.1,length(f-o2)))*step(.8,r)*(.35+.65*tw);
vec2 q=rot(.5)*p;
float band=exp(-q.y*q.y*2.5)*fbm(q*3.+lp(.4));
c+=ramp(.7)*band*.6*u_i;
return c+u_c[4]*s*u_i;}`},{id:"mist-horizon",name:"Mist horizon",family:"sky",about:"Layered ridges fading into morning mist.",colours:x,stillAt:4,extra:{key:"mist",label:"Mist",min:0,max:1,step:.05,default:.5},body:`vec3 shade(vec2 p){vec3 c=ramp(.82-.2*(p.y*.5+.5));
c=mix(c,u_c[3],exp(-length(p-vec2(.3,.1))*2.)*.5*u_i);
for(int i=0;i<5;i++){float f=float(i);
float h=.3-f*.2+.2*(vn(vec2(p.x*(1.2+f*.5)+f*9.,f*3.7)+lp(.5))-.5);
vec3 lc=mix(ramp(.55),u_c[0],f/4.);
float m=(1.-smoothstep(h-.012,h+.012,p.y));
c=mix(c,lc,m);
c=mix(c,u_c[4],exp(-abs(p.y-h)*5.)*.3*u_x*u_i*(1.-m*.6));}
return c;}`},{id:"arc-horizon",name:"Arc horizon",family:"sky",about:"A glowing planetary arc over a gridded plain.",colours:b,stillAt:3,extra:{key:"grid",label:"Grid lines",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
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
return c;}`}];i();var xr=[{id:"curtain-aurora",name:"Curtain aurora",family:"aurora",about:"Three rippling curtains of light over a dark sky.",colours:b,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.2,max:2,step:.1,default:1},body:`vec3 shade(vec2 p){vec3 c=ramp(.05+.06*(p.y*.5+.5));
for(int i=0;i<3;i++){float f=float(i);
float w=(vn(vec2(p.x*1.1+f*4.,f)+lp(.55))-.5)*.9*u_x;
float yb=-.25+f*.18+w;
float a=smoothstep(yb-.03,yb,p.y)*exp(-(p.y-yb)*2.6);
float ray=.5+.5*vn(vec2(p.x*22.+f*9.,lp(.8).x*.5));
c+=ramp(.45+.2*f+.15*p.y)*a*ray*.75*u_i;}
return c;}`},{id:"veil-aurora",name:"Veil aurora",family:"aurora",about:"Six layers of thin glowing veil, deep and volumetric.",colours:x,stillAt:5,extra:{key:"depth",label:"Depth",min:.5,max:1.5,step:.05,default:1},body:`vec3 shade(vec2 p){vec3 acc=vec3(0.);
for(int k=0;k<6;k++){float z=float(k);
vec2 q=p*(1.+.12*z*u_x)+vec2(z*.17,0.);
float ph=q.x*1.3+z*1.1+1.6*vn(vec2(q.x*.9,z)+lp(.5));
float yy=q.y-.28*sin(ph)-.12*(z-2.5);
float ray=.4+.6*vn(vec2(q.x*14.+z*5.,lp(.9).y*.5+yy*1.5));
float b=(smoothstep(-.04,0.,yy)*exp(-max(yy,0.)*2.4)
+.3*exp(-abs(yy)*8.))*ray;
acc+=ramp(.3+z*.11)*b/(1.+z*.3);}
return u_c[0]+acc*.5*u_i;}`},{id:"dome-aurora",name:"Dome aurora",family:"aurora",about:"Rays and rings arching over the pole like a dome.",colours:b,stillAt:4,extra:{key:"rays",label:"Ray count",min:4,max:20,step:1,default:10},body:`vec3 shade(vec2 p){vec2 q=p-vec2(0.,-.9);
float r=length(q);float a=atan(q.x,q.y);
float P=floor(u_x+.5)*4.;
float rays=smoothstep(.3,.9,vp(vec2(a/TAU*P,r*2.)+lp(.6)*vec2(0.,1.),P));
float ring=.5+.5*sin(r*9.-u_a*2.+rays*3.);
float m=smoothstep(.15,.5,r)*(1.-smoothstep(1.1,1.8,r));
vec3 c=ramp(.06+.08*r);
c+=ramp(.4+.5*rays)*m*(.25+.75*ring)*(.25+rays)*1.2*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(r-1.1-.04*sin(u_a))))*.5*u_i;
return c;}`},{id:"barcode-curtain",name:"Barcode curtain",family:"aurora",about:"Vertical bars of light rising and falling in waves.",colours:x,stillAt:2,extra:{key:"bars",label:"Bar count",min:8,max:40,step:1,default:20},body:`vec3 shade(vec2 p){vec3 c=u_c[0];
float g=p.x*u_x*.5;float id=floor(g);float f=fract(g);
float ph=hs(vec2(id,1.))*TAU;
float h=.55+.4*sin(u_a+ph)*sin(u_a*2.+id*.7);
float bar=(1.-smoothstep(.4,.5,abs(f-.5)));
float top=(1.-smoothstep(h-.02,h,p.y+.9-.9));
float y=p.y*.5+.5;
float body2=(1.-smoothstep(h-.4,h+.02,y));
c+=ramp(.2+.7*y+hs(vec2(id,2.))*.2)*bar*body2*u_i;
c+=u_c[4]*bar*(1.-smoothstep(.0,.03,abs(y-h)))*.8*u_i;
return c*(1.-.25*top*0.);}`}];i();var yr=[{id:"caustic-lagoon",name:"Caustic lagoon",family:"water",about:"Sunlit caustic nets on a shallow lagoon floor.",colours:x,stillAt:3,extra:{key:"warp",label:"Warp",min:.3,max:1.2,step:.05,default:.7},body:`vec3 shade(vec2 p){vec2 q=p*2.6;float v=0.;
for(int i=0;i<3;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.3+u_a*f+f),cos(q.x*1.1-u_a*f+f*2.));
v+=.34*(1.-abs(sin(q.x+q.y*.6)*cos(q.y*.9-q.x*.4)));}
float cs=pow(v,5.);
vec3 c=ramp(.12+.25*(p.y*.5+.5));
return c+u_c[4]*cs*.9*u_i+u_c[2]*cs*.25;}`},{id:"depth-lagoon",name:"Depth lagoon",family:"water",about:"Light shafts falling into deep water, marine snow.",colours:b,stillAt:4,extra:{key:"shafts",label:"Shafts",min:2,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.5*y*y+.04);
float x=p.x+p.y*.4;
float sh=smoothstep(.4,.95,vn(vec2(x*u_x,lp(.7).x)));
c+=ramp(.85)*sh*smoothstep(-.7,1.,p.y)*.75*u_i;
vec2 g=p*14.+vec2(0.,u_a/TAU*14.);
vec2 id=floor(g);id.y=mod(id.y,14.);float r=hs(id);
float d=length(fract(g)-.5-(vec2(hs(id+1.),hs(id+2.))-.5)*.5);
c+=u_c[4]*(1.-smoothstep(.0,.07,d))*step(.85,r)*.8*u_i;
return c;}`},{id:"wave-tank",name:"Wave tank",family:"water",about:"Two sources of ripples crossing in an interference net.",colours:x,stillAt:2,extra:{key:"gap",label:"Source gap",min:.1,max:.8,step:.05,default:.4},body:`vec3 shade(vec2 p){
float d1=length(p-vec2(-u_x,-1.1)),d2=length(p-vec2(u_x,-1.1));
float v=sin(d1*14.-u_a*3.)+sin(d2*14.-u_a*3.);
float k=abs(v)*.5;
vec3 c=ramp(.1+.75*pow(k,1.4)*u_i);
c+=u_c[4]*smoothstep(.9,1.,k)*.35*u_i;
return c*(1.-.35*smoothstep(0.,1.6,length(p)));}`},{id:"ribbon-wave",name:"Ribbon wave",family:"water",about:"Glowing sine ribbons weaving through one another.",colours:L,stillAt:3,extra:{key:"ribbons",label:"Width",min:.02,max:.12,step:.01,default:.05},body:`vec3 shade(vec2 p){vec3 c=ramp(.04);
for(int i=0;i<6;i++){float f=float(i);
float y=.4*sin(p.x*(1.1+.22*f)+u_a*(1.+mod(f,3.))+f*1.7)
+.12*sin(p.x*3.+u_a*2.+f);
float d=abs(p.y-y*(.6+.1*f)-(f-2.5)*.1);
float m=(1.-smoothstep(0.,u_x,d))+.3*exp(-d*14.);
c+=ramp(.25+f*.13)*m*.55*u_i;}
return c;}`}];i();var wr=`vec3 lit(vec2 p,float k){
float e=.012;
float hx=hgt(p+vec2(e,0.))-hgt(p-vec2(e,0.));
float hy=hgt(p+vec2(0.,e))-hgt(p-vec2(0.,e));
vec3 n=normalize(vec3(-hx*k,-hy*k,2.*e));
vec3 l=normalize(vec3(cos(u_a)*.5,.6,.7));
float d=clamp(dot(n,l),0.,1.);
float s=pow(clamp(dot(reflect(-l,n),vec3(0.,0.,1.)),0.,1.),18.);
return vec3(d,s,hgt(p));}
`,kr=[{id:"satin-silk",name:"Satin silk",family:"fabric",about:"Smooth satin drifting in long, lit folds.",colours:b,stillAt:3,extra:{key:"fold",label:"Fold depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.7+lp(.4)),
vn(p*.7+4.+lp(.4)))*2.-1.;p+=w*1.3;
return .5+.5*sin(p.x*1.7+p.y*.8+w.x*2.);}
${wr}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.3);
vec3 c=ramp(.15+.6*r.x*r.z+.2*r.z);
return c*(.5+.7*r.x)+u_c[4]*r.y*.7*u_i;}`},{id:"folded-silk",name:"Folded silk",family:"fabric",about:"Crisp creases in a warm, folded sheet.",colours:L,stillAt:3,extra:{key:"creases",label:"Crease depth",min:.5,max:3,step:.1,default:1.5},body:`float hgt(vec2 p){vec2 w=vec2(vn(p*.8+lp(.4)),
vn(p*.8+7.+lp(.4)))*2.-1.;p+=w*1.4;
return 1.-abs(sin(p.x*1.5+p.y*.9+w.y*2.));}
${wr}vec3 shade(vec2 p){vec3 r=lit(p,u_x*.25);
vec3 c=ramp(.1+.6*r.x+.15*r.z);
return c*(.55+.6*r.x)+u_c[4]*r.y*.5*u_i;}`},{id:"shell-nacre",name:"Shell nacre",family:"fabric",about:"Pearly thin-film shimmer, like the inside of a shell.",colours:x,stillAt:4,extra:{key:"shimmer",label:"Shimmer",min:.5,max:4,step:.1,default:2},body:`vec3 shade(vec2 p){
float t=fbm(p*.9+lp(.4))*2.2+p.x*.3;
float film=.5+.5*sin(t*u_x*2.+u_a);
float sheen=.5+.5*sin(p.x*7.+t*5.+p.y*3.);
vec3 c=mix(u_c[4],ramp(film),.55*u_i);
c=mix(c,u_c[2],sheen*.18);
return mix(u_c[0],c,.35+.65*smoothstep(-1.2,.6,p.y+t*.3));}`},{id:"brushed-disc",name:"Brushed disc",family:"fabric",about:"A turning disc of brushed metal with a conic glint.",colours:b,stillAt:2,extra:{key:"brush",label:"Brush fineness",min:40,max:200,step:5,default:110},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float gr=vn(vec2(r*u_x,3.))*.5+vn(vec2(r*u_x*2.7,9.))*.5;
float sp=pow(.5+.5*cos(2.*(a-u_a)),5.);
float sp2=pow(.5+.5*cos(2.*(a+u_a*2.)+1.),9.);
vec3 c=ramp(.2+.25*gr+.55*sp*u_i);
c+=u_c[4]*sp2*.35*(gr+.3)*u_i;
float disc=(1.-smoothstep(.9,.92,r))*smoothstep(.12,.14,r);
float rim=(1.-smoothstep(.0,.02,abs(r-.9)));
vec3 bg=u_c[0]*(1.-.5*r*.5);
return mix(bg,c,disc)+u_c[4]*rim*.4;}`}];i();var _r=[{id:"spiral-vortex",name:"Spiral vortex",family:"vortex",about:"Spiral arms winding into a bright centre.",colours:x,stillAt:2,extra:{key:"arms",label:"Arms",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float sw=a*u_x+log(r+.04)*3.5-u_a*2.;
sw+=(fbm(p*2.+lp(.3))-.5)*1.4;
float v=.5+.5*sin(sw);
vec3 c=ramp(.12+.6*v*(1.-smoothstep(.1,1.8,r)));
c+=u_c[3]*exp(-r*5.)*.9*u_i;
return c*(1.-.4*smoothstep(.8,2.,r));}`},{id:"bloom-vortex",name:"Bloom vortex",family:"vortex",about:"Petals that twist open and closed around the centre.",colours:L,stillAt:3,extra:{key:"petals",label:"Petals",min:3,max:9,step:1,default:5},body:`vec3 shade(vec2 p){float r=length(p);
vec2 q=rot(2.4*exp(-r*1.4)*sin(u_a)+u_a)*p;
float a=atan(q.y,q.x);
float pet=pow(abs(cos(a*u_x*.5)),2.)*(.6+.4*sin(r*7.-u_a*2.));
float m=(1.-smoothstep(.1,1.3,r));
vec3 c=ramp(.1+.8*pet*m*u_i);
c+=u_c[3]*exp(-r*7.)*.8*u_i;
return c;}`},{id:"kelvin-shear",name:"Kelvin shear",family:"vortex",about:"Two fluid streams sliding past, rolling into billows.",colours:b,stillAt:3,extra:{key:"billow",label:"Billow",min:.5,max:3,step:.1,default:1.5},body:`vec3 shade(vec2 p){float per=1.5;
float cx=(fract(p.x/per+.5+u_a/TAU)-.5)*per;
vec2 d=vec2(cx,p.y);
float ang=2.8*exp(-dot(d,d)*10.);
vec2 e=rot(ang)*d;
float bands=.5+.5*sin(e.y*u_x*9.+fbm(p*2.+lp(.3))*1.5);
float side=smoothstep(-.3,.3,p.y);
vec3 c=ramp(.08+.8*bands*u_i*(.75+.25*side));
c+=u_c[4]*(1.-smoothstep(.0,.05,abs(e.y-.0)))*.35;
return c*(1.-.5*smoothstep(.6,1.4,abs(p.y)));}`},{id:"hyperdrive-tunnel",name:"Hyperdrive tunnel",family:"vortex",about:"Streaks rushing down a tunnel towards the viewer.",colours:b,stillAt:2,extra:{key:"streaks",label:"Streaks",min:6,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float z=1./(r+.08);float w=u_a/TAU;float P=floor(u_x+.5);
vec2 q=vec2(a/TAU*P,z*.7);
float st=mix(vp(q-vec2(0.,2.1)*w,P),vp(q-vec2(0.,2.1)*(w-1.),P),w);
st=pow(st,3.);
float ring=(1.-smoothstep(.0,.1,abs(fract(z*.9+w)-.5)-.4));
vec3 c=ramp(.05+.8*st*exp(-r*.6)*u_i);
c+=u_c[2]*ring*.3*exp(-r);
c+=u_c[4]*exp(-r*6.)*.8;
return c;}`}];i();var Sr=[{id:"searchlight-sweep",name:"Searchlight sweep",family:"light",about:"A lamp low in the corner sweeping a cone across hazy air.",colours:b,stillAt:3,extra:{key:"spread",label:"Beam width",min:.05,max:.4,step:.01,default:.3},body:`vec3 shade(vec2 p){vec3 c=ramp(.04+.06*(p.y*.5+.5));
vec2 s=p-vec2(-1.3,-.9);float a=atan(s.y,s.x);float r=length(s);
float aim=.55+.45*sin(u_a);
float cone=(1.-smoothstep(0.,u_x,abs(a-aim)))*exp(-r*.45);
float haze=fbm(p*2.+lp(.5));
c+=ramp(.55+.4*cone)*cone*(.4+.9*haze)*u_i;
c+=u_c[4]*(1.-smoothstep(.0,.03,abs(a-aim)))*exp(-r*.8)*.5*u_i;
c+=u_c[3]*exp(-r*6.)*.9*u_i;
return c;}`},{id:"louver-laser",name:"Louver laser",family:"light",about:"A laser sweeping across rows of slatted louvers.",colours:b,stillAt:2,extra:{key:"slats",label:"Slats",min:6,max:20,step:1,default:11},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
float f=fract(g);
float slat=smoothstep(.0,.15,f)*(1.-smoothstep(.85,1.,f));
float ph=hs(vec2(id,4.))*TAU;
float beam=pow(.5+.5*sin(p.x*3.-u_a+ph),8.);
vec3 c=mix(u_c[0],u_c[1],.3)*(.4+.6*slat);
c+=ramp(.4+.5*beam)*beam*slat*1.3*u_i;
c+=u_c[4]*pow(beam,3.)*slat*.5*u_i;
return c;}`},{id:"solar-flare",name:"Solar flare",family:"light",about:"A corona with rays that breathe in and out.",colours:L,stillAt:2,extra:{key:"rays",label:"Rays",min:3,max:14,step:1,default:7},body:`vec3 shade(vec2 p){float r=length(p);float a=atan(p.y,p.x);
float P=floor(u_x+.5)*4.;
float rays=pow(vp(vec2(a/TAU*P,0.)+lp(1.4)*vec2(0.,1.)+vec2(0.,5.),P),2.5);
float cor=exp(-r*(2.4-rays*.8))*(1.+.15*sin(u_a*2.));
vec3 c=ramp(.05+.9*cor*u_i);
c+=u_c[3]*rays*exp(-r*1.4)*.5*u_i;
float core=(1.-smoothstep(.3,.34+.02*sin(u_a),r));
return mix(c,u_c[4],core*.95);}`},{id:"ember-plume",name:"Ember plume",family:"light",about:"A plume of heat rising and curling into the dark.",colours:L,stillAt:3,extra:{key:"height",label:"Plume height",min:.5,max:2,step:.05,default:1.2},body:`vec3 shade(vec2 p){vec2 q=vec2(p.x*1.5,(p.y+1.)*.9/u_x);
float n=fl(q*1.8,vec2(0.,1.8));
float w=exp(-p.x*p.x*(2.+(p.y+1.)*2.5));
float f=n*w*smoothstep(-1.1,-.6,p.y)*(1.3-(p.y+1.)*.35/u_x);
vec3 c=ramp(f*1.5*u_i);
c+=u_c[3]*exp(-length(p-vec2(0.,-1.))*2.)*.3*u_i;
return c;}`}];i();var Er=[{id:"topo-contours",name:"Topo contours",family:"pattern",about:"Map contour lines on a slowly breathing landscape.",colours:x,stillAt:3,extra:{key:"lines",label:"Line count",min:5,max:30,step:1,default:14},body:`vec3 shade(vec2 p){float h=fbm(p*1.5+lp(.5));
float f=abs(fract(h*u_x)-.5);
float ln=(1.-smoothstep(.02,.06,f));
vec3 c=ramp(.05+.55*h);
return mix(c,u_c[4],ln*.85*u_i);}`},{id:"rosette-halftone",name:"Rosette halftone",family:"pattern",about:"Three print screens at three angles, overlapping.",colours:b,stillAt:3,extra:{key:"dots",label:"Dot size",min:4,max:24,step:1,default:10},body:`float scr(vec2 p,float ang,float v){
vec2 g=rot(ang)*p*u_x*.5;float d=length(fract(g)-.5);
return (1.-smoothstep(.5*sqrt(v)-.04,.5*sqrt(v)+.04,d))*step(.02,v);}
vec3 shade(vec2 p){vec3 c=u_c[4];
float a=fbm(p*1.3+lp(.4));
float b=fbm(p*1.3+5.+lp(.4));
float k=fbm(p*1.3+11.-lp(.4));
c=mix(c,u_c[2],scr(p,.26,a*u_i)*.9);
c=mix(c,u_c[3],scr(p,.79,b*u_i)*.9)*(1.-.0);
c*=mix(vec3(1.),u_c[1]*1.6,scr(p,1.31,k*u_i)*.8);
return clamp(c,0.,1.);}`},{id:"chladni-plate",name:"Chladni plate",family:"pattern",about:"Sand lines on a vibrating plate, mode by mode.",colours:b,stillAt:2,extra:{key:"mode",label:"Mode",min:2,max:8,step:1,default:4},body:`vec3 shade(vec2 p){float n=u_x,m=u_x+2.;
float k=3.14159*.9;
float v=cos(n*k*p.x)*cos(m*k*p.y)
-cos(m*k*p.x)*cos(n*k*p.y)*cos(u_a)
+.5*sin(n*k*p.y)*sin(m*k*p.x)*sin(u_a);
float sand=(1.-smoothstep(.0,.2,abs(v)));
vec3 c=ramp(.1+.2*(.5+.5*v));
c+=u_c[4]*sand*.9*u_i;
c*=(1.-smoothstep(1.2,1.75,length(p*vec2(.7,1.))));
return c;}`},{id:"lissajous-scope",name:"Lissajous scope",family:"pattern",about:"A phosphor trace tracing looping figures on a scope.",colours:b,stillAt:2,extra:{key:"ratio",label:"Frequency ratio",min:2,max:7,step:1,default:3},body:`vec3 shade(vec2 p){float g=0.;vec2 a=vec2(0.);vec2 b=a;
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
return c+ramp(.45+.4*g)*g*u_i;}`}];i();var Mr=[{id:"crystal-hopper",name:"Crystal hopper",family:"solid",about:"Stepped, iridescent terraces of a hopper crystal.",colours:L,stillAt:3,extra:{key:"steps",label:"Steps",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){p=rot(.2*sin(u_a))*p;
float d=max(abs(p.x),abs(p.y*1.1));
float s=d*u_x*.7;float id=floor(s);float f=fract(s);
vec2 dir=abs(p.x)>abs(p.y*1.1)?vec2(sign(p.x),0.):vec2(0.,sign(p.y));
float bevel=mix(.45,1.,smoothstep(0.,.35,f))*(.7+.3*dot(dir,vec2(-.7,.7)));
vec3 c=ramp(fract(id*.19+.15*sin(u_a+id)+.1));
return c*bevel*(.6+.4*u_i)+u_c[4]*(1.-smoothstep(.0,.06,f))*.4;}`},{id:"origami-fold",name:"Origami fold",family:"solid",about:"Mirror-folded facets turning like folded paper.",colours:x,stillAt:3,extra:{key:"folds",label:"Folds",min:2,max:6,step:1,default:4},body:`vec3 shade(vec2 p){vec2 q=p*1.2;float k=0.;
for(int i=0;i<6;i++){if(float(i)>=u_x)break;
q=abs(q)-vec2(.42,.24);
q=rot(.62+.3*sin(u_a+float(i)))*q;k+=1.;}
vec2 g=q*1.5;vec2 id=floor(g);vec2 f=fract(g);
float v=hs(id+k*7.);
vec3 c=ramp(.1+.8*v);
float lit=.55+.45*dot(normalize(f-.5+1e-3),vec2(-.7,.7));
float edge=(1.-smoothstep(.0,.05,min(min(f.x,f.y),min(1.-f.x,1.-f.y))));
c*=(.6+.5*lit*u_i);
return mix(c,u_c[0],edge*.8);}`},{id:"fresnel-lens",name:"Fresnel lens",family:"solid",about:"Concentric lens facets bending a moving field.",colours:b,stillAt:3,extra:{key:"rings",label:"Rings",min:4,max:20,step:1,default:9},body:`vec3 shade(vec2 p){float r=length(p);
float f=fract(r*u_x*.7);
vec2 q=p+normalize(p+1e-4)*(f-.5)*.45*u_i;
float b=fbm(q*1.6+lp(.5));
vec3 c=ramp(.1+.8*b);
c*=.75+.25*f;
c=mix(c,u_c[0],(1.-smoothstep(.0,.03,f))*.7);
return c*(1.-smoothstep(1.3,1.9,r));}`},{id:"frost-glaze",name:"Frost glaze",family:"solid",about:"Horizontal frosted glass strips over a soft light.",colours:x,stillAt:3,extra:{key:"strips",label:"Strips",min:4,max:16,step:1,default:8},body:`vec3 shade(vec2 p){float g=p.y*u_x*.5;float id=floor(g);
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
return c*(1.-.35*smoothstep(.8,1.8,length(p)));}`}];i();var Ar=[{id:"mercury-pool",name:"Mercury pool",family:"water",about:"A slow pool of liquid metal, lit from above.",colours:b,stillAt:3,extra:{key:"ripple",label:"Ripple",min:.5,max:2.5,step:.1,default:1.4},body:`float mh(vec2 q,vec2 w){return fbm(q*u_x+w);}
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
return c*(1.-.35*smoothstep(.9,2.,length(p)));}`},{id:"oil-film",name:"Oil film",family:"water",about:"A thin film of oil, its colours sliding as it thins.",colours:x,stillAt:4,extra:{key:"bands",label:"Bands",min:1,max:5,step:.25,default:2.5},body:`vec3 shade(vec2 p){vec2 w=vec2(fbm(p*1.5+lp(.35)),
fbm(p*1.5+vec2(3.1,7.7)-lp(.35)));
float th=fbm(p*1.1+(w-.5)*2.+lp(.2))*u_x;
float t=u_a*2.;
float a=.5+.5*sin(TAU*th+t),b=.5+.5*sin(TAU*th+t+2.1);
float d=.5+.5*sin(TAU*th+t+4.2);
vec3 c=vec3(ramp(a).r,ramp(b).g,ramp(d).b);
c=mix(ramp(.1+.3*th/u_x),c,.35+.65*u_i*.66);
float rim=(1.-smoothstep(.0,.1,abs(fract(th)-.5)-.44));
return c+u_c[4]*rim*.18*u_i;}`},{id:"lava-lamp",name:"Lava lamp",family:"water",about:"Soft blobs that merge, part and rise in a lit column.",colours:L,stillAt:5,extra:{key:"size",label:"Blob size",min:.5,max:1.6,step:.05,default:1},body:`vec3 shade(vec2 p){float f=0.;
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
return c*(1.-.4*smoothstep(1.,1.8,abs(p.x)));}`},{id:"ink-marble",name:"Ink marble",family:"water",about:"Ink folded through water into veined marbling.",colours:x,stillAt:6,extra:{key:"fold",label:"Fold",min:.2,max:1.2,step:.05,default:.6},body:`vec3 shade(vec2 p){vec2 q=p*2.1;
for(int i=0;i<4;i++){float f=float(i+1);
q+=u_x*vec2(sin(q.y*1.7+u_a*f+f),cos(q.x*1.5-u_a*f+f*2.));}
float v=.5+.5*sin(q.x*2.6+q.y*1.7+fbm(q*.6)*2.);
vec3 c=ramp(.1+.75*smoothstep(.15,.85,v)*u_i);
float vein=(1.-smoothstep(.0,.07,abs(v-.5)));
c+=u_c[4]*vein*.4*u_i+u_c[3]*vein*.1;
return c*(1.-.35*smoothstep(.8,2.,length(p)));}`}];i();var Tr=[{id:"ember-rise",name:"Ember rise",family:"particles",about:"Warm embers lifting in three depths of soft sparks.",colours:$,stillAt:3,extra:{key:"density",label:"Density",min:.3,max:1,step:.05,default:.6},body:`float layer(vec2 p,float n,float sz){
vec2 g=p*n+vec2(0.,u_a/TAU*n*2.);vec2 id=floor(g);id.y=mod(id.y,n*2.);
float r=hs(id+n);vec2 o=vec2(hs(id+3.1),hs(id+7.7))*.6+.2;
float d=length(fract(g)-o);
float tw=.65+.35*sin(u_a*2.+r*TAU);
return step(1.-u_x*.5,r)*(1.-smoothstep(0.,sz,d))*tw;}
vec3 shade(vec2 p){vec3 c=ramp(.05+.12*(1.-(p.y*.5+.5)));
c+=ramp(.62)*layer(p,8.,.16)*u_i;
c+=ramp(.8)*layer(p+.3,14.,.12)*.8*u_i;
c+=ramp(.95)*layer(p+.7,22.,.09)*.6*u_i;
return c;}`},{id:"star-drift",name:"Star drift",family:"particles",about:"A sideways field of stars in three depths, twinkling.",colours:b,stillAt:2,extra:{key:"stars",label:"Stars",min:.4,max:1,step:.05,default:.75},body:`float layer(vec2 p,float n,float sz){
vec2 g=p*n+vec2(u_a/TAU*n*4.,0.);vec2 id=floor(g);id.x=mod(id.x,n*4.);
float r=hs(id+n*1.3);vec2 o=vec2(hs(id+1.7),hs(id+4.3))*.7+.15;
float d=length(fract(g)-o);
float tw=.55+.45*sin(u_a*3.+r*TAU*3.);
return step(1.-u_x*.35,r)*(1.-smoothstep(0.,sz,d))*tw;}
vec3 shade(vec2 p){vec3 c=ramp(.03+.1*smoothstep(-1.,1.,p.y));
c+=ramp(.9)*layer(p,10.,.07)*u_i;
c+=ramp(.7)*layer(p+.5,18.,.06)*.8*u_i;
c+=ramp(.55)*layer(p+.9,30.,.05)*.6*u_i;
return c;}`},{id:"dust-motes",name:"Dust motes",family:"particles",about:"Large soft motes swaying in a shaft of low light.",colours:te,stillAt:4,extra:{key:"size",label:"Size",min:.1,max:.4,step:.02,default:.22},body:`float mote(vec2 p,float i){
vec2 c=vec2(hs(vec2(i,1.))*2.-1.,hs(vec2(i,2.))*1.6-.8)*vec2(1.5,1.);
c+=.12*vec2(sin(u_a+i*2.1),cos(u_a*2.+i*1.3));
float s=u_x*(.5+hs(vec2(i,3.)));float d=length(p-c);
return (1.-smoothstep(s*.2,s,d))*(.3+.7*hs(vec2(i,4.)));}
vec3 shade(vec2 p){float y=p.y*.5+.5;
vec3 c=ramp(.06+.2*y);
float sh=smoothstep(.6,1.,1.-abs(p.x+p.y*.5));
c+=ramp(.55)*sh*.35*u_i;float m=0.;
for(int i=0;i<14;i++)m+=mote(p,float(i));
c+=ramp(.85)*m*.28*u_i;
return c;}`}];i();var Cr=[{id:"contour-flow",name:"Contour flow",family:"lines",about:"Topographic contour lines flowing over a slow terrain.",colours:ee,stillAt:3,extra:{key:"levels",label:"Levels",min:6,max:28,step:1,default:14},body:`vec3 shade(vec2 p){
float h=fbm(p*1.3+lp(.5))*.7+fbm(p*2.6-lp(.3))*.3;
float f=h*u_x;float w=fwidth(f)*1.2;
float k=smoothstep(.0,1.,h);
vec3 c=ramp(.08+.3*k);
c+=ramp(.85)*(1.-smoothstep(0.,.07+w,abs(fract(f)-.5)))*.8*u_i;
return c;}`},{id:"thread-field",name:"Thread field",family:"lines",about:"Fine threads swaying as one cloth of parallel lines.",colours:x,stillAt:2,extra:{key:"threads",label:"Threads",min:20,max:90,step:2,default:48},body:`vec3 shade(vec2 p){
float y=p.y+.22*sin(p.x*2.+u_a)+.12*sin(p.x*4.-u_a*2.+p.y);
float g=y*u_x*.5;float d=abs(fract(g)-.5);
float w=fwidth(g)*1.4+.02;
float m=1.-smoothstep(.0,w,d);
vec3 c=ramp(.06+.1*(p.y*.5+.5));
c+=ramp(.3+.6*(.5+.5*sin(p.x*1.5+u_a)))*m*.9*u_i;
return c;}`},{id:"hatch-drift",name:"Hatch drift",family:"lines",about:"Engraved diagonal hatching that thickens in slow clouds.",colours:$,stillAt:5,extra:{key:"pitch",label:"Pitch",min:20,max:80,step:2,default:44},body:`vec3 shade(vec2 p){
float n=fbm(p*1.1+lp(.45));
vec2 q=rot(.62)*p;float g=q.x*u_x*.5;
float d=abs(fract(g)-.5);float th=.06+.34*n;
float w=fwidth(g)+.01;
float m=1.-smoothstep(th-w,th+w,d);
vec3 c=ramp(.9-.15*n);
c=mix(c,ramp(.12),m*u_i);
return c;}`}];i();var Rr=[{id:"pond-rings",name:"Pond rings",family:"ripples",about:"Rings spreading from three unseen drops on dark water.",colours:ee,stillAt:3,extra:{key:"reach",label:"Reach",min:.6,max:2.2,step:.1,default:1.4},body:`float ring(vec2 p,vec2 c,float off){
float t=fract(u_a/TAU+off);float d=length(p-c);
float r=t*u_x;float k=exp(-pow((d-r)*9.,2.));
return k*(1.-t)*(1.-t)+.25*exp(-pow((d-r*.72)*6.,2.))*(1.-t);}
vec3 shade(vec2 p){vec3 c=ramp(.06+.12*(p.y*.5+.5));
float m=ring(p,vec2(-.6,.15),0.)+ring(p,vec2(.55,-.25),.34)
+ring(p,vec2(.1,.5),.67);
c+=ramp(.8)*m*.9*u_i;
c+=ramp(.45)*smoothstep(.1,1.,m)*.3;
return c;}`},{id:"rain-glass",name:"Rain glass",family:"ripples",about:"A grid of small drop rings, each on its own beat.",colours:b,stillAt:4,extra:{key:"cells",label:"Cells",min:3,max:9,step:1,default:6},body:`vec3 shade(vec2 p){
vec2 g=p*u_x;vec2 id=floor(g);vec2 f=fract(g)-.5;
float r=hs(id);float t=fract(u_a/TAU+r);
vec2 o=(vec2(hs(id+2.),hs(id+5.))-.5)*.4;
float d=length(f-o);float rr=t*.5;
float m=exp(-pow((d-rr)*14.,2.))*(1.-t)*(1.-t);
m+=.4*exp(-pow((d-rr*.6)*10.,2.))*(1.-t);
vec3 c=ramp(.05+.16*fbm(p*2.+lp(.3)));
c+=ramp(.85)*m*u_i;
return c;}`},{id:"heat-shimmer",name:"Heat shimmer",family:"ripples",about:"Rising heat bending bands of warm light.",colours:$,stillAt:2,extra:{key:"bend",label:"Bend",min:.02,max:.2,step:.01,default:.09},body:`vec3 shade(vec2 p){
float w=sin(p.y*9.-u_a*3.)+.6*sin(p.y*17.+u_a*5.+p.x);
vec2 q=p+vec2(u_x*w*(.4+.6*(1.-(p.y*.5+.5))),0.);
float band=.5+.5*sin(q.x*4.+q.y*2.);
float t=.18+.55*smoothstep(-1.,1.,q.y*.8+.15*band);
vec3 c=ramp(t);
c+=ramp(.9)*pow(band,6.)*.18*u_i;
return c;}`}];i();var Lr=[{id:"swell-layers",name:"Swell layers",family:"waves",about:"Five layered swells, back to front, rolling at different pace.",colours:te,stillAt:3,extra:{key:"height",label:"Swell",min:.1,max:.5,step:.02,default:.26},body:`vec3 shade(vec2 p){vec3 c=ramp(.04+.08*(p.y*.5+.5));
for(int i=0;i<5;i++){float f=float(i);
float y=.45-f*.28+u_x*(sin(p.x*(1.3+f*.5)+u_a*(1.+mod(f,2.))+f*2.)
+.4*sin(p.x*3.1-u_a*2.+f));
float m=smoothstep(0.,.012,y-p.y);
c=mix(c,ramp(.2+f*.16),m*u_i*.9+m*.1);}
return c;}`},{id:"dune-bands",name:"Dune bands",family:"waves",about:"Soft horizontal dune bands warped by a slow wind.",colours:$,stillAt:4,extra:{key:"warp",label:"Wind",min:.2,max:1.2,step:.05,default:.65},body:`vec3 shade(vec2 p){
float w=fbm(p*1.2+lp(.4))-.5;
float y=p.y+w*u_x*.8+.1*sin(p.x*1.5+u_a);
float b=.5+.5*sin(y*7.);
float t=.15+.5*smoothstep(-.9,.9,y)+.22*pow(b,3.)*u_i;
vec3 c=ramp(t);
c+=ramp(.95)*pow(b,14.)*.14*u_i;
return c;}`},{id:"cymatic-plate",name:"Cymatic plate",family:"waves",about:"Standing-wave figures on a plate, blending as it hums.",colours:x,stillAt:2,extra:{key:"order",label:"Order",min:2,max:7,step:1,default:4},body:`vec3 shade(vec2 p){
float a=cos(u_a),b=sin(u_a);float k=u_x;
float v=cos(k*p.x*2.)*cos((k+1.)*p.y*2.)*a
+cos((k+1.)*p.x*2.)*cos(k*p.y*2.)*b;
float l=1.-smoothstep(0.,.07+fwidth(v),abs(v));
vec3 c=ramp(.06+.2*(.5+.5*v));
c+=ramp(.88)*l*.85*u_i;
return c*(1.-.3*smoothstep(.8,1.8,length(p)));}`}];var oe=[...br,...xr,...yr,...kr,..._r,...Sr,...Er,...Mr,...Ar,...Tr,...Cr,...Rr,...Lr],O=e=>{let t=oe.find(o=>o.id===e);if(!t)throw new Error(`no such shader: ${e}`);return t};i();var _i=/^#[0-9a-f]{6}$/i;function H(e){let t=typeof e=="string"?O(e):e,o=[...t.colours.map((r,n)=>({kind:"colour",key:`colour${n}`,default:r,exported:!0})),{kind:"range",key:"speed",min:0,max:2,step:.25,default:1,exported:!0},{kind:"range",key:"scale",min:.5,max:2,step:.05,default:1,exported:!0},{kind:"range",key:"intensity",min:0,max:1.5,step:.05,default:1,exported:!0},{kind:"range",key:t.extra.key,min:t.extra.min,max:t.extra.max,step:t.extra.step,default:t.extra.default,exported:!0},{kind:"range",key:"maxDpr",min:1,max:2,step:.25,default:1.5,exported:!0},{kind:"toggle",key:"budget",default:!0,exported:!0},{kind:"toggle",key:"paused",default:!1,exported:!1},{kind:"range",key:"time",min:0,max:120,step:.5,default:0,exported:!1}];return{id:t.id,controls:o}}function B(e){return Object.fromEntries(e.controls.map(t=>[t.key,t.default]))}function Si(e,t){let o=()=>new Error(`bad value for ${e.key}`);switch(e.kind){case"colour":if(typeof t!="string"||!_i.test(t))throw o();return t.toLowerCase();case"range":if(typeof t!="number"||!Number.isFinite(t))throw o();return Math.min(e.max,Math.max(e.min,t));case"toggle":if(typeof t!="boolean")throw o();return t}}function V(e,t){if(typeof t!="object"||t===null||Array.isArray(t))throw new Error("settings must be an object");let o=B(e),r=new Map(e.controls.map(n=>[n.key,n]));for(let[n,a]of Object.entries(t)){let s=r.get(n);if(!s)throw new Error(`unknown setting: ${n}`);o[n]=Si(s,a)}return o}i();var Xe=["off","follow","hold"];var Pr=e=>Math.min(1,Math.max(0,e));function Je(e,t,o){let r=.5,n=.5,a=.5,s=.5,c=0,u=0,m=-1,p=0,d=!1,h=g=>{let A=t();A.width>0&&A.height>0&&(r=Pr((g.clientX-A.left)/A.width),n=Pr((g.clientY-A.top)/A.height))},v=g=>{h(g),u=1},M=[["pointermove",v],["pointerdown",g=>{v(g),g.pointerType==="touch"&&(d=!0,p=-1)}],["pointerleave",g=>{g.pointerType!=="touch"&&o==="follow"&&(u=0)}]];for(let[g,A]of M)e.addEventListener(g,A);return{sample(g){let A=m<0?0:Math.max(0,g-m);m=g,d&&p<0&&(p=g+1600),d&&p>0&&g>=p&&(d=!1,p=0,u=0),c+=(u-c)*(1-Math.exp(-A/220));let z=1-Math.exp(-A/90);return a+=(r-a)*z,s+=(n-s)*z,{x:a,y:s,k:c<.001?0:c}},dispose(){for(let[g,A]of M)e.removeEventListener(g,A)}}}var Ei=e=>Math.min(e,globalThis.devicePixelRatio||1,2);function Mi(e,t){let o=Ei(t),r=Math.max(1,Math.round(e.clientWidth*o)),n=Math.max(1,Math.round(e.clientHeight*o));e.width!==r&&(e.width=r),e.height!==n&&(e.height=n)}function Ai(e,t){let o=r=>{r.preventDefault(),t()};return e.addEventListener("webglcontextlost",o),()=>e.removeEventListener("webglcontextlost",o)}function ye(e,t,o={}){let r=O(t),n=H(r),a=V(n,o.settings??B(n)),s=e.getContext("webgl2",{preserveDrawingBuffer:!0}),c={...de(globalThis,s!==null),...o.hints,webgl:s!==null&&o.hints?.webgl!==!1},u=pe(c),m={mode:"shader",reason:u.reason,frames:0},p=0,d=!1,h=new j(o.budget),v=()=>{e.style.background=Q(r.colours),m.mode="gradient"};if(!s||u.reason==="no-webgl")return v(),{get mode(){return m.mode},get reason(){return m.reason},frames:0,update:()=>{},stop:()=>{},dispose:()=>{}};let S=he(s,r),w=Ai(e,()=>{d=!0,cancelAnimationFrame(p),m.reason="context-lost",v()}),M=null,g=(T,ce)=>{Mi(e,Number(a.maxDpr)),S.draw(T,a,M&&ce!==void 0?M.sample(ce):void 0),m.frames++},A=()=>{g(r.stillAt),m.mode="still"},z=T=>{if(!d){if(a.paused?g(Number(a.time),T):g(T/1e3,T),a.budget&&h.frame(T)==="tripped"){m.reason="slow",A();return}p=requestAnimationFrame(z)}},se=()=>{let T=document.visibilityState==="hidden";h.setHidden(T),cancelAnimationFrame(p),!T&&m.mode==="shader"&&!d&&(p=requestAnimationFrame(z))};if(u.mode==="static")A();else{let T=e.parentElement;T&&o.pointer&&o.pointer!=="off"&&(M=Je(T,()=>e.getBoundingClientRect(),o.pointer)),document.addEventListener("visibilitychange",se),p=requestAnimationFrame(z)}let ve=()=>{d=!0,cancelAnimationFrame(p),document.removeEventListener("visibilitychange",se),M?.dispose(),M=null};return{get mode(){return m.mode},get reason(){return m.reason},get frames(){return m.frames},update(T){a=V(n,T),m.mode==="still"&&A()},stop:ve,dispose(){ve(),w(),S.dispose()}}}i();var Ti={dune:$,lagoon:ee,rose:te,cool:x,warm:L,night:b},Ci={dune:"Dune",lagoon:"Lagoon",rose:"Rose",cool:"Cobalt",warm:"Amber",night:"Midnight"},Ri={"ember-rise":[["dune",1,.6],["rose",.9,.9],["night",1.1,.4]],"star-drift":[["night",1,.75],["cool",.9,.5],["lagoon",1,1]],"dust-motes":[["rose",1,.22],["dune",.9,.3],["lagoon",1,.14]],"contour-flow":[["lagoon",1,14],["dune",.9,22],["night",1,8]],"thread-field":[["cool",1,48],["rose",.9,70],["dune",1,30]],"hatch-drift":[["dune",1,44],["night",1,60],["lagoon",.9,28]],"pond-rings":[["lagoon",1,1.4],["night",1,2],["rose",.9,1]],"rain-glass":[["night",1,6],["lagoon",1,4],["warm",.9,8]],"heat-shimmer":[["dune",1,.09],["warm",1,.16],["rose",.9,.05]],"swell-layers":[["rose",1,.26],["lagoon",1,.36],["dune",.9,.16]],"dune-bands":[["dune",1,.65],["rose",.9,1],["night",1,.35]],"cymatic-plate":[["cool",1,4],["lagoon",1,6],["dune",.9,3]]},K=Object.entries(Ri).flatMap(([e,t])=>t.map(([o,r,n],a)=>({id:`${e}-${o}`,shader:e,colours:Ti[o],intensity:r,own:n,name:`${Ci[o]} ${O(e).name.toLowerCase()}${a===0?"":` ${a+1}`}`}))),Ze=e=>K.filter(t=>t.shader===e);function Qe(e){let t=K.find(a=>a.id===e);if(!t)throw new Error(`no such look: ${e}`);let o=O(t.shader),r=H(o),n={intensity:t.intensity,[o.extra.key]:t.own};return t.colours.forEach((a,s)=>{n[`colour${s}`]=a}),V(r,{...B(r),...n})}i();i();i();i();var Jr=Me(jr(),1);var Xi=Me(st(),1);i();i();var Ji=/^#[0-9a-f]{6}$/i,Zi=/^[a-z][A-Za-z0-9_]*$/;function ge(e,t){let o=()=>new Error(`bad value for ${e.name}`);if(e.kind==="number"){if(typeof t!="number"||!Number.isFinite(t))throw o();return Math.min(e.max,Math.max(e.min,t))}if(e.kind==="colour"){if(typeof t!="string"||!Ji.test(t))throw o();return t.toLowerCase()}if(typeof t!="boolean")throw o();return t}function Qi(e){let t=new Set;for(let o of e){if(!Zi.test(o.name))throw new Error(`bad name: ${o.name}`);if(t.has(o.name))throw new Error(`duplicate: ${o.name}`);if(t.add(o.name),o.kind==="number"&&!(o.min<o.max))throw new Error(`bad range for ${o.name}`);ge(o,o.default)}}function ct(e,t={}){Qi(e);let o=new Map(e.map(m=>[m.name,m])),r=new Map(e.map(m=>[m.name,ge(m,m.default)])),n=new Map,a=m=>{let p=o.get(m);if(!p)throw new Error(`no such variable: ${m}`);return p};for(let m of Object.values(t))for(let[p,d]of Object.entries(m))ge(a(p),d);let s=null,c=m=>{for(let p of[m.name,"*"])for(let d of[...n.get(p)??[]])d(m)},u=(m,p)=>{let d=ge(a(m),p),h=r.get(m);return d!==h&&(r.set(m,d),c({name:m,value:d,previous:h})),d};return{set:(m,p)=>u(m,p),get:m=>(a(m),r.get(m)),values:()=>Object.fromEntries(r),onChange(m,p){m!=="*"&&a(m);let d=n.get(m)??new Set;return d.add(p),n.set(m,d),()=>{d.delete(p)}},setVariant(m){let p=t[m];if(!p)throw new Error(`no such variant: ${m}`);let d=Object.entries(p).map(([h,v])=>[h,ge(a(h),v)]);s=m;for(let[h,v]of d)u(h,v)},get variant(){return s},manifest:()=>({variables:e.map(m=>({...m,value:r.get(m.name)})),variants:Object.keys(t),variant:s})}}i();function lt(e,t,o,r){let n=null;return r(a=>{n??=a,e.set(t,o((a-n)/1e3))})}function Zr(e){if(e.length===0)return 0;let t=0;for(let o=0;o<e.length;o++)t+=e[o];return t/e.length/255}function ut(e,t,o,r){let n=e.manifest().variables.find(s=>s.name===t);if(!n||n.kind!=="number")throw new Error(`not a number variable: ${t}`);let a=new Uint8Array(o.frequencyBinCount);return r(()=>{o.getByteFrequencyData(a),e.set(t,n.min+Zr(a)*(n.max-n.min))})}i();var D=(e,t,o={})=>({type:"string",default:e,description:t,...o}),W=(e,t,o,r)=>({type:"number",default:e,minimum:t,maximum:o,description:r});var ie=(e,t,o)=>({type:"string",default:e,enum:t,description:o}),ae=e=>({type:"object",properties:e,additionalProperties:!1}),mt="^#[0-9a-fA-F]{6}$",Qr="@payroll/marketing-shader-library",es=[...new Set(oe.map(e=>e.family))],ts=e=>{let t=oe.filter(r=>r.family===e).map(r=>r.id),o=K.filter(r=>t.includes(r.shader)).map(r=>r.id);return{id:`shader-${e}`,package:Qr,family:"shaders",kind:"mount",mount:"marketingMountShader",what:`A full-frame WebGL2 ${e} shader.`,props:ae({shader:ie(t[0]??"",t,`Which ${e} shader`),speed:W(1,0,4,"Animation speed"),scale:W(1,.25,4,"Pattern scale"),intensity:W(1,0,2,"Brightness of the effect"),maxDpr:W(1.5,1,3,"Ceiling on device pixels per CSS pixel"),pointer:ie("off",Xe,"Lean toward the visitor's pointer: follow it while it is over the block, or hold its last place; a touch tap leans for a moment. Fits a hero or a card with a shader behind its words; the still frame never moves"),colour1:D("#3a2f6b","Second palette colour",{pattern:mt}),colour2:D("#d9822b","Third palette colour",{pattern:mt}),...o.length?{look:ie("",["",...o],"A named look of the shader (its palette and slider); it wins over colours")}:{}}),budget:{gzipBytes:31e3,frameMs:8},reducedMotion:"One still frame (the shader's own still time); the pointer is not read.",rtl:{supported:!0,how:"No text; the picture is direction free."},fallback:"A CSS gradient or SVG still of the same palette in the box.",needs:["none"]}},os=[...es.map(ts),{id:"scene-variables",package:Qr,family:"shaders",kind:"mount",mount:"createSceneVariables",what:"Named number, colour and switch variables with variants that drive a shader block from a page control, a clock or the microphone.",props:ae({variant:D("","Name of the variant to start on"),variants:{type:"array",maxItems:8,default:[],description:'Named sets of values; a button with data-mf-variant="name" in the mount switches to one',items:ae({name:D("night","Variant name"),set:{type:"array",minItems:1,maxItems:16,default:[{variable:"glow",value:"1"}],description:"Variables it sets: a number, #rrggbb or true or false, as text",items:ae({variable:D("glow","Variable it sets"),value:D("1","The value, as text")})}})},drives:D("","The id of a shader block on the page whose settings the variables move, such as shader-aurora"),map:{type:"array",maxItems:8,default:[],description:"Which variable moves which shader setting",items:ae({variable:D("glow","Variable name"),setting:ie("intensity",["speed","scale","intensity","colour0","colour1","colour2","colour3","colour4"],"Shader setting it moves")})},source:ie("none",["none","clock","audio"],"What moves sourceVariable by itself: a clock, or the visitor's microphone through a button the visitor presses"),sourceVariable:D("","The number variable the source moves"),period:W(8,1,120,"Clock: seconds for one sweep up and back"),variables:{type:"array",minItems:1,maxItems:16,description:"The variable list",default:[{name:"glow",kind:"number",min:0,max:1.5,default:.8}],items:ae({name:D("glow","Variable name"),kind:ie("number",["number","colour","boolean"],"Type"),min:W(0,-1e3,1e3,"Lowest value of a number"),max:W(1,-1e3,1e3,"Highest value of a number"),default:W(0,-1e3,1e3,"Starting value"),colour:D("#ffffff","Starting value of a colour",{pattern:mt})})}}),budget:{gzipBytes:1e3},reducedMotion:"Values apply once; a clock binding stays at zero and the microphone toggle stays off.",rtl:{supported:!0,how:"No text; variables are values only."},fallback:"The shader's CSS still; variables change nothing without script.",needs:["none"]}];i();var rs={particles:["quiet","calm"],lines:["precise","editorial"],ripples:["calm","quiet"],waves:["calm","playful"]},ns=K.map(e=>{let t=O(e.shader);return{id:`look.${e.id}`,unit:"shader-library",family:t.family,name:e.name,summary:t.about,mood:rs[t.family]??["calm"],tune:["speed","scale","intensity",t.extra.key]}});i();i();i();var pt="#10151c",as="#232b36",en="#2b3fff",tn="#7d8cff",on="#f7c948",dt="#f4f6f8",_e=[pt,en,tn,on,dt],rn=[pt,"#3a2f6b","#d9822b",on,dt],Se=[pt,as,en,tn,dt];var nn={id:"melt-metaballs",name:"Melt metaballs",family:"metaballs",about:"Soft blobs drifting and melting into one another.",colours:_e,stillAt:3,extra:{key:"blobs",label:"Blobs",min:3,max:7,step:1,default:5},body:`vec3 shade(vec2 p){float f=0.;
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
return c;}`};i();var an={id:"slide-colour-panels",name:"Slide colour panels",family:"colour-panels",about:"Slanted bands of colour that slide and trade shades.",colours:Se,stillAt:2,extra:{key:"panels",label:"Panels",min:3,max:9,step:1,default:6},body:`vec3 shade(vec2 p){vec2 q=rot(.5)*p;
float x=q.x*u_x*.45+.8*sin(u_a);
float id=floor(x);float f=fract(x);
float yy=q.y*.8;
float a=.5+.5*sin(id*2.1+u_a+yy);
float b=.5+.5*sin((id+1.)*2.1+u_a+yy);
float v=mix(a,b,smoothstep(.82,1.,f));
v+=(vn(p*38.)-.5)*.05;
vec3 c=ramp(.04+.9*v*(.4+.6*u_i));
c+=u_c[4]*(1.-smoothstep(0.,.04,f))*.14*u_i;
return c*(1.-.35*smoothstep(.7,1.8,length(p)));}`};i();var sn={id:"grid-dot-orbit",name:"Grid dot orbit",family:"dot-orbit",about:"A field of dots, each circling its own cell in a wave.",colours:rn,stillAt:1,extra:{key:"density",label:"Density",min:8,max:40,step:1,default:18},body:`vec3 shade(vec2 p){vec2 g=p*u_x*.5;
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
return c;}`};i();var cn={id:"frame-pulsing-border",name:"Frame pulsing border",family:"pulsing-border",about:"A glowing frame sending rings outward, a spark circling it.",colours:_e,stillAt:2,extra:{key:"rings",label:"Rings",min:1,max:6,step:1,default:3},body:`float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;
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
return c;}`};i();var ln={id:"facet-gem-smoke",name:"Facet gem smoke",family:"gem-smoke",about:"Drifting smoke cut into glassy, colour-stepped facets.",colours:Se,stillAt:4,extra:{key:"facets",label:"Facets",min:4,max:14,step:1,default:8},body:`vec3 shade(vec2 p){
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
return c*(1.-.4*smoothstep(.6,1.8,length(p)));}`};var is=[nn,an,sn,cn,ln],Ee=e=>{let t=is.find(o=>o.id===e);if(!t)throw new Error(`no such extra shader: ${e}`);return t};var un=e=>e,mn=e=>H(un(Ee(e))),pn=e=>B(mn(e)),ft=(e,t)=>V(mn(e),t),dn=(e,t)=>he(e,un(t));var ss=e=>Math.min(e,globalThis.devicePixelRatio||1,2);function cs(e,t){let o=ss(t),r=Math.max(1,Math.round(e.clientWidth*o)),n=Math.max(1,Math.round(e.clientHeight*o));e.width!==r&&(e.width=r),e.height!==n&&(e.height=n)}function fn(e,t,o={}){let r=Ee(t),n=ft(t,o.settings??pn(t)),a=e.getContext("webgl2",{preserveDrawingBuffer:!0}),s={...de(globalThis,a!==null),...o.hints,webgl:a!==null&&o.hints?.webgl!==!1},c=pe(s),u={mode:"shader",reason:c.reason,frames:0},m=0,p=!1,d=new j(o.budget);if(!a||c.reason==="no-webgl")return e.style.background=Q(r.colours),u.mode="gradient",{get mode(){return u.mode},get reason(){return u.reason},frames:0,update:()=>{},stop:()=>{},dispose:()=>{}};let h=dn(a,r),v=g=>{cs(e,Number(n.maxDpr)),h.draw(g,n),u.frames++},S=()=>{v(r.stillAt),u.mode="still"},w=g=>{if(!p){if(v(n.paused?Number(n.time):g/1e3),n.budget&&d.frame(g)==="tripped"){u.reason="slow",S();return}m=requestAnimationFrame(w)}},M=()=>{let g=document.visibilityState==="hidden";d.setHidden(g),cancelAnimationFrame(m),!g&&u.mode==="shader"&&!p&&(m=requestAnimationFrame(w))};return c.mode==="static"?S():(document.addEventListener("visibilitychange",M),m=requestAnimationFrame(w)),{get mode(){return u.mode},get reason(){return u.reason},get frames(){return u.frames},update(g){n=ft(t,g),u.mode==="still"&&S()},stop(){p=!0,cancelAnimationFrame(m),document.removeEventListener("visibilitychange",M)},dispose(){this.stop(),h.dispose()}}}var hn=e=>(t,o,r)=>{let{shader:n,look:a,pointer:s,...c}=o;if(a&&!Ze(n).some(d=>d.id===a))throw new Error(`the look ${a} is not one of ${n}`);let u=a?{...c,...Qe(a)}:c,m=e(Dt(t),n,{settings:u,pointer:r.reducedMotion?"off":s,reducedMotion:r.reducedMotion}),p=u;t.__mfShader={patch:d=>{p={...p,...d},m.update(p)}},document.dispatchEvent(new Event("mf:shader-ready"))},eg=hn(ye),gn=hn(fn);i();i();i();i();i();i();i();i();i();i();i();i();i();i();i();function ht(e){return e.map(t=>t.kind==="boolean"?{name:t.name,kind:"boolean",default:t.default!==0}:t.kind==="colour"?{name:t.name,kind:"colour",default:t.colour??"#ffffff"}:{name:t.name,kind:"number",min:t.min,max:t.max,default:t.default})}function ds(e,t){return e?.kind==="boolean"?t==="true"||t==="1":e?.kind==="colour"?t:Number(t)}function xn(e,t){let o=new Map(ht(e).map(r=>[r.name,r]));return Object.fromEntries(t.map(r=>[r.name,Object.fromEntries(r.set.map(n=>[n.variable,ds(o.get(n.variable),n.value)]))]))}i();function yn(e,t,o){let r=()=>{let s=document.querySelector(`[data-mf-block="${t}"]`)?.__mfShader;if(!s)return!1;let c=e.values();return s.patch(Object.fromEntries(o.map(u=>[u.setting,c[u.variable]]))),!0},n=o.map(a=>e.onChange(a.variable,r));return document.addEventListener("mf:shader-ready",r),r(),()=>{n.forEach(a=>a()),document.removeEventListener("mf:shader-ready",r)}}function wn(e,t,o,r,n){let a=e.querySelector("[data-mf-audio]");if(!a)return()=>{};a.setAttribute("aria-pressed","false");let s=null,c=!1,u=!1,m=()=>{s?.(),s=null,a.setAttribute("aria-pressed","false")},p=async()=>{c=!0;try{let h=await navigator.mediaDevices.getUserMedia({audio:!0}),v=new AudioContext,S=()=>{h.getTracks().forEach(g=>g.stop()),v.close()};if(u){S();return}let w=v.createAnalyser();v.createMediaStreamSource(h).connect(w);let M;try{M=ut(t,o,w,r)}catch(g){throw S(),g}s=()=>{M(),S()},a.setAttribute("aria-pressed","true")}catch{a.setAttribute("data-mf-state","audio-denied")}finally{c=!1}},d=()=>{n||c||(s?m():p())};return n&&a.setAttribute("disabled",""),a.addEventListener("click",d),()=>{u=!0,m(),a.removeEventListener("click",d)}}var fs=(e,t,o)=>e.style.setProperty(`--mf-${t}`,typeof o=="string"?o:String(Number(o)));function hs(e,t){let o=[],r=(n,a,s)=>{n.addEventListener(a,s),o.push(()=>n.removeEventListener(a,s))};for(let n of e.querySelectorAll("input[data-mf-set]")){let a=n.getAttribute("data-mf-set");r(n,"input",()=>{try{t.set(a,n.type==="checkbox"?n.checked:n.type==="color"?n.value:Number(n.value))}catch{}})}for(let n of e.querySelectorAll("[data-mf-variant]"))r(n,"click",()=>{try{t.setVariant(n.getAttribute("data-mf-variant"))}catch{}});return()=>o.forEach(n=>n())}var kn=e=>{let t=0,o=r=>{e(r),t=requestAnimationFrame(o)};return t=requestAnimationFrame(o),()=>cancelAnimationFrame(t)},_n=(e,t,o)=>{let r=ct(ht(t.variables),xn(t.variables,t.variants??[])),n=(c,u)=>fs(e,`v-${c}`,typeof u=="boolean"?u?1:0:u);Object.entries(r.values()).forEach(([c,u])=>n(c,u)),t.variant&&r.setVariant(t.variant);let a=[r.onChange("*",c=>{n(c.name,c.value),e.dispatchEvent(new CustomEvent("mf:vars",{bubbles:!0,detail:r.values()}))}),hs(e,r)];t.drives&&a.push(yn(r,t.drives,t.map??[]));let s=r.manifest().variables.find(c=>c.name===t.sourceVariable);return t.source==="clock"&&s?.kind==="number"&&!o.reducedMotion&&a.push(lt(r,s.name,c=>s.min+(s.max-s.min)*(.5-.5*Math.cos(c*2*Math.PI/t.period)),kn)),t.source==="audio"&&a.push(wn(e,r,t.sourceVariable,kn,o.reducedMotion)),{dispose(){a.forEach(c=>c())}}};zt({"scene-variables":_n,"shader-extra":gn,"site-utils":Zt,"ui-motion-piece":Ho,"webcam-grid":go},{});})();
