# Prisma — AI Email Assistant

Prisma reads an incoming business email and drafts the single best reply according to your
plain-English business rules. It does not judge whether the email is good or bad — it classifies
it (sales, support, refund, partnership, application, supplier, other), assigns a priority, and
writes an on-brand response.

The routing decision is settled by **GenLayer Optimistic Democracy**: a leader proposes a reply,
and independent validators re-run the same decision and must agree on the category and priority
before it is recorded on-chain. That makes every reply reproducible and tamper-resistant, rather
than one model's private guess.

## Stack

- **Contract:** Python intelligent contract (GenVM), consensus via a custom validator.
- **Frontend:** Next.js (App Router) + Tailwind + framer-motion + lucide-react.
- **Network:** GenLayer Bradbury testnet.

## Project layout

```
contracts/email_assistant.py   # the intelligent contract
scripts/deploy.mjs             # deploy to Bradbury
scripts/receipt.mjs            # recover a contract address by tx hash
tests/direct/                  # direct-mode contract tests
web/                           # Next.js frontend (Vercel root dir)
```

## Develop

### Contract

```bash
pip install genvm-linter genlayer-test
genvm-lint check contracts/email_assistant.py
npm test                       # direct-mode tests (pytest)
```

### Deploy

```bash
cp .env.example .env           # set DEPLOYER_PRIVATE_KEY (funded on Bradbury)
npm install
npm run deploy                 # prints the deployed contract address
```

Put the printed address into `web/.env.local`:

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_GENLAYER_NETWORK=testnetBradbury
```

### Frontend

```bash
cd web
npm install
npm run dev                    # http://localhost:3000
```

## How consensus works here

`draft_reply(subject, email)` runs a non-deterministic block. The leader classifies the email and
drafts a reply; each validator independently re-runs the same task and agrees only if the
**category** and **priority** match. LLM errors force validator rotation, and business-logic errors
are compared exactly — so a flaky response never settles bad state.

## Deploy the frontend

Import the repo into Vercel with **Root Directory = `web/`**, framework preset **Next.js**, and set
`NEXT_PUBLIC_CONTRACT_ADDRESS` + `NEXT_PUBLIC_GENLAYER_NETWORK` before building.
