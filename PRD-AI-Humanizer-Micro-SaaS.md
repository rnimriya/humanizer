# Product Requirements Document (PRD)
# AI Humanizer — Micro SaaS Web Application

| Field | Value |
|---|---|
| **Version** | 1.0 |
| **Date** | July 9, 2026 |
| **Author** | Product / Engineering |
| **Status** | Draft |
| **Reference** | [humanizeai.pro](https://www.humanizeai.pro/) competitive analysis |

---

## 1. Executive Summary

**AI Humanizer** is a Micro SaaS web application that transforms AI-generated text into natural, human-sounding writing while preserving meaning, tone, and SEO value. Users paste or upload content, choose a writing mode, and receive rewritten output optimized for readability and reduced AI-detection signals.

The product targets content creators, students, marketers, and developers who need fast, reliable text humanization without hiring editors. Revenue comes from freemium subscriptions (word limits) and a developer API (credit-based, pay-as-you-go).

**Differentiation thesis:** Ship a cleaner UX than incumbents, transparent detection scores (before/after), mode presets that map to real use cases, and a production-ready API from day one — not as an afterthought.

---

## 2. Problem Statement

### 2.1 User Pain

| Pain | Description |
|---|---|
| **Robotic AI output** | ChatGPT/Claude drafts sound generic, repetitive, and lack natural rhythm |
| **Detector false positives** | Turnitin, GPTZero, Originality.ai flag legitimate hybrid workflows |
| **Time cost** | Manual rewriting is slow; hiring editors is expensive |
| **SEO risk** | Blind paraphrasing strips keywords and hurts rankings |
| **Workflow friction** | Copy-paste between tools breaks content pipelines |

### 2.2 Market Context

Competitors like [humanizeai.pro](https://www.humanizeai.pro/) offer:
- Free, no-signup web tool with unlimited usage
- Multiple tone/mode presets (Academic, Formal, Informal, Expand, Shorten, Custom)
- File upload (.txt, .docx, .pdf, .md)
- Claims of bypassing major AI detectors
- Multilingual support
- Paid tiers + API on related platforms (500 free API credits, credit packs, subscription plans)

**Opportunity:** Build a focused Micro SaaS with better UX, honest transparency, developer API, and sustainable monetization without relying on "unlimited free forever."

---

## 3. Product Vision & Goals

### 3.1 Vision

> *The fastest way to turn AI drafts into writing that reads like you — with proof, not promises.*

### 3.2 Business Goals (12 months)

| Goal | Target |
|---|---|
| Registered users | 10,000 |
| Paid conversion (free → paid) | 3–5% |
| MRR | $15,000 |
| API customers | 200 |
| Avg. humanization latency (P95) | < 5s for 500 words |
| Uptime | 99.5% |

### 3.3 Product Goals

1. **Quality:** Preserve meaning ≥ 95% (user-rated); improve readability scores
2. **Trust:** Show before/after AI detection scores (optional scan)
3. **Speed:** Sub-3s for fast mode; sub-6s for premium mode
4. **Privacy:** No training on user content; clear data retention policy
5. **Integrations:** REST API + browser extension (Phase 2)

---

## 4. Target Users & Personas

### Persona 1: Content Creator — "Maya"
- **Role:** Freelance blogger, 500–2,000 words/day
- **Need:** Humanize ChatGPT drafts for client deliverables
- **Willingness to pay:** $10–15/mo for higher word limits
- **Success metric:** Client acceptance without rewrites

### Persona 2: Student — "Alex"
- **Role:** University student, essays & research summaries
- **Need:** Academic tone, plagiarism-free output
- **Willingness to pay:** Low; may use free tier or one-time credit pack
- **Success metric:** Passes institutional checks; maintains citations

### Persona 3: Marketer — "Jordan"
- **Role:** Growth marketer at SMB
- **Need:** Bulk humanize ad copy, emails, landing pages
- **Willingness to pay:** $30–50/mo or API credits
- **Success metric:** Campaign copy sounds on-brand; fast turnaround

### Persona 4: Developer — "Sam"
- **Role:** Builds CMS/content automation SaaS
- **Need:** Reliable API, predictable pricing, webhooks
- **Willingness to pay:** $50–500/mo in API credits
- **Success metric:** < 3s latency, 99.9% success rate, easy SDK

---

## 5. Competitive Feature Matrix

| Feature | humanizeai.pro | Our Micro SaaS (Target) |
|---|---|---|
| Free tier | Unlimited, no signup | 500 words/mo with signup |
| Modes | 10+ presets | 8 core + custom instructions |
| File upload | txt, docx, pdf, md | Same + batch queue (Pro) |
| AI detector scan | Claimed bypass | Built-in before/after score |
| API | Limited info on .pro domain | First-class REST API |
| Auth | Optional | Required for history & billing |
| Chrome extension | Unknown on .pro | Phase 2 |
| Multilingual | Yes | Phase 1: EN; Phase 2: 10+ langs |
| Pricing transparency | Free-focused marketing | Clear tiers + credit packs |

---

## 6. Scope

### 6.1 In Scope (MVP — 8 weeks)

- Web app (responsive): paste, upload, humanize, copy, download
- 8 humanization modes
- User auth (email + Google OAuth)
- Usage metering (words processed)
- Free + Starter + Pro subscription tiers
- REST API with API keys
- Stripe billing
- Basic admin dashboard (usage, users)
- AI detection score (integrate 3rd-party or lightweight classifier)

### 6.2 Out of Scope (MVP)

- Chrome extension
- Team/workspace accounts
- White-label / reseller portal
- Mobile native apps
- Auto blog writer
- Real-time collaborative editing

### 6.3 Future Phases

| Phase | Features |
|---|---|
| **V1.1** | Chrome extension, history/version diff, custom brand voice |
| **V1.2** | Team seats, shared credit pool, SSO |
| **V2.0** | 50+ languages, batch API, webhooks, Zapier/Make |
| **V2.1** | LMS integrations, plagiarism report export |

---

## 7. Functional Requirements

### 7.1 Core Humanization Engine

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | Accept plain text input up to tier-based word limit per request | P0 |
| FR-002 | Accept file upload: `.txt`, `.docx`, `.pdf`, `.md` | P0 |
| FR-003 | Return humanized text preserving original meaning | P0 |
| FR-004 | Support modes: **Standard, Academic, Simple, Flowing, Informal, Formal, Expand, Shorten** | P0 |
| FR-005 | **Custom mode:** user-provided instructions (max 500 chars) | P1 |
| FR-006 | Preserve formatting where possible (paragraphs, bullet lists, headings) | P1 |
| FR-007 | Optional: retain user-specified keywords for SEO | P1 |
| FR-008 | Show word count (input/output) in real time | P0 |
| FR-009 | Side-by-side diff view (original vs humanized) | P1 |
| FR-010 | "Try sample" demo text for first-time users | P2 |

### 7.2 Humanization Modes — Behavior Spec

| Mode | Input Behavior | Output Behavior |
|---|---|---|
| **Standard** | Balanced rewrite | Natural tone, moderate restructuring |
| **Academic** | Preserve formality | Scholarly vocabulary, structured sentences |
| **Simple** | Any complexity | Shorter sentences, plain language (Grade 8–10) |
| **Flowing** | Any | Longer transitions, narrative rhythm |
| **Informal** | Any | Conversational, contractions, casual phrasing |
| **Formal** | Any | Business/professional register |
| **Expand** | Any | +20–40% length, more detail/examples |
| **Shorten** | Any | −20–40% length, same core meaning |
| **Custom** | User prompt | Follow user instructions within safety bounds |

### 7.3 AI Detection Score (Trust Feature)

| ID | Requirement | Priority |
|---|---|---|
| FR-020 | Run detection scan on input text (optional toggle) | P1 |
| FR-021 | Run detection scan on output text automatically | P1 |
| FR-022 | Display score as % human / % AI with detector name(s) | P1 |
| FR-023 | Show improvement delta (e.g., 12% → 87% human) | P1 |

> **Note:** Do not market "guaranteed bypass." Frame as "detection risk reduction" with transparent benchmarks.

### 7.4 User Account & Auth

| ID | Requirement | Priority |
|---|---|---|
| FR-030 | Sign up / login via email + password | P0 |
| FR-031 | Google OAuth | P0 |
| FR-032 | Email verification | P0 |
| FR-033 | Password reset flow | P0 |
| FR-034 | Profile: name, default mode, timezone | P2 |

### 7.5 Usage & Limits

| ID | Requirement | Priority |
|---|---|---|
| FR-040 | Track words processed per user per billing period | P0 |
| FR-041 | Enforce per-request max words by plan | P0 |
| FR-042 | Enforce monthly word quota by plan | P0 |
| FR-043 | Show remaining words in UI header | P0 |
| FR-044 | Soft block with upgrade CTA when quota exceeded | P0 |
| FR-045 | History of last 50 humanizations (paid plans) | P1 |

### 7.6 Billing & Subscriptions

| ID | Requirement | Priority |
|---|---|---|
| FR-050 | Stripe Checkout for subscriptions | P0 |
| FR-051 | Monthly and annual billing (annual discount) | P0 |
| FR-052 | Customer portal (manage card, cancel, invoices) | P0 |
| FR-053 | One-time credit packs for API (non-expiring) | P1 |
| FR-054 | 7-day money-back guarantee workflow | P2 |

### 7.7 Developer API

| ID | Requirement | Priority |
|---|---|---|
| FR-060 | `POST /api/v1/humanize` — main endpoint | P0 |
| FR-061 | `GET /api/v1/account` — credits, tier, rate limits | P0 |
| FR-062 | API key generation, rotation, revocation in dashboard | P0 |
| FR-063 | Rate limits by tier (req/s) | P0 |
| FR-064 | Idempotency key support for retries | P2 |
| FR-065 | Webhook on job complete (async mode) | P2 |

### 7.8 Admin

| ID | Requirement | Priority |
|---|---|---|
| FR-070 | View users, plans, usage stats | P1 |
| FR-071 | Suspend abusive accounts | P1 |
| FR-072 | Feature flags for modes/engine versions | P2 |

---

## 8. User Flows

### 8.1 First-Time User (Web)

```
Landing → Try Demo (no auth) → See result + detection score
       → Sign up (500 free words) → Paste text → Select mode
       → Humanize → Copy / Download → Upgrade prompt at limit
```

### 8.2 Returning User

```
Login → Dashboard → New Humanization → Select mode → Submit
     → View diff + scores → Save to history → Copy/Download
```

### 8.3 API Integration

```
Developer signup → Generate API key → POST /humanize
              → Receive JSON { text, credits_used, credits_remaining }
              → Monitor usage in dashboard
```

---

## 9. Pricing Model

### 9.1 Subscription Tiers (Web App)

| Plan | Price (Monthly) | Price (Annual) | Words/Month | Max Words/Request | Features |
|---|---|---|---|---|---|
| **Free** | $0 | $0 | 500 (one-time trial: 500) | 100 | Standard mode, basic detection score |
| **Starter** | $9.99 | $69.99/yr (~$5.83/mo) | 20,000 | 500 | All modes, history (30 days) |
| **Pro** | $19.99 | $129.99/yr (~$10.83/mo) | 200,000 | 1,000 | Custom mode, advanced detection, priority queue |
| **Ultra** | $29.99 | $194.50/yr (~$16.21/mo) | 1,000,000 | 2,000 | Batch upload, API access included |

### 9.2 API Credit Packs (Pay-as-you-go)

| Pack | Price | Credits | Cost/Credit |
|---|---|---|---|
| Starter | $4.99 | 25,000 words | $0.0002 |
| Growth | $14.99 | 100,000 words | $0.00015 |
| Scale | $39.99 | 500,000 words | $0.00008 |
| Enterprise | Custom | Custom | Negotiated |

- **1 credit = 1 word processed**
- Credits never expire
- 500 free credits on first API key

### 9.3 API Rate Limits

| Tier | Lifetime Credits Used | Rate Limit | Max API Keys |
|---|---|---|---|
| Explorer | 0 | 1 req/s | 1 |
| Builder | 50,000 | 5 req/s | 3 |
| Scale | 200,000 | 15 req/s | 10 |
| Enterprise | 1,000,000 | 30 req/s | 25 |

---

## 10. Technical Architecture

### 10.1 High-Level Stack (Recommended)

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
│  Next.js 15 (App Router) + Tailwind + shadcn/ui             │
│  React Query | Zustand | TipTap (editor) | diff viewer      │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTPS
┌──────────────────────────▼──────────────────────────────────┐
│                      API GATEWAY / BFF                       │
│  Next.js API Routes OR NestJS/Fastify                       │
│  Auth middleware | Rate limiting | Request validation       │
└──────────┬─────────────────────────────┬────────────────────┘
           │                             │
┌──────────▼──────────┐       ┌──────────▼──────────────────┐
│   CORE SERVICES     │       │   SUPPORT SERVICES            │
│  Humanize Service   │       │  Auth (Clerk/NextAuth)        │
│  File Parser Svc    │       │  Billing (Stripe)             │
│  Detection Svc      │       │  Email (Resend)               │
│  Usage Meter Svc    │       │  Analytics (PostHog)          │
└──────────┬──────────┘       └───────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│                    AI / PROCESSING LAYER                     │
│  Primary: OpenAI GPT-4o / Claude 3.5 (mode-specific prompts)│
│  Queue: BullMQ + Redis (async jobs for long text)           │
│  Optional: Self-hosted fine-tuned model (cost optimization)  │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│                      DATA LAYER                              │
│  PostgreSQL (Supabase/Neon) — users, jobs, usage, billing   │
│  Redis — cache, rate limits, job queue                       │
│  S3/R2 — uploaded files (temp, 24h TTL)                      │
└─────────────────────────────────────────────────────────────┘
```

### 10.2 Humanization Pipeline

```
Input Text
    │
    ▼
[Validate] ── word count, profanity, injection check
    │
    ▼
[Pre-process] ── extract structure (headings, lists, citations)
    │
    ▼
[Chunk] ── split if > 1,500 words (overlap 100 words)
    │
    ▼
[LLM Humanize] ── mode-specific system prompt + few-shot examples
    │
    ▼
[Post-process] ── merge chunks, restore formatting, keyword check
    │
    ▼
[Quality Gate] ── min length ratio, meaning drift check (embedding similarity)
    │
    ▼
[Detection Scan] ── optional third-party or internal classifier
    │
    ▼
Output + Metadata (scores, credits used, latency)
```

### 10.3 Mode Prompt Strategy (Engineering)

Each mode maps to a **system prompt template** + **temperature/top_p** config:

| Mode | Temperature | Key Prompt Instruction |
|---|---|---|
| Academic | 0.4 | "Use formal academic register; preserve citations verbatim" |
| Informal | 0.8 | "Use contractions, conversational transitions" |
| Expand | 0.6 | "Add elaboration without changing core claims" |
| Shorten | 0.3 | "Reduce length 25–35%; keep all key facts" |

**Quality gate:** Reject output if embedding cosine similarity (input vs output) < 0.85; retry once with lower temperature.

### 10.4 Database Schema (Core Tables)

```sql
-- users (managed by auth provider; extend with profile)
users (
  id UUID PK,
  email TEXT UNIQUE,
  plan_id FK,
  words_used_this_period INT DEFAULT 0,
  period_start TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)

-- humanization_jobs
humanization_jobs (
  id UUID PK,
  user_id UUID FK,
  input_text TEXT,
  output_text TEXT,
  mode VARCHAR(32),
  input_word_count INT,
  output_word_count INT,
  detection_score_before FLOAT,
  detection_score_after FLOAT,
  status ENUM('pending','processing','completed','failed'),
  latency_ms INT,
  created_at TIMESTAMPTZ
)

-- api_keys
api_keys (
  id UUID PK,
  user_id UUID FK,
  key_hash TEXT,          -- SHA-256, never store plaintext
  name VARCHAR(64),
  last_used_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ
)

-- credit_transactions
credit_transactions (
  id UUID PK,
  user_id UUID FK,
  amount INT,             -- negative = usage, positive = purchase
  source ENUM('subscription','purchase','bonus','usage'),
  reference_id TEXT,
  created_at TIMESTAMPTZ
)

-- subscriptions (synced from Stripe webhooks)
subscriptions (
  id UUID PK,
  user_id UUID FK,
  stripe_subscription_id TEXT,
  plan_id FK,
  status TEXT,
  current_period_end TIMESTAMPTZ
)
```

### 10.5 API Specification

#### `POST /api/v1/humanize`

**Request:**
```json
{
  "text": "AI-generated content here...",
  "mode": "academic",
  "custom_instructions": "Keep all statistics unchanged",
  "detect": true,
  "model": "fast"
}
```

**Response (200):**
```json
{
  "humanized_text": "...",
  "input_word_count": 342,
  "output_word_count": 358,
  "credits_used": 342,
  "credits_remaining": 24158,
  "detection": {
    "before": { "human_score": 0.14, "detector": "internal-v1" },
    "after": { "human_score": 0.89, "detector": "internal-v1" }
  },
  "latency_ms": 2340,
  "job_id": "uuid"
}
```

**Errors:**
| Code | Meaning |
|---|---|
| 400 | Invalid input, text too long |
| 401 | Invalid/missing API key |
| 402 | Insufficient credits |
| 429 | Rate limit exceeded |
| 503 | Processing timeout |

#### `GET /api/v1/account`

```json
{
  "credits_remaining": 24158,
  "credits_used_total": 58342,
  "tier": "builder",
  "rate_limit_per_second": 5,
  "plan": "pro"
}
```

---

## 11. UI/UX Requirements

### 11.1 Key Screens

| Screen | Purpose |
|---|---|
| **Landing** | Hero, demo CTA, social proof, pricing, FAQ |
| **Editor** | Split-pane: input left, output right (like humanizeai.pro) |
| **Mode Selector** | Pill/chip UI for modes; tooltip explaining each |
| **Results Panel** | Word counts, detection scores, copy/download buttons |
| **Dashboard** | Usage meter, recent history, upgrade card |
| **Billing** | Plan comparison, Stripe portal link |
| **API Docs** | Interactive Swagger/Redoc, code snippets (curl, JS, Python) |
| **Settings** | Profile, API keys, default mode |

### 11.2 Editor UX (Inspired by Reference Site)

```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]  Humanizer    [Words: 234/500]  [Upgrade]  [Avatar] │
├──────────────────────────┬──────────────────────────────────┤
│  INPUT                   │  OUTPUT                          │
│  ┌────────────────────┐  │  ┌────────────────────────────┐  │
│  │ Paste or upload    │  │  │ Humanized text appears...  │  │
│  │                    │  │  │                            │  │
│  └────────────────────┘  │  └────────────────────────────┘  │
│  [Upload] 0 words        │  [Copy] [Download] 0 words       │
├──────────────────────────┴──────────────────────────────────┤
│  Modes: [Standard] [Academic] [Simple] [Flowing] ...       │
│  [ ] Scan AI detection    [Humanize AI →]                   │
├─────────────────────────────────────────────────────────────┤
│  Detection: Before 12% human → After 87% human  (+75%)     │
└─────────────────────────────────────────────────────────────┘
```

### 11.3 UX Principles

1. **Zero friction demo:** 1-click sample text before signup
2. **Progressive disclosure:** Advanced options (custom mode, keywords) behind "Advanced"
3. **Instant feedback:** Loading skeleton, streaming output (Phase 2)
4. **Mobile-first:** Stack panes vertically on < 768px
5. **Accessibility:** WCAG 2.1 AA, keyboard nav, screen reader labels

---

## 12. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | P95 latency < 5s for 500 words (fast mode) |
| **Scalability** | Handle 100 concurrent humanizations; horizontal worker scaling |
| **Availability** | 99.5% uptime; graceful degradation if LLM provider down |
| **Security** | HTTPS only, API keys hashed, OWASP Top 10 mitigations |
| **Privacy** | Input/output deleted after 30 days (free) / 90 days (paid) unless saved |
| **Compliance** | GDPR-ready: export/delete account; cookie consent |
| **Observability** | Structured logs, Sentry errors, Datadog/PostHog metrics |
| **Cost control** | Per-user LLM spend caps; alert if COGS > 40% revenue |

---

## 13. Security & Abuse Prevention

| Control | Implementation |
|---|---|
| Rate limiting | Redis token bucket per IP + per user/API key |
| CAPTCHA | hCaptcha on free tier anonymous/demo usage |
| Content moderation | OpenAI Moderation API on input/output |
| Prompt injection | Sanitize custom_instructions; system prompt isolation |
| File upload | Max 5MB; virus scan; parse in sandboxed worker |
| API key storage | SHA-256 hash; show key once on creation |
| DDoS | Cloudflare in front; WAF rules |

---

## 14. Monetization & Unit Economics

### 14.1 Estimated COGS per 1,000 Words

| Cost Item | Estimate |
|---|---|
| LLM inference (GPT-4o-mini) | $0.003 – $0.008 |
| Detection API | $0.001 – $0.002 |
| Infrastructure (amortized) | $0.001 |
| **Total COGS** | **~$0.005 – $0.011 / 1K words** |

### 14.2 Gross Margin Target

- Starter plan ($9.99 / 20K words): ~$0.0005/word revenue → **~80% gross margin**
- API at $0.00015/credit: tighter margin; upsell premium model at 2× credits

---

## 15. Success Metrics (KPIs)

| Metric | Definition | Target (Month 3) |
|---|---|---|
| **Activation** | User completes first humanization | 60% of signups |
| **D7 Retention** | Return within 7 days | 25% |
| **Conversion** | Free → paid | 4% |
| **NPS** | User satisfaction survey | > 40 |
| **Humanization success rate** | Jobs completed / submitted | > 98% |
| **Avg detection improvement** | Δ human score | > +50 pts |
| **API error rate** | 5xx / total requests | < 0.5% |
| **Churn (monthly)** | Cancelled / active subs | < 8% |

---

## 16. Development Roadmap

### Phase 0 — Foundation (Week 1–2)
- [ ] Repo setup: Next.js, PostgreSQL, Redis, Stripe sandbox
- [ ] Auth (Clerk or NextAuth)
- [ ] Basic landing page + editor shell
- [ ] LLM humanization v0 (Standard mode only)

### Phase 1 — MVP (Week 3–5)
- [ ] All 8 modes + prompt templates
- [ ] File upload parser
- [ ] Usage metering + plan enforcement
- [ ] Stripe subscriptions
- [ ] User dashboard + history

### Phase 2 — API & Trust (Week 6–7)
- [ ] REST API + API key management
- [ ] AI detection score integration
- [ ] Side-by-side diff view
- [ ] Admin panel v1

### Phase 3 — Launch (Week 8)
- [ ] QA, load testing, security review
- [ ] SEO pages (blog, comparisons)
- [ ] Product Hunt / launch
- [ ] Monitor KPIs, iterate prompts

### Phase 4 — Growth (Month 3+)
- [ ] Chrome extension
- [ ] Multilingual support
- [ ] Batch processing
- [ ] Webhooks + async API

---

## 17. Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| LLM cost overrun | High | Chunking, caching common patterns, tier limits |
| Detector arms race | Medium | Don't guarantee bypass; show scores honestly |
| Academic misuse / plagiarism | High | ToS prohibiting cheating; institutional outreach |
| Provider outage (OpenAI) | High | Multi-provider fallback (Claude, Gemini) |
| Commoditization (free tools) | Medium | API, history, detection scores, brand voice |
| Legal (AI content regulation) | Medium | Legal review of ToS; age gate if needed |

---

## 18. Legal & Policy Requirements

- **Terms of Service:** Prohibit illegal use, academic dishonesty where applicable
- **Privacy Policy:** Data retention, no training on user content, subprocessors list
- **Acceptable Use Policy:** No hate speech, spam generation, malware
- **Refund Policy:** 7-day money-back on first subscription
- **Cookie Policy:** Analytics + consent banner (GDPR)

---

## 19. Open Questions

| # | Question | Owner | Decision Deadline |
|---|---|---|---|
| 1 | Build own detection model vs integrate GPTZero API? | Eng | Week 2 |
| 2 | Clerk vs NextAuth vs Supabase Auth? | Eng | Week 1 |
| 3 | Allow anonymous free usage (like competitor) or require signup? | Product | Week 1 |
| 4 | Self-host LLM for cost reduction at scale? | Eng | Month 3 |
| 5 | Support citation-preserving mode for academic users? | Product | Week 4 |

---

## 20. Appendix

### A. Reference Site Feature Inventory ([humanizeai.pro](https://www.humanizeai.pro/))

**Observed UI elements:**
- Dual-pane editor (paste input / output)
- Mode pills: Free, Standard, Academic, Simple, Flowing, Informal, Formal, Expand, Shorten, Custom
- File upload: .txt, .docx, .pdf, .md
- Word counters on both panes
- "Try a sample" CTA
- Captcha before processing (free tier)
- Marketing claims: bypass Originality.ai, GPTZero, Turnitin
- Multilingual, no registration (web), unlimited free usage
- SEO-focused landing copy with FAQ

**About page notes:**
- Described as paid service with free trial; registration required for full use
- Core mechanism: synonym replacement + sentence structure changes

### B. Suggested Tech Dependencies

```json
{
  "frontend": ["next@15", "react@19", "tailwindcss", "@tanstack/react-query", "shadcn/ui"],
  "backend": ["@nestjs/core OR next/api", "bullmq", "ioredis", "zod"],
  "database": ["drizzle-orm", "postgres", "@neondatabase/serverless"],
  "auth": ["@clerk/nextjs OR next-auth"],
  "billing": ["stripe"],
  "ai": ["openai", "@anthropic-ai/sdk"],
  "files": ["mammoth", "pdf-parse", "marked"],
  "infra": ["vercel", "upstash-redis", "cloudflare-r2"]
}
```

### C. Sample LLM System Prompt (Academic Mode)

```
You are an expert editor specializing in academic writing. Rewrite the user's 
AI-generated text to sound naturally human-written while:

1. Preserving ALL factual claims, statistics, and citations exactly
2. Using formal academic register appropriate for university-level work
3. Varying sentence length and structure (mix short and long sentences)
4. Avoiding AI clichés: "delve", "landscape", "it's important to note", "in conclusion"
5. Maintaining the original meaning with ≥95% semantic fidelity
6. NOT adding new facts or references

Return ONLY the rewritten text. Do not include explanations or markdown unless 
present in the original.
```

---

*End of PRD*
