import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

export default function TimerComponent({ seconds }) {
  const [timeLeft, setTimeLeft] = useState(seconds);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
  const s = (timeLeft % 60).toString().padStart(2, '0');

  return (
    <div className="mt-8 flex flex-col items-center justify-center">
      <motion.div 
        key={timeLeft}
        initial={{ scale: 0.9, opacity: 0.8 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-[4rem] text-(--color-ember) font-syne font-bold tracking-widest leading-none drop-shadow-[0_0_20px_var(--color-glow)]"
      >
        {m}:{s}
      </motion.div>
      <div className="mt-4">
        {timeLeft > 0 ? (
          <button 
            onClick={() => setIsActive(!isActive)}
            className="text-(--color-mist) hover:text-(--color-paper) text-xs uppercase tracking-widest font-syne border border-(--color-mist)/30 px-4 py-2 rounded-full transition-colors"
          >
            {isActive ? "Pause" : "Resume"}
          </button>
        ) : (
          <span className="text-(--color-paper) font-syne uppercase tracking-wider">Time is up</span>
        )}
      </div>
    </div>
  );
}
