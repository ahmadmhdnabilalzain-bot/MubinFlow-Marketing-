// A dotted globe and a flat map of the UAE with arcs and pins.
// Registration in the block catalogue waits for capc-wire.
export {
  arcFacesViewer, arcLine, arcProgress, drawnPart, parseArcs,
  type Pair, type Timing,
} from "./arcs";
export {
  DATA_LICENCE, dotAt, layerShows, projectDots, UAE_DOT_COUNT,
  WORLD_DOT_COUNT, type Layer,
} from "./dots";
export {
  chooseGlobeForm, DEFAULTS, mountGlobe, type Form, type FormChoice,
  type GlobeHandle, type GlobeOptions,
} from "./globe";
export { viewAt, sceneCities, type CameraOptions } from "./view";
export {
  EMIRATE_PINS, flatMapSvg, mapLabel, type FlatOptions, type Lang,
} from "./uae-map";
