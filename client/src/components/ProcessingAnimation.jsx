import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const phrases = [
  "Studying the wall...",
  "Finding the crack...",
  "Building your door...",
  "Almost there..."
];

export default function ProcessingAnimation() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-[300px]">
      {/* Subtle arc/circle animation */}
      <motion.div
        className="absolute w-[20rem] h-[20rem] border border-(--color-ember)/20 rounded-full"
        animate={{ rotate: 360, scale: [1, 1.05, 1] }}
        transition={{ duration: 10, ease: "linear", repeat: Infinity }}
      />
      <motion.div
        className="absolute w-[18rem] h-[18rem] border border-(--color-mist)/10 rounded-full"
        animate={{ rotate: -360, scale: [1, 0.95, 1] }}
        transition={{ duration: 15, ease: "linear", repeat: Infinity }}
      />
      
      {/* Text morphing */}
      <div className="z-10 h-10 w-full flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.8 }}
            className="text-(--color-mist) font-syne tracking-wider text-lg"
          >
            {phrases[index]}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
