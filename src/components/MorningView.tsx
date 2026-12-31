import React, { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Eye, Sparkles } from "lucide-react";
import type { Decision, FactoryState } from "../types";
import { resolveDecision } from "../api";
import { BotAvatar } from "./BotAvatar";

interface Props {
  state: FactoryState;
  onToast: (msg: string) => void;
  onRefresh: () => void;
}

export const MorningView: React.FC<Props> = ({ state, onToast, onRefresh }) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [selectedChoice, setSelectedChoice] = useState<Record<string, number>>({});
  const [because, setBecause] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);

  const handleApprove = async (d: Decision) => {
    const choice = selectedChoice[d.id] ?? d.recommended ?? 1;
    setBusy(d.id);
    try {
      const res = await resolveDecision(d.id, choice, because[d.id] || "approved in control room");
      onToast(`Recorded decision -> ${res.saved}`);
      onRefresh();
    } catch (err) {
      onToast(`Failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(null);
    }
  };

  const { summary } = state;

  return (
    <div className="space-y-8">
      {/* Morning Briefing Header (Slide 2) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <BotAvatar name="Engineering Manager" size="lg" />
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Engineering Manager
              </h1>
              <p className="text-sm text-slate-500">
                Morning briefing for <span className="font-mono text-slate-700">{state.repo}</span>{" "}
                on <span className="font-mono text-slate-700">{state.branch}</span>{" "}
                <span className="font-mono text-xs text-slate-400">@{state.head}</span>
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {summary.gate_summary}
          </span>
        </div>

        <p className="mt-5 text-[15px] leading-relaxed text-slate-700">
          <strong className="font-semibold text-slate-900">{summary.landed} commits</strong> landed on{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">main</code> with{" "}
          <strong className="font-semibold text-slate-900">{summary.reverts} reverts</strong>.{" "}
          <strong className="font-semibold text-slate-900">{summary.bounced} broken changes</strong>{" "}
          were stopped before reaching main.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile label="Landed on main" value={String(summary.landed)} accent="text-emerald-600" />
          <StatTile label="Stopped before main" value={String(summary.bounced)} accent="text-pink-600" />
          <StatTile label="Repro hit rate (G8)" value={`${summary.repro_hit_rate}%`} accent="text-sky-600" />
          <StatTile label="Gate flakes caught" value={String(summary.flaky)} accent="text-amber-600" />
        </div>
      </section>

      {/* Decision Cards (Slide 3: "I need you for N decisions") */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            {state.decisions.length > 0
              ? `I need you for ${state.decisions.length} decision${state.decisions.length === 1 ? "" : "s"}:`
              : "No decisions waiting on you"}
          </h2>
          <span className="text-xs text-slate-500">
            Decide once — your answer is saved as an eval case in <code className="font-mono">evals/cases/</code>
          </span>
        </div>

        {state.decisions.length === 0 ? (
          <div className="flex items-center gap-3 rounded-2xl border border-dashed border-slate-200 bg-white/70 p-6 text-sm text-slate-500">
            <CheckCircle2 className="h-5 w-5 text-emerald-500" />
            Agents have everything they need from your three skill files.
          </div>
        ) : (
          <div className="space-y-3">
            {state.decisions.map((d) => {
              const isOpen = expanded === d.id;
              const currentChoice = selectedChoice[d.id] ?? d.recommended ?? 1;
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition hover:border-slate-300"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <BotAvatar name={d.bot || "Researcher"} size="md" />
                      <div>
                        <div className="font-medium text-slate-900">{d.title}</div>
                        <div className="text-sm text-slate-500">{d.summary}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpanded(isOpen ? null : d.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
                      >
                        {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        Look
                      </button>
                      <button
                        type="button"
                        disabled={busy === d.id}
                        onClick={() => handleApprove(d)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        {busy === d.id ? "Saving..." : "Approve"}
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 text-sm">
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-violet-50 px-2.5 py-0.5 font-mono text-violet-700">
                          /{d.skill}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-slate-600">
                          area: {d.area}
                        </span>
                      </div>
                      <p className="text-slate-700">{d.situation}</p>
                      {d.evidence && (
                        <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800">Measured evidence: </span>
                          {d.evidence}
                        </div>
                      )}
                      <div className="space-y-2">
                        {d.options.map((opt, idx) => {
                          const num = idx + 1;
                          const picked = currentChoice === num;
                          return (
                            <label
                              key={num}
                              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition ${
                                picked
                                  ? "border-slate-900 bg-slate-50"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`choice-${d.id}`}
                                checked={picked}
                                onChange={() =>
                                  setSelectedChoice((prev) => ({ ...prev, [d.id]: num }))
                                }
                                className="mt-0.5 accent-slate-900"
                              />
                              <span className="flex-1 text-slate-800">
                                {opt}
                                {d.recommended === num && (
                                  <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                                    <Sparkles className="h-3 w-3" /> recommended
                                  </span>
                                )}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        placeholder="Why? (optional — saved with the eval case)"
                        value={because[d.id] ?? ""}
                        onChange={(e) => setBecause((prev) => ({ ...prev, [d.id]: e.target.value }))}
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-slate-400"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Visual Pipeline: How an idea gets from you to main (Slide 3) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            How an idea gets from you to main
          </h2>
          <span className="text-xs text-slate-400">2-binary architecture · deterministic factory</span>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <PipelineBox
            step="1. Ready to Build"
            color="border-violet-200 bg-violet-50/40"
            items={[
              "Serves /project-goals",
              "Follows /design-principles",
              "Prototype proved it works",
              "“Done” is machine-checkable",
            ]}
          />
          <PipelineBox
            step="2. Blinded Builders"
            color="border-orange-200 bg-orange-50/40"
            badge={<BotAvatar name="Executor" size="sm" />}
            items={[
              "2 models build in isolation",
              "OS sandbox + no secrets",
              "Quick checks filter first",
              "Crashed runs blocked loudly",
            ]}
          />
          <PipelineBox
            step="3. Blinded Reviewers"
            color="border-sky-200 bg-sky-50/40"
            badge={<Eye className="h-4 w-4 text-sky-600" />}
            items={[
              "See X & Y with no names",
              "Only live repros block",
              "Checked against base too",
              "2 rounds max, then escalate",
            ]}
          />
          <PipelineBox
            step="4. Lander -> main"
            color="border-pink-200 bg-pink-50/40"
            badge={<BotAvatar name="Lander" size="sm" />}
            items={[
              "Sole writer to main",
              "Batches <= 3, O(log N) bisect",
              "Flake retries + 5 walls",
              "Linux · macOS · Windows",
            ]}
          />
        </div>
      </section>
    </div>
  );
};

const StatTile: React.FC<{ label: string; value: string; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
    <div className={`text-2xl font-semibold tracking-tight ${accent}`}>{value}</div>
    <div className="mt-0.5 text-xs text-slate-500">{label}</div>
  </div>
);

const PipelineBox: React.FC<{
  step: string;
  color: string;
  badge?: React.ReactNode;
  items: string[];
}> = ({ step, color, badge, items }) => (
  <div className={`rounded-xl border p-4 ${color}`}>
    <div className="mb-2.5 flex items-center justify-between">
      <span className="text-xs font-semibold text-slate-800">{step}</span>
      {badge}
    </div>
    <ul className="space-y-1.5 text-xs text-slate-600">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-1.5">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  </div>
);
