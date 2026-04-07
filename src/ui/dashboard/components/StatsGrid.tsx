'use client';

import { TrendingUp, ShieldCheck, DollarSign, BarChart3, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const ICONS: Record<string, any> = {
  'Total AUM': DollarSign,
  'Realized PnL': BarChart3,
  'Audit Approval Rate': ShieldCheck,
  'Agent Alpha Score': Zap,
};

type Stat = { name: string; value: string; change: string; changeType: string };

export function StatsGrid() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/stats')
      .then(async (r) => {
        const payload = await r.json();
        if (!r.ok) {
          throw new Error(payload?.detail || payload?.error || 'Failed to load stats');
        }
        setStats(payload);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load stats');
      });
  }, []);

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-6 text-sm text-rose-300">
        Live stats unavailable: {error}
      </div>
    );
  }

  if (stats.length === 0) {
    return <div className="h-28 rounded-2xl bg-slate-800/50 animate-pulse" />;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const Icon = ICONS[stat.name] || TrendingUp;
        return (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative group bg-slate-900/50 backdrop-blur-sm border border-slate-800 p-6 rounded-2xl hover:border-emerald-500/30 transition-all cursor-default overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex items-center justify-between">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <Icon className="w-5 h-5 text-emerald-400" />
              </div>
              <div className={`text-xs font-semibold px-2 py-1 rounded-full ${
                stat.changeType === 'positive' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
              }`}>
                {stat.change}
              </div>
            </div>

            <div className="mt-4">
              <p className="text-sm font-medium text-slate-400">{stat.name}</p>
              <p className="text-2xl font-bold text-white tracking-tight mt-1">{stat.value}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
