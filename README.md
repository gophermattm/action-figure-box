# ACTION FIGURE BOX

> Turn your face into a photoreal action figure blister pack. As seen on TikTok.

---

## Quick Start

```bash
git clone <repo>
cd action-figure-box
npm install
cp .env.example .env.local
# fill in your keys (see Environment Variables below)
npm run dev
# → http://localhost:3000
```

---

## Architecture

```
Browser → POST /api/generate → FAL.ai Flux / OpenAI
                             ↓
                        Storage (S3/local)
                             ↓
              GET /api/status/[jobId] (polling)
                             ↓
              POST /api/checkout → Stripe
                             ↓
              POST /api/webhook → mark paid → presign HD URL
```

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Required | Description |
|---|---|---|
| `FAL_KEY` | Yes (or OpenAI) | fal.ai API key — [fal.ai](https://fal.ai) |
| `OPENAI_API_KEY` | Strongly recommended | GPT-4o for realism judge + DALL-E 3 fallback |
| `STRIPE_SECRET_KEY` | Yes | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Yes | From `stripe listen` or dashboard |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Yes | Stripe publishable key |
| `STORAGE_BUCKET` | Yes (prod) | S3/R2 bucket name |
| `STORAGE_REGION` | Yes (prod) | e.g. `us-east-1` |
| `STORAGE_ENDPOINT` | R2 only | `https://<id>.r2.cloudflarestorage.com` |
| `AWS_ACCESS_KEY_ID` | Yes (prod) | S3/R2 access key |
| `AWS_SECRET_ACCESS_KEY` | Yes (prod) | S3/R2 secret |
| `STORAGE_PUBLIC_BASE_URL` | Yes (prod) | CDN base URL |
| `UPSTASH_REDIS_REST_URL` | Yes (prod) | Upstash Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | Yes (prod) | Upstash Redis token |
| `USE_LOCAL_STORAGE` | Dev | `true` → save files to `public/generated/` |
| `USE_LOCAL_KV` | Dev | `true` → use in-memory job store |
| `RESEND_API_KEY` | Optional | For HD delivery emails |
| `NEXT_PUBLIC_APP_URL` | Yes | Your deployment URL |
| `NEXT_PUBLIC_PRICE_CENTS` | Optional | Price in cents (default: `699`) |

---

## Step 1: Run the Realism Bakeoff

The bakeoff detects your available image providers, generates test images with
3 candidate models/prompt variants, scores each using a GPT-4o vision judge,
and writes the winner to `config/imageModel.ts`.

```bash
# With fal.ai (recommended — 3 Flux variants)
FAL_KEY=your_key OPENAI_API_KEY=your_key npm run bakeoff

# With only OpenAI (3 prompt variants on gpt-image-1 / dall-e-3)
OPENAI_API_KEY=your_key npm run bakeoff

# Dry run (just list candidates, no generation)
npm run bakeoff -- --dry-run

# Use a custom sample image
npm run bakeoff -- --image /path/to/selfie.jpg
```

### What the bakeoff does

| Step | Description |
|---|---|
| 1 | Detect providers from env vars |
| 2 | Build 3 candidates (A=ultra, B=fast, C=balanced) |
| 3 | Generate 2 images per candidate (6 total) |
| 4 | Score each via GPT-4o with 6-axis rubric (max 60) |
| 5 | Reject if total < 42 (70%) |
| 6 | Pick highest-average-scoring candidate |
| 7 | Write winner to `config/imageModel.ts` |
| 8 | Save full report to `.bakeoff-report.json` |

### Rubric (0-10 each)

| Axis | What it measures |
|---|---|
| Photorealism | Could it fool a photographer? |
| Packaging Authenticity | Does it look like a real retail product? |
| Typography Realism | Is text legible and correctly spaced? |
| Reflection Realism | Are plastic blister reflections physically correct? |
| Retail Shelf Believability | Would this fool a shopper at Target? |
| Absence of AI Artifacts | No extra limbs, no melted faces, no nonsense |

---

## Step 2: shadcn/ui Setup

```bash
npx shadcn@latest init
# Choose: Dark theme, CSS variables: yes

# Add components used by the app:
npx shadcn@latest add button card badge drawer input progress sheet skeleton accordion dialog
```

---

## Step 3: Local Dev

```bash
npm run dev
# → http://localhost:3000

# Test Stripe webhooks locally:
stripe listen --forward-to localhost:3000/api/webhook
```

With `USE_LOCAL_STORAGE=true`, generated images are saved to `public/generated/`.
With `USE_LOCAL_KV=true`, job state is stored in memory (resets on server restart).

---

## Step 4: Deploy to Vercel

```bash
vercel
```

Set environment variables in Vercel dashboard → Settings → Environment Variables.

**Important Vercel settings:**
- Node.js version: 20.x
- Function timeout: 120s (Pro plan) — needed for image generation
- Add Vercel KV storage from the Storage tab

```bash
# After Vercel KV is provisioned, pull the env vars:
vercel env pull .env.local
```

Then set `USE_LOCAL_STORAGE=false` and `USE_LOCAL_KV=false` in production.

---

## Step 5: Stripe Setup

1. Create a product in Stripe dashboard (or let the app create price_data inline)
2. Set webhook endpoint: `https://your-domain.com/api/webhook`
3. Subscribe to: `checkout.session.completed`
4. Copy webhook signing secret → `STRIPE_WEBHOOK_SECRET`

---

## Image Model Notes

### FAL.ai (Recommended)

| Model | Speed | Quality | Use case |
|---|---|---|---|
| `fal-ai/flux-pro/v1.1-ultra` | ~20s | ★★★★★ | Primary (bakeoff winner likely) |
| `fal-ai/flux/schnell` | ~4s | ★★★☆☆ | Fast preview / low-cost |
| `fal-ai/flux/dev` | ~15s | ★★★★☆ | Balanced fallback |

Note: `flux-pro/v1.1-ultra` supports `image_url` for face reference conditioning.
The reference selfie is passed with `image_prompt_strength: 0.3` — this biases the
face without dominating the packaging layout.

### OpenAI DALL-E 3 / gpt-image-1

Used as fallback when `FAL_KEY` is not set. Prompt is trimmed to 4000 chars.
DALL-E 3 has strong built-in prompt rewriting — the packaging prompt is designed
to survive this. `gpt-image-1` (if you have access) is strongly preferred.

---

## Diagnostics Panel

Open `http://localhost:3000/?debug=1` to see:
- Active model configuration
- Last bakeoff report + scores
- One-click "Run Bakeoff Now" button
- Current job ID

---

## Prompt Engineering Notes

The packaging prompt (`prompts/base-packaging.ts`) is designed to:

1. **Establish the photography context first** — camera model, lighting rig,
   backdrop, lens settings. This forces the model into "product photography mode."

2. **Be exhaustive about packaging elements** — barcode, legal text, age badge,
   choking hazard warning, foil badge, SKU. Real packaging has these details;
   their presence trains the model into believing this is real.

3. **Specify the blister physics** — wall thickness, heat-seal bead, highlight
   position, manufacturing scratches. These micro-details are what separate a
   convincing result from a generic one.

4. **End with hard requirements** — "Must be 100% photoreal. Zero illustration.
   Zero painterly brushwork. Must pass for an actual retail product photograph."
   The model treats this as a final constraint.

Variant A (ultra) runs to ~2000 tokens and is used with the highest-quality model.
Variants B and C are progressively shorter for faster models with prompt-length limits.

---

## File Structure (key files)

```
config/imageModel.ts    ← bakeoff writes winner here
config/roles.ts         ← 7 roles with accessories + taglines
prompts/
  base-packaging.ts     ← 3 prompt variants (A/B/C)
  role-extensions.ts    ← buildPrompt() + judge prompts
  negative-constraints.ts
lib/
  image-gen.ts          ← fal + openai provider abstraction
  bakeoff.ts            ← candidate generation + scoring
  storage.ts            ← S3/R2 + local stub
  kv.ts                 ← Upstash Redis + local stub
  watermark.ts          ← Sharp watermarking
app/api/
  generate/route.ts     ← main pipeline
  status/[jobId]/       ← polling
  checkout/             ← Stripe
  webhook/              ← Stripe callback
  bakeoff/              ← admin diagnostics (?debug=1)
components/
  funnel-client.tsx     ← main interactive shell (all state)
  upload-zone.tsx
  role-chips.tsx
  preview-card.tsx
  ...
tools/
  run-bakeoff.ts        ← CLI bakeoff runner
```

---

## Performance Budget

| Metric | Target | Notes |
|---|---|---|
| FCP | < 1.5s | Static hero, no blocking JS |
| TTI | < 2.5s | Framer Motion lazy-loaded |
| Generation time | 15–45s | Depends on model |
| Image compression | < 500ms | Browser-side via browser-image-compression |
| Watermark add | < 300ms | Server-side Sharp |
| Stripe redirect | < 1s | — |

---

## License

MIT — see LICENSE file.

---

*Built with Next.js 14, Tailwind CSS, shadcn/ui, Framer Motion, FAL.ai, Stripe, Sharp.*
