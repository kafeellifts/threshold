import { useState } from 'react';
import FrictionBadge from './FrictionBadge';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const statusConfig = {
  pending: 'bg-orange-500',
  threshold_crossed: 'bg-green-500',
  done: 'bg-white',
  dismissed: 'bg-gray-600'
};

export default function TaskPill({ task, onExpand }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div 
      className="w-full flex-col py-4 border-b border-(--color-mist)/5 group cursor-pointer hover:bg-(--color-mist)/5 transition-colors px-2"
      onClick={() => {
        setExpanded(!expanded);
        if(!expanded && onExpand) onExpand(task);
      }}
    >
      <div className="w-full flex items-center gap-4">
        <FrictionBadge type={task.friction_type} />
        
        <div className="flex-1 truncate text-(--color-paper) text-sm font-dm-sans group-hover:text-white transition-colors">
          {task.raw_input}
        </div>
        
        <div 
          className={twMerge("w-2 h-2 rounded-full shadow-sm", statusConfig[task.status] || 'bg-gray-500')}
          title={task.status.replace('_', ' ')}
        />
      </div>

      {expanded && (
        <div className="mt-4 pl-8 pr-4 text-(--color-mist) text-xs font-dm-sans opacity-80 leading-relaxed border-l border-(--color-mist)/10 ml-[7px]">
          <span className="block mb-1 text-(--color-ember) font-syne uppercase tracking-wider">Zero Moment:</span>
          {task.zero_moment}
        </div>
      )}
    </div>
  );
}
