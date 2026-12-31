import React, { useState } from "react";
import { ArrowRight, Plus, CheckCircle2, AlertTriangle, ChevronRight } from "lucide-react";
import type { FactoryState } from "../types";
import { createIdea, promoteIdea, updateIdeaStage } from "../api";
import { BotAvatar } from "./BotAvatar";

interface Props {
  state: FactoryState;
  projectFilter: string | null;
  onClearProject: () => void;
  onToast: (msg: string) => void;
  onRefresh: () => void;
}

const STAGES = [
  { key: "backlog", label: "Backlog", bot: "Backlog", desc: "Sorts ideas, blocks weak claims", next: "research" },
  { key: "research", label: "Research", bot: "Research", desc: "Builds 2 prototypes & measures", next: "formalize" },
  { key: "formalize", label: "Formalizer", bot: "Formalizer", desc: "Turns wishes into checkable specs", next: "ready" },
  { key: "ready", label: "Ready to Build", bot: "Executor", desc: "Promote to tasks/*.toml", next: "" },
];

export const BoardView: React.FC<Props> = ({
  state,
  projectFilter,
  onClearProject,
  onToast,
  onRefresh,
}) => {
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("");
  const [project, setProject] = useState(projectFilter || "feature");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      await createIdea({ title: title.trim(), source: source.trim(), project, notes: notes.trim() });
      setTitle("");
      setSource("");
      setNotes("");
      onToast("Idea added to Backlog");
      onRefresh();
    } catch (err) {
      onToast(`Error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvance = async (id: string, nextStage: string) => {
    try {
      await updateIdeaStage(id, { stage: nextStage });
      onToast(`Moved idea to ${nextStage}`);
      onRefresh();
    } catch (err) {
      onToast(`Move failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const handlePromote = async (id: string) => {
    try {
      const res = await promoteIdea(id);
      onToast(`Promoted to ${res.task}`);
      onRefresh();
    } catch (err) {
      onToast(`Promote failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const visibleIdeas = projectFilter
    ? state.ideas.filter((i) => i.project === projectFilter)
    : state.ideas;
  const visibleTasks = projectFilter
    ? state.tasks.filter((t) => t.project === projectFilter)
    : state.tasks;

  return (
    <div className="space-y-8">
      {/* Drop-an-idea bar (Slide 5: "You drop in links. The bots do the checking") */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-slate-900">
              How an idea becomes a task
            </h1>
            <p className="text-sm text-slate-500">
              Drop a plain-English request, bug report, or link. Backlog, Research, and Formalizer turn
              it into a machine-checkable task.
            </p>
          </div>
          {projectFilter && (
            <button
              type="button"
              onClick={onClearProject}
              className="rounded-full bg-slate-900 px-3 py-1 font-mono text-xs text-white hover:bg-slate-800"
            >
              project: {projectFilter} ×
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-12">
          <input
            type="text"
            required
            placeholder="e.g. Make startup open in under 2 seconds"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-400 md:col-span-5"
          />
          <input
            type="text"
            placeholder="Source (link or issue)"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-slate-400 md:col-span-3"
          />
          <select
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-400 md:col-span-2"
          >
            {(state.projects.length > 0
              ? state.projects.map((p) => p.name)
              : ["feature", "performance", "coordinator"]
            ).map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50 md:col-span-2"
          >
            <Plus className="h-4 w-4" />
            Drop Idea
          </button>
          <input
            type="text"
            placeholder="Optional context or acceptance notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-slate-400 md:col-span-12"
          />
        </form>
      </section>

      {/* 4-Stage Intake Columns */}
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const items = visibleIdeas.filter((i) => i.stage === stage.key);
          return (
            <div
              key={stage.key}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
            >
              <div className="mb-3 flex items-center gap-2.5">
                <BotAvatar name={stage.bot} size="sm" />
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {stage.label}{" "}
                    <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-normal text-slate-500">
                      {items.length}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">{stage.desc}</div>
                </div>
              </div>

              <div className="space-y-2.5">
                {items.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                    Empty
                  </div>
                ) : (
                  items.map((idea) => (
                    <div
                      key={idea.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3 text-sm"
                    >
                      <div className="font-medium text-slate-900">{idea.title}</div>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-[11px]">
                        <span className="rounded-full bg-white px-2 py-0.5 font-mono text-slate-600 ring-1 ring-slate-200">
                          {idea.project}
                        </span>
                        {idea.source && (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-500">
                            {idea.source}
                          </span>
                        )}
                      </div>
                      {idea.notes && <p className="mt-2 text-xs text-slate-600">{idea.notes}</p>}
                      {idea.done_when && idea.done_when.length > 0 && (
                        <ul className="mt-2 space-y-1 text-[11px] text-teal-700">
                          {idea.done_when.map((d) => (
                            <li key={d} className="flex items-start gap-1">
                              <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {stage.next && (
                          <button
                            type="button"
                            onClick={() => handleAdvance(idea.id, stage.next)}
                            className="inline-flex items-center gap-0.5 rounded-lg bg-slate-200/80 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-300/80"
                          >
                            {stage.next} <ChevronRight className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handlePromote(idea.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                        >
                          Promote <ArrowRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Active Tasks Queue */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-4 text-base font-semibold text-slate-900">
          Tasks in factory ({visibleTasks.length})
        </h2>
        <div className="divide-y divide-slate-100">
          {visibleTasks.map((t) => (
            <div key={t.id} className="flex flex-wrap items-start justify-between gap-3 py-3.5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">P{t.priority}</span>
                  <span className="font-medium text-slate-900">{t.title}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-600">
                    {t.project}
                  </span>
                </div>
                <p className="text-xs text-slate-500">{t.goal}</p>
                {t.reason && (
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-xs text-rose-700">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t.reason}
                  </div>
                )}
              </div>
              <StatusPill status={t.status} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const StatusPill: React.FC<{ status: string }> = ({ status }) => {
  const cls =
    status === "landed"
      ? "bg-emerald-50 text-emerald-700"
      : status === "bounced"
      ? "bg-rose-50 text-rose-700"
      : status === "waiting"
      ? "bg-pink-50 text-pink-700"
      : "bg-slate-100 text-slate-600";
  return (
    <span className={`rounded-full px-2.5 py-1 font-mono text-xs font-medium ${cls}`}>{status}</span>
  );
};
