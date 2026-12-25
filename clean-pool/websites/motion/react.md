# React: only when the page holds changing state

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

A brochure page needs no React: the files in this folder cover it at no
weight or at 34 KB. Use React when the screen is built from data that
changes under the hand: a booking choice, a basket, a filtered catalogue.
Ours: `react` and `react-dom` 19.3.1, `motion/react` 15.0.2 (all MIT).
Together 128 KB gzipped on our demo.

```jsx
import { AnimatePresence, motion, MotionConfig } from 'motion/react';

<MotionConfig reducedMotion="user">
  <ul style={{ position: 'relative' }}>
    <AnimatePresence initial={false} mode="popLayout">
      {rows.map((r) => (
        <motion.li key={r} layout
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 60 }}
          transition={{ type: 'spring', bounce: .25, duration: .5 }}>
          {r}
        </motion.li>))}
    </AnimatePresence>
  </ul>
</MotionConfig>
```

- `mode="popLayout"` closes the gap at once. Without it our recording
  held an empty row until the leaving one had gone. The list then needs
  a relative position, as above.
- `key` is the thing's identity, never its place in the list.
- `initial={false}` stops the whole list arriving on first load.

## Drag and throw
```jsx
<motion.div drag dragConstraints={area} dragElastic={0.15}
  whileDrag={{ scale: 1.05 }}
  dragTransition={{ power: 0.3, timeConstant: 250 }} />
```
`area` is a `useRef` on the box it may not leave. Turn touch-action off
on the dragged thing only, so the page still scrolls elsewhere. Every
drag also needs a button or keys that do the same.

Seen: a row slid in at the top, a removed one slid out as the rest closed
up; the thrown block coasted and stopped at the edge.
