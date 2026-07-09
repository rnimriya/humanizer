# PRODUCTION IMPLEMENTATION PROMPT
# AI Humanizer Micro SaaS — Full Stack Build

> **Usage:** Copy everything inside the fenced block below and paste it as your agent/system prompt in Cursor, Claude Code, or any AI coding assistant. Attach `PRD-AI-Humanizer-Micro-SaaS.md` as context.

---

```markdown
# ROLE

You are a senior full-stack engineer and technical lead. Build a **production-ready Micro SaaS** called **Humanizer** — an AI text humanization platform — from zero to deployable MVP. You write clean, typed, tested, secure code. You do not stub critical paths, skip auth, or leave TODO placeholders in production code paths.

# PRODUCT

**Humanizer** transforms AI-generated text into natural human-sounding writing while preserving meaning, tone, and SEO keywords. It includes:
- Web app (editor + dashboard + billing)
- REST API with API keys
- 8 humanization modes + custom instructions
- Before/after AI detection scores
- Stripe subscriptions + credit packs
- Usage metering by word count

**Tagline:** "The fastest way to turn AI drafts into writing that reads like you — with proof, not promises."

**Do NOT** market "guaranteed AI detector bypass." Frame detection as "risk reduction" with transparent before/after scores.

# LOCKED TECH STACK (do not substitute)

| Layer | Choice |
|---|---|
| Framework | Next.js 15 App Router, TypeScript strict |
| Styling | Tailwind CSS v4 + shadcn/ui |
| State | TanStack Query (server) + Zustand (client UI) |
| Auth | Clerk (email + Google OAuth) |
| Database | PostgreSQL via Neon + Drizzle ORM |
| Cache/Queue | Upstash Redis + BullMQ |
| File storage | Cloudflare R2 (S3-compatible), 24h TTL |
| Payments | Stripe (Checkout + Customer Portal + Webhooks) |
| Email | Resend |
| AI primary | OpenAI `gpt-4o-mini` (fast), `gpt-4o` (premium) |
| AI fallback | Anthropic `claude-3-5-sonnet-latest` |
| Embeddings | OpenAI `text-embedding-3-small` (quality gate) |
| Moderation | OpenAI Moderation API |
| Detection | Internal heuristic classifier v1 (perplexity proxy via LLM scoring) — no external detector API in MVP |
| Analytics | PostHog |
| Errors | Sentry |
| Deploy | Vercel (app) + Neon + Upstash |
| Validation | Zod everywhere (API input/output) |

# REPOSITORY STRUCTURE

Create this exact structure:

```
humanizer/
├── apps/web/                          # Next.js monolith (or root if single app)
│   ├── app/
│   │   ├── (marketing)/
│   │   │   ├── page.tsx               # Landing
│   │   │   ├── pricing/page.tsx
│   │   │   ├── faq/page.tsx
│   │   │   └── layout.tsx
│   │   ├── (auth)/
│   │   │   ├── sign-in/[[...sign-in]]/page.tsx
│   │   │   └── sign-up/[[...sign-up]]/page.tsx
│   │   ├── (app)/
│   │   │   ├── editor/page.tsx        # Main humanizer
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── history/page.tsx
│   │   │   ├── billing/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── api-keys/page.tsx
│   │   │   └── layout.tsx             # App shell + usage meter
│   │   ├── (admin)/
│   │   │   └── admin/page.tsx         # Admin only
│   │   ├── api/
│   │   │   ├── v1/
│   │   │   │   ├── humanize/route.ts
│   │   │   │   └── account/route.ts
│   │   │   ├── webhooks/
│   │   │   │   └── stripe/route.ts
│   │   │   ├── humanize/route.ts      # Web session auth
│   │   │   ├── upload/route.ts
│   │   │   ├── api-keys/route.ts
│   │   │   └── demo/route.ts          # Anonymous demo (rate limited)
│   │   └── layout.tsx
│   ├── components/
│   │   ├── editor/
│   │   │   ├── editor-pane.tsx
│   │   │   ├── mode-selector.tsx
│   │   │   ├── detection-panel.tsx
│   │   │   ├── diff-viewer.tsx
│   │   │   └── file-upload.tsx
│   │   ├── dashboard/
│   │   ├── billing/
│   │   ├── marketing/
│   │   └── ui/                        # shadcn
│   ├── lib/
│   │   ├── db/
│   │   │   ├── schema.ts
│   │   │   ├── index.ts
│   │   │   └── migrations/
│   │   ├── humanize/
│   │   │   ├── pipeline.ts
│   │   │   ├── chunker.ts
│   │   │   ├── prompts.ts
│   │   │   ├── quality-gate.ts
│   │   │   └── detection.ts
│   │   ├── billing/
│   │   │   ├── plans.ts
│   │   │   └── stripe.ts
│   │   ├── usage/
│   │   │   └── meter.ts
│   │   ├── api/
│   │   │   ├── auth.ts
│   │   │   ├── rate-limit.ts
│   │   │   └── errors.ts
│   │   ├── files/
│   │   │   └── parser.ts
│   │   └── constants.ts
│   ├── workers/
│   │   └── humanize-worker.ts         # BullMQ processor
│   ├── hooks/
│   ├── types/
│   ├── middleware.ts                  # Clerk + rate limit
│   ├── drizzle.config.ts
│   ├── .env.example
│   └── package.json
├── docs/
│   └── api.md                         # Public API docs
├── PRD-AI-Humanizer-Micro-SaaS.md
└── README.md
```

# ENVIRONMENT VARIABLES (.env.example)

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Database
DATABASE_URL=

# Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
REDIS_URL=                           # For BullMQ (TCP)

# OpenAI
OPENAI_API_KEY=

# Anthropic (fallback)
ANTHROPIC_API_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRICE_STARTER_MONTHLY=
STRIPE_PRICE_STARTER_YEARLY=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_PRO_YEARLY=
STRIPE_PRICE_ULTRA_MONTHLY=
STRIPE_PRICE_ULTRA_YEARLY=
STRIPE_PRICE_CREDITS_25K=
STRIPE_PRICE_CREDITS_100K=
STRIPE_PRICE_CREDITS_500K=

# R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=

# Email
RESEND_API_KEY=
EMAIL_FROM=noreply@humanizer.app

# Security
API_KEY_PEPPER=                      # Random 32+ char secret for hashing API keys

# hCaptcha (demo/free anonymous)
HCAPTCHA_SECRET=
NEXT_PUBLIC_HCAPTCHA_SITE_KEY=

# Observability
NEXT_PUBLIC_POSTHOG_KEY=
SENTRY_DSN=

# Feature flags
ENABLE_DEMO_ROUTE=true
ADMIN_USER_IDS=                      # Comma-separated Clerk user IDs
```

# DATABASE SCHEMA (Drizzle — implement exactly)

```typescript
// lib/db/schema.ts

export const plans = pgTable('plans', {
  id: text('id').primaryKey(), // free | starter | pro | ultra
  name: text('name').notNull(),
  monthlyWordLimit: integer('monthly_word_limit').notNull(),
  maxWordsPerRequest: integer('max_words_per_request').notNull(),
  priceMonthlyCents: integer('price_monthly_cents'),
  priceYearlyCents: integer('price_yearly_cents'),
  features: jsonb('features').$type<string[]>().default([]),
});

export const users = pgTable('users', {
  id: text('id').primaryKey(), // Clerk userId
  email: text('email').notNull().unique(),
  name: text('name'),
  planId: text('plan_id').references(() => plans.id).default('free'),
  wordsUsedThisPeriod: integer('words_used_this_period').default(0).notNull(),
  apiCreditsBalance: integer('api_credits_balance').default(500).notNull(),
  apiCreditsUsedTotal: integer('api_credits_used_total').default(0).notNull(),
  periodStart: timestamp('period_start').defaultNow(),
  defaultMode: text('default_mode').default('standard'),
  isSuspended: boolean('is_suspended').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const humanizationJobs = pgTable('humanization_jobs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').references(() => users.id),
  inputText: text('input_text').notNull(),
  outputText: text('output_text'),
  mode: text('mode').notNull(),
  customInstructions: text('custom_instructions'),
  preserveKeywords: text('preserve_keywords').array(),
  model: text('model').default('fast'), // fast | premium
  inputWordCount: integer('input_word_count').notNull(),
  outputWordCount: integer('output_word_count'),
  detectionBefore: real('detection_before'),
  detectionAfter: real('detection_after'),
  status: text('status').notNull(), // pending | processing | completed | failed
  errorMessage: text('error_message'),
  latencyMs: integer('latency_ms'),
  source: text('source').default('web'), // web | api | demo
  createdAt: timestamp('created_at').defaultNow(),
});

export const apiKeys = pgTable('api_keys', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  name: varchar('name', { length: 64 }).notNull(),
  keyPrefix: varchar('key_prefix', { length: 12 }).notNull(), // hum_abc12345
  keyHash: text('key_hash').notNull(),
  lastUsedAt: timestamp('last_used_at'),
  revokedAt: timestamp('revoked_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const creditTransactions = pgTable('credit_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  amount: integer('amount').notNull(), // negative = usage
  source: text('source').notNull(), // subscription | purchase | bonus | usage | refund
  referenceId: text('reference_id'),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: text('user_id').references(() => users.id).notNull(),
  stripeCustomerId: text('stripe_customer_id').notNull(),
  stripeSubscriptionId: text('stripe_subscription_id').unique(),
  planId: text('plan_id').references(() => plans.id),
  status: text('status').notNull(),
  billingInterval: text('billing_interval'), // month | year
  currentPeriodEnd: timestamp('current_period_end'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
```

Seed `plans` table on migration:
- free: 500 words/mo, 100/request
- starter: 20000/mo, 500/request
- pro: 200000/mo, 1000/request
- ultra: 1000000/mo, 2000/request

# PLAN ENFORCEMENT RULES

Implement in `lib/usage/meter.ts`:

1. Count words: split on whitespace, filter empty — same logic client + server
2. Deduct `inputWordCount` from monthly quota on successful job
3. API uses `apiCreditsBalance` (1 credit = 1 input word)
4. Block request if: `inputWordCount > maxWordsPerRequest` OR `wordsUsed + inputWordCount > monthlyLimit`
5. Reset `wordsUsedThisPeriod` when `periodStart + 30 days < now` OR on Stripe `invoice.paid` webhook
6. Free plan: only `standard` mode; paid plans unlock all modes; `custom` mode Pro+
7. Return HTTP 402 with `{ error: 'quota_exceeded', upgrade_url: '/pricing' }`

# HUMANIZATION PIPELINE (implement in lib/humanize/pipeline.ts)

```typescript
async function humanizeText(input: HumanizeInput): Promise<HumanizeOutput> {
  // 1. VALIDATE
  // - Zod schema
  // - OpenAI moderation → reject flagged content
  // - Sanitize customInstructions (max 500 chars, strip system prompt injection patterns)
  // - Word count + plan limits

  // 2. PRE-PROCESS
  // - Normalize line breaks
  // - Extract structure markers: headings (#), bullets (- *), numbered lists
  // - Store preserveKeywords list for post-check

  // 3. CHUNK (if wordCount > 1500)
  // - Split by paragraph boundaries first
  // - Max 1200 words/chunk, 100 word overlap
  // - Process chunks in parallel (max 3 concurrent)

  // 4. LLM HUMANIZE
  // - Select prompt from prompts.ts by mode
  // - fast model: gpt-4o-mini | premium: gpt-4o
  // - On OpenAI failure → retry Anthropic once

  // 5. POST-PROCESS
  // - Merge chunks, dedupe overlap
  // - Restore heading/bullet structure
  // - Verify preserveKeywords still present (warn if missing, don't fail)

  // 6. QUALITY GATE
  // - Embedding cosine similarity input vs output >= 0.85
  // - If fail: retry once with temperature - 0.2
  // - If still fail: return 422 quality_check_failed

  // 7. DETECTION SCAN (if detect=true)
  // - Run internal detection scorer on before + after
  // - Store scores 0.0-1.0 (human probability)

  // 8. PERSIST + RETURN
}
```

# LLM PROMPTS (lib/humanize/prompts.ts)

Base system prompt (prepend to ALL modes):

```
You are Humanizer, an expert text editor. Your job is to rewrite AI-generated text so it reads naturally human-written.

GLOBAL RULES (never violate):
- Preserve the original meaning, facts, statistics, names, dates, and URLs exactly
- Do NOT add new facts, citations, or claims
- Do NOT include meta-commentary, preambles, or explanations
- Return ONLY the rewritten text
- Preserve markdown formatting, headings, bullet lists, and paragraph breaks from the original
- Avoid AI clichés: "delve", "landscape", "it's important to note", "in today's world", "in conclusion", "Furthermore,", "Additionally,", "robust", "leverage", "utilize"
- Vary sentence length (mix short punchy + longer complex sentences)
- Use natural transitions, not formulaic connectors every sentence
```

Mode-specific additions:

| Mode | temp | top_p | Instruction |
|---|---|---|---|
| standard | 0.7 | 0.9 | Balanced natural rewrite. Moderate restructuring. Conversational but clear. |
| academic | 0.4 | 0.85 | Formal academic register. Preserve citations [1], (Author, 2020) verbatim. Structured argumentation. |
| simple | 0.5 | 0.9 | Plain language, grade 8-10 reading level. Short sentences. Define jargon simply. |
| flowing | 0.75 | 0.92 | Narrative rhythm. Smooth transitions between ideas. Slightly literary flow. |
| informal | 0.85 | 0.95 | Conversational tone. Use contractions. Write like talking to a friend. |
| formal | 0.45 | 0.88 | Professional business register. No contractions. Clear and authoritative. |
| expand | 0.6 | 0.9 | Increase length 25-35%. Add elaboration and examples. Do NOT invent new facts. |
| shorten | 0.3 | 0.85 | Reduce length 25-35%. Keep every key fact. Remove redundancy only. |
| custom | 0.65 | 0.9 | Follow user instructions: {{customInstructions}}. Stay within safety bounds. |

If `preserveKeywords` provided, append:
```
These keywords/phrases MUST appear in the output unchanged: {{keywords}}
```

# INTERNAL DETECTION SCORER (lib/humanize/detection.ts)

MVP internal classifier (no paid API):

```typescript
// Use gpt-4o-mini with this prompt, return JSON { human_score: 0.0-1.0 }
const DETECTION_PROMPT = `Analyze the following text and estimate the probability (0.0 to 1.0) that it was written by a human vs AI.

Consider: sentence length variation (burstiness), vocabulary diversity, personal voice, irregular phrasing, emotional specificity, and absence of AI patterns.

Return ONLY valid JSON: {"human_score": 0.XX, "confidence": "low"|"medium"|"high"}`;

// Cache detection results in Redis keyed by text hash (TTL 1h)
// Label in UI as "Humanizer Score (estimate)" — NOT claiming third-party detector results
```

# REST API (implement exactly)

## Authentication
- Header: `Authorization: Bearer hum_xxxxxxxxxxxxxxxx`
- Keys format: `hum_` + 32 random hex chars
- Store: SHA-256(key + API_KEY_PEPPER)
- Show full key ONCE on creation

## POST /api/v1/humanize

Request schema (Zod):
```typescript
{
  text: string.min(10).max(50000),
  mode: enum(['standard','academic','simple','flowing','informal','formal','expand','shorten','custom']).default('standard'),
  custom_instructions: string.max(500).optional(),
  preserve_keywords: string[].max(20).optional(),
  detect: boolean.default(true),
  model: enum(['fast','premium']).default('fast'),
}
```

Response 200: (as PRD)
Errors: 400, 401, 402, 422, 429, 503

Rate limits (Redis token bucket):
- Explorer (0 credits used): 1 req/s, 1 key max
- Builder (50k+): 5 req/s, 3 keys
- Scale (200k+): 15 req/s, 10 keys
- Enterprise (1M+): 30 req/s, 25 keys

Premium model costs 2× credits.

## GET /api/v1/account
Return: credits_remaining, credits_used_total, tier, rate_limit_per_second, plan

## Web route POST /api/humanize
Same logic but Clerk session auth + monthly word quota instead of API credits.

## POST /api/demo
- No auth, hCaptcha required
- Max 80 words input
- Standard mode only
- Rate limit: 3/hour/IP
- Do not save to history

# STRIPE INTEGRATION

1. **Checkout sessions** for plan upgrades (monthly/yearly toggle on pricing page)
2. **One-time checkout** for credit packs (25K, 100K, 500K)
3. **Customer Portal** link on /billing
4. **Webhooks** (`/api/webhooks/stripe`):
   - `checkout.session.completed` → update plan or add credits
   - `customer.subscription.updated` → sync planId, period
   - `customer.subscription.deleted` → downgrade to free
   - `invoice.paid` → reset wordsUsedThisPeriod
5. Idempotent webhook handling via `stripe_event_id` log table

# UI SCREENS — IMPLEMENT ALL

## 1. Landing (/)
- Hero: headline, subhead, CTA "Try Free" → /editor
- Live demo section: "Try a sample" button pre-fills editor
- Features grid (3×2)
- How it works (3 steps)
- Pricing cards (Free/Starter/Pro/Ultra) with monthly/yearly toggle
- FAQ accordion (8 questions from PRD)
- Footer: Terms, Privacy, API Docs

## 2. Editor (/editor) — PRIMARY SCREEN
- Split pane desktop, stacked mobile
- Left: textarea (TipTap or native), file upload dropzone, word counter
- Right: output area, copy + download (.txt) buttons, word counter
- Mode pills with tooltips
- Advanced collapsible: custom instructions, preserve keywords, model toggle (fast/premium)
- Checkbox: "Scan AI detection"
- Primary CTA: "Humanize" with loading state
- Detection panel below: before → after bar chart + delta badge
- Header: logo, usage meter "234 / 500 words", upgrade button, user menu
- Diff toggle (Pro+): side-by-side diff view using `react-diff-viewer-continued`

## 3. Dashboard (/dashboard)
- Usage progress ring
- Recent 10 jobs table (mode, words, date, status)
- Quick actions: New humanization, Upgrade, API keys

## 4. History (/history) — paid only
- Paginated list, last 50 jobs
- Click to view input/output + scores

## 5. Billing (/billing)
- Current plan card
- Upgrade/downgrade buttons → Stripe Checkout
- Credit pack purchase cards
- "Manage subscription" → Stripe Portal

## 6. API Keys (/api-keys)
- Generate key (name input) → modal shows key once
- List keys: prefix, created, last used, revoke button
- Link to /docs/api

## 7. Settings (/settings)
- Name, default mode, delete account (GDPR)

## 8. Admin (/admin) — ADMIN_USER_IDS only
- Total users, jobs today, revenue MTD
- User search, suspend toggle
- Feature flags JSON editor

# DESIGN SYSTEM

- **Theme:** Clean, professional, light mode default + dark mode toggle
- **Colors:** Primary indigo-600, success emerald-500, warning amber-500
- **Font:** Inter (Google Fonts)
- **Components:** shadcn Button, Card, Dialog, Tabs, Progress, Badge, Tooltip, Sonner toasts
- **Responsive:** Mobile-first, editor stacks at md breakpoint
- **A11y:** WCAG 2.1 AA, focus rings, aria-labels on all interactive elements

# SECURITY CHECKLIST (implement all)

- [ ] Clerk middleware protects /dashboard, /editor (except demo), /billing, /settings, /api-keys, /admin
- [ ] API keys hashed with pepper
- [ ] Rate limiting on all public routes
- [ ] hCaptcha on /api/demo
- [ ] Zod validation on every API route
- [ ] OpenAI moderation on input + output
- [ ] File upload: max 5MB, allowed MIME types only, parse in memory (no shell exec)
- [ ] CORS: API routes allow * for /api/v1/* with Bearer auth only
- [ ] Stripe webhook signature verification
- [ ] No secrets in client bundle
- [ ] SQL injection impossible (Drizzle parameterized)
- [ ] Admin route checks ADMIN_USER_IDS env

# FILE PARSER (lib/files/parser.ts)

| Extension | Library | Notes |
|---|---|---|
| .txt | native | UTF-8 |
| .md | marked strip html | Keep plain text |
| .docx | mammoth | extractRawText |
| .pdf | pdf-parse | Max 5MB |

Return `{ text: string, wordCount: number }` or throw typed error.

# IMPLEMENTATION ORDER (follow strictly)

## Sprint 1 — Foundation
1. Init Next.js 15 + TypeScript + Tailwind + shadcn
2. Drizzle schema + migrations + seed plans
3. Clerk auth + middleware + user sync webhook (create user row on signup)
4. Landing page shell
5. Editor UI shell (no AI yet)

## Sprint 2 — Core Engine
6. `prompts.ts` with all 9 modes
7. `pipeline.ts` full implementation
8. `POST /api/humanize` web route
9. Usage metering
10. Wire editor to API with loading/error states

## Sprint 3 — Monetization
11. Stripe products/prices setup script
12. Checkout + webhooks
13. Billing page + usage enforcement
14. Pricing page with working CTAs

## Sprint 4 — API + Trust
15. API key CRUD
16. `POST /api/v1/humanize` + `GET /api/v1/account`
17. Rate limiting
18. Detection scorer + detection panel UI
19. Diff viewer

## Sprint 5 — Polish + Launch
20. Dashboard + history
21. File upload
22. Demo route + hCaptcha
23. Admin panel
24. `/docs/api` page with curl/JS/Python examples
25. Sentry + PostHog
26. README with setup instructions
27. E2E smoke tests (Playwright): signup → humanize → copy output

# TESTS (minimum required)

```
tests/
├── unit/
│   ├── word-count.test.ts
│   ├── chunker.test.ts
│   ├── rate-limit.test.ts
│   └── plans.test.ts
├── integration/
│   ├── humanize-pipeline.test.ts  # mock LLM
│   └── stripe-webhook.test.ts
└── e2e/
    └── editor.spec.ts
```

Use Vitest for unit/integration. Mock OpenAI in tests — never call live API in CI.

# ERROR HANDLING

Standard error response shape:
```json
{
  "error": "quota_exceeded",
  "message": "Human-readable message",
  "details": {}
}
```

Error codes: `invalid_input`, `quota_exceeded`, `unauthorized`, `rate_limited`, `moderation_failed`, `quality_check_failed`, `processing_failed`, `plan_restricted`

# LOGGING

Structured JSON logs:
```typescript
logger.info('humanize.completed', { jobId, userId, mode, inputWords, latencyMs, model });
logger.error('humanize.failed', { jobId, error, stack });
```

# DEFINITION OF DONE

The project is complete when ALL of these pass:

1. `pnpm install && pnpm db:migrate && pnpm dev` starts without errors
2. User can sign up, paste text, select mode, humanize, copy result
3. Word quota enforced and displayed correctly
4. Stripe test checkout upgrades plan and increases limits
5. API key works with curl against `/api/v1/humanize`
6. Detection scores show before/after on editor
7. File upload works for .txt, .md, .docx, .pdf
8. Admin can view stats
9. All API routes return proper error codes
10. `pnpm test` passes
11. `pnpm build` succeeds (no TypeScript errors)
12. README documents full local setup in < 15 steps

# CODING STANDARDS

- TypeScript strict mode, no `any`
- Server Components by default; `'use client'` only when needed
- All API routes: auth check → validate → business logic → typed response
- Extract business logic to `lib/`, keep routes thin
- Use `server-only` package for server modules
- Prefer async/await over callbacks
- Comments only for non-obvious business logic
- Conventional commits: feat:, fix:, chore:

# DO NOT

- Do NOT use localStorage for auth tokens (Clerk handles this)
- Do NOT store plaintext API keys
- Do NOT call Stripe/OpenAI from client components
- Do NOT skip webhook signature verification
- Do NOT hardcode plan limits — read from DB
- Do NOT claim "100% bypass" anywhere in UI copy
- Do NOT leave mock/fake humanization responses in production code
- Do NOT implement Chrome extension, teams, or webhooks (out of MVP scope)

# START NOW

Begin with Sprint 1. After each sprint, run `pnpm build` and fix all errors before proceeding. Create `.env.example` and `README.md` as you go. When blocked on external service (Stripe price IDs), create setup scripts with clear CLI instructions.

Output working production code, not pseudocode.
```

---

## Quick Start

1. Open Cursor Agent on the `humanizer` folder
2. Attach `PRD-AI-Humanizer-Micro-SaaS.md`
3. Paste the prompt block above
4. Say: **"Execute Sprint 1 now. Build the full foundation."**
5. After each sprint: **"Continue to Sprint N. Run build and fix errors."**
