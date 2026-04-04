'use client';

import { Bot, Cpu, Eye, Activity, CheckCircle2, AlertCircle, Clock, Hash, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

const AGENTS = [
  {
    id: 'ALPHA',
    name: 'Agent ALPHA',
    subtitle: 'Market Intelligence & Executor',
    role: 'executor',
    status: 'ONLINE',
    icon: Cpu,
    color: 'emerald',
    version: 'v1.4.2',
    address: '0xALPH...a001',
    stats: [
      { label: 'Decisions Today', value: '47' },
      { label: 'Avg Decision Time', value: '38ms' },
      { label: 'Trade Volume (24h)', value: '$128,400' },
      { label: 'Last Active', value: '3s ago' },
    ],
    capabilities: ['EIP-712 Intent Signing', 'Kraken API Execution', 'Prism Market Data', 'BullMQ Queue Integration'],
    recentActions: [
      { action: 'BUY XBTUSD $5,000', time: '14:23:01', result: 'QUEUED' },
      { action: 'BUY SOLUSD $12,000', time: '14:22:18', result: 'EXECUTED' },
      { action: 'SELL ETHUSD $150,000', time: '14:21:45', result: 'REJECTED' },
    ],
  },
  {
    id: 'OMEGA',
    name: 'Agent OMEGA',
    subtitle: 'Independent Audit & Enforcement',
    role: 'auditor',
    status: 'ONLINE',
    icon: Eye,
    color: 'violet',
    version: 'v1.4.2',
    address: '0xOMEG...a002',
    stats: [
      { label: 'Audits Today', value: '47' },
      { label: 'Rejection Rate', value: '2.1%' },
      { label: 'Avg Audit Time', value: '12ms' },
      { label: 'Last Active', value: '3s ago' },
    ],
    capabilities: ['Risk Score Evaluation', 'RiskRouter Enforcement', 'Kill-Switch Authority', 'Audit Artifact Registration'],
    recentActions: [
      { action: 'APPROVED intent #a4f3...', time: '14:23:03', result: 'APPROVED' },
      { action: 'APPROVED intent #b2c1...', time: '14:22:20', result: 'APPROVED' },
      { action: 'REJECTED intent #e9d8...', time: '14:21:47', result: 'REJECTED' },
    ],
  },
];

const STATUS_COLORS: Record<string, string> = {
  ONLINE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  OFFLINE: 'bg-slate-800 text-slate-500 border-slate-700',
  DEGRADED: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
};
const RESULT_COLORS: Record<string, string> = {
  EXECUTED: 'text-emerald-400',
  APPROVED: 'text-emerald-400',
  REJECTED: 'text-rose-400',
  QUEUED: 'text-yellow-400',
};

export default function AgentsPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-emerald-400" />
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Agents</p>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Agent Health Monitor</h1>
        <p className="text-slate-500 text-sm mt-1">Real-time diagnostics for the dual-agent trading system</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {AGENTS.map((agent, i) => (
          <motion.div key={agent.id}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className={`rounded-2xl border overflow-hidden ${
              agent.color === 'emerald'
                ? 'border-emerald-500/15 bg-gradient-to-b from-emerald-500/5 to-slate-900/50'
                : 'border-violet-500/15 bg-gradient-to-b from-violet-500/5 to-slate-900/50'
            }`}
          >
            {/* Agent Header */}
            <div className="p-6 border-b border-white/5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl border ${
                    agent.color === 'emerald' ? 'bg-emerald-500/10 border-emerald-500/15' : 'bg-violet-500/10 border-violet-500/15'
                  }`}>
                    <agent.icon className={`w-6 h-6 ${agent.color === 'emerald' ? 'text-emerald-400' : 'text-violet-400'}`} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black text-white tracking-tight">{agent.name}</h2>
                    <p className="text-xs text-slate-500 font-medium">{agent.subtitle}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase ${STATUS_COLORS[agent.status]}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {agent.status}
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 text-[10px] text-slate-500 font-mono">
                <span className="flex items-center gap-1"><Hash className="w-3 h-3" /> {agent.version}</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {agent.address}</span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-px bg-white/5">
              {agent.stats.map(s => (
                <div key={s.label} className="p-4 bg-slate-950/50">
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">{s.label}</p>
                  <p className="text-base font-black text-white mt-1 tabular-nums">{s.value}</p>
                </div>
              ))}
            </div>

            {/* Capabilities */}
            <div className="p-5 border-t border-white/5">
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-3">Capabilities</p>
              <div className="flex flex-wrap gap-2">
                {agent.capabilities.map(c => (
                  <span key={c} className="text-[10px] px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-medium">
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Recent Actions */}
            <div className="p-5 border-t border-white/5 space-y-2.5">
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-3">Recent Actions</p>
              {agent.recentActions.map((a, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-3 h-3 text-slate-600" />
                    <span className="text-xs text-slate-400 font-medium">{a.action}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[9px] text-slate-600 font-mono">{a.time}</span>
                    <span className={`text-[9px] font-black uppercase ${RESULT_COLORS[a.result]}`}>{a.result}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* System Health */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-black text-white uppercase tracking-widest">Infrastructure Health</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'PostgreSQL', status: 'ONLINE', latency: '2ms' },
            { label: 'Redis / BullMQ', status: 'ONLINE', latency: '0.5ms' },
            { label: 'Kraken API', status: 'ONLINE', latency: '44ms' },
            { label: 'Sepolia RPC', status: 'ONLINE', latency: '120ms' },
          ].map(s => (
            <div key={s.label} className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{s.label}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <p className="text-sm font-black text-emerald-400">{s.status}</p>
              <p className="text-[9px] text-slate-600 font-mono mt-0.5">Latency: {s.latency}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
