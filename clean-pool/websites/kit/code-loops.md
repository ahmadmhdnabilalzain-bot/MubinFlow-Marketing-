# Water light, as a ready loop

Road: our `shader-library`. Its default colours are our own blue: always
pass the client's five, dark to light. Seen and taken: `caustic-lagoon`. The other loops have not been looked at for this kit.

```js lagoon.js
// water without a simulation: our shader-library's caustic lagoon
import { marketingMountShader }
  from 'packages/shader-library/src/runtime.ts';
const id = 'caustic-lagoon';
marketingMountShader(document.querySelector('canvas'), id, { settings: { colour0: '#0b1f1c', colour1: '#123b35',
  colour2: '#1f6f63', colour3: '#c9a46a', colour4: '#f4ede0' } });
```
