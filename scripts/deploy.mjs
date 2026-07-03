import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { createClient, createAccount } from 'genlayer-js';
import * as chains from 'genlayer-js/chains';
import { TransactionStatus } from 'genlayer-js/types';

const NETWORK = process.env.GENLAYER_NETWORK || 'testnetBradbury';
const chain = chains[NETWORK];
if (!chain) {
  console.error(
    `Unknown network "${NETWORK}". Use one of: localnet | studionet | testnetAsimov | testnetBradbury`
  );
  process.exit(1);
}

const pk = process.env.DEPLOYER_PRIVATE_KEY;
if (!pk || !/^0x[0-9a-fA-F]{64}$/.test(pk)) {
  console.error('DEPLOYER_PRIVATE_KEY missing or malformed (expected 0x + 64 hex chars).');
  process.exit(1);
}

// --- Constructor args: the business identity + the plain-English reply rules ---
const BUSINESS_NAME = process.env.BUSINESS_NAME || 'Prisma';
const BUSINESS_RULES =
  process.env.BUSINESS_RULES ||
  [
    'Voice: warm, concise, confident. Never robotic.',
    'Sales inquiries: thank them, ask for scope, budget and timeline, and offer a 20-minute intro call. Never quote a firm price.',
    'Partnership requests: express interest and route them to partnerships@prisma.studio for a formal review.',
    'Refund requests: we offer a full refund within 30 days of purchase. Confirm the order reference and apologize for the inconvenience.',
    'Support tickets: acknowledge the issue, give one concrete next step, and set the expectation of a reply within one business day. Never promise a fix date.',
    'Job applications: thank the applicant, confirm receipt, and say the team reviews every application within two weeks.',
    'Supplier messages: acknowledge and forward to ops@prisma.studio. Do not commit to orders.',
    'Anything else: reply politely and ask a clarifying question.',
  ].join('\n');

const account = createAccount(pk);
const client = createClient({ chain, account });

const code = readFileSync(new URL('../contracts/email_assistant.py', import.meta.url), 'utf8');

console.log(`Deploying EmailAssistant to ${NETWORK} as ${account.address} ...`);
const txHash = await client.deployContract({
  account,
  code,
  args: [BUSINESS_NAME, BUSINESS_RULES],
});
console.log('   deploy tx:', txHash);

let receipt;
try {
  receipt = await client.waitForTransactionReceipt({
    hash: txHash,
    status: TransactionStatus.ACCEPTED,
    interval: 5000,
    retries: 90, // 5s x 90 = 7.5 min
  });
} catch {
  console.warn(`Still pending. Recover later with: node scripts/receipt.mjs ${txHash}`);
  process.exit(1);
}

const address = receipt?.data?.contractAddress ?? receipt?.contractAddress ?? receipt?.recipient;
if (!address) {
  console.error('Deploy accepted but no contract address found on receipt:', receipt);
  process.exit(1);
}
console.log('\n Deployed at:', address);
console.log('   Put this in web/.env.local as NEXT_PUBLIC_CONTRACT_ADDRESS');
