# B84 Relative-Value Engine

## Milestone 0
Bootstrap monorepo with:
- control plane
- api
- execution worker
- shared packages
- health endpoints

## Milestone 1
Add:
- Drizzle database package
- Postgres schema for core trading entities
- shared zod contracts and enums
- Drizzle config and migration scripts
- seed script with starter strategy / mapping / risk envelope
- Render-focused environment variables

## Local commands

```bash
pnpm install
pnpm dev
```

## Database commands

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:push
pnpm db:studio
pnpm db:seed
```

## Local ports
- control plane: 3100
- api: 4100
- worker health: 4110

## Render-managed stack
- Render Postgres for `DATABASE_URL`
- Render Web Service for `apps/api`
- Render Background Worker for `apps/execution-worker`
- Vercel or Render for `apps/control-plane`
- Optional Render Key Value or Upstash Redis for hot state later
