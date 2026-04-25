import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from './utils/api';
import InputOrb from './components/InputOrb';
import ProcessingAnimation from './components/ProcessingAnimation';
import ZeroMomentCard from './components/ZeroMomentCard';
import TaskList from './components/TaskList';

function App() {
  // states: 'landing', 'processing', 'reveal', 'list'
  const [view, setView] = useState('landing');
  const [currentTask, setCurrentTask] = useState(null);
  const [todayCrossed, setTodayCrossed] = useState(0);

  useEffect(() => {
    // Load initial stats
    api.getStats().then(data => {
      setTodayCrossed(data.total_thresholds_crossed);
    }).catch(console.error);
  }, []);

  const handleInputSubmit = async (text) => {
    setView('processing');
    try {
      const task = await api.submitTask(text);
      setCurrentTask(task);
      setView('reveal');
    } catch (error) {
      console.error(error);
      // fallback to landing with error state, ideally handled in InputOrb
      setView('landing'); 
      alert("The archaeologist is resting. Try again in a moment.");
    }
  };

  const handleCross = async () => {
    try {
      await api.crossTask(currentTask.id);
      playChime();
      setTodayCrossed(prev => prev + 1);
      setView('list');
    } catch (error) {
      console.error(error);
    }
  };

  const handleDismiss = async () => {
    try {
      await api.dismissTask(currentTask.id);
      setView('landing');
      setCurrentTask(null);
    } catch (error) {
      console.error(error);
    }
  };

  const playChime = () => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
    
    gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    osc.stop(ctx.currentTime + 1.5);
  };

  return (
    <div className="w-full min-h-screen relative overflow-hidden flex flex-col items-center justify-center">
      
      {/* Top absolute header for Landing View */}
      {view === 'landing' && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="absolute top-8 left-0 w-full flex justify-between px-8"
        >
          <div className="font-syne text-(--color-mist) uppercase tracking-[0.3em] text-sm font-semibold">
            Threshold
          </div>
          <button 
            onClick={() => setView('list')}
            className="text-(--color-mist) hover:text-(--color-paper) transition-colors font-syne uppercase tracking-wider text-sm"
          >
            Menu
          </button>
        </motion.div>
      )}

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="flex-1 w-full flex flex-col items-center justify-center p-4 max-w-2xl mx-auto"
          >
            <InputOrb onSubmit={handleInputSubmit} />
          </motion.div>
        )}

        {view === 'processing' && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 w-full flex flex-col items-center justify-center"
          >
            <ProcessingAnimation />
          </motion.div>
        )}

        {view === 'reveal' && currentTask && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="flex-1 w-full flex items-center justify-center p-4"
          >
            <ZeroMomentCard 
              task={currentTask} 
              onCross={handleCross} 
              onDismiss={handleDismiss} 
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Slide-over Menu */}
      <AnimatePresence>
        {view === 'list' && (
           <TaskList onClose={() => { setView('landing'); setCurrentTask(null); }} />
        )}
      </AnimatePresence>

      {/* Bottom ambient stat */}
      {view === 'landing' && (
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          className="absolute bottom-8 left-0 w-full text-center text-[0.8rem] text-(--color-mist)"
        >
          <span className="opacity-70">{todayCrossed || 0} thresholds crossed</span>
        </motion.div>
      )}
    </div>
  );
}

export default App;
