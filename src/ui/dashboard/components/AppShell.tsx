'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ConnectKitButton } from 'connectkit';
import {
  Shield, LayoutDashboard, ShieldCheck, Settings,
  Activity, Vault, Bot, ChevronLeft, TrendingUp, Menu, X
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV = [
  { href: '/app', label: 'Overview', icon: LayoutDashboard },
  { href: '/app/audit', label: 'Audit Feed', icon: ShieldCheck },
  { href: '/app/risk', label: 'Risk Router', icon: Settings },
  { href: '/app/vault', label: 'Vault', icon: Vault },
  { href: '/app/agents', label: 'Agents', icon: Bot },
];

type Stat = { name: string; value: string; change: string; changeType: string };

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stats, setStats] = useState<Stat[]>([]);

  useEffect(() => {
    fetch('/api/stats')
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.detail || payload?.error || 'Failed to load stats');
        }
        setStats(payload);
      })
      .catch(() => setStats([]));
  }, []);

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-800/80 bg-slate-950 shrink-0">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-800/80">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/20">
              <Shield className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="text-base font-black text-white tracking-tighter">
                SENTINEL<span className="text-emerald-400">X</span>
              </span>
              <p className="text-[9px] text-slate-600 uppercase tracking-[0.15em] font-bold leading-none mt-0.5">
                Investor Portal
              </p>
            </div>
          </Link>
        </div>

        {/* Status */}
        <div className="mx-4 mt-4 mb-2 px-3 py-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <div>
            <p className="text-[10px] text-emerald-400 font-bold">ALPHA + OMEGA ACTIVE</p>
            <p className="text-[9px] text-slate-600 font-medium">Ethereum Sepolia</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  active
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/15'
                    : 'text-slate-500 hover:text-white hover:bg-white/4'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : ''}`} />
                {label}
                {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </Link>
            );
          })}
        </nav>

        {/* Performance Quick Stats */}
        <div className="mx-4 mb-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-3">Live Snapshot</p>
          {stats.length > 0 ? (
            <div className="space-y-2">
              {stats.slice(0, 3).map((s) => (
                <div key={s.name} className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{s.name}</span>
                  <span className={`text-xs font-bold ${s.changeType === 'positive' ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-slate-800 animate-pulse" />
              <div className="h-4 w-3/4 rounded bg-slate-800 animate-pulse" />
              <div className="h-4 w-5/6 rounded bg-slate-800 animate-pulse" />
            </div>
          )}
        </div>

        {/* Wallet */}
        <div className="px-4 pb-5 border-t border-slate-800/80 pt-4">
          <ConnectKitButton />
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-950">
          <Link href="/" className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-emerald-400" />
            <span className="font-black text-white tracking-tighter">SENTINEL<span className="text-emerald-400">X</span></span>
          </Link>
          <button onClick={() => setMobileOpen(true)} className="p-2">
            <Menu className="w-5 h-5 text-slate-400" />
          </button>
        </header>

        {/* Mobile nav drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            >
              <motion.div
                initial={{ x: -300 }}
                animate={{ x: 0 }}
                exit={{ x: -300 }}
                transition={{ type: 'spring', damping: 25 }}
                className="absolute left-0 top-0 bottom-0 w-72 bg-slate-950 border-r border-slate-800 p-5"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="font-black text-white tracking-tighter text-lg">SENTINEL<span className="text-emerald-400">X</span></span>
                  <button onClick={() => setMobileOpen(false)}>
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {NAV.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        pathname === href
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'text-slate-500 hover:text-white hover:bg-white/5'
                      }`}>
                      <Icon className="w-4 h-4" />
                      {label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-6">
                  <ConnectKitButton />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
