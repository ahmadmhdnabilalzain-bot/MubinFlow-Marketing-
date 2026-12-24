# A map that asks no outside service for tiles

Road: MapLibre (`maplibre-gl`), about 420 KB gzipped with its worker and
style sheet. Copy `maplibre-gl-worker.mjs`, `maplibre-gl-shared.mjs` and
`maplibre-gl.css` from
`packages/site-kit/node_modules/maplibre-gl/dist/` beside the page: without the worker URL the
map stays blank with "Worker failed to load". The streets below are invented;
a real map needs real shapes with their licence and credit (not tried), so
the credit line, switched off here for invented streets, goes back on. A real
page also writes the address as text with a directions link beside the map.

```js map.js
// a map that asks no one for tiles: MapLibre with our own shapes
import * as maplibregl from 'maplibre-gl';
maplibregl.setWorkerUrl('maplibre-gl-worker.mjs');
const el = document.querySelector('canvas').parentElement;
document.querySelector('canvas').remove();
const link = document.createElement('link');
link.rel = 'stylesheet'; link.href = 'maplibre-gl.css'; document.head.append(link);
const box = document.createElement('div'); box.style.height = '100vh';
el.prepend(box);
const line = (coordinates) => ({ type: 'Feature', properties: {},
  geometry: { type: 'LineString', coordinates } });
// invented streets around an invented shop, not a real place
const streets = [...Array(29)].flatMap((_, i) => [
  line([[54.95 + i * .005, 24.95], [54.962 + i * .005, 25.09]]),
  line([[54.95, 24.95 + i * .005], [55.09, 24.956 + i * .005]])]);
const map = new maplibregl.Map({ container: box, center: [55.022, 25.02],
  zoom: 13.6, attributionControl: false, cooperativeGestures: true,
  style: { version: 8, sources: {
    s: { type: 'geojson', data: { type: 'FeatureCollection',
      features: streets } } },
  layers: [{ id: 'ground', type: 'background',
    paint: { 'background-color': '#efe8da' } },
  { id: 'roads', type: 'line', source: 's',
    paint: { 'line-color': '#ffffff', 'line-width': 9 } }] } });
new maplibregl.Marker({ color: '#7a2f22' }).setLngLat([55.022, 25.02])
  .addTo(map);
map.on('load', () => {  });
```
