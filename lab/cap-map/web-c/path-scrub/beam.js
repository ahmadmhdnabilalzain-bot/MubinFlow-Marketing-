// packages/site-runtime/src/capabilities.ts
function hasWebgl(doc = document) {
  try {
    const c = doc.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
function detectEnv(win = window) {
  const mq = (q2) => win.matchMedia(q2).matches;
  const nav = win.navigator;
  return {
    reducedMotion: mq("(prefers-reduced-motion: reduce)"),
    coarsePointer: mq("(pointer: coarse)"),
    saveData: nav.connection?.saveData === true || mq("(prefers-reduced-data: reduce)"),
    webgl: hasWebgl(win.document),
    lowMemory: (nav.deviceMemory ?? 8) <= 2,
    width: win.innerWidth,
    dpr: win.devicePixelRatio || 1
  };
}
var isRtl = (el = document.documentElement) => getComputedStyle(el).direction === "rtl";

// packages/site-runtime/src/scroll/form.ts
function chooseForm(env) {
  if (env.reducedMotion || env.saveData) return "still";
  if (env.coarsePointer || env.width < 700) return "phone";
  return "full";
}

// packages/site-runtime/src/scroll-timeline/support.ts
function supportsScrollTimeline(win = window) {
  try {
    const css2 = win.CSS;
    return css2?.supports?.("animation-timeline", "view()") === true && css2.supports("animation-range", "contain 0% contain 100%");
  } catch {
    return false;
  }
}
var counter = 0;
var uid = (p) => `${p}-${++counter}`;
function sheet(doc) {
  let el = doc.head.querySelector(
    "style[data-scroll-timeline]"
  );
  if (!el) {
    el = doc.createElement("style");
    el.dataset.scrollTimeline = "";
    doc.head.append(el);
  }
  return el;
}
function addRule(doc, css2) {
  const node = doc.createTextNode(css2);
  sheet(doc).append(node);
  return () => node.remove();
}

// packages/site-runtime/src/scroll/math.ts
var clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// packages/site-runtime/src/scroll-timeline/spec.ts
function chooseMode(still, s) {
  if (still) return "still";
  if (s.force) return s.force;
  return s.native ? "native" : "motion";
}
var prop = (k) => k.startsWith("--") ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
var decl = (look) => Object.entries(look).map(([k, v]) => `${prop(k)}:${v}`).join(";");
var keyframesCss = (name, from, to) => `@keyframes ${name}{from{${decl(from)}}to{${decl(to)}}}`;
function rangeCss(range, span) {
  const [a, b] = [clamp(span[0]), clamp(span[1])];
  return `${range} ${+(a * 100).toFixed(2)}% ${range} ${+(Math.max(a, b) * 100).toFixed(2)}%`;
}
var spanT = (p, span) => span[1] <= span[0] ? p >= span[1] ? 1 : 0 : clamp((p - span[0]) / (span[1] - span[0]));

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/clamp.mjs
var clamp2 = (min, max, v) => {
  if (v > max)
    return max;
  if (v < min)
    return min;
  return v;
};

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/format-error-message.mjs
function formatErrorMessage(message, errorCode) {
  return errorCode ? `${message}. For more information and steps for solving, visit https://motion.dev/troubleshooting/${errorCode}` : message;
}

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/global-config.mjs
var MotionGlobalConfig = {};

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/is-object.mjs
var isObject = (value) => typeof value === "object" && value !== null;

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/memo.mjs
// @__NO_SIDE_EFFECTS__
function memo(callback) {
  let result;
  return () => {
    if (result === void 0)
      result = callback();
    return result;
  };
}

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/noop.mjs
var noop = /* @__NO_SIDE_EFFECTS__ */ (any) => any;

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/progress.mjs
var progress = /* @__NO_SIDE_EFFECTS__ */ (from, to, value) => {
  const range = to - from;
  return range ? (value - from) / range : 1;
};

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/velocity-per-second.mjs
var velocityPerSecond = /* @__NO_SIDE_EFFECTS__ */ (velocity, frameDuration) => frameDuration ? velocity * (1e3 / frameDuration) : 0;

// node_modules/.pnpm/motion-utils@15.0.0/node_modules/motion-utils/dist/es/warn-once.mjs
var warned = /* @__PURE__ */ new Set();
function warnOnce(condition, message, errorCode) {
  if (condition || warned.has(message))
    return;
  console.warn(formatErrorMessage(message, errorCode));
  warned.add(message);
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/frameloop/frame-data.mjs
var frameData = {
  delta: 0,
  timestamp: 0,
  isProcessing: false
};

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/frameloop/order.mjs
var stepsOrder = [
  "setup",
  // Compute
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "preUpdate",
  // Compute
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/frameloop/render-step.mjs
function createRenderStep(runNextFrame) {
  let thisFrame = /* @__PURE__ */ new Set();
  let nextFrame = /* @__PURE__ */ new Set();
  let isProcessing = false;
  let flushNextFrame = false;
  let running;
  const toKeepAlive = /* @__PURE__ */ new Set();
  let latestFrameData;
  function triggerCallback(callback) {
    if (toKeepAlive.has(callback)) {
      nextFrame.add(callback);
      runNextFrame();
    }
    (running = callback)(latestFrameData);
  }
  const step = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (callback, keepAlive = false, immediate = false) => {
      const addToCurrentFrame = immediate && isProcessing;
      const queue = addToCurrentFrame ? thisFrame : nextFrame;
      if (keepAlive)
        toKeepAlive.add(callback);
      addToCurrentFrame && callback !== running && queue.delete(callback);
      queue.add(callback);
      return callback;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (callback) => {
      nextFrame.delete(callback);
      toKeepAlive.delete(callback);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (frameData2) => {
      latestFrameData = frameData2;
      if (isProcessing) {
        flushNextFrame = true;
        return;
      }
      isProcessing = true;
      const prevFrame = thisFrame;
      thisFrame = nextFrame;
      nextFrame = prevFrame;
      thisFrame.forEach(triggerCallback);
      thisFrame.clear();
      running = void 0;
      isProcessing = false;
      if (flushNextFrame) {
        flushNextFrame = false;
        step.process(frameData2);
      }
    }
  };
  return step;
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/frameloop/batcher.mjs
var maxElapsed = 40;
function createRenderBatcher(scheduleNextBatch, allowKeepAlive, state = {
  delta: 0,
  timestamp: 0,
  isProcessing: false
}) {
  let runNextFrame = false;
  let useDefaultElapsed = true;
  const flagRunNextFrame = () => runNextFrame = true;
  const steps = {};
  const schedule = {};
  for (const key of stepsOrder) {
    const step = steps[key] = createRenderStep(flagRunNextFrame);
    schedule[key] = (process2, keepAlive = false, immediate = false) => {
      if (!runNextFrame)
        wake();
      return step.schedule(process2, keepAlive, immediate);
    };
  }
  const { setup, read, resolveKeyframes, preUpdate, update, preRender, render, postRender } = steps;
  const processBatch = () => {
    const useManualTiming = MotionGlobalConfig.useManualTiming;
    const timestamp = useManualTiming ? state.timestamp : performance.now();
    runNextFrame = false;
    if (!useManualTiming) {
      state.delta = useDefaultElapsed ? 1e3 / 60 : Math.max(Math.min(timestamp - state.timestamp, maxElapsed), 1);
    }
    state.timestamp = timestamp;
    state.isProcessing = true;
    setup.process(state);
    read.process(state);
    resolveKeyframes.process(state);
    preUpdate.process(state);
    update.process(state);
    preRender.process(state);
    render.process(state);
    postRender.process(state);
    state.isProcessing = false;
    if (runNextFrame && allowKeepAlive) {
      useDefaultElapsed = false;
      scheduleNextBatch(processBatch);
    }
  };
  const wake = () => {
    runNextFrame = true;
    useDefaultElapsed = true;
    if (!state.isProcessing) {
      scheduleNextBatch(processBatch);
    }
  };
  const cancel = (process2) => {
    for (let i = 0; i < stepsOrder.length; i++) {
      steps[stepsOrder[i]].cancel(process2);
    }
  };
  return { schedule, cancel, state, steps };
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/frameloop/frame.mjs
var frameBatcher = /* @__PURE__ */ createRenderBatcher(typeof requestAnimationFrame !== "undefined" ? requestAnimationFrame : noop, true, frameData);
var frame = /* @__PURE__ */ (() => frameBatcher.schedule)();
var cancelFrame = /* @__PURE__ */ (() => frameBatcher.cancel)();

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/supports/flags.mjs
var supportsFlags = {};

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/supports/memo.mjs
function memoSupports(callback, supportsFlag) {
  const memoized = memo(callback);
  return () => supportsFlags[supportsFlag] ?? memoized();
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/supports/scroll-timeline.mjs
var supportsScrollTimeline2 = /* @__PURE__ */ memoSupports(() => window.ScrollTimeline !== void 0, "scrollTimeline");
var supportsViewTimeline = /* @__PURE__ */ memoSupports(() => window.ViewTimeline !== void 0, "viewTimeline");

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/is-html-element.mjs
function isHTMLElement(element) {
  return isObject(element) && "offsetHeight" in element && !("ownerSVGElement" in element);
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/is-svg-element.mjs
function isSVGElement(element) {
  return isObject(element) && "ownerSVGElement" in element;
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/scope/active.mjs
var activeScope = {};
function addToScope(cleanup) {
  activeScope.current?.add(cleanup);
  return cleanup;
}
var bindToScope = (callback) => activeScope.current ? activeScope.current.bind(callback) : callback;

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/utils/resolve-elements.mjs
function resolveElements(elementOrSelector, scope, selectorCache) {
  if (elementOrSelector == null) {
    return [];
  }
  if (elementOrSelector instanceof EventTarget) {
    return [elementOrSelector];
  } else if (typeof elementOrSelector === "string") {
    const root = scope ? scope.current : activeScope.current?.root || document;
    const elements = selectorCache?.[elementOrSelector] ?? root.querySelectorAll(elementOrSelector);
    return elements ? Array.from(elements) : [];
  }
  return Array.from(elementOrSelector).filter((element) => element != null);
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/resize/handle-element.mjs
var resizeHandlers = /* @__PURE__ */ new WeakMap();
var observer;
var getSize = (borderBoxAxis, svgAxis, htmlAxis) => (target, borderBoxSize) => {
  if (borderBoxSize && borderBoxSize[0]) {
    return borderBoxSize[0][borderBoxAxis + "Size"];
  } else if (isSVGElement(target) && "getBBox" in target) {
    return target.getBBox()[svgAxis];
  } else {
    return target[htmlAxis];
  }
};
var getWidth = /* @__PURE__ */ getSize("inline", "width", "offsetWidth");
var getHeight = /* @__PURE__ */ getSize("block", "height", "offsetHeight");
function notifyTarget({ target, borderBoxSize }) {
  resizeHandlers.get(target)?.forEach((handler) => {
    handler(target, {
      get width() {
        return getWidth(target, borderBoxSize);
      },
      get height() {
        return getHeight(target, borderBoxSize);
      }
    });
  });
}
function notifyAll(entries) {
  entries.forEach(notifyTarget);
}
function createResizeObserver() {
  if (typeof ResizeObserver === "undefined")
    return;
  observer = new ResizeObserver(notifyAll);
}
function resizeElement(target, handler) {
  if (!observer)
    createResizeObserver();
  const elements = resolveElements(target);
  elements.forEach((element) => {
    let elementHandlers = resizeHandlers.get(element);
    if (!elementHandlers) {
      elementHandlers = /* @__PURE__ */ new Set();
      resizeHandlers.set(element, elementHandlers);
    }
    elementHandlers.add(handler);
    observer?.observe(element);
  });
  return () => {
    elements.forEach((element) => {
      const elementHandlers = resizeHandlers.get(element);
      elementHandlers?.delete(handler);
      if (!elementHandlers?.size) {
        observer?.unobserve(element);
      }
    });
  };
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/resize/handle-window.mjs
var windowCallbacks = /* @__PURE__ */ new Set();
var windowResizeHandler;
function createWindowResizeHandler() {
  windowResizeHandler = () => {
    const info = {
      get width() {
        return window.innerWidth;
      },
      get height() {
        return window.innerHeight;
      }
    };
    windowCallbacks.forEach((callback) => callback(info));
  };
  window.addEventListener("resize", windowResizeHandler);
}
function resizeWindow(callback) {
  windowCallbacks.add(callback);
  if (!windowResizeHandler)
    createWindowResizeHandler();
  return () => {
    windowCallbacks.delete(callback);
    if (!windowCallbacks.size && typeof windowResizeHandler === "function") {
      window.removeEventListener("resize", windowResizeHandler);
      windowResizeHandler = void 0;
    }
  };
}

// node_modules/.pnpm/motion-dom@15.0.2/node_modules/motion-dom/dist/es/resize/index.mjs
function resize(a, b) {
  return addToScope(typeof a === "function" ? resizeWindow(a) : resizeElement(a, b));
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/info.mjs
var maxElapsed2 = 50;
var createAxisInfo = () => ({
  current: 0,
  offset: [],
  progress: 0,
  scrollLength: 0,
  targetOffset: 0,
  targetLength: 0,
  containerLength: 0,
  velocity: 0
});
var createScrollInfo = () => ({
  time: 0,
  x: createAxisInfo(),
  y: createAxisInfo()
});
var axisKeys = {
  x: {
    length: "Width",
    position: "Left"
  },
  y: {
    length: "Height",
    position: "Top"
  }
};
var styles = /* @__PURE__ */ new WeakMap();
function isReversed(element, axisName) {
  const isRoot = element === document.scrollingElement;
  const source = isRoot && document.body || element;
  let style = styles.get(source);
  if (!style)
    styles.set(source, style = getComputedStyle(source));
  const { writingMode, flexDirection } = style;
  const isInline = axisName === "x" !== /^[vs]/.test(writingMode);
  return (isInline ? style.direction === "rtl" !== (writingMode === "sideways-lr") : writingMode.endsWith("rl")) !== /**
   * A reversed flex axis flips this. The main axis is the inline axis
   * unless flex-direction is a column.
   */
  (!isRoot && style.display.includes("flex") && (isInline !== (flexDirection[0] === "c") ? flexDirection : style.flexWrap).endsWith("reverse"));
}
function updateAxisInfo(element, axisName, info, time) {
  const axis = info[axisName];
  const { length, position } = axisKeys[axisName];
  const prev = axis.current;
  const prevTime = info.time;
  const scrollPosition = element[`scroll${position}`];
  axis.current = isReversed(element, axisName) ? -scrollPosition || 0 : scrollPosition;
  axis.containerLength = element[`client${length}`];
  axis.targetLength = element[`scroll${length}`];
  axis.scrollLength = axis.targetLength - axis.containerLength;
  axis.offset.length = 0;
  axis.offset[0] = 0;
  axis.offset[1] = axis.scrollLength;
  axis.progress = clamp2(0, 1, progress(0, axis.scrollLength, axis.current));
  const elapsed = time - prevTime;
  axis.velocity = elapsed > maxElapsed2 ? 0 : velocityPerSecond(axis.current - prev, elapsed);
}
function updateScrollInfo(element, info, time) {
  for (const axis in axisKeys) {
    updateAxisInfo(element, axis, info, time);
  }
  info.time = time;
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/offsets/edge.mjs
var namedEdges = {
  start: 0,
  center: 0.5,
  end: 1
};
function resolveEdge(edge, length, inset = 0) {
  let delta = 0;
  if (edge in namedEdges) {
    edge = namedEdges[edge];
  }
  if (typeof edge === "string") {
    const asNumber = parseFloat(edge);
    if (edge.endsWith("px")) {
      delta = asNumber;
    } else if (edge.endsWith("%")) {
      edge = asNumber / 100;
    } else if (edge.endsWith("vw")) {
      delta = asNumber / 100 * document.documentElement.clientWidth;
    } else if (edge.endsWith("vh")) {
      delta = asNumber / 100 * document.documentElement.clientHeight;
    } else {
      edge = asNumber;
    }
  }
  if (typeof edge === "number") {
    delta = length * edge;
  }
  return inset + delta;
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/offsets/offset.mjs
var defaultOffset = [0, 0];
function resolveOffset(offset, containerLength, targetLength, targetInset) {
  let offsetDefinition = Array.isArray(offset) ? offset : defaultOffset;
  let targetPoint = 0;
  let containerPoint = 0;
  if (typeof offset === "number") {
    offsetDefinition = [offset, offset];
  } else if (typeof offset === "string") {
    offset = offset.trim();
    if (offset.includes(" ")) {
      offsetDefinition = offset.split(" ");
    } else {
      offsetDefinition = [offset, namedEdges[offset] ? offset : `0`];
    }
  }
  targetPoint = resolveEdge(offsetDefinition[0], targetLength, targetInset);
  containerPoint = resolveEdge(offsetDefinition[1], containerLength);
  return targetPoint - containerPoint;
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/offsets/presets.mjs
var ScrollOffset = {
  All: [
    [0, 0],
    [1, 1]
  ]
};

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/offsets/index.mjs
function offsetsToProgress(offsets, v) {
  const n2 = offsets.length - 1;
  if (n2 < 1)
    return 0;
  const reverse = offsets[0] > offsets[n2];
  const at = (i2) => offsets[reverse ? n2 - i2 : i2];
  if (offsets[0] === offsets[1] && v < at(0))
    return reverse ? 1 : 0;
  let i = 0;
  while (i < n2 - 1 && v >= at(i + 1))
    i++;
  const p = (i + progress(at(i), at(i + 1), v)) / n2;
  return reverse ? 1 - p : p;
}
function resolveOffsets(info, { offset: offsetDefinition = ScrollOffset.All }) {
  for (const axis in axisKeys) {
    const axisInfo = info[axis];
    axisInfo.offset.length = 0;
    for (let i = 0; i < offsetDefinition.length; i++) {
      axisInfo.offset[i] = resolveOffset(offsetDefinition[i], axisInfo.containerLength, axisInfo.targetLength, axisInfo.targetOffset);
    }
    axisInfo.progress = clamp2(0, 1, offsetsToProgress(axisInfo.offset, axisInfo.current));
  }
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/offsets/inset.mjs
function calcInset(element, container) {
  const inset = { x: 0, y: 0 };
  let current = element;
  while (current && current !== container) {
    if (isHTMLElement(current)) {
      inset.x += current.offsetLeft;
      inset.y += current.offsetTop;
      current = current.offsetParent;
    } else if (current.tagName === "svg") {
      const svgBoundingBox = current.getBoundingClientRect();
      current = current.parentElement;
      const parentBoundingBox = current.getBoundingClientRect();
      inset.x += svgBoundingBox.left - parentBoundingBox.left;
      inset.y += svgBoundingBox.top - parentBoundingBox.top;
    } else if (current instanceof SVGGraphicsElement) {
      const { x, y } = current.getBBox();
      inset.x += x;
      inset.y += y;
      let svg = null;
      let parent = current.parentNode;
      while (!svg) {
        if (parent.tagName === "svg") {
          svg = parent;
        }
        parent = current.parentNode;
      }
      current = svg;
    } else {
      break;
    }
  }
  return inset;
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/on-scroll-handler.mjs
function getTargetSize(target) {
  return "getBBox" in target && target.tagName !== "svg" ? target.getBBox() : { width: target.clientWidth, height: target.clientHeight };
}
function createOnScrollHandler(container, onScroll, info, options = {}) {
  const { target } = options;
  if (true) {
    if (target && target !== container && container !== document.documentElement && container !== document.scrollingElement && container !== document.body) {
      warnOnce(getComputedStyle(container).position !== "static", "Please ensure that the container has a non-static position, like 'relative', 'fixed', or 'absolute' to ensure scroll offset is calculated correctly.");
    }
  }
  const needsOwnInfo = target || options.offset;
  return {
    measure: (containerInfo) => {
      if (!needsOwnInfo)
        return;
      info.time = containerInfo.time;
      for (const key in axisKeys) {
        const axis = key;
        const { offset } = info[axis];
        Object.assign(info[axis], containerInfo[axis]);
        info[axis].offset = offset;
      }
      if (target && target !== container) {
        const inset = calcInset(target, container);
        const size = getTargetSize(target);
        info.x.targetOffset = inset.x;
        info.y.targetOffset = inset.y;
        info.x.targetLength = size.width;
        info.y.targetLength = size.height;
      }
      resolveOffsets(info, options);
    },
    notify: (containerInfo) => onScroll(needsOwnInfo ? info : containerInfo)
  };
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/track.mjs
var scrollListeners = /* @__PURE__ */ new WeakMap();
var resizeListeners = /* @__PURE__ */ new WeakMap();
var onScrollHandlers = /* @__PURE__ */ new WeakMap();
var dimensionCheckProcesses = /* @__PURE__ */ new WeakMap();
var getEventTarget = (element) => element === document.scrollingElement ? window : element;
function scrollInfo(onScroll, { container = document.scrollingElement, trackContentSize = false, ...options } = {}) {
  if (!container)
    return noop;
  let containerHandlers = onScrollHandlers.get(container);
  if (!containerHandlers) {
    containerHandlers = /* @__PURE__ */ new Set();
    onScrollHandlers.set(container, containerHandlers);
  }
  const info = createScrollInfo();
  const containerHandler = createOnScrollHandler(container, onScroll, info, options);
  containerHandlers.add(containerHandler);
  if (!scrollListeners.has(container)) {
    const containerInfo = createScrollInfo();
    const measureAll = () => {
      updateScrollInfo(container, containerInfo, frameData.timestamp);
      for (const handler of containerHandlers) {
        handler.measure(containerInfo);
      }
      frame.preUpdate(notifyAll2);
    };
    const notifyAll2 = () => {
      for (const handler of containerHandlers) {
        handler.notify(containerInfo);
      }
    };
    const listener2 = () => frame.read(measureAll);
    scrollListeners.set(container, listener2);
    const target = getEventTarget(container);
    window.addEventListener("resize", listener2);
    if (container !== document.documentElement) {
      resizeListeners.set(container, resize(container, listener2));
    }
    target.addEventListener("scroll", listener2);
    listener2();
  }
  const dimensionCheck = trackContentSize && dimensionCheckProcesses.get(container);
  if (dimensionCheck)
    dimensionCheck[1]++;
  if (trackContentSize && !dimensionCheck) {
    const listener2 = scrollListeners.get(container);
    const size = {
      width: container.scrollWidth,
      height: container.scrollHeight
    };
    const checkScrollDimensions = () => {
      const newWidth = container.scrollWidth;
      const newHeight = container.scrollHeight;
      if (size.width !== newWidth || size.height !== newHeight) {
        listener2();
        size.width = newWidth;
        size.height = newHeight;
      }
    };
    dimensionCheckProcesses.set(container, [
      frame.read(checkScrollDimensions, true),
      1
    ]);
  }
  const listener = scrollListeners.get(container);
  frame.read(listener, false, true);
  return () => {
    cancelFrame(listener);
    const currentHandlers = onScrollHandlers.get(container);
    if (!currentHandlers)
      return;
    currentHandlers.delete(containerHandler);
    const check = trackContentSize && dimensionCheckProcesses.get(container);
    if (check && !--check[1]) {
      cancelFrame(check[0]);
      dimensionCheckProcesses.delete(container);
    }
    if (currentHandlers.size)
      return;
    onScrollHandlers.delete(container);
    const scrollListener = scrollListeners.get(container);
    scrollListeners.delete(container);
    if (scrollListener) {
      getEventTarget(container).removeEventListener("scroll", scrollListener);
      resizeListeners.get(container)?.();
      window.removeEventListener("resize", scrollListener);
    }
  };
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/utils/can-use-native-timeline.mjs
function canUseNativeTimeline(target) {
  if (typeof window === "undefined")
    return false;
  return target ? supportsViewTimeline() : supportsScrollTimeline2();
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/utils/get-timeline.mjs
var timelineCache = /* @__PURE__ */ new Map();
function getTimeline({ container, target, axis }) {
  let containerCache = timelineCache.get(container);
  if (!containerCache) {
    containerCache = /* @__PURE__ */ new Map();
    timelineCache.set(container, containerCache);
  }
  const targetKey = target ?? "self";
  let targetCache = containerCache.get(targetKey);
  if (!targetCache) {
    targetCache = {};
    containerCache.set(targetKey, targetCache);
  }
  return targetCache[axis] || (targetCache[axis] = target ? new ViewTimeline({ subject: target, axis }) : new ScrollTimeline({ source: container, axis }));
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/utils/offset-to-range.mjs
var toIntersection = (o) => {
  if (/v/u.test(o))
    return [];
  const px = resolveOffset(o, 0, 0, 0);
  return [resolveOffset(o, 0, 1, 0) - px, px - resolveOffset(o, 1, 0, 0), px];
};
var toRange = ([t, c, px]) => !px && (c === 0 || c === 1) && `${c ? "entry" : "exit"}-crossing ${t * 100}%`;
function offsetToViewTimelineRange(offset = ScrollOffset.All) {
  if (offset.length !== 2)
    return;
  const [start, end] = offset.map(toIntersection);
  const points = [toRange(start), toRange(end)];
  const a = end[0] - start[0];
  const b = start[1] - end[1];
  if (points[0] && points[1] && (a || b)) {
    return {
      points,
      a,
      b,
      cover: !start[0] && a === 1 && b === 1
    };
  }
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/attach-animation.mjs
function attachToAnimation(animation, options) {
  const { target, container, axis } = options;
  const range = target && offsetToViewTimelineRange(options.offset);
  const native2 = canUseNativeTimeline(target) && (target ? !!range : !options.offset);
  const animations = /* @__PURE__ */ new Map();
  const observed = /* @__PURE__ */ new Set();
  let stopObserving;
  let reverse = false;
  const apply = (direction, waapi) => {
    const [start, end] = range.points;
    waapi.effect.updateTiming({
      direction: reverse ? direction === "normal" ? "reverse" : "alternate-reverse" : direction
    });
    Object.assign(waapi, {
      rangeStart: reverse ? end : start,
      rangeEnd: reverse ? start : end
    });
    waapi.play();
  };
  const stops = [
    animation.attachTimeline({
      /**
       * Read only by WAAPI animations, so values driven from JS don't
       * create a native timeline they won't use.
       */
      get timeline() {
        return native2 ? getTimeline(options) : void 0;
      },
      onAttach: range && ((waapi) => {
        const direction = waapi.effect.getTiming().direction;
        animations.set(waapi, direction);
        apply(direction, waapi);
      }),
      /**
       * Values driven from JS all track the offset with scrollInfo,
       * which measures once per frame for all of them.
       */
      observe: (valueAnimation) => {
        valueAnimation.pause();
        observed.add(valueAnimation);
        stopObserving || (stopObserving = scrollInfo((info) => {
          observed.forEach((observedAnimation) => {
            observedAnimation.time = observedAnimation.iterationDuration * info[axis].progress;
          });
        }, options));
        return () => observed.delete(valueAnimation);
      }
    })
  ];
  if (native2 && range) {
    const { a, b } = range;
    const length = axis === "y" ? "clientHeight" : "clientWidth";
    const update = () => {
      if (reverse !== (reverse = a * target[length] + b * container[length] < 0)) {
        animations.forEach(apply);
      }
    };
    update();
    if (a * b < 0) {
      stops.push(resize(update), resize([target, container], update));
    }
  }
  return () => {
    stops.forEach((stop) => stop());
    stopObserving?.();
  };
}

// node_modules/.pnpm/framer-motion@15.0.2_react-dom@19.3.1_react@19.3.1__react@19.3.1/node_modules/framer-motion/dist/es/render/dom/scroll/index.mjs
function scroll(onScroll, { axis = "y", source, container = document.scrollingElement, ...options } = {}) {
  if (!container)
    return noop;
  const optionsWithDefaults = {
    axis,
    container: source || container,
    ...options
  };
  if (typeof onScroll === "function") {
    const callback = bindToScope(onScroll);
    return addToScope(scrollInfo((info) => callback(info[axis].progress, info), optionsWithDefaults));
  }
  return addToScope(attachToAnimation(onScroll, optionsWithDefaults));
}

// packages/site-runtime/src/scroll-timeline/track.ts
var OFFSETS = {
  cover: ["start end", "end start"],
  contain: ["start start", "end end"]
};
function scrollTrack(target, range, cb) {
  return scroll((p) => cb(p), {
    target,
    offset: OFFSETS[range]
  });
}

// packages/site-runtime/src/fx/path-scrub/drive.ts
var css = (el) => el.style;
function drive(subject, targets, env, o) {
  const doc = subject.ownerDocument;
  const form = chooseForm(env);
  const mode = chooseMode(form === "still", {
    native: supportsScrollTimeline(doc.defaultView),
    ...o.force ? { force: o.force } : {}
  });
  if (mode === "still") {
    for (const t of targets) t.set(1);
    return { form, mode, dispose: () => void 0 };
  }
  if (mode === "motion") {
    const stop = scrollTrack(
      subject,
      "cover",
      (p) => {
        for (const t of targets) t.set(spanT(p, o.span));
      }
    );
    return { form, mode, dispose: stop };
  }
  return { form, mode, dispose: native(subject, targets, o.span) };
}
function native(subject, targets, span) {
  const name = `--${uid("beam")}`;
  const scope = subject.ownerSVGElement ?? subject.parentElement ?? subject;
  const saved = [
    css(subject).cssText,
    css(scope).cssText,
    ...targets.map((t) => css(t.el).cssText)
  ];
  css(subject).setProperty("view-timeline", name);
  css(scope).setProperty("timeline-scope", name);
  const drops = targets.map((t) => {
    const k = uid("tl-beam");
    const drop = addRule(
      subject.ownerDocument,
      keyframesCss(k, t.from, t.to)
    );
    css(t.el).setProperty("animation", `${k} linear both`);
    css(t.el).setProperty("animation-timeline", name);
    css(t.el).setProperty("animation-range", rangeCss("cover", span));
    return drop;
  });
  return () => {
    drops.forEach((d) => d());
    css(subject).cssText = saved[0];
    css(scope).cssText = saved[1];
    targets.forEach((t, i) => {
      css(t.el).cssText = saved[i + 2];
    });
  };
}

// packages/site-runtime/src/fx/path-scrub/spec.ts
var dashOffset = (len, p) => len * (1 - Math.min(1, Math.max(0, p)));
var n = (v) => `${+v.toFixed(2)}`;
function pathThrough(points, width, rtl2) {
  const at = (p) => [rtl2 ? width - p[0] : p[0], p[1]];
  const pts = points.map(at);
  if (pts.length === 0) return "";
  let d = `M${n(pts[0][0])} ${n(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const my = (y0 + y1) / 2;
    d += `C${n(x0)} ${n(my)} ${n(x1)} ${n(my)} ${n(x1)} ${n(y1)}`;
  }
  return d;
}
var ARGS = {
  M: 2,
  L: 2,
  T: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  A: 7,
  Z: 0
};
function mirrorPathD(d, width) {
  const out = [];
  const re = /([a-zA-Z])([^a-zA-Z]*)/g;
  for (let m = re.exec(d); m; m = re.exec(d)) {
    const cmd = m[1];
    const up = cmd.toUpperCase();
    const abs = cmd === up;
    const nums = (m[2].match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    const k = ARGS[up] ?? 0;
    const flip = (x) => abs ? width - x : -x;
    for (let i = 0; k > 0 && i + k <= nums.length; i += k) {
      if (up === "H") nums[i] = flip(nums[i]);
      else if (up === "A") {
        nums[i + 2] = -nums[i + 2];
        nums[i + 4] = 1 - nums[i + 4];
        nums[i + 5] = flip(nums[i + 5]);
      } else if (up !== "V") {
        for (let j = 0; j < k; j += 2) nums[i + j] = flip(nums[i + j]);
      }
    }
    out.push(cmd + nums.map(n).join(" "));
  }
  return out.join("");
}

// packages/site-runtime/src/fx/path-scrub/draw.ts
var ORIGINAL = "data-beam-d";
function originalD(path) {
  if (!path.hasAttribute(ORIGINAL)) {
    path.setAttribute(ORIGINAL, path.getAttribute("d") ?? "");
  }
  return path.getAttribute(ORIGINAL);
}
function pathWidth(path) {
  const svg = path.ownerSVGElement;
  return svg?.viewBox.baseVal.width || svg?.getBoundingClientRect().width || path.getBBox().width;
}
function placePath(path, rtl2) {
  const d = originalD(path);
  path.setAttribute("d", rtl2 ? mirrorPathD(d, pathWidth(path)) : d);
}
function drawTarget(path) {
  const len = path.getTotalLength();
  path.style.strokeDasharray = `${len} ${len}`;
  const set = (t) => {
    path.style.strokeDashoffset = `${dashOffset(len, t)}`;
  };
  set(0);
  return {
    el: path,
    set,
    from: { strokeDashoffset: len },
    to: { strokeDashoffset: 0 }
  };
}

// packages/site-runtime/src/fx/path-scrub/follow.ts
function followTarget(marker, path) {
  const len = path.getTotalLength();
  const d = path.getAttribute("d") ?? "";
  const m = marker;
  const base = {
    offsetPath: `path("${d}")`,
    offsetRotate: "0deg",
    transform: "none"
  };
  const set = (t) => {
    const p = path.getPointAtLength(len * Math.min(1, Math.max(0, t)));
    m.style.transform = `translate(${p.x}px,${p.y}px)`;
  };
  set(0);
  return {
    el: marker,
    set,
    from: { ...base, offsetDistance: "0%" },
    to: { ...base, offsetDistance: "100%" }
  };
}

// packages/site-runtime/src/fx/path-scrub/index.ts
function mountBeam(path, env, o = {}) {
  const rtl2 = o.rtl ?? isRtl(path.ownerSVGElement ?? path);
  const d0 = path.getAttribute("d");
  placePath(path, rtl2);
  const targets = [drawTarget(path)];
  if (o.marker) targets.push(followTarget(o.marker, path));
  const run = drive(path, targets, env, {
    span: o.span ?? [0, 0.8],
    ...o.force ? { force: o.force } : {}
  });
  return { ...run, dispose: () => {
    run.dispose();
    path.style.removeProperty("stroke-dasharray");
    path.style.removeProperty("stroke-dashoffset");
    if (d0 !== null) path.setAttribute("d", d0);
    path.removeAttribute("data-beam-d");
    o.marker?.removeAttribute("style");
  } };
}

// packages/site-runtime/src/fx/path-scrub/page-entry.ts
var q = new URLSearchParams(location.search);
var force = q.get("force");
var rtl = q.get("dir") === "rtl";
document.documentElement.dir = rtl ? "rtl" : "ltr";
document.documentElement.lang = rtl ? "ar" : "en";
var $ = (id) => document.getElementById(id);
function build() {
  const tl = $("tl");
  const svg = tl.querySelector("svg");
  const w = tl.clientWidth, h = tl.clientHeight;
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  const box = tl.getBoundingClientRect();
  const pts = [...tl.querySelectorAll(".dot")].map((d) => {
    const r = d.getBoundingClientRect();
    const x = r.left - box.left + r.width / 2;
    return [rtl ? w - x : x, r.top - box.top + r.height / 2];
  });
  const path = svg.querySelector("path");
  path.setAttribute("d", pathThrough(pts, w, false));
  const beam = mountBeam(path, detectEnv(), {
    marker: svg.querySelector("circle"),
    rtl,
    ...force ? { force } : {}
  });
  window.__beam = { beam, path };
}
if (document.readyState === "complete") build();
else addEventListener("load", build);
