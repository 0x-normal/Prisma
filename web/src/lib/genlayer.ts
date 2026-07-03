import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';
import { TransactionStatus } from 'genlayer-js/types';

export const CONTRACT_ADDRESS = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ||
  '') as `0x${string}`;

export { TransactionStatus };

// Read-only client (no wallet). Safe anywhere.
export const readClient = createClient({ chain: testnetBradbury });

// Wallet client (browser only). Call inside a click handler after connecting.
export function getWriteClient(address: `0x${string}`) {
  return createClient({
    chain: testnetBradbury,
    account: address,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    provider: (window as any).ethereum,
  });
}

// --- Bradbury network params (EIP-1193 wallet_addEthereumChain) ---
export const BRADBURY = {
  chainIdDec: 4221,
  chainIdHex: '0x107d',
  chainName: 'GenLayer Bradbury Testnet',
  rpcUrls: ['https://rpc-bradbury.genlayer.com'],
  blockExplorerUrls: ['https://explorer-bradbury.genlayer.com/'],
  nativeCurrency: { name: 'GEN Token', symbol: 'GEN', decimals: 18 },
} as const;

export async function switchToBradbury() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const eth = (window as any).ethereum;
  if (!eth) throw new Error('No Web3 wallet found.');
  try {
    await eth.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: BRADBURY.chainIdHex }],
    });
  } catch (err: unknown) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const code = (err as any)?.code ?? (err as any)?.data?.originalError?.code;
    if (code === 4902) {
      await eth.request({
        method: 'wallet_addEthereumChain',
        params: [
          {
            chainId: BRADBURY.chainIdHex,
            chainName: BRADBURY.chainName,
            rpcUrls: [...BRADBURY.rpcUrls],
            blockExplorerUrls: [...BRADBURY.blockExplorerUrls],
            nativeCurrency: BRADBURY.nativeCurrency,
          },
        ],
      });
    } else {
      throw err;
    }
  }
}

export type Decision = {
  subject: string;
  email: string;
  category: string;
  priority: string;
  reply: string;
  reasoning: string;
  sender: string;
};

export function parseDecision(raw: string): Decision | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Decision;
  } catch {
    return null;
  }
}
