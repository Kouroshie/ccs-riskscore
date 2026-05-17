'use client';

import { useState } from 'react';
import { QUESTIONS, CATEGORY_LABELS, RiskCategory } from '@/lib/framework';

type Answers = Record<string, string>;

interface Result {
  overall_score: number;
  overall_label: string;
  categories: Record<
    RiskCategory,
    { score: number; justification: string }
  >;
  recommendations: { priority: string; category: string; action: string; rationale: string }[];
  summary: string;
}

const CATEGORIES: RiskCategory[] = [
  'site_characterization',
  'operational',
  'financial',
  'political',
  'social',
];

function scoreColor(score: number): string {
  if (score <= 1.5) return 'text-emerald-600';
  if (score <= 2.5) return 'text-lime-600';
  if (score <= 3.5) return 'text-yellow-600';
  if (score <= 4.5) return 'text-orange-600';
  return 'text-red-600';
}

function scoreBg(score: number): string {
  if (score <= 1.5) return 'bg-emerald-50 border-emerald-200';
  if (score <= 2.5) return 'bg-lime-50 border-lime-200';
  if (score <= 3.5) return 'bg-yellow-50 border-yellow-200';
  if (score <= 4.5) return 'bg-orange-50 border-orange-200';
  return 'bg-red-50 border-red-200';
}

export default function Home() {
  const [projectName, setProjectName] = useState('');
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  function update(id: string, value: string) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  async function submit() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName, answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const answered = Object.values(answers).filter((v) => v && v.toString().trim()).length;
  const total = QUESTIONS.length;

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">CCS RiskScore</h1>
        <p className="text-slate-600 mt-1">
          Peer-reviewed risk assessment for Carbon Capture &amp; Storage projects.
          Based on <em>Mahjour et al. 2023</em> (CCS R&amp;U review) and{' '}
          <em>Mahjour et al. 2025</em> (Barnett Zero monitoring framework).
        </p>
      </header>

      {!result && (
        <>
          <div className="bg-white border border-slate-200 rounded-lg p-6 mb-6 shadow-sm">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Project name
            </label>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., Permian Basin CCS Hub Phase 1"
              className="w-full border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {CATEGORIES.map((cat) => {
            const qs = QUESTIONS.filter((q) => q.category === cat);
            return (
              <section key={cat} className="mb-8">
                <h2 className="text-xl font-semibold text-slate-800 mb-3">
                  {CATEGORY_LABELS[cat]}
                </h2>
                <div className="space-y-4">
                  {qs.map((q) => (
                    <div
                      key={q.id}
                      className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm"
                    >
                      <div className="text-sm text-slate-500 mb-1">{q.subcategory}</div>
                      <label className="block font-medium text-slate-900 mb-2">
                        {q.prompt}
                      </label>
                      <p className="text-xs text-slate-500 mb-3">{q.help}</p>

                      {q.type === 'scale_1_to_5' && (
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button
                              key={n}
                              type="button"
                              onClick={() => update(q.id, String(n))}
                              className={`flex-1 py-2 rounded-md border text-sm transition ${
                                answers[q.id] === String(n)
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {n}
                              <div className="text-xs opacity-70">
                                {n === 1 && 'strong'}
                                {n === 3 && 'mixed'}
                                {n === 5 && 'weak'}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === 'yes_no' && (
                        <div className="flex gap-2">
                          {['Yes', 'No', 'Unsure'].map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => update(q.id, opt)}
                              className={`flex-1 py-2 rounded-md border text-sm transition ${
                                answers[q.id] === opt
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {q.type === 'text' && (
                        <textarea
                          value={answers[q.id] || ''}
                          onChange={(e) => update(q.id, e.target.value)}
                          rows={2}
                          placeholder="Brief description..."
                          className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          })}

          <div className="sticky bottom-4 bg-white border border-slate-200 rounded-lg p-4 shadow-lg flex items-center justify-between">
            <div className="text-sm text-slate-600">
              {answered} of {total} answered
            </div>
            <button
              onClick={submit}
              disabled={loading || answered < 5}
              className="bg-emerald-600 text-white px-6 py-2 rounded-md font-medium hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
            >
              {loading ? 'Scoring…' : 'Generate Risk Score'}
            </button>
          </div>

          {error && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-md p-3 text-sm">
              ⚠ {error}
            </div>
          )}
        </>
      )}

      {result && (
        <div>
          <div
            className={`border rounded-lg p-6 mb-6 ${scoreBg(result.overall_score)}`}
          >
            <div className="text-sm text-slate-600 mb-1">Overall Risk Score</div>
            <div className={`text-5xl font-bold ${scoreColor(result.overall_score)}`}>
              {result.overall_score.toFixed(1)} / 5.0
            </div>
            <div className="text-lg font-semibold mt-1">{result.overall_label}</div>
            <p className="text-slate-700 mt-3">{result.summary}</p>
          </div>

          <h2 className="text-xl font-semibold mb-3">Category Scores</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {CATEGORIES.map((cat) => {
              const c = result.categories[cat];
              if (!c) return null;
              return (
                <div
                  key={cat}
                  className={`border rounded-lg p-4 ${scoreBg(c.score)}`}
                >
                  <div className="flex items-baseline justify-between mb-2">
                    <div className="font-semibold">{CATEGORY_LABELS[cat]}</div>
                    <div className={`text-2xl font-bold ${scoreColor(c.score)}`}>
                      {c.score}/5
                    </div>
                  </div>
                  <p className="text-sm text-slate-700">{c.justification}</p>
                </div>
              );
            })}
          </div>

          <h2 className="text-xl font-semibold mb-3">Recommendations</h2>
          <div className="space-y-3 mb-8">
            {result.recommendations.map((r, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm"
              >
                <div className="flex items-baseline gap-2 mb-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded font-medium ${
                      r.priority === 'High'
                        ? 'bg-red-100 text-red-700'
                        : r.priority === 'Medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {r.priority}
                  </span>
                  <span className="text-xs text-slate-500">
                    {CATEGORY_LABELS[r.category as RiskCategory] || r.category}
                  </span>
                </div>
                <div className="font-medium text-slate-900 mb-1">{r.action}</div>
                <div className="text-sm text-slate-600">{r.rationale}</div>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => {
                setResult(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-white border border-slate-300 px-4 py-2 rounded-md hover:bg-slate-50"
            >
              ← Edit answers
            </button>
            <button
              onClick={() => {
                setResult(null);
                setAnswers({});
                setProjectName('');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="bg-white border border-slate-300 px-4 py-2 rounded-md hover:bg-slate-50"
            >
              New assessment
            </button>
            <button
              onClick={() => window.print()}
              className="bg-emerald-600 text-white px-4 py-2 rounded-md hover:bg-emerald-700"
            >
              Print / Save as PDF
            </button>
          </div>
        </div>
      )}

      <footer className="mt-16 pt-6 border-t border-slate-200 text-xs text-slate-500">
        <p>
          Framework based on: Mahjour, S.K. et al. (2023). "A Comprehensive Review of Operational
          Risk and Uncertainty in Carbon Storage." <em>Carbon Capture Science &amp; Technology</em>.
          And Mahjour, S.K. et al. (2025). "Groundwater Quality Baseline Assessment for CO₂
          Injection Operations: Barnett Zero CCS Project Case Study." <em>CLEAN — Soil, Air, Water</em>.
        </p>
        <p className="mt-2">
          This tool produces an indicative risk assessment, not a regulatory determination.
          Always consult qualified professionals and applicable regulators (EPA, state agencies)
          for permit decisions.
        </p>
      </footer>
    </main>
  );
}
