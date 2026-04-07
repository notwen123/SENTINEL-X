'use client';

import { ShieldCheck, RefreshCw, CheckCircle2, XCircle, AlertTriangle, ChevronRight, TrendingUp, TrendingDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback } from 'react';

type AuditEntry = {
  id: string;
  timestamp: string;
  verdict: 'APPROVED' | 'REJECTED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  riskScore: number;
  action: string;
  pair: string;
  reason: string;
  txHash: string | null;
};

const RISK_COLOR: Record<string, string> = {
  LOW: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  MEDIUM: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  HIGH: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
  EXTREME: 'bg-red-500 text-white border-red-400',
};

export default function AuditPage() {
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'APPROVED' | 'REJECTED'>('ALL');

  const fetchAudits = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/audits?limit=50');
      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.detail || payload?.error || 'Failed to load audits');
      }
      setAudits(payload);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load audits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAudits();
    const id = setInterval(fetchAudits, 15_000);
    return () => clearInterval(id);
  }, [fetchAudits]);

  const filtered = filter === 'ALL' ? audits : audits.filter(a => a.verdict === filter);
  const approvalRate = audits.length
    ? ((audits.filter(a => a.verdict === 'APPROVED').length / audits.length) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">OMEGA Agent</p>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Audit Nerve Center</h1>
          <p className="text-slate-500 text-sm mt-1">Full reasoning log for every trade decision</p>
        </div>
        <button onClick={fetchAudits}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-all self-start">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300">
          Live audit feed unavailable: {error}
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Decisions', value: audits.length, icon: ShieldCheck },
          { label: 'Approval Rate', value: `${approvalRate}%`, icon: TrendingUp, green: true },
          { label: 'Approved', value: audits.filter(a => a.verdict === 'APPROVED').length, icon: CheckCircle2, green: true },
          { label: 'Rejected', value: audits.filter(a => a.verdict === 'REJECTED').length, icon: TrendingDown, red: true },
        ].map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <m.icon className={`w-4 h-4 ${m.green ? 'text-emerald-400' : m.red ? 'text-rose-400' : 'text-slate-400'}`} />
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{m.label}</span>
            </div>
            <p className={`text-2xl font-black ${m.green ? 'text-emerald-400' : m.red ? 'text-rose-400' : 'text-white'}`}>{m.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex items-center gap-2">
        {(['ALL', 'APPROVED', 'REJECTED'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              filter === f
                ? 'bg-emerald-500 text-black'
                : 'bg-slate-900 border border-slate-800 text-slate-500 hover:text-white'
            }`}>
            {f}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Live · 15s refresh</span>
        </div>
      </div>

      <div className="space-y-3">
        {loading && audits.length === 0
          ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-28 rounded-2xl bg-slate-900/50 animate-pulse" />)
          : filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-500">
              No audit events available in the current data set.
            </div>
          ) : (
            <AnimatePresence>
              {filtered.map((audit, i) => (
                <motion.div key={audit.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className={`p-5 rounded-2xl border transition-all hover:scale-[1.002] ${
                    audit.verdict === 'APPROVED'
                      ? 'bg-emerald-500/3 border-emerald-500/10 hover:border-emerald-500/20'
                      : 'bg-rose-500/3 border-rose-500/10 hover:border-rose-500/20'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-4">
                      <div className={`mt-0.5 p-2 rounded-xl bg-slate-950 border shrink-0 ${
                        audit.verdict === 'APPROVED' ? 'border-emerald-500/20' : 'border-rose-500/20'
                      }`}>
                        {audit.verdict === 'APPROVED'
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          : <XCircle className="w-4 h-4 text-rose-400" />
                        }
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-sm font-black text-white uppercase tracking-tight">
                            {audit.action} {audit.pair}
                          </h3>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                            audit.verdict === 'APPROVED' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                          }`}>
                            {audit.verdict}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                          {new Date(audit.timestamp).toLocaleString()}
                        </p>
                        <p className="text-sm text-slate-400 mt-2 leading-relaxed max-w-2xl">
                          {audit.reason}
                        </p>
                        {audit.txHash && (
                          <a href={`https://sepolia.etherscan.io/tx/${audit.txHash}`}
                            target="_blank" rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-wider">
                            Verify on Etherscan <ChevronRight className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[10px] font-bold self-start ${RISK_COLOR[audit.riskLevel]}`}>
                      <AlertTriangle className="w-3 h-3" />
                      RISK {audit.riskLevel} · {audit.riskScore}/100
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )
        }
      </div>
    </div>
  );
}
