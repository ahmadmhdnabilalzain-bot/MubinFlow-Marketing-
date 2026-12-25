import { createRoot } from 'react-dom/client';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';

function App() {
  const [rows, setRows] = useState(['Tasting room', 'Garden', 'Hall']);
  const area = useRef(null);
  return (
    <MotionConfig reducedMotion="user">
      <h1>State changes, shown</h1>
      <button id="add" onClick={() => setRows([`Room ${rows.length + 1}`,
        ...rows])}>Add a room</button>
      <ul>
        <AnimatePresence initial={false} mode="popLayout">
          {rows.map((r) => (
            <motion.li key={r} layout
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              transition={{ type: 'spring', bounce: 0.25, duration: 0.5 }}>
              {r}
              <button onClick={() => setRows(rows.filter((x) => x !== r))}>
                Remove</button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <div className="area" ref={area}>
        <motion.div className="chip" drag dragConstraints={area}
          dragElastic={0.15} whileDrag={{ scale: 1.05 }}
          dragTransition={{ power: 0.3, timeConstant: 250 }} />
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById('root')).render(<App />);
