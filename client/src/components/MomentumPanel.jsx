import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import FrictionBadge from './FrictionBadge';

export default function MomentumPanel() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.getStats().then(setStats).catch(console.error);
  }, []);

  if (!stats) return null;

  return (
    <div className="w-full mb-8 pt-4 pb-8 border-b border-(--color-mist)/10 flex items-center justify-between">
      <div>
        <div className="text-[3rem] font-syne font-bold text-(--color-paper) leading-none">
          {stats.momentum_score}%
        </div>
        <div className="text-(--color-mist) uppercase tracking-widest text-xs font-syne mt-1 opacity-70">
          Threshold Momentum
        </div>
      </div>
      
      {stats.most_common_friction_type && (
        <div className="flex flex-col items-end">
          <span className="text-(--color-mist) text-[0.65rem] uppercase tracking-wider mb-2">Most Avoided</span>
          <FrictionBadge type={stats.most_common_friction_type} showLabel />
        </div>
      )}
    </div>
  );
}
