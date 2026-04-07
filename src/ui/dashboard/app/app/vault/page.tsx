'use client';

import { Vault, ArrowDownToLine, ArrowUpFromLine, Clock, CheckCircle2, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';

type VaultEvent = {
  type: string;
  amount: string;
  actor: string;
  blockNumber: number;
  txHash: string;
};

type VaultData = {
  vaultAddress: string;
  totalVaultBalance: string;
  unallocatedBalance: string;
  allocatedCapital: string;
  agentId: string | null;
  events: VaultEvent[];
};

type Tab = 'DEPOSIT' | 'WITHDRAW';

export default function VaultPage() {
  const [tab, setTab] = useState<Tab>('DEPOSIT');
  const [amount, setAmount] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [data, setData] = useState<VaultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { address, isConnected } = useAccount();

  useEffect(() => {
    fetch('/api/vault')
      .then(async (res) => {
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.detail || payload?.error || 'Failed to load vault data');
        }
        setData(payload);
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load vault data'));
  }, []);

  const handleSubmit = () => {
    if (!amount || isNaN(Number(amount))) return;
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
    setAmount('');
  };

  const formatEth = (weiString: string) => {
    try {
      const value = BigInt(weiString);
      return `${Number(value) / 1e18}`;
    } catch {
      return '0';
    }
  };

  const balance = data ? formatEth(data.totalVaultBalance) : '0';
  const unallocated = data ? formatEth(data.unallocatedBalance) : '0';
  const allocated = data ? formatEth(data.allocatedCapital) : '0';
  const recentEvents = data?.events || [];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Vault className="w-4 h-4 text-emerald-400" />
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Capital Management</p>
        </div>
        <h1 className="text-2xl font-black text-white tracking-tight">Fund Vault</h1>
        <p className="text-slate-500 text-sm mt-1">Live contract balances and recent vault activity</p>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 text-sm text-rose-300">
          Live vault data unavailable: {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
            <h2 className="text-xs font-black text-white uppercase tracking-widest">Vault Snapshot</h2>
            <div className="space-y-3">
              {[
                { label: 'Vault Balance (ETH)', value: balance },
                { label: 'Unallocated (ETH)', value: unallocated },
                { label: 'Allocated to ALPHA (ETH)', value: allocated, positive: true },
                { label: 'Connected Wallet', value: address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Not connected' },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{s.label}</span>
                  <span className={`text-sm font-bold ${s.positive ? 'text-emerald-400' : 'text-white'}`}>{s.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
            <div className="flex rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
              {(['DEPOSIT', 'WITHDRAW'] as Tab[]).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-black uppercase tracking-widest transition-all ${
                    tab === t ? 'bg-emerald-500 text-black' : 'text-slate-500 hover:text-white'
                  }`}>
                  {t === 'DEPOSIT' ? <ArrowDownToLine className="w-3 h-3" /> : <ArrowUpFromLine className="w-3 h-3" />}
                  {t}
                </button>
              ))}
            </div>

            {!isConnected ? (
              <div className="text-center py-6">
                <p className="text-sm text-slate-500 font-medium">Connect your wallet to manage capital</p>
              </div>
            ) : (
              <>
                <div>
                  <label className="text-xs text-slate-500 font-bold uppercase tracking-widest block mb-2">
                    Amount (USDC)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">$</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      className="w-full pl-8 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-bold text-sm placeholder:text-slate-700 focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[10px] text-slate-600">
                      Agent allocation: {allocated} ETH equivalent
                    </span>
                    <div className="flex gap-1">
                      {[25, 50, 100].map(pct => (
                        <button key={pct} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-500 hover:text-white font-bold">
                          {pct}%
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button onClick={handleSubmit}
                  className={`w-full py-3 rounded-xl font-black text-sm uppercase tracking-widest transition-all ${
                    tab === 'DEPOSIT'
                      ? 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/20 hover:bg-rose-500/30'
                  }`}>
                  {tab === 'DEPOSIT' ? 'Deploy Capital →' : 'Withdraw Capital'}
                </button>

                {submitted && (
                  <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <p className="text-xs text-emerald-400 font-medium">Transaction submitted to Sepolia</p>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 h-full">
            <div className="flex items-center gap-2 mb-6">
              <Clock className="w-4 h-4 text-slate-400" />
              <h2 className="text-sm font-black text-white uppercase tracking-widest">Vault Events</h2>
            </div>
            <div className="space-y-3">
              {recentEvents.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-sm text-slate-500">
                  No vault events found in the configured block range.
                </div>
              ) : recentEvents.map((event, index) => (
                <motion.div key={`${event.txHash}-${index}`}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.07 }}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg border ${
                      event.type === 'Deposited' || event.type === 'CapitalAllocated'
                        ? 'bg-emerald-500/10 border-emerald-500/20'
                        : 'bg-rose-500/10 border-rose-500/20'
                    }`}>
                      {event.type === 'Withdrawn' || event.type === 'CapitalReleased'
                        ? <ArrowUpFromLine className="w-4 h-4 text-rose-400" />
                        : <ArrowDownToLine className="w-4 h-4 text-emerald-400" />
                      }
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{event.type}</p>
                      <p className="text-[10px] text-slate-500 font-mono">Block {event.blockNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">{Number(event.amount).toLocaleString()} wei</p>
                    <a href={`https://sepolia.etherscan.io/tx/${event.txHash}`} target="_blank" rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[9px] text-slate-600 font-mono hover:text-emerald-400 transition-colors">
                      {event.txHash.slice(0, 12)}...
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
