# CCS RiskScore

A web app that scores CCS (Carbon Capture &amp; Storage) projects against peer-reviewed risk frameworks.

**Framework based on**:
- Mahjour et al. 2023 — *A Comprehensive Review of Operational R&amp;U in Carbon Storage* (Carbon Capture Science &amp; Technology)
- Mahjour et al. 2025 — *Groundwater Quality Baseline Assessment for CO₂ Injection: Barnett Zero CCS Project* (CLEAN — Soil, Air, Water)

---

## Setup (one-time, ~10 minutes)

### 1. Install Node.js

Already done on your machine from the interview copilot project. To verify, in a new terminal:

```
node --version
```

You should see `v20.x` or higher.

### 2. Install dependencies

In the terminal, navigate to this folder:

```
cd "C:\Users\mahjo\Desktop\ccs-riskscore"
```

(Or wherever you put the folder. Don't put it inside OneDrive.)

Then install:

```
npm install
```

This takes 2-3 minutes.

### 3. Add your Anthropic API key

Copy the template:

```
copy ".env.example" ".env.local"
```

Open and edit:

```
notepad .env.local
```

Replace `sk-ant-...` with your real Anthropic API key (the same one you used for the interview copilot is fine).

Save and close.

### 4. Run it

```
npm run dev
```

Open your browser to:

```
http://localhost:3000
```

The app should load. Fill in answers, hit "Generate Risk Score," and Claude will score the project against your published framework.

---

## What you have

- **`app/page.tsx`** — the questionnaire and result display
- **`app/api/score/route.ts`** — the API that calls Claude with the user's answers
- **`lib/framework.ts`** — your published research framework, structured as 20 questions across 5 categories

## Editing the framework

Open `lib/framework.ts` to add, remove, or reword questions. Each question maps to a specific risk category from your published Table 5. The category weights at the top of that file come directly from your 2023 paper.

## Cost per assessment

Each score generation uses ~$0.05-0.15 of Claude API credits. You can charge $99-499/month once you add Stripe (next phase).

## Next steps (after MVP works)

1. **Polish the UI** — better typography, charts, branded PDF export
2. **Add user accounts** — Supabase auth (free tier)
3. **Add Stripe payments** — subscription tiers
4. **Add saved assessments** — users can come back to projects
5. **Deploy to Vercel** — free hosting, real URL

We'll do these one at a time after you test the MVP.
