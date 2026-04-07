'use client';

import { BarChart3, TrendingUp, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceDot,
} from 'recharts';

type DataPoint = { time: string; pnl: number; event?: string | null };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-3 rounded-lg shadow-2xl">
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{label}</p>
        <p className={`text-sm font-bold mt-1 ${payload[0].value >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          PnL: +${payload[0].value?.toFixed(2)}k
        </p>
        {payload[0].payload.event && (
          <div className="mt-2 text-[10px] font-bold text-white px-2 py-0.5 rounded bg-white/10 inline-block">
            {payload[0].payload.event} SIGNAL
          </div>
        )}
      </div>
    );
  }
  return null;
};

export function PerformanceChart() {
  const [data, setData] = useState<DataPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/performance')
      .then(async (r) => {
        const payload = await r.json();
        if (!r.ok) {
          throw new Error(payload?.detail || payload?.error || 'Failed to load performance data');
        }
        setData(payload);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load performance data');
      });
  }, []);

  const latest = data.length > 0 ? data[data.length - 1] : null;
  const first = data.length > 0 ? data[0] : null;
  const trend = latest && first ? latest.pnl - first.pnl : 0;

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">Institutional Performance</h2>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950 border border-slate-800 text-[10px] font-bold text-slate-400">
          <TrendingUp className="w-3 h-3 text-emerald-400" />
          {data.length > 0 ? `${data.length} samples` : 'Live feed'}
        </div>
      </div>

      <div className="h-[300px] w-full">
        {error ? (
          <div className="flex h-full items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/5 text-sm text-rose-300">
            Live performance unavailable: {error}
          </div>
        ) : data.length === 0 ? (
          <div className="h-full rounded-xl bg-slate-800/50 animate-pulse" />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <XAxis dataKey="time" axisLine={false} tickLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} />
              <YAxis axisLine={false} tickLine={false}
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
                tickFormatter={(v) => `$${v}k`} />
              <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#64748b', strokeWidth: 1 }} />
              <Area type="monotone" dataKey="pnl" stroke="#10b981" strokeWidth={3}
                fillOpacity={1} fill="url(#colorPnl)" animationDuration={1500} />
              {data.filter(d => d.event).map((d, i) => (
                <ReferenceDot key={i} x={d.time} y={d.pnl} r={5}
                  fill={d.event === 'BUY' ? '#10b981' : '#f43f5e'}
                  stroke="white" strokeWidth={2} />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between pt-6 border-t border-slate-800">
        <div className="flex gap-8">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Samples</p>
            <p className="text-xl font-bold text-white mt-1">{data.length}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Trend</p>
            <p className={`text-xl font-bold mt-1 ${trend >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trend >= 0 ? '+' : ''}{trend.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Network</p>
            <p className="text-sm font-bold text-emerald-400 mt-1">Sepolia Testnet</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Latest Point</p>
            <p className="text-sm font-bold text-white mt-1">{latest ? latest.pnl.toFixed(2) : 'n/a'}</p>
          </div>
        </div>
        <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 cursor-help hover:bg-emerald-500/20 transition-all">
          <Info className="w-4 h-4 text-emerald-400" />
        </div>
      </div>
    </div>
  );
}
