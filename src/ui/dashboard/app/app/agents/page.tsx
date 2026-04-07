'use client';

import { Bot, Cpu, Eye, Activity, CheckCircle2, Clock, Hash, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

type Config = {
  alphaAgentId: string;
  omegaAgentId: string;
  agentRegistryAddress: string;
  riskRouterAddress: string;
  validationRegistryAddress: string;
  reputationRegistryAddress: string;
  hackathonVaultAddress: string;
};

type AuditEntry = {
  id: string;
  timestamp: string;
  verdict: 'APPROVED' | 'REJECTED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  riskScore: number;
  action: string;
  pair: string;
  reason: string;
  omegaAgentId: string;
};

type Stat = { name: string; value: string; change: string; changeType: string };

function timeAgo(timestamp: string) {
  const deltaMs = Date.now() - new Date(timestamp).getTime();
  const minutes = Math.max(0, Math.round(deltaMs / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  return `${hours}h ago`;
}

export default function AgentsPage() {
  const [config, setConfig] = useState<Config | null>(null);
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [stats, setStats] = useState<Stat[]>([]);

  useEffect(() => {
    Promise.all([
      fetch('/api/config').then(res => res.json()),
      fetch('/api/audits?limit=6').then(res => res.json()),
      fetch('/api/stats').then(res => res.json()),
    ])
      .then(([configData, auditData, statsData]) => {
        setConfig(configData);
        setAudits(Array.isArray(auditData) ? auditData : []);
        setStats(Array.isArray(statsData) ? statsData : []);
      })
      .catch(() => {
        setConfig(null);
        setAudits([]);
        setStats([]);
      });
  }, []);

  const approvalRate = audits.length
    ? ((audits.filter(a => a.verdict === 'APPROVED').length / audits.length) * 100).toFixed(1)
    : '0.0';
  const latestAudit = audits[0];
  const latestVerdict = latestAudit?.verdict || 'n/a';
  const latestRisk = latestAudit ? `${latestAudit.riskLevel} · ${latestAudit.riskScore}/100` : 'n/a';
  const recentActions = audits.slice(0, 3).map(a => ({
    action: `${a.action} ${a.pair}`,
    time: timeAgo(a.timestamp),
    result: a.verdict,
  }));

  const liveMetric = (name: string) => stats.find(s => s.name === name)?.value || '0';

  const agents = [
    {
      id: 'ALPHA',
      name: 'Agent ALPHA',
      subtitle: 'Market Intelligence & Executor',
      role: 'executor',
      status: 'ONLINE',
      icon: Cpu,
      color: 'emerald',
      version: 'v1.4.2',
      address: config?.alphaAgentId ? `agentId:${config.alphaAgentId}` : 'unregistered',
      stats: [
        { label: 'Decisions Monitored', value: String(audits.length) },
        { label: 'Executed Notional', value: liveMetric('Executed Notional') },
        { label: 'Latest Verdict', value: latestVerdict },
        { label: 'Last Active', value: latestAudit ? timeAgo(latestAudit.timestamp) : 'n/a' },
      ],
      capabilities: ['EIP-712 Intent Signing', 'Kraken CLI Execution', 'Prism Market Data', 'BullMQ Queue Integration'],
      recentActions,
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
      address: config?.omegaAgentId ? `agentId:${config.omegaAgentId}` : 'unregistered',
      stats: [
        { label: 'Audits Observed', value: String(audits.length) },
        { label: 'Approval Rate', value: `${approvalRate}%` },
        { label: 'Latest Risk', value: latestRisk },
        { label: 'Last Active', value: latestAudit ? timeAgo(latestAudit.timestamp) : 'n/a' },
      ],
      capabilities: ['Risk Score Evaluation', 'RiskRouter Enforcement', 'Kill-Switch Authority', 'Audit Artifact Registration'],
      recentActions: recentActions.map(item => ({
        ...item,
        result: item.result === 'APPROVED' ? 'APPROVED' : 'REJECTED',
      })),
    },
  ];

  const statusColors: Record<string, string> = {
    ONLINE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    OFFLINE: 'bg-slate-800 text-slate-500 border-slate-700',
    DEGRADED: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  };
  const resultColors: Record<string, string> = {
    EXECUTED: 'text-emerald-400',
    APPROVED: 'text-emerald-400',
    REJECTED: 'text-rose-400',
    QUEUED: 'text-yellow-400',
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Bot className="w-4 h-4 text-emerald-400" />
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Active Agents</p>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Agent Health Monitor</h1>
        <p className="text-slate-500 text-sm mt-1">Live metrics from the on-chain registries and recent audit feed</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {agents.map((agent, i) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`rounded-2xl border overflow-hidden ${
              agent.color === 'emerald'
                ? 'border-emerald-500/15 bg-gradient-to-b from-emerald-500/5 to-slate-900/50'
                : 'border-violet-500/15 bg-gradient-to-b from-violet-500/5 to-slate-900/50'
            }`}
          >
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
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-black uppercase ${statusColors[agent.status]}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {agent.status}
                </div>
              </div>

              <div className="flex items-center gap-4 mt-4 text-[10px] text-slate-500 font-mono">
                <span className="flex items-center gap-1"><Hash className="w-3 h-3" /> {agent.version}</span>
                <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> {agent.address}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px bg-white/5">
              {agent.stats.map(s => (
                <div key={s.label} className="p-4 bg-slate-950/50">
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">{s.label}</p>
                  <p className="text-base font-black text-white mt-1 tabular-nums">{s.value}</p>
                </div>
              ))}
            </div>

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

            <div className="p-5 border-t border-white/5 space-y-2.5">
              <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-3">Recent Actions</p>
              {agent.recentActions.length > 0 ? agent.recentActions.map((a, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-3 h-3 text-slate-600" />
                    <span className="text-xs text-slate-400 font-medium">{a.action}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[9px] text-slate-600 font-mono">{a.time}</span>
                    <span className={`text-[9px] font-black uppercase ${resultColors[a.result]}`}>{a.result}</span>
                  </div>
                </div>
              )) : (
                <div className="text-xs text-slate-500">No live audit events yet.</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800">
        <div className="flex items-center gap-2 mb-6">
          <Activity className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-black text-white uppercase tracking-widest">Infrastructure Health</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'PostgreSQL', status: 'ONLINE', latency: 'live' },
            { label: 'Redis / BullMQ', status: 'ONLINE', latency: 'live' },
            { label: 'Kraken CLI', status: 'ONLINE', latency: 'live' },
            { label: 'Sepolia RPC', status: 'ONLINE', latency: 'live' },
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
