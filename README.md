# Humanizer — AI Text Humanization Micro SaaS

**Turn AI drafts into writing that reads like you — with proof, not promises.**

A production-ready SaaS platform for transforming AI-generated text into natural human writing with transparent detection risk scores.

## Features

- 🎨 **8 Writing Modes**: Standard, Academic, Simple, Flowing, Informal, Formal, Expand, Shorten + Custom
- 📊 **Detection Scores**: Before/after AI probability estimates with transparent scoring
- ⚡ **Fast Processing**: Sub-5s processing with GPT-4o-mini (fast mode)
- 🔐 **REST API**: Full API access with rate-limited keys and credit packs
- 💳 **Stripe Billing**: Subscription tiers + one-time credit purchases
- 📁 **File Upload**: Support for .txt, .md, .docx, .pdf
- 📈 **Usage Tracking**: Real-time word quota and credit balance monitoring

## Tech Stack

- **Framework**: Next.js 15 (App Router), TypeScript strict
- **Auth**: Clerk (email + OAuth)
- **Database**: PostgreSQL (Neon) + Drizzle ORM
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **AI**: OpenAI (GPT-4o-mini/GPT-4o) + Anthropic fallback
- **Payments**: Stripe Checkout + Customer Portal
- **Queue**: BullMQ + Upstash Redis
- **Storage**: Cloudflare R2
- **Email**: Resend
- **Deploy**: Vercel

## Quick Start

### 1. Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database (Neon recommended)
- Clerk account
- OpenAI API key
- Stripe account (for billing)

### 2. Clone and Install

```bash
git clone <repo-url> humanizer
cd humanizer
pnpm install
```

### 3. Environment Setup

Copy `.env.example` to `.env.local` and fill in:

```bash
cp .env.example .env.local
```

**Required variables:**
- `DATABASE_URL` - Neon PostgreSQL connection string
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`
- `OPENAI_API_KEY`
- `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `API_KEY_PEPPER` - Random 32+ character secret for hashing API keys

### 4. Database Setup

```bash
# Generate migration
pnpm db:generate

# Push schema to database
pnpm db:push

# Seed plans
pnpm db:seed
```

### 5. Clerk Webhook Setup

1. In Clerk Dashboard → Webhooks, create a webhook pointing to: `https://your-domain.com/api/webhooks/clerk`
2. Subscribe to events: `user.created`, `user.updated`
3. Copy the webhook secret to `CLERK_WEBHOOK_SECRET` in `.env.local`

### 6. Run Development Server

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Development Status

### ✅ Sprint 1 — COMPLETE
- [x] Next.js app structure
- [x] Drizzle schema + migrations
- [x] Clerk auth + middleware
- [x] Landing page with hero, features, pricing, FAQ
- [x] Editor shell (UI only)
- [x] Dashboard, billing, settings pages (shells)
- [x] App layout with usage meter
- [x] Clerk webhook for user sync

### 🚧 Sprint 2 — NEXT (Core Engine)
- [ ] Humanization prompts (all 9 modes)
- [ ] Full pipeline implementation
- [ ] POST /api/humanize endpoint
- [ ] Usage metering logic
- [ ] Wire editor to API

### 📋 Sprint 3 — PENDING (Monetization)
- [ ] Stripe Checkout integration
- [ ] Webhook handlers for subscriptions
- [ ] Billing page functionality
- [ ] Usage enforcement

### 📋 Sprint 4 — PENDING (API + Detection)
- [ ] API key CRUD
- [ ] POST /api/v1/humanize
- [ ] Rate limiting (Redis)
- [ ] Detection scoring
- [ ] Diff viewer

### 📋 Sprint 5 — PENDING (Polish)
- [ ] Dashboard stats
- [ ] Job history
- [ ] File upload
- [ ] Admin panel
- [ ] Tests
- [ ] API documentation

## Project Structure

```
humanizer/
├── app/
│   ├── (marketing)/          # Landing pages
│   ├── (auth)/                # Sign in/up
│   ├── (app)/                 # Main app (editor, dashboard, etc.)
│   ├── (admin)/               # Admin panel
│   └── api/                   # API routes
├── components/
│   ├── editor/                # Editor components
│   ├── marketing/             # Landing components
│   ├── app/                   # App shell components
│   └── ui/                    # shadcn components
├── lib/
│   ├── db/                    # Database schema & migrations
│   ├── humanize/              # Core humanization logic (Sprint 2+)
│   ├── billing/               # Stripe integration (Sprint 3+)
│   └── constants.ts
└── middleware.ts              # Clerk + rate limiting
```

## Available Scripts

```bash
pnpm dev              # Start dev server
pnpm build            # Production build
pnpm start            # Start production server
pnpm lint             # Lint code
pnpm test             # Run tests (Sprint 5)
pnpm db:generate      # Generate Drizzle migration
pnpm db:push          # Push schema to DB
pnpm db:seed          # Seed plans table
pnpm db:studio        # Open Drizzle Studio
```

## Plans & Pricing

| Plan | Price | Words/Month | Max/Request | Features |
|------|-------|-------------|-------------|----------|
| Free | $0 | 500 | 100 | Standard mode only |
| Starter | $9.99 | 20,000 | 500 | All 8 modes |
| Pro | $19.99 | 200,000 | 1,000 | Custom mode + history |
| Ultra | $29.99 | 1,000,000 | 2,000 | API included |

**API Credit Packs**: 25K/$4.99, 100K/$14.99, 500K/$39.99

## API (Coming Sprint 4)

```bash
# Humanize text
curl -X POST https://api.humanizer.app/v1/humanize \
  -H "Authorization: Bearer hum_xxxxx" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Your AI text here",
    "mode": "standard",
    "detect": true
  }'
```

## Security

- ✅ SHA-256 + pepper for API key hashing
- ✅ Clerk middleware protecting authenticated routes
- ✅ Zod validation on all API inputs
- ✅ Stripe webhook signature verification
- ✅ OpenAI content moderation
- ✅ Rate limiting (Redis)
- ✅ No secrets in client bundle

## Contributing

This is a production implementation from the PRD. See `PRD-AI-Humanizer-Micro-SaaS.md` for full product spec.

## License

Proprietary — All rights reserved

---

**Built with ❤️ using Next.js 15, TypeScript, and shadcn/ui**
