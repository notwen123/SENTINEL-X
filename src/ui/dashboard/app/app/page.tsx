'use client';

import { StatsGrid } from '../../../components/StatsGrid';
import { PerformanceChart } from '../../../components/PerformanceChart';
import { AuditFeed } from '../../../components/AuditFeed';
import { motion } from 'framer-motion';
import { ShieldAlert, History, LayoutDashboard } from 'lucide-react';

export default function AppPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <LayoutDashboard className="w-4 h-4 text-emerald-400" />
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Overview</p>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Institutional Portfolio</h1>
          <p className="text-slate-500 text-sm mt-1">Real-time performance · Verifiable agentic governance</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm font-bold text-white hover:bg-slate-800 transition-all flex items-center gap-2">
            <History className="w-4 h-4 text-emerald-400" />
            Export Report
          </button>
          <button className="px-4 py-2 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.25)]">
            Deploy Capital →
          </button>
        </div>
      </header>

      {/* Stats */}
      <StatsGrid />

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 xl:gap-8">
        <div className="xl:col-span-2 space-y-6">
          <PerformanceChart />
          {/* On-Chain Integrity banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-2xl bg-gradient-to-r from-emerald-500/8 to-transparent border border-emerald-500/15 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <ShieldAlert className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-white font-bold text-sm">On-Chain Integrity Check</h3>
                <p className="text-slate-500 text-xs mt-0.5">
                  Every trade is EIP-712 signed and independently audited by OMEGA.
                </p>
              </div>
            </div>
            <button className="px-4 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-slate-200 transition-all uppercase tracking-wider shrink-0">
              View Registry
            </button>
          </motion.div>
        </div>

        <div className="xl:col-span-1">
          <AuditFeed />
        </div>
      </div>
    </div>
  );
}
