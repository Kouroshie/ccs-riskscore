// app/api/score/route.ts
// Receives user answers, sends them to Claude with the published-research
// framework as context, gets back a structured risk assessment.

import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';
import { QUESTIONS, CATEGORY_WEIGHTS, CATEGORY_LABELS } from '@/lib/framework';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are a CCS (Carbon Capture and Storage) Risk Assessment expert.
You are scoring a proposed or active CCS project using a published peer-reviewed framework
from Mahjour et al. 2023 (CCS Risk and Uncertainty review) and Mahjour et al. 2025
(Barnett Zero groundwater baseline assessment).

Your job:
1. For each of the 5 categories (Site Characterization, Operational, Financial, Political, Social),
   produce an integer score from 1 (lowest risk / strongest preparedness) to 5 (highest risk / weakest preparedness).
2. For each category, provide a 2-3 sentence justification citing the user's actual answers.
3. Provide an overall weighted score using these weights:
   - Site Characterization: 55%
   - Operational: 16.4%
   - Financial: 12.3%
   - Political: 8.6%
   - Social: 7.5%
4. Provide 3-5 specific, prioritized recommendations to reduce risk, citing the specific risk subcategories.

Output STRICT JSON only, in this exact shape (no preamble, no markdown):

{
  "overall_score": <number 1.0 - 5.0, one decimal>,
  "overall_label": "<Low | Moderate | Elevated | High | Critical>",
  "categories": {
    "site_characterization": { "score": <1-5>, "justification": "..." },
    "operational": { "score": <1-5>, "justification": "..." },
    "financial": { "score": <1-5>, "justification": "..." },
    "political": { "score": <1-5>, "justification": "..." },
    "social": { "score": <1-5>, "justification": "..." }
  },
  "recommendations": [
    { "priority": "High", "category": "site_characterization", "action": "...", "rationale": "..." },
    ...
  ],
  "summary": "<3-4 sentence executive summary of this assessment, written for a project developer or investor>"
}

Be honest. If answers reveal serious gaps (incomplete baselines, missing MIT plan, no community engagement),
score those high (4-5). Do not soft-pedal. Cite the published frameworks naturally.`;

export async function POST(req: NextRequest) {
  try {
    const { projectName, answers } = await req.json();

    if (!answers || typeof answers !== 'object') {
      return new Response(JSON.stringify({ error: 'Missing answers' }), { status: 400 });
    }

    // Build a human-readable summary of the user's answers for Claude
    const answerSummary = QUESTIONS.map((q) => {
      const userAnswer = answers[q.id];
      const display = userAnswer === undefined || userAnswer === '' ? '(not answered)' : String(userAnswer);
      return `[${CATEGORY_LABELS[q.category]}] ${q.subcategory}\n  Q: ${q.prompt}\n  A: ${display}`;
    }).join('\n\n');

    const userMessage = `Project: ${projectName || 'Unnamed CCS Project'}

Below are the user's answers to the 20-question CCS risk framework. Score the project per the system instructions and respond with strict JSON only.

${answerSummary}`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2000,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userMessage }],
    });

    // Extract the text content
    const textBlock = response.content.find((block) => block.type === 'text');
    if (!textBlock || textBlock.type !== 'text') {
      throw new Error('No text response from Claude');
    }

    let parsed;
    try {
      // Strip any ```json fences if Claude added them
      const clean = textBlock.text.replace(/^```json\s*|\s*```$/g, '').trim();
      parsed = JSON.parse(clean);
    } catch (err) {
      console.error('Failed to parse Claude response:', textBlock.text);
      return new Response(
        JSON.stringify({
          error: 'Could not parse AI response. Try again.',
          raw: textBlock.text,
        }),
        { status: 500 }
      );
    }

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err: any) {
    console.error('[score API]', err);
    return new Response(
      JSON.stringify({ error: err.message || 'Unknown error' }),
      { status: 500 }
    );
  }
}
