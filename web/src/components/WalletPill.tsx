'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, AlertTriangle, Check } from 'lucide-react';
import { useWallet } from '@/context/WalletContext';

export default function WalletPill() {
  const { address, onBradbury, hasWallet, connect, ensureBradbury } = useWallet();
  const [busy, setBusy] = useState(false);

  const short = address ? `${address.slice(0, 6)}…${address.slice(-4)}` : '';

  async function handle() {
    setBusy(true);
    try {
      if (!address) await connect();
      else if (!onBradbury) await ensureBradbury();
    } catch {
      /* user rejected */
    } finally {
      setBusy(false);
    }
  }

  let label = 'Connect wallet';
  let icon = <Wallet className="w-3.5 h-3.5" />;
  if (!hasWallet) {
    label = 'Install wallet';
    icon = <Wallet className="w-3.5 h-3.5" />;
  } else if (address && !onBradbury) {
    label = 'Switch to Bradbury';
    icon = <AlertTriangle className="w-3.5 h-3.5" />;
  } else if (address && onBradbury) {
    label = short;
    icon = <Check className="w-3.5 h-3.5" />;
  }

  const warn = hasWallet && address && !onBradbury;

  return (
    <motion.button
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      onClick={hasWallet ? handle : undefined}
      disabled={busy}
      className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] sm:text-xs font-medium backdrop-blur-md transition-colors ${
        warn
          ? 'bg-amber-400/90 text-black'
          : address && onBradbury
            ? 'bg-primary/90 text-black'
            : 'bg-black/50 text-primary border border-primary/20 hover:bg-black/70'
      }`}
    >
      {icon}
      {busy ? 'Working…' : label}
    </motion.button>
  );
}
