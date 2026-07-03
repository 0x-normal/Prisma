import 'dotenv/config';
import { createClient } from 'genlayer-js';
import * as chains from 'genlayer-js/chains';

const NETWORK = process.env.GENLAYER_NETWORK || 'testnetBradbury';
const chain = chains[NETWORK];
if (!chain) {
  console.error(`Unknown network "${NETWORK}".`);
  process.exit(1);
}

const hash = process.argv[2];
if (!hash || !/^0x[0-9a-fA-F]{64}$/.test(hash)) {
  console.error('Usage: node scripts/receipt.mjs <0x-txHash>');
  process.exit(1);
}

const client = createClient({ chain });

console.log(`Polling ${NETWORK} for ${hash} ...`);
for (let i = 0; i < 90; i++) {
  let receipt;
  try {
    receipt = await client.getTransaction({ hash });
  } catch {
    /* not decided yet */
  }
  const address =
    receipt?.data?.contractAddress ?? receipt?.contractAddress ?? receipt?.recipient;
  if (address) {
    console.log('\n Contract address:', address);
    console.log('   Put this in web/.env.local as NEXT_PUBLIC_CONTRACT_ADDRESS');
    process.exit(0);
  }
  await new Promise((r) => setTimeout(r, 5000));
}
console.error('Timed out. The tx may still be settling; re-run this script with the same hash.');
process.exit(1);
