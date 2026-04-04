'use client';

import { CheckCircle2, XCircle, AlertTriangle, ShieldCheck, ChevronRight, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useCallback } from 'react';

type AuditEntry = {
  id: string;
  timestamp: string;
  verdict: 'APPROVED' | 'REJECTED';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  riskScore: number;
  action: string;
  pair: string;
  reason: string;
  txHash: string | null;
};

export function AuditFeed() {
  const [audits, setAudits] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAudits = useCallback(async () => {
    try {
      const res = await fetch('/api/audits?limit=10');
      const data = await res.json();
      setAudits(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAudits();
    // Poll every 30s for live updates
    const interval = setInterval(fetchAudits, 30_000);
    return () => clearInterval(interval);
  }, [fetchAudits]);

  return (
    <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">Audit Nerve Center</h2>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchAudits}
            className="p-1.5 rounded-lg hover:bg-slate-800 transition-colors text-slate-500 hover:text-white"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Live</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 rounded-xl bg-slate-800/50 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-4 max-h-[580px] overflow-y-auto pr-2">
          <AnimatePresence>
            {audits.map((audit, index) => (
              <motion.div
                key={audit.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`p-4 rounded-xl border group transition-all ${
                  audit.verdict === 'APPROVED'
                    ? 'border-emerald-500/10 bg-emerald-500/5 hover:border-emerald-500/20'
                    : 'border-rose-500/10 bg-rose-500/5 hover:border-rose-500/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`shrink-0 p-2 rounded-lg bg-slate-950 border ${
                      audit.verdict === 'APPROVED' ? 'border-emerald-500/20' : 'border-rose-500/20'
                    }`}>
                      {audit.verdict === 'APPROVED'
                        ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        : <XCircle className="w-4 h-4 text-rose-400" />
                      }
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-white uppercase tracking-tight truncate">
                        {audit.action} {audit.pair} —{' '}
                        <span className={audit.verdict === 'APPROVED' ? 'text-emerald-400' : 'text-rose-400'}>
                          {audit.verdict}
                        </span>
                      </h3>
                      <p className="text-[10px] text-slate-500 font-medium">
                        {new Date(audit.timestamp).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>

                  <div className={`shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold ${
                    audit.riskLevel === 'LOW' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    audit.riskLevel === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                    'bg-rose-500/10 text-rose-400 border-rose-500/20'
                  }`}>
                    <AlertTriangle className="w-3 h-3" />
                    {audit.riskLevel} ({audit.riskScore})
                  </div>
                </div>

                <div className="mt-3 pl-11">
                  <p className="text-xs text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                    {audit.reason}
                  </p>
                  {audit.txHash && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="text-[10px] text-slate-600 font-mono">
                        {audit.txHash.slice(0, 14)}...
                      </span>
                      <a
                        href={`https://sepolia.etherscan.io/tx/${audit.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-wider"
                      >
                        Verify <ChevronRight className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
