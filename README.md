# Ember & Gold

Restaurant ordering with a customer website, cashier, kitchen and manager screens. Payment is cash at the counter.

## Run locally
Needs Node.js 24 or newer and pnpm (version in `package.json`).

    pnpm install
    copy .env.example .env.local     # macOS/Linux: cp. Fill in the values.
    pnpm env:check
    pnpm db:setup                    # collections, indexes and sample menu
    pnpm staff:create owner1 owner
    pnpm dev                         # http://localhost:3000

| Screen | Address |
|---|---|
| Customer | `/` and `/orders` |
| Cashier | `/cashier` |
| Kitchen | `/kitchen` |
| Manager | `/manager` |

## Services
| Service | Used for | Where the values come from |
|---|---|---|
| MongoDB Atlas | All records | Connect > Drivers |
| Clerk | Customer mobile OTP | API keys |
| Upstash Redis | Cache and rate limits | REST API |
| Cloudinary | Food photos | API Keys |

## Checks

    pnpm typecheck && pnpm lint && pnpm test && pnpm build
    pnpm test:db      # uses a separate ember_gold_test database
    pnpm exec playwright install chromium && pnpm test:e2e

## More
[Deployment](docs/DEPLOYMENT.md) · [Backup and restore](docs/BACKUP.md) · [Security checklist](docs/SECURITY.md)

## Not built yet
Scheduled food availability, a history of cashier edits, and browser tests for sign-in, ordering, staff actions, uploads and printing.
