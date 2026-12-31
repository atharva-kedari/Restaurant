# Ember & Gold

Restaurant ordering app. Status: Milestone 9 (cashier at /cashier, kitchen at /kitchen, manager at /manager, with options, staff and photo uploads). Customers can add counter orders in My orders. Redis: `pnpm redis:check`. Offers, coupons and GST: /manager/promos. Browser tests: `pnpm exec playwright install chromium`, then `pnpm test:e2e`. Create staff with `pnpm staff:create <username>`. Copy .env.example to .env.local, then run `pnpm db:setup`.

    pnpm install
    pnpm dev        # http://localhost:3000
    pnpm typecheck && pnpm lint && pnpm test && pnpm build
