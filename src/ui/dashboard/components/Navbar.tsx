'use client';

import { ConnectKitButton } from 'connectkit';
import { Shield, Activity } from 'lucide-react';
import Link from 'next/link';

export function Navbar() {
  return (
    <nav className="border-b border-slate-800 bg-slate-950/50 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <Shield className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                SENTINEL<span className="text-emerald-400">X</span>
              </span>
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] font-medium leading-none">
                Verifiable Alpha
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link href="/" className="hover:text-white transition-colors">Portfolio</Link>
            <Link href="/audit" className="hover:text-white transition-colors">Audit Feed</Link>
            <Link href="/governance" className="hover:text-white transition-colors">Risk Router</Link>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-semibold text-slate-400">
              <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
              SEP-ALPHA ACTIVE
            </div>
            <ConnectKitButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
