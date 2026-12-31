import React, { useState } from "react";
import { Copy, Check, Save } from "lucide-react";
import type { FactoryState } from "../types";
import { updateSkill } from "../api";
import { BotAvatar } from "./BotAvatar";

interface Props {
  state: FactoryState;
  initialSkill?: string;
  onToast: (msg: string) => void;
  onRefresh: () => void;
}

const SETUP_PROMPTS = [
  {
    step: "1. Decide",
    bot: "Researcher",
    accent: "border-l-violet-500",
    subtitle: "Three short files your agents check before every choice",
    prompt:
      "Interview me until you can write three one-page skills: design-principles (tradeoffs, defaults, things that must never happen), project-goals (priorities and how we measure each one), empirical-research (how to test an idea before we build it). Ask, don't guess.",
  },
  {
    step: "2. Enforce",
    bot: "Research",
    accent: "border-l-sky-500",
    subtitle: "If a machine can check a rule, take it out of the prompt",
    prompt:
      "Read every rule in our agent files. If a type, a lint rule or a test can enforce it, write that check and delete the text. Then plant 5 bugs on purpose and show me which checks catch them.",
  },
  {
    step: "3. Split",
    bot: "Executor",
    accent: "border-l-orange-500",
    subtitle: "The agent that wrote the code never reviews it",
    prompt:
      "Give this task to 2 builders who can't see each other's work. Then give both results to 2 reviewers on different models, without names. Block only on a bug you can reproduce. 2 rounds max.",
  },
  {
    step: "4. Land",
    bot: "Lander",
    accent: "border-l-pink-500",
    subtitle: "One bot writes to main. Everyone else waits in line",
    prompt:
      "You are Lander, the only writer to main. Take 3 changes or fewer at a time and test that exact commit on Linux, macOS and Windows. If it fails, bisect, send the broken one back and land the rest.",
  },
  {
    step: "5. Improve",
    bot: "Engineering Manager",
    accent: "border-l-emerald-500",
    subtitle: "Every new rule has to prove it helps",
    prompt:
      "Turn today's biggest annoyance into one skill edit. Run the old and new version on the same tasks without telling the agents or the judge which is which. Keep the edit only if it wins.",
  },
];

export const SkillsView: React.FC<Props> = ({ state, initialSkill, onToast, onRefresh }) => {
  const [selected, setSelected] = useState<string>(
    initialSkill || state.skills[0]?.name || "design-principles"
  );
  const current = state.skills.find((s) => s.name === selected) ?? state.skills[0];
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const text = current ? drafts[current.name] ?? current.text : "";

  const handleSave = async () => {
    if (!current) return;
    setSaving(true);
    try {
      await updateSkill(current.name, text);
      onToast(`Saved /${current.name} — run \`sluice eval skill ${current.name}\` to prove lift`);
      onRefresh();
    } catch (err) {
      onToast(`Save failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (step: string, prompt: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopied(step);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-8">
      {/* Skills & Autonomy Studio */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Skills & earned autonomy
            </h1>
            <p className="text-sm text-slate-500">
              Only judgment lives in prose (max 450 words). Every edit must win a blinded A/B eval.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {state.skills.map((sk) => (
              <button
                key={sk.name}
                type="button"
                onClick={() => setSelected(sk.name)}
                className={`rounded-xl px-3 py-1.5 font-mono text-xs transition ${
                  current?.name === sk.name
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                /{sk.name}
              </button>
            ))}
          </div>
        </div>

        {current && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-slate-700">
                  {current.words} / {current.max_words} words
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-slate-700">
                  {current.rule_count} rules · {current.case_count} eval cases
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono ${
                    current.status === "ship"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  receipt: {current.status}
                </span>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save edit"}
              </button>
            </div>

            <textarea
              value={text}
              onChange={(e) => setDrafts((prev) => ({ ...prev, [current.name]: e.target.value }))}
              rows={9}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 font-mono text-xs leading-relaxed text-slate-800 outline-none focus:border-slate-400"
            />

            {current.autonomy && current.autonomy.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Earned autonomy by area (80% lower-bound floor)
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {current.autonomy.map((a) => (
                    <div
                      key={a.area}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-semibold text-slate-800">{a.area}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${
                            a.decide
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {a.decide ? "decide alone" : "ask me"}
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${
                            a.decide ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${Math.min(100, a.bound_pct)}%` }}
                        />
                      </div>
                      <div className="mt-1.5 text-[11px] text-slate-500">
                        agreed {a.agreed}/{a.total} · lower bound {a.bound_pct}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5 Setup Prompts (Slide 4: setup.md) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">setup.md — 5 prompts for any coding agent</h2>
            <p className="text-xs text-slate-500">
              Bootstrap any repository into a deterministic software factory.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {SETUP_PROMPTS.map((item) => (
            <div key={item.step} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <BotAvatar name={item.bot} size="sm" />
                  <div>
                    <div className="text-sm font-semibold text-slate-900">{item.step}</div>
                    <div className="text-xs text-slate-500">{item.subtitle}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(item.step, item.prompt)}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-200"
                >
                  {copied === item.step ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
              <div
                className={`rounded-xl border border-slate-200/80 border-l-4 ${item.accent} bg-slate-50/70 p-3.5 font-mono text-xs leading-relaxed text-slate-700`}
              >
                {item.prompt}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
