'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ConnectKitButton } from 'connectkit';
import {
  Shield, Activity, ArrowRight, Zap, Lock, BarChart3,
  Globe, CheckCircle2, ChevronDown, Github, Twitter, Cpu, Eye, TrendingUp,
  ShieldCheck, AlertTriangle, DollarSign
} from 'lucide-react';

// ─── NAVBAR ─────────────────────────────────────────────────────────────────
function LandingNav() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/20">
            <Shield className="w-5 h-5 text-emerald-400" />
          </div>
          <span className="text-lg font-black tracking-tighter text-white">
            SENTINEL<span className="text-emerald-400">X</span>
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-400">
          <a href="#protocol" className="hover:text-white transition-colors">Protocol</a>
          <a href="#security" className="hover:text-white transition-colors">Security</a>
          <a href="#performance" className="hover:text-white transition-colors">Performance</a>
          <a href="#audit" className="hover:text-white transition-colors">Audit</a>
        </div>

        <div className="flex items-center gap-3">
          <a href="https://github.com" target="_blank" rel="noreferrer"
            className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
            <Github className="w-4 h-4" />
          </a>
          <Link href="/app"
            className="px-4 py-2 rounded-xl bg-emerald-500 text-black text-sm font-bold hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.25)]">
            Enter Protocol →
          </Link>
        </div>
      </div>
    </nav>
  );
}

// ─── HERO ─────────────────────────────────────────────────────────────────
function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 overflow-hidden pt-16">
      {/* Orb Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-emerald-500/5 blur-3xl" />
        <div className="absolute top-1/2 left-1/3 w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-3xl" />
        <div className="absolute inset-0"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
      </div>

      <motion.div
        className="relative z-10 max-w-5xl mx-auto"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-8"
        >
          <Activity className="w-3 h-3 animate-pulse" />
          Live on Ethereum Sepolia · EIP-712 Verified
        </motion.div>

        {/* Headline */}
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white leading-none mb-6">
          The World's First{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-300">
            Verifiable
          </span>
          <br />Autonomous Hedge Fund
        </h1>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
          SENTINEL-X is a dual-agent institutional finance protocol where every trade
          is cryptographically signed, independently audited, and immutably stored on-chain.
          No trust required.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/app"
            className="group px-8 py-4 rounded-2xl bg-emerald-500 text-black font-bold text-base hover:bg-emerald-400 transition-all shadow-[0_0_40px_rgba(16,185,129,0.3)] flex items-center gap-2">
            Enter Investor Portal
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <a href="#protocol"
            className="px-8 py-4 rounded-2xl bg-white/5 border border-white/10 text-white font-medium text-base hover:bg-white/10 transition-all flex items-center gap-2">
            Read the Protocol
            <ChevronDown className="w-4 h-4" />
          </a>
        </div>

        {/* Live Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
        >
          {[
            { label: 'AUM Under Management', value: '$1.24M+' },
            { label: 'Audit Approval Rate', value: '98.2%' },
            { label: 'Sharpe Ratio', value: '2.48' },
            { label: 'Agents Online', value: 'ALPHA · OMEGA' },
          ].map((stat) => (
            <div key={stat.label}
              className="p-4 rounded-2xl bg-white/3 border border-white/8 backdrop-blur-sm text-center">
              <p className="text-2xl font-black text-white tracking-tighter">{stat.value}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-8 z-10"
      >
        <ChevronDown className="w-6 h-6 text-slate-600" />
      </motion.div>
    </section>
  );
}

// ─── HOW IT WORKS ─────────────────────────────────────────────────────────
function Protocol() {
  const agents = [
    {
      name: 'ALPHA',
      subtitle: 'Market Intelligence Agent',
      color: 'emerald',
      icon: Cpu,
      description: 'Analyses live market data from PRISM and Kraken. Constructs EIP-712 signed trade intents with cryptographic accountability for every decision.',
      steps: ['Ingest real-time OHLCV data', 'Generate AI trade thesis', 'Sign intent with EIP-712', 'Queue for OMEGA review'],
    },
    {
      name: 'OMEGA',
      subtitle: 'Independent Audit Agent',
      color: 'violet',
      icon: Eye,
      description: 'Operates in total isolation. Reviews every ALPHA intent against the RiskRouter smart contract. Cannot execute — can only approve or halt.',
      steps: ['Receive signed ALPHA intent', 'Evaluate against risk parameters', 'Submit audit artifact on-chain', 'Approve or trigger kill-switch'],
    },
  ];

  return (
    <section id="protocol" className="py-32 px-4 relative">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">The Protocol</p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
            Dual-Agent Architecture
          </h2>
          <p className="text-slate-400 text-lg mt-4 max-w-2xl mx-auto">
            Two isolated AI agents with cryptographically enforced separation of duties.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
          {agents.map((agent) => (
            <div key={agent.name}
              className={`p-8 rounded-3xl border bg-gradient-to-br ${
                agent.color === 'emerald'
                  ? 'border-emerald-500/20 from-emerald-500/5 to-transparent'
                  : 'border-violet-500/20 from-violet-500/5 to-transparent'
              } backdrop-blur-sm`}
            >
              <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6 ${
                agent.color === 'emerald'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  : 'bg-violet-500/10 text-violet-400 border border-violet-500/20'
              }`}>
                <agent.icon className="w-3 h-3" />
                AGENT {agent.name}
              </div>
              <h3 className="text-2xl font-black text-white mb-3">{agent.subtitle}</h3>
              <p className="text-slate-400 leading-relaxed mb-8">{agent.description}</p>
              <div className="space-y-3">
                {agent.steps.map((step, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                      agent.color === 'emerald' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-violet-500/20 text-violet-400'
                    }`}>
                      {i + 1}
                    </div>
                    <span className="text-sm text-slate-300 font-medium">{step}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECURITY ─────────────────────────────────────────────────────────────
function Security() {
  const features = [
    { icon: Lock, title: 'EIP-712 Typed Signing', desc: 'Every trade intent is structured, hashed, and signed to prevent replay attacks.' },
    { icon: ShieldCheck, title: 'On-Chain Audit Registry', desc: 'OMEGA stores cryptographic audit artifacts in the ValidationRegistry smart contract.' },
    { icon: AlertTriangle, title: 'Emergency Kill-Switch', desc: 'OMEGA can halt all execution instantly. The admin can pause the entire protocol in one transaction.' },
    { icon: Globe, title: 'Sepolia Testnet Live', desc: 'Full production parity environment. Moving to mainnet after final security audit.' },
    { icon: Zap, title: 'BullMQ Task Orchestration', desc: 'Reliable, distributed trade queue with automatic retries and dead-letter handling.' },
    { icon: BarChart3, title: 'PostgreSQL State Layer', desc: 'ACID-compliant audit logs replace fragile file-based state. Full history, zero loss.' },
  ];

  return (
    <section id="security" className="py-32 px-4 bg-white/[0.01] border-y border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">Security</p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter">
            Institutional-Grade Trust
          </h2>
          <p className="text-slate-400 text-lg mt-4 max-w-xl mx-auto">
            Every layer of the stack is hardened for billion-dollar asset management.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className="group p-6 rounded-2xl bg-white/3 border border-white/8 hover:border-emerald-500/20 hover:bg-emerald-500/3 transition-all"
            >
              <div className="p-3 w-fit rounded-xl bg-slate-900 border border-slate-800 mb-4 group-hover:border-emerald-500/30 transition-all">
                <f.icon className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="text-white font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PERFORMANCE ──────────────────────────────────────────────────────────
function Performance() {
  return (
    <section id="performance" className="py-32 px-4">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          <p className="text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">Performance</p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-6">
            Quantitative Alpha<br />at Machine Speed
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            ALPHA processes real-time market data and executes via Kraken's institutional API.
            Every decision is logged, every outcome audited. The result: a fully transparent
            quantitative fund with no black boxes.
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              { metric: '2.48', label: 'Sharpe Ratio' },
              { metric: '4.2%', label: 'Max Drawdown' },
              { metric: '98.2%', label: 'Audit Approval Rate' },
              { metric: '<50ms', label: 'Decision Latency' },
            ].map(m => (
              <div key={m.label} className="p-4 rounded-xl bg-white/3 border border-white/8">
                <p className="text-2xl font-black text-emerald-400">{m.metric}</p>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">{m.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          {[
            { action: 'BUY XBTUSD $5,000', status: 'APPROVED', riskScore: 12, time: '14:23:01' },
            { action: 'SELL ETHUSD $150,000', status: 'REJECTED', riskScore: 88, time: '14:22:45' },
            { action: 'BUY SOLUSD $12,000', status: 'APPROVED', riskScore: 44, time: '14:22:18' },
            { action: 'BUY XBTUSD $8,500', status: 'APPROVED', riskScore: 21, time: '14:21:55' },
          ].map((trade, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-center justify-between p-4 rounded-xl border backdrop-blur-sm ${
                trade.status === 'APPROVED'
                  ? 'bg-emerald-500/5 border-emerald-500/15'
                  : 'bg-rose-500/5 border-rose-500/15'
              }`}
            >
              <div className="flex items-center gap-3">
                <CheckCircle2 className={`w-4 h-4 shrink-0 ${trade.status === 'APPROVED' ? 'text-emerald-400' : 'text-rose-400'}`} />
                <div>
                  <p className="text-sm font-bold text-white">{trade.action}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{trade.time} UTC</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                  trade.status === 'APPROVED' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                }`}>{trade.status}</span>
                <span className="text-[10px] text-slate-500 font-mono">RISK {trade.riskScore}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── CTA ─────────────────────────────────────────────────────────────────
function CTA() {
  return (
    <section className="py-32 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <div className="relative p-12 rounded-3xl border border-emerald-500/20 bg-gradient-to-b from-emerald-500/10 via-transparent to-transparent overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-emerald-500/10 blur-3xl" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-6">
              <DollarSign className="w-3 h-3" />
              Open Capital Allocation
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-white tracking-tighter mb-4">
              Ready to invest in<br />verifiable intelligence?
            </h2>
            <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
              Connect your wallet to access the investor portal. All fund activity
              is cryptographically auditable, in real time, forever.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/app"
                className="group px-8 py-4 rounded-2xl bg-emerald-500 text-black font-bold text-base hover:bg-emerald-400 transition-all shadow-[0_0_40px_rgba(16,185,129,0.3)] flex items-center gap-2">
                Enter Protocol Now
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── FOOTER ─────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-white/8 py-10 px-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span className="text-sm font-black text-white">SENTINEL<span className="text-emerald-400">X</span></span>
          <span className="text-[10px] text-slate-600 ml-2 uppercase tracking-widest">v1.0.4-beta · Sepolia</span>
        </div>
        <div className="flex items-center gap-6 text-[11px] font-bold text-slate-600 uppercase tracking-widest">
          <a href="#" className="hover:text-emerald-400 transition-colors">Protocol Docs</a>
          <a href="#" className="hover:text-emerald-400 transition-colors">Smart Contracts</a>
          <a href="https://twitter.com" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
            <Twitter className="w-3 h-3" /> @SentinelX
          </a>
          <a href="https://github.com" className="hover:text-emerald-400 transition-colors flex items-center gap-1">
            <Github className="w-3 h-3" /> GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}

// ─── PAGE ASSEMBLY ────────────────────────────────────────────────────────
export default function LandingPage() {
  return (
    <div className="bg-black min-h-screen">
      <LandingNav />
      <Hero />
      <Protocol />
      <Security />
      <Performance />
      <CTA />
      <Footer />
    </div>
  );
}
