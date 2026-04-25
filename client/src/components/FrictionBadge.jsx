import { Heart, Layers, Search, Eye, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const config = {
  EMOTIONAL: { color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Heart },
  COMPLEXITY: { color: 'text-blue-500', bg: 'bg-blue-500/10', icon: Layers },
  MISSING_INFO: { color: 'text-teal-500', bg: 'bg-teal-500/10', icon: Search },
  UNCERTAIN_OUTCOME: { color: 'text-purple-400', bg: 'bg-purple-400/10', icon: Eye },
  PURE_INERTIA: { color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Zap },
};

export default function FrictionBadge({ type, large = false, showLabel = false }) {
  const c = config[type] || config.PURE_INERTIA;
  const Icon = c.icon;

  return (
    <div className={twMerge(
      "flex items-center gap-2",
      showLabel && "px-3 py-1 rounded-full",
      showLabel && c.bg
    )}>
      <div className={twMerge("animate-pulse-fast", c.color)}>
        <Icon size={large ? 24 : 14} />
      </div>
      {showLabel && (
        <span className={twMerge("text-xs font-syne tracking-wider uppercase", c.color)}>
          {type.replace('_', ' ')}
        </span>
      )}
    </div>
  );
}
