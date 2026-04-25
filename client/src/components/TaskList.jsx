import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { api } from '../utils/api';
import MomentumPanel from './MomentumPanel';
import TaskPill from './TaskPill';
import { twMerge } from 'tailwind-merge';

export default function TaskList({ onClose }) {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All'); // All, Pending, Crossed, Done

  useEffect(() => {
    api.getTasks().then(data => setTasks(data.tasks)).catch(console.error);
  }, []);

  const filteredTasks = tasks.filter(t => {
    if (filter === 'All') return true;
    if (filter === 'Pending') return t.status === 'pending';
    if (filter === 'Crossed') return t.status === 'threshold_crossed';
    if (filter === 'Done') return t.status === 'done';
    return true;
  });

  return (
    <motion.div
      initial={{ x: '100%', opacity: 0.5 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: '100%', opacity: 0 }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-y-0 right-0 w-full md:w-[28rem] bg-(--color-void) shadow-[-20px_0_40px_rgba(0,0,0,0.5)] border-l border-(--color-mist)/5 z-50 overflow-y-auto"
    >
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-syne text-(--color-paper) text-xl tracking-wider uppercase">Your Thresholds</h2>
          <button 
            onClick={onClose}
            className="text-(--color-mist) hover:text-(--color-paper) transition-colors p-2"
          >
            <X size={24} />
          </button>
        </div>

        <MomentumPanel />

        {/* Tabs */}
        <div className="flex gap-6 mb-6 border-b border-(--color-mist)/10 overflow-x-auto scro">
          {['All', 'Pending', 'Crossed', 'Done'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={twMerge(
                "pb-2 font-syne text-xs uppercase tracking-widest transition-colors whitespace-nowrap",
                filter === f ? "text-(--color-ember) border-b border-(--color-ember)" : "text-(--color-mist) hover:text-(--color-paper)"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        {/* List */}
        <div className="flex flex-col">
          {filteredTasks.length === 0 ? (
            <div className="py-8 text-center text-(--color-mist) text-sm font-dm-sans italic">
              No tasks found.
            </div>
          ) : (
            filteredTasks.map(task => (
              <TaskPill key={task.id} task={task} />
            ))
          )}
        </div>

      </div>
    </motion.div>
  );
}
