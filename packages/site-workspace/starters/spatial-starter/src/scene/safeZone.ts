// Text safe zone: the copy block's screen rectangle, published by the
// overlay. Keep the subject clear of it when you place the model.
import { createStore } from '../store';

export const textBox = createStore({
  x0: 0, y0: 0, x1: 0, y1: 0, valid: false,
});
