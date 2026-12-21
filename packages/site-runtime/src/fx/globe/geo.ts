// The one door to the studio's map maths. The video studio's geo
// family owns the projection, the arcs and the city data; the web
// globe reads them from there so both draw the same place the same
// way. Nothing is copied or re-derived here.
/// <reference path="../../../../studio/src/families/geo/json.d.ts" />
export {
  arcPoints, bowed, CITY_IDS, cityOf, fitMercator, ortho, PLACES,
  type City, type Frame, type View, type Xy,
} from "../../../../studio/src/families/geo/project";
