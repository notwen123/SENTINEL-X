'use client';

import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ChevronRight, RefreshCw, Key, Fingerprint } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback } from 'react';

type AuditEntry = {
  id: string; // audit_hash
  timestamp: string;
  verdict: 'APPROVED' | 'REJECTED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  riskScore: number;
  action: string;
  pair: string;
  reason: string;
  omegaAgentId: string;
};

export function AuditFeed() {
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAudits = useCallback(async () => {
    try {
      const res = await fetch('/api/audits?limit=10');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.detail || data?.error || 'Failed to load audits');
      }
      setAudits(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load audits');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAudits();
    const interval = setInterval(fetchAudits, 15_000); // Faster polling for live demo
    return () => clearInterval(interval);
  }, [fetchAudits]);

  return (
    <div className="bg-slate-900/40 backdrop-blur-md border border-slate-800/50 rounded-2xl p-6 h-full shadow-2xl relative overflow-hidden">
      {/* Decorative background glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
      
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Audit Nerve Center</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Independent OMEGA Node</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button
            onClick={fetchAudits}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all text-slate-400 hover:text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-2">
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Operational</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 rounded-2xl bg-slate-800/30 animate-pulse border border-slate-800/50" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300">
          Live audit feed unavailable: {error}
        </div>
      ) : (
        <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
          <AnimatePresence mode="popLayout">
            {audits.map((audit, index) => (
              <motion.div
                key={audit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-5 rounded-2xl border-2 transition-all relative group ${
                  audit.verdict === 'APPROVED'
                    ? 'border-emerald-500/10 bg-emerald-500/[0.02] hover:border-emerald-500/30 hover:bg-emerald-500/[0.05]'
                    : 'border-rose-500/10 bg-rose-500/[0.02] hover:border-rose-500/30 hover:bg-rose-500/[0.05]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`shrink-0 p-3 rounded-xl bg-slate-950 border-2 shadow-inner ${
                      audit.verdict === 'APPROVED' ? 'border-emerald-500/20 text-emerald-400' : 'border-rose-500/20 text-rose-400'
                    }`}>
                      {audit.verdict === 'APPROVED'
                        ? <Fingerprint className="w-5 h-5 shadow-emerald-500/50" />
                        : <XCircle className="w-5 h-5" />
                      }
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded border uppercase tracking-widest ${
                          audit.verdict === 'APPROVED' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        }`}>
                          {audit.verdict}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(audit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight truncate group-hover:text-emerald-50/90 transition-colors">
                        {audit.action} {audit.pair}
                      </h3>
                    </div>
                  </div>

                  <div className={`shrink-0 flex flex-col items-end gap-1`}>
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[10px] font-black tracking-widest ${
                      audit.riskLevel === 'EXTREME' ? 'bg-red-500 text-white border-red-400 animate-pulse' :
                      audit.riskLevel === 'HIGH' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                      audit.riskLevel === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      <AlertTriangle className="w-3 h-3" />
                      {audit.riskLevel} {audit.riskScore}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pl-[60px]">
                  <p className="text-xs text-slate-400 leading-relaxed font-medium mb-4 group-hover:text-slate-300 transition-colors italic border-l-2 border-slate-800 pl-3">
                    &ldquo;{audit.reason}&rdquo;
                  </p>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`https://sepolia.etherscan.io/address/${audit.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-emerald-500/50 hover:bg-emerald-500/5 text-[10px] font-bold text-slate-400 hover:text-emerald-400 transition-all uppercase tracking-wider group/btn"
                    >
                      <Key className="w-3 h-3 group-hover/btn:rotate-12 transition-transform" />
                      Verify On-Chain (ERC-8004)
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover/btn:opacity-100 -translate-x-2 group-hover/btn:translate-x-0 transition-all" />
                    </a>
                  </div>
                </div>

                {/* Agent background indicator */}
                <div className="absolute top-4 right-4 opacity-[0.03] select-none pointer-events-none group-hover:opacity-[0.07] transition-opacity">
                  <ShieldCheck className="w-24 h-24" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
