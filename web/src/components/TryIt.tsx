'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Loader2, ShieldCheck, Wallet, AlertTriangle } from 'lucide-react';
import {
  CONTRACT_ADDRESS,
  readClient,
  getWriteClient,
  TransactionStatus,
  parseDecision,
  type Decision,
} from '@/lib/genlayer';
import { useWallet } from '@/context/WalletContext';

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-gray-600/40 text-gray-300',
  normal: 'bg-primary/20 text-primary',
  high: 'bg-amber-400/20 text-amber-300',
  urgent: 'bg-red-500/20 text-red-300',
};

const SAMPLE = {
  subject: 'Refund for order #4821',
  body: "Hi, I ordered a brand film package last week but our project got cancelled. It's been 6 days. Can I get my money back? Thanks, Dana.",
};

function prettyCategory(c: string) {
  return c.replace(/_/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

async function readView(functionName: string, args: unknown[] = []) {
  return readClient.readContract({
    address: CONTRACT_ADDRESS,
    functionName,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    args: args as any,
    stateStatus: 'accepted',
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any);
}

export default function TryIt() {
  const { address, onBradbury, hasWallet, connect, ensureBradbury } = useWallet();
  const configured = !!CONTRACT_ADDRESS;

  const [subject, setSubject] = useState(SAMPLE.subject);
  const [body, setBody] = useState(SAMPLE.body);
  const [rules, setRules] = useState<string>('');
  const [businessName, setBusinessName] = useState<string>('Prisma');

  const [status, setStatus] = useState<'idle' | 'pending' | 'done' | 'error'>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  const [decision, setDecision] = useState<Decision | null>(null);

  useEffect(() => {
    if (!configured) return;
    readView('get_business_name')
      .then((n) => typeof n === 'string' && setBusinessName(n))
      .catch(() => {});
    readView('get_business_rules')
      .then((r) => typeof r === 'string' && setRules(r))
      .catch(() => {});
  }, [configured]);

  async function draft() {
    setDecision(null);
    setStatus('pending');
    setStatusMsg('Submitting to the network…');
    try {
      const before = Number(await readView('get_count').catch(() => 0));

      const client = getWriteClient(address as `0x${string}`);
      const txHash = await client.writeContract({
        address: CONTRACT_ADDRESS,
        functionName: 'draft_reply',
        args: [subject, body],
        value: BigInt(0),
      });

      setStatusMsg('Validators are re-running the decision…');
      // best-effort wait; never throw-block on it
      try {
        await client.waitForTransactionReceipt({
          hash: txHash,
          status: TransactionStatus.ACCEPTED,
          interval: 4000,
          retries: 75,
        });
      } catch {
        /* surfaced via polling below */
      }

      // Poll the contract read until the new decision is recorded.
      for (let i = 0; i < 90; i++) {
        const count = Number(await readView('get_count').catch(() => before));
        if (count > before) {
          const latest = (await readView('get_latest')) as string;
          const parsed = parseDecision(latest);
          if (parsed) {
            setDecision(parsed);
            setStatus('done');
            return;
          }
        }
        await new Promise((r) => setTimeout(r, 4000));
      }
      setStatus('error');
      setStatusMsg('Still settling. The decision may appear shortly — try reading again.');
    } catch (e) {
      setStatus('error');
      setStatusMsg(e instanceof Error ? e.message : 'Something went wrong.');
    }
  }

  const canWrite = !!address && onBradbury && configured;

  return (
    <section id="try" className="relative bg-black px-4 py-24 md:py-32">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <span className="text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
            Live consensus
          </span>
          <h2 className="mt-3 text-3xl font-normal leading-tight sm:text-4xl md:text-5xl">
            Paste an email. <span className="italic font-serif">Watch it decide.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-xs text-gray-400 sm:text-sm">
            {businessName}&apos;s rules are baked into the contract. Submit an email and the
            GenLayer validators will settle on the best reply.
          </p>
        </div>

        {!configured && (
          <div className="mb-8 flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-200 sm:text-sm">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            No contract configured. Deploy the contract and set
            <code className="mx-1 rounded bg-black/40 px-1">NEXT_PUBLIC_CONTRACT_ADDRESS</code>
            in <code className="mx-1 rounded bg-black/40 px-1">web/.env.local</code>.
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          {/* input */}
          <div className="rounded-2xl bg-[#101010] p-6">
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-gray-500">
              Subject
            </label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="mb-4 w-full rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-primary outline-none focus:border-primary/40"
            />
            <label className="mb-2 block text-[10px] uppercase tracking-widest text-gray-500">
              Incoming email
            </label>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={7}
              className="w-full resize-none rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-sm text-primary outline-none focus:border-primary/40"
            />

            <div className="mt-4">
              {!hasWallet ? (
                <ActionButton icon={<Wallet className="h-4 w-4" />} label="Install a wallet" disabled />
              ) : !address ? (
                <ActionButton
                  icon={<Wallet className="h-4 w-4" />}
                  label="Connect wallet"
                  onClick={() => connect().catch(() => {})}
                />
              ) : !onBradbury ? (
                <ActionButton
                  highlight
                  icon={<AlertTriangle className="h-4 w-4" />}
                  label="Switch to Bradbury"
                  onClick={() => ensureBradbury().catch(() => {})}
                />
              ) : (
                <ActionButton
                  icon={
                    status === 'pending' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )
                  }
                  label={status === 'pending' ? 'Deciding…' : 'Draft the best reply'}
                  onClick={draft}
                  disabled={!canWrite || status === 'pending' || !subject || !body}
                />
              )}
            </div>
          </div>

          {/* output */}
          <div className="min-h-[320px] rounded-2xl bg-[#212121] p-6">
            <AnimatePresence mode="wait">
              {status === 'idle' && (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full flex-col items-center justify-center text-center text-gray-500"
                >
                  <ShieldCheck className="mb-3 h-8 w-8 text-primary/40" />
                  <p className="text-sm">The consensus verdict will appear here.</p>
                </motion.div>
              )}

              {status === 'pending' && (
                <motion.div
                  key="pending"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                    <span className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                  <p className="text-sm text-primary">{statusMsg}</p>
                  <p className="mt-2 text-xs text-gray-500">
                    Leader proposed a reply. Validators must independently agree on the
                    category and priority — this can take a minute.
                  </p>
                </motion.div>
              )}

              {status === 'error' && (
                <motion.div
                  key="error"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full flex-col items-center justify-center text-center text-gray-400"
                >
                  <AlertTriangle className="mb-3 h-7 w-7 text-amber-300" />
                  <p className="text-sm">{statusMsg}</p>
                </motion.div>
              )}

              {status === 'done' && decision && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex h-full flex-col"
                >
                  <div className="mb-4 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-medium text-primary">
                      {prettyCategory(decision.category)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        PRIORITY_STYLES[decision.priority] ?? PRIORITY_STYLES.normal
                      }`}
                    >
                      {decision.priority} priority
                    </span>
                    <span className="ml-auto flex items-center gap-1 text-[10px] text-green-400">
                      <ShieldCheck className="h-3.5 w-3.5" /> consensus reached
                    </span>
                  </div>

                  <div className="flex-1 whitespace-pre-wrap rounded-lg bg-black/40 p-4 text-sm leading-relaxed text-primary">
                    {decision.reply}
                  </div>

                  {decision.reasoning && (
                    <p className="mt-3 text-xs italic text-gray-500">
                      Why: {decision.reasoning}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {rules && (
          <details className="mt-6 rounded-xl bg-[#101010] p-5 text-sm text-gray-400">
            <summary className="cursor-pointer text-primary">
              {businessName}&apos;s reply rules (on-chain)
            </summary>
            <pre className="mt-3 whitespace-pre-wrap font-sans text-xs leading-relaxed text-gray-400">
              {rules}
            </pre>
          </details>
        )}
      </div>
    </section>
  );
}

function ActionButton({
  label,
  icon,
  onClick,
  disabled,
  highlight,
}: {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  highlight?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`group flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
        highlight ? 'bg-amber-400 text-black' : 'bg-primary text-black hover:gap-3'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
