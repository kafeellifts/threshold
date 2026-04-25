import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import FrictionBadge from './FrictionBadge';
import TimerComponent from './TimerComponent';

export default function ZeroMomentCard({ task, onCross, onDismiss }) {
  const [typewriterText, setTypewriterText] = useState('');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    // Typewriter effect for Zero Moment
    let i = 0;
    const text = task.zero_moment;
    const interval = setInterval(() => {
      setTypewriterText(text.slice(0, i + 1));
      i++;
      if (i >= text.length) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, [task.zero_moment]);

  const handleCross = () => {
    setIsDone(true);
    setTimeout(onCross, 400); // Wait for ripple
  };

  const renderPreBuilt = () => {
    const d = task.pre_built_content || {};
    switch (task.zero_moment_type) {
      case 'draft':
        return (
          <div className="mt-8 bg-(--color-depth) p-4 border left-0 border-(--color-mist)/20">
            <textarea 
              className="bg-transparent w-full resize-none text-(--color-paper) font-dm-sans outline-none leading-relaxed"
              rows={4}
              defaultValue={d.draft_text}
            />
            <div className="flex justify-end mt-2">
              <button 
                onClick={() => navigator.clipboard.writeText(d.draft_text)}
                className="text-xs text-(--color-mist) hover:text-(--color-paper) uppercase tracking-wider"
              >
                Copy
              </button>
            </div>
          </div>
        );
      case 'search':
        return (
          <div className="mt-8">
            <a 
              href={d.search_url} 
              target="_blank" 
              rel="noreferrer"
              className="inline-flex py-3 px-6 rounded-full border border-(--color-ember)/50 text-(--color-ember) hover:bg-(--color-ember)/10 hover:shadow-[0_0_20px_var(--color-glow)] transition-all font-syne tracking-wide"
            >
              Open the search →
            </a>
          </div>
        );
      case 'timer':
        return <TimerComponent seconds={parseInt(d.timer_seconds) || 120} />;
      case 'rehearsal':
        return (
          <div className="mt-8 bg-(--color-depth) p-4 border border-(--color-mist)/20">
            <span className="text-xs text-(--color-mist) block mb-2">{d.rehearsal_instruction}</span>
            <textarea 
              className="bg-transparent w-full resize-none text-(--color-paper) font-dm-sans outline-none leading-relaxed"
              rows={3}
              placeholder="Start typing..."
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-2xl bg-transparent flex flex-col items-center">
      
      {/* Top Reason text */}
      <div className="flex flex-col items-center text-center">
        <FrictionBadge type={task.friction_type} large />
        <p className="mt-4 text-(--color-mist) italic text-sm max-w-md font-dm-sans leading-relaxed">
          {task.friction_reason}
        </p>
      </div>

      {/* Dividing line */}
      <motion.div 
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.2, duration: 0.8, ease: "anticipate" }}
        className="w-full h-px bg-(--color-ember)/30 my-8 origin-left"
      />

      {/* Zero Moment Reveal */}
      <div className="w-full text-center">
        <span className="text-[0.65rem] uppercase tracking-widest text-(--color-ember) font-syne font-bold">
          Your Zero Moment
        </span>
        <h2 className="mt-6 text-[1.4rem] sm:text-[1.8rem] text-(--color-paper) text-courier min-h-[4rem] leading-relaxed relative">
          {typewriterText}
          <span className="animate-pulse ml-1 inline-block w-2 bg-(--color-ember) h-[1em] translate-y-2 opacity-50" />
        </h2>
      </div>

      {/* Pre-built wrapper */}
      <div className="w-full">
        {renderPreBuilt()}
      </div>

      {/* Actions */}
      <div className="w-full flex justify-center gap-6 mt-12 items-center">
        <button 
          onClick={handleCross}
          className="relative overflow-hidden bg-(--color-ember) text-(--color-void) font-syne font-bold uppercase tracking-wider py-4 px-8 group transition-colors shadow-lg hover:bg-(--color-paper)"
        >
          {isDone && (
             <motion.div 
               initial={{ scale: 0, opacity: 0.5 }}
               animate={{ scale: 20, opacity: 0 }}
               transition={{ duration: 0.5 }}
               className="absolute inset-0 bg-white rounded-full center"
             />
          )}
          <span className="relative z-10 flex items-center gap-2">
            Cross the Threshold 
            <motion.span 
              animate={{ x: [0, 4, 0] }} 
              transition={{ duration: 1.5, repeat: Infinity }}
            >→</motion.span>
          </span>
        </button>

        <button 
          onClick={onDismiss}
          className="text-(--color-mist) hover:text-(--color-ember) transition-colors text-sm uppercase tracking-wide font-syne"
        >
          Not yet
        </button>
      </div>

    </div>
  );
}
