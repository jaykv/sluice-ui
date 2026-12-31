import React, { useState } from "react";
import { Play, ShieldCheck, AlertCircle, Bug, GitCommitHorizontal, GitMerge, ArrowRight } from "lucide-react";
import type { FactoryState } from "../types";
import { runGateCheck, runQueueCycle } from "../api";
import { BotAvatar } from "./BotAvatar";

interface Props {
  state: FactoryState;
  onToast: (msg: string) => void;
  onRefresh: () => void;
}

const WALL_META: Record<string, { bug: string; accent: string; bot: string }> = {
  proofs: { bug: "A rare case nobody thought of", accent: "bg-teal-500", bot: "Formalizer" },
  mutation: { bug: "A useless test that always passes", accent: "bg-blue-500", bot: "Research" },
  tests: { bug: "A random crash or regression", accent: "bg-amber-700", bot: "Backlog" },
  bench: { bug: "Slower code users notice in weeks", accent: "bg-rose-500", bot: "Perf Demon" },
  vet: { bug: "Static bugs before runtime", accent: "bg-violet-500", bot: "Researcher" },
  skills: { bug: "Unverified skill edits", accent: "bg-pink-500", bot: "Lander" },
};

export const LanderWallsView: React.FC<Props> = ({ state, onToast, onRefresh }) => {
  const [running, setRunning] = useState(false);
  const [landing, setLanding] = useState(false);
  const [bisectFault, setBisectFault] = useState<"A" | "B" | "C">("C");

  const handleRunGate = async () => {
    setRunning(true);
    try {
      const res = await runGateCheck();
      onToast(res.ok ? "All gate walls passed" : "Gate failed — see wall details");
      onRefresh();
    } catch (err) {
      onToast(`Gate error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRunning(false);
    }
  };

  const handleLand = async () => {
    setLanding(true);
    try {
      const res = await runQueueCycle();
      onToast(
        res.landed > 0
          ? `Lander merged ${res.landed} waiting commit(s) onto main`
          : "Queue empty — nothing waiting to land"
      );
      onRefresh();
    } catch (err) {
      onToast(err instanceof Error ? err.message : String(err));
    } finally {
      setLanding(false);
    }
  };

  const waitingCount = state.tasks.filter((t) => t.status === "waiting").length;

  return (
    <div className="space-y-8">
      {/* Five Walls Before Main (Slide 6) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              Gate walls before main ({state.walls.length})
            </h1>
            <p className="text-sm text-slate-500">
              Each wall stops one class of bug automatically and fails closed below{" "}
              <code className="font-mono text-xs">min_work</code>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={landing}
              onClick={handleLand}
              className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-sm font-medium text-white hover:bg-pink-700 disabled:opacity-50"
            >
              <GitMerge className="h-3.5 w-3.5" />
              {landing ? "Landing..." : `Run Lander (${waitingCount} waiting)`}
            </button>
            <button
              type="button"
              disabled={running}
              onClick={handleRunGate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              {running ? "Running gate..." : "Run Gate"}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {state.walls.map((w) => {
            const meta = WALL_META[w.name] ?? {
              bug: "Enforced check",
              accent: "bg-slate-500",
              bot: "Lander",
            };
            return (
              <div
                key={w.name}
                className="grid items-center gap-4 rounded-xl border border-slate-200/80 bg-slate-50/40 p-4 sm:grid-cols-12"
              >
                <div className="flex items-center gap-2.5 sm:col-span-5">
                  <Bug className="h-4 w-4 shrink-0 text-rose-500" />
                  <div>
                    <div className="text-sm font-medium text-slate-800">{meta.bug}</div>
                    <div className="text-xs text-slate-400">
                      {w.quick ? "Tier 1 · fast parallel" : "Tier 2 · deep parallel"}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5 sm:col-span-4">
                  <BotAvatar name={meta.bot} size="sm" />
                  <div>
                    <div className="font-mono text-sm font-semibold text-slate-900">{w.name}</div>
                    <div className="text-xs text-slate-500">
                      work {w.work} / min {w.min_work}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2 sm:col-span-3">
                  <span className={`h-2 w-12 rounded-full ${meta.accent}`} />
                  {w.status === "pass" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                      <ShieldCheck className="h-3.5 w-3.5" /> PASS
                    </span>
                  ) : w.status === "fail" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                      <AlertCircle className="h-3.5 w-3.5" /> FAIL
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-500">
                      idle
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Lander Bisect Tree (Slide 7) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BotAvatar name="Lander" size="md" />
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                How Lander finds the broken change in O(log N)
              </h2>
              <p className="text-xs text-slate-500">
                3 go in, 1 is broken. Pick which commit breaks the gate to trace the bisect.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1 text-xs">
            {(["A", "B", "C"] as const).map((fault) => (
              <button
                key={fault}
                type="button"
                onClick={() => setBisectFault(fault)}
                className={`rounded-lg px-2.5 py-1 font-mono font-semibold transition ${
                  bisectFault === fault
                    ? "bg-rose-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Fault: {fault}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {/* Step 1 */}
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 text-xs">
            <div className="mb-2 font-semibold text-slate-800">1. Gate full batch</div>
            <div className="flex items-center gap-1.5 font-mono">
              {(["A", "B", "C"] as const).map((c) => (
                <span
                  key={c}
                  className={`rounded-md px-2.5 py-1 font-semibold ${
                    c === bisectFault ? "bg-rose-600 text-white" : "bg-slate-800 text-white"
                  }`}
                >
                  {c}
                </span>
              ))}
              <span className="ml-auto rounded-full bg-rose-100 px-2 py-0.5 font-semibold text-rose-700">
                RED
              </span>
            </div>
            <p className="mt-2.5 text-slate-600">Batch fails. Split in half at commit 1.</p>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-xs">
            <div className="mb-2 font-semibold text-slate-800">2. Bisect prefix</div>
            <div className="space-y-2 font-mono">
              <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-slate-200">
                <span>[A]</span>
                <span
                  className={
                    bisectFault === "A"
                      ? "font-semibold text-rose-600"
                      : "font-semibold text-emerald-600"
                  }
                >
                  {bisectFault === "A" ? "RED -> bounce A" : "GREEN"}
                </span>
              </div>
              {bisectFault !== "A" && (
                <div className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 ring-1 ring-slate-200">
                  <span>[A + B]</span>
                  <span
                    className={
                      bisectFault === "B"
                        ? "font-semibold text-rose-600"
                        : "font-semibold text-emerald-600"
                    }
                  >
                    {bisectFault === "B" ? "RED -> bounce B" : "GREEN -> bounce C"}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 text-xs">
            <div className="mb-2 font-semibold text-slate-800">3. Atomic outcome</div>
            <div className="space-y-1.5 text-slate-700">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>
                  Landed:{" "}
                  <strong className="font-mono">
                    {bisectFault === "A" ? "none (B, C retry next)" : bisectFault === "B" ? "A" : "A + B"}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <ArrowRight className="h-4 w-4 text-orange-500" />
                <span>
                  Bounced to builder: <strong className="font-mono text-rose-700">{bisectFault}</strong>
                </span>
              </div>
            </div>
            <p className="mt-2.5 text-[11px] text-slate-500">
              One atomic git push moves main, retires landed refs, and writes sluice/ledger.
            </p>
          </div>
        </div>
      </section>

      {/* Blinded 2+2 Runs & Repros */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Blinded 2+2 runs & reproduced bugs ({state.runs.length})
        </h2>
        {state.runs.length === 0 ? (
          <p className="text-sm text-slate-500">No runs recorded under .sluice/runs/ yet.</p>
        ) : (
          <div className="space-y-4">
            {state.runs.map((run, idx) => (
              <div
                key={`${run.task}-${idx}`}
                className="rounded-xl border border-slate-200/80 p-4 text-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900">{run.task}</span>
                    <span className="font-mono text-xs text-slate-400">base {run.base}</span>
                    {run.commit && (
                      <span className="font-mono text-xs text-emerald-700">
                        → {run.commit}
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-xs ${
                      run.status === "submitted"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {run.status}
                  </span>
                </div>

                {run.rounds.map((r, rIdx) => (
                  <div key={rIdx} className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-slate-600">
                      <span>
                        Round {rIdx + 1}: winner{" "}
                        <strong className="font-mono text-slate-900">{r.winner || "none"}</strong> ·
                        repros {r.live.length}/{r.claimed} reproduced
                      </span>
                    </div>
                    {r.live.length > 0 && (
                      <div className="space-y-1">
                        {r.live.map((title) => {
                          const onBase = r.base_failing?.includes(title);
                          return (
                            <div
                              key={title}
                              className="flex flex-wrap items-center gap-2 rounded-lg bg-rose-50/70 px-2.5 py-1.5 text-rose-800"
                            >
                              <Bug className="h-3.5 w-3.5 shrink-0" />
                              <span>{title}</span>
                              {onBase && (
                                <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[10px] text-amber-900">
                                  also fails on base
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                    {r.stats && (
                      <div className="grid grid-cols-2 gap-2 pt-1 sm:grid-cols-4">
                        {Object.entries(r.stats).map(([role, st]) => (
                          <div key={role} className="rounded-lg bg-slate-50 px-2.5 py-1.5 font-mono">
                            <div className="text-[11px] font-semibold text-slate-700">{role}</div>
                            <div className="text-[11px] text-slate-500">
                              {(st.duration_ms / 1000).toFixed(1)}s · exit {st.code}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lander Ledger (Slide 7) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex items-center gap-2.5">
          <BotAvatar name="Lander" size="md" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">Lander ledger</h2>
            <p className="text-xs text-slate-500">
              Append-only history on <code className="font-mono">sluice/ledger</code> — every
              landing, flake, and bounce.
            </p>
          </div>
        </div>
        <div className="divide-y divide-slate-100 font-mono text-xs">
          {state.ledger.length === 0 ? (
            <p className="py-4 text-slate-400">No ledger events yet.</p>
          ) : (
            state.ledger.map((ev, i) => (
              <div key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="flex items-center gap-2.5">
                  <GitCommitHorizontal className="h-4 w-4 text-slate-400" />
                  <span
                    className={`rounded-full px-2 py-0.5 font-semibold ${
                      ev.event === "landed"
                        ? "bg-emerald-50 text-emerald-700"
                        : ev.event === "flaky"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {ev.event}
                  </span>
                  <span className="text-slate-800">{ev.id || ev.submission.slice(0, 7)}</span>
                  {ev.reason && <span className="text-slate-500">— {ev.reason}</span>}
                </div>
                <span className="text-slate-400">{ev.main || ev.submission.slice(0, 7)}</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
