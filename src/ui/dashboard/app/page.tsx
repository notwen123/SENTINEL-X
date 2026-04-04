'use client';

import { Navbar } from '../components/Navbar';
import { StatsGrid } from '../components/StatsGrid';
import { PerformanceChart } from '../components/PerformanceChart';
import { AuditFeed } from '../components/AuditFeed';
import { motion } from 'framer-motion';
import { LayoutDashboard, History, ShieldAlert } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="flex flex-col gap-8">
          
          {/* Dashboard Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">Institutional Overview</h1>
              <p className="text-slate-400 text-sm mt-1 font-medium">
                Real-time performance and verifiable agentic governance.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm font-bold text-white hover:bg-slate-800 transition-all flex items-center gap-2">
                <History className="w-4 h-4 text-emerald-400" />
                History
              </button>
              <button className="px-4 py-2 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                <LayoutDashboard className="w-4 h-4" />
                Deploy Capital
              </button>
            </div>
          </header>

          {/* Phase 1: Stats */}
          <StatsGrid />

          {/* Phase 2: Main Content Area */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <PerformanceChart />
              
              {/* Verification Callout */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-transparent border border-emerald-500/20 flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                    <ShieldAlert className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold tracking-tight">On-Chain Integrity Check</h3>
                    <p className="text-slate-400 text-xs mt-0.5 font-medium">
                      Every trade decision is EIP-712 signed and independently audited by OMEGA.
                    </p>
                  </div>
                </div>
                <button className="px-5 py-2 rounded-xl bg-white text-black text-xs font-bold hover:bg-slate-200 transition-all uppercase tracking-widest">
                  View Registry
                </button>
              </motion.div>
            </div>

            <div className="lg:col-span-1">
              <AuditFeed />
            </div>
          </div>

          {/* Footer Info */}
          <footer className="mt-8 border-t border-slate-900 pt-8 flex flex-col md:flex-row items-center justify-between text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            <p>© 2026 SENTINEL-X PROTOCOL | INSTITUTIONAL VERSION 1.0.4-BETA</p>
            <div className="flex items-center gap-6 mt-4 md:mt-0">
              <span className="hover:text-emerald-500 cursor-pointer transition-colors">Documentation</span>
              <span className="hover:text-emerald-500 cursor-pointer transition-colors">Security Policy</span>
              <span className="hover:text-emerald-500 cursor-pointer transition-colors">API Keys</span>
            </div>
          </footer>
        </div>
      </main>
    </div>
  );
}
