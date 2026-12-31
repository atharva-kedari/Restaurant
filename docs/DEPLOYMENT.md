# Deployment

## Before you start
- Vercel's free Hobby plan is for non-commercial, personal use only. A real restaurant needs Pro.
- Live customer SMS needs a Clerk production instance, your own domain and a paid plan. Until then, deploy a private test with development keys and no real customers.

## Steps
1. Create a **separate** production database name (for example `restaurant_prod`) and a separate Atlas user with read and write access to that database only. A separate cluster is better.
2. In Vercel: **Add New > Project**, import the GitHub repository. Framework: Next.js. Node.js version: 24.x.
3. Add every variable from `.env.example` under **Environment Variables**. Only the Clerk publishable key starts with `NEXT_PUBLIC_`.
4. Vercel has changing IP addresses, so Atlas **Network Access** needs `0.0.0.0/0`. Use a long, random database password.
5. Deploy. `vercel.json` runs server code in Mumbai; keep Atlas and Upstash close to it.

## Prepare the live database (on your computer)
Make `.env.production.local` with the production values. Git ignores it.

    node --env-file=.env.production.local scripts/env-check.ts --production
    node --env-file=.env.production.local scripts/db-setup.ts
    node --env-file=.env.production.local scripts/staff-create.ts owner1 owner

`db-setup` adds the sample menu. Sign in at `/manager`, then archive or edit every sample food and set the GST rate.

## Check the live site
Sign in with OTP, place an order, take payment at `/cashier`, move it through `/kitchen`, print a bill, upload a photo, open a report.

## Updates and rollback
Merging into `main` deploys automatically. To undo a bad release, open an earlier deployment in Vercel and choose **Promote** or **Instant Rollback**. Code rollback does not undo database changes.
