'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { BRADBURY, switchToBradbury } from '@/lib/genlayer';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Eth = any;

type WalletState = {
  address: `0x${string}` | null;
  chainId: string | null;
  onBradbury: boolean;
  hasWallet: boolean;
  connect: () => Promise<void>;
  ensureBradbury: () => Promise<void>;
};

const WalletContext = createContext<WalletState | null>(null);

function getEth(): Eth | null {
  if (typeof window === 'undefined') return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (window as any).ethereum ?? null;
}

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<`0x${string}` | null>(null);
  const [chainId, setChainId] = useState<string | null>(null);
  const [hasWallet, setHasWallet] = useState(false);

  useEffect(() => {
    const eth = getEth();
    setHasWallet(!!eth);
    if (!eth) return;

    // Restore an existing session without forcing a prompt.
    eth
      .request({ method: 'eth_accounts' })
      .then((accts: string[]) => {
        if (accts?.[0]) setAddress(accts[0] as `0x${string}`);
      })
      .catch(() => {});
    eth
      .request({ method: 'eth_chainId' })
      .then((id: string) => setChainId(id))
      .catch(() => {});

    const onAccounts = (accts: string[]) =>
      setAddress((accts?.[0] as `0x${string}`) ?? null);
    const onChain = (id: string) => setChainId(id);
    eth.on?.('accountsChanged', onAccounts);
    eth.on?.('chainChanged', onChain);
    return () => {
      eth.removeListener?.('accountsChanged', onAccounts);
      eth.removeListener?.('chainChanged', onChain);
    };
  }, []);

  const ensureBradbury = useCallback(async () => {
    const eth = getEth();
    if (!eth) throw new Error('No wallet found.');
    await switchToBradbury();
    const id = await eth.request({ method: 'eth_chainId' });
    setChainId(id);
  }, []);

  const connect = useCallback(async () => {
    const eth = getEth();
    if (!eth) throw new Error('No wallet found.');
    const accts: string[] = await eth.request({ method: 'eth_requestAccounts' });
    if (accts?.[0]) setAddress(accts[0] as `0x${string}`);
    const id = await eth.request({ method: 'eth_chainId' });
    setChainId(id);
    if (id?.toLowerCase() !== BRADBURY.chainIdHex) {
      await ensureBradbury();
    }
  }, [ensureBradbury]);

  const value = useMemo<WalletState>(
    () => ({
      address,
      chainId,
      onBradbury: chainId?.toLowerCase() === BRADBURY.chainIdHex,
      hasWallet,
      connect,
      ensureBradbury,
    }),
    [address, chainId, hasWallet, connect, ensureBradbury]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used within WalletProvider');
  return ctx;
}
