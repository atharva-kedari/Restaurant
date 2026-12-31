# Production security checklist

- [ ] No `.env` file other than `.env.example` is in Git
- [ ] Production uses its own database, database user and keys
- [ ] Any password or key ever shown in a chat or screenshot has been replaced
- [ ] Test and unused staff accounts are disabled; each person has their own login
- [ ] Owner passwords are long and unique
- [ ] Two-factor sign-in is on for GitHub, Vercel, Atlas, Clerk, Upstash and Cloudinary
- [ ] Clerk allows phone sign-in only, and only the countries you serve
- [ ] GitHub repository visibility is what you intend
- [ ] `pnpm audit` reviewed
- [ ] A backup has been restored successfully once

## Known gaps
- Wrong passwords can lock a known staff username for 15 minutes.
- No full script Content-Security-Policy yet.
- Simultaneous requests can exceed the three unpaid-order limit.
