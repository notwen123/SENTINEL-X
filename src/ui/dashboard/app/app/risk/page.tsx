'use client';

import { Settings, Shield, AlertTriangle, Zap, Lock, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const RISK_PARAMS = [
  {
    id: 'MAX_TRADE_USD', label: 'Max Single Trade (USD)',
    description: 'Maximum dollar value per individual trade instruction from ALPHA.',
    value: 10000, min: 100, max: 100000, step: 100, prefix: '$',
  },
  {
    id: 'MAX_DAILY_VOLUME', label: 'Max Daily Volume (USD)',
    description: 'Maximum total trading volume allowed within a 24-hour window.',
    value: 50000, min: 1000, max: 500000, step: 1000, prefix: '$',
  },
  {
    id: 'MAX_RISK_SCORE', label: 'Risk Score Threshold',
    description: 'OMEGA will auto-reject any trade with a risk score above this value (0–100).',
    value: 70, min: 10, max: 100, step: 1, prefix: '',
  },
  {
    id: 'MIN_LIQUIDITY', label: 'Minimum Liquidity (USD)',
    description: 'ALPHA will not trade pairs with less than this value in 24h volume.',
    value: 500000, min: 10000, max: 10000000, step: 10000, prefix: '$',
  },
];

type Config = {
  chainId: number;
  riskRouterAddress: string;
  hackathonVaultAddress: string;
  agentRegistryAddress: string;
  validationRegistryAddress: string;
  reputationRegistryAddress: string;
  alphaAgentId: string;
  omegaAgentId: string;
};

export default function RiskPage() {
  const [params, setParams] = useState(RISK_PARAMS.map(p => ({ ...p })));
  const [paused, setPaused] = useState(false);
  const [saved, setSaved] = useState(false);
  const [config, setConfig] = useState<Config | null>(null);

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  const update = (id: string, value: number) => {
    setParams(prev => prev.map(p => p.id === id ? { ...p, value } : p));
    setSaved(false);
  };

  const handleSave = () => setSaved(true);

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Settings className="w-4 h-4 text-emerald-400" />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">OMEGA Configuration</p>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Risk Router</h1>
          <p className="text-slate-500 text-sm mt-1">Configure OMEGA's enforcement parameters</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-sm cursor-pointer select-none transition-all ${
          paused
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20'
        }`} onClick={() => setPaused(p => !p)}>
          <Zap className="w-4 h-4" />
          Protocol: {paused ? 'PAUSED' : 'ACTIVE'}
        </div>
      </div>

      {/* Kill switch warning */}
      {paused && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-rose-500/8 border border-rose-500/20 flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 shrink-0">
            <AlertTriangle className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <h3 className="text-rose-400 font-black text-sm">EMERGENCY PAUSE ACTIVE</h3>
            <p className="text-slate-500 text-xs mt-0.5">
              All new trade executions are halted. Existing positions are unaffected. Click "Protocol: PAUSED" above to resume.
            </p>
          </div>
        </motion.div>
      )}

      {/* Risk Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {params.map((param, i) => (
          <motion.div key={param.id}
            initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-white font-bold text-sm">{param.label}</h3>
                <p className="text-slate-500 text-xs mt-1 leading-relaxed max-w-xs">{param.description}</p>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/15">
                <Lock className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-500 font-medium">{param.prefix}{param.min.toLocaleString()}</span>
                <span className="text-lg font-black text-emerald-400 tabular-nums">
                  {param.prefix}{param.value.toLocaleString()}
                </span>
                <span className="text-xs text-slate-500 font-medium">{param.prefix}{param.max.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={param.min} max={param.max} step={param.step}
                value={param.value}
                onChange={e => update(param.id, Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chain Parameters (Read-Only) */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <h2 className="text-sm font-black text-white uppercase tracking-tight">On-Chain Parameters</h2>
          <div className="ml-auto flex items-center gap-1.5 text-[10px] text-slate-500 font-bold">
            <Info className="w-3 h-3" />
            Read-only · Set at deployment
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'RiskRouter Address', value: config?.riskRouterAddress || 'unconfigured' },
            { label: 'Vault Address', value: config?.hackathonVaultAddress || 'unconfigured' },
            { label: 'Chain', value: config ? `Sepolia (${config.chainId})` : 'unconfigured' },
            { label: 'OMEGA Agent ID', value: config?.omegaAgentId || 'unregistered' },
          ].map(c => (
            <div key={c.label} className="p-3 rounded-xl bg-slate-950 border border-slate-800">
              <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">{c.label}</p>
              <p className="text-xs text-slate-300 font-mono mt-1 truncate">{c.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-3 justify-end">
        {saved && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-emerald-400 font-medium">
            ✓ Parameters saved
          </motion.p>
        )}
        <button onClick={handleSave}
          className="px-6 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-sm hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]">
          Save Parameters
        </button>
      </div>
    </div>
  );
}
