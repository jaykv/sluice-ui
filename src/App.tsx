import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FileText,
  GitBranch,
  LayoutGrid,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Zap,
  BarChart3,
} from "lucide-react";
import type { FactoryState } from "./types";
import { fetchState, runGateCheck, runQueueCycle, subscribeState } from "./api";
import { BotAvatar } from "./components/BotAvatar";
import { MorningView } from "./components/MorningView";
import { BoardView } from "./components/BoardView";
import { LanderWallsView } from "./components/LanderWallsView";
import { SkillsView } from "./components/SkillsView";
import { CommandPalette, PaletteIcons, type CommandItem } from "./components/CommandPalette";

type Tab = "morning" | "board" | "lander" | "skills";

const BOTS: { name: string; tab: Tab }[] = [
  { name: "Engineering Manager", tab: "morning" },
  { name: "Researcher", tab: "morning" },
  { name: "Backlog", tab: "board" },
  { name: "Research", tab: "board" },
  { name: "Formalizer", tab: "board" },
  { name: "Executor", tab: "lander" },
  { name: "Perf Demon", tab: "lander" },
  { name: "Lander", tab: "lander" },
];

const PROJECTS = [
  { id: "coordinator", label: "Coordinator", icon: LayoutGrid },
  { id: "feature", label: "Feature Engine", icon: Zap },
  { id: "performance", label: "Performance Engine", icon: BarChart3 },
];

export default function App() {
  const [state, setState] = useState<FactoryState | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("morning");
  const [projectFilter, setProjectFilter] = useState<string | null>(null);
  const [skillFocus, setSkillFocus] = useState<string | undefined>(undefined);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3500);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const next = await fetchState();
      setState(next);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    refresh();
    return subscribeState(
      (next) => {
        setState(next);
        setError(null);
      },
      (ok) => setConnected(ok)
    );
  }, [refresh]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const commands = useMemo<CommandItem[]>(
    () => [
      { id: "go-morning", label: "Morning Briefing", hint: "View", icon: PaletteIcons.morning, run: () => setTab("morning") },
      { id: "go-board", label: "Idea -> Task Board", hint: "View", icon: PaletteIcons.board, run: () => setTab("board") },
      { id: "go-lander", label: "Lander & Five Walls", hint: "View", icon: PaletteIcons.lander, run: () => setTab("lander") },
      { id: "go-skills", label: "Skills & Autonomy", hint: "View", icon: PaletteIcons.skills, run: () => setTab("skills") },
      {
        id: "act-gate",
        label: "Run Gate Now",
        hint: "Action",
        icon: PaletteIcons.play,
        run: async () => {
          try {
            const res = await runGateCheck();
            showToast(res.ok ? "All gate walls passed" : "Gate failed");
            refresh();
          } catch (err) {
            showToast(String(err));
          }
        },
      },
      {
        id: "act-lander",
        label: "Run Lander Cycle",
        hint: "Action",
        icon: PaletteIcons.merge,
        run: async () => {
          try {
            const res = await runQueueCycle();
            showToast(res.landed > 0 ? `Landed ${res.landed} commit(s)` : "Queue empty");
            refresh();
          } catch (err) {
            showToast(String(err));
          }
        },
      },
    ],
    [refresh, showToast]
  );

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Frosted macOS-inspired Sidebar (Slide 1) */}
      <aside className="sidebar-frost sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200/80 px-4 py-5">
        <div className="mb-4 flex items-center gap-3 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white shadow-xs">
            S
          </div>
          <div>
            <div className="text-sm font-semibold leading-tight text-slate-900">sluice</div>
            <div className="text-xs text-slate-500">Software Factory</div>
          </div>
        </div>

        {/* Search / Command Palette trigger (Slide 1) */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="mb-4 flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white/75 px-3 py-2 text-xs text-slate-500 transition hover:bg-white hover:text-slate-800"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            Search
          </span>
          <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            ⌘K
          </kbd>
        </button>

        <nav className="space-y-1 text-sm">
          <NavItem
            active={tab === "morning"}
            onClick={() => setTab("morning")}
            icon={<Sparkles className="h-4 w-4" />}
            label="Morning Briefing"
            badge={state?.summary.pending_decisions || undefined}
          />
          <NavItem
            active={tab === "board"}
            onClick={() => setTab("board")}
            icon={<LayoutGrid className="h-4 w-4" />}
            label="Idea -> Task Board"
            badge={state?.summary.open_ideas || undefined}
          />
          <NavItem
            active={tab === "lander"}
            onClick={() => setTab("lander")}
            icon={<Shield className="h-4 w-4" />}
            label="Lander & 5 Walls"
          />
          <NavItem
            active={tab === "skills"}
            onClick={() => setTab("skills")}
            icon={<FileText className="h-4 w-4" />}
            label="Skills & Autonomy"
          />
        </nav>

        <div className="mt-5">
          <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Projects
          </div>
          <div className="space-y-0.5 text-xs">
            {PROJECTS.map(({ id, label, icon: Icon }) => {
              const active = projectFilter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setProjectFilter(active ? null : id);
                    setTab("board");
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition ${
                    active
                      ? "bg-slate-900 font-medium text-white"
                      : "text-slate-600 hover:bg-white/70 hover:text-slate-900"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="h-3.5 w-3.5 opacity-70" /> {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 overflow-y-auto">
          <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Bots
          </div>
          <div className="space-y-0.5">
            {BOTS.map((bot) => (
              <button
                key={bot.name}
                type="button"
                onClick={() => setTab(bot.tab)}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1 text-left text-xs text-slate-700 transition hover:bg-white/70"
              >
                <BotAvatar name={bot.name} size="sm" />
                <span>{bot.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Skills
          </div>
          <div className="space-y-0.5 font-mono text-xs text-slate-600">
            {["design-principles", "project-goals", "empirical-research"].map((sk) => (
              <button
                key={sk}
                type="button"
                onClick={() => {
                  setSkillFocus(sk);
                  setTab("skills");
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-white/70"
              >
                <FileText className="h-3.5 w-3.5 text-slate-400" />/{sk}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-auto border-t border-slate-200/70 pt-3 text-xs">
          <div className="flex items-center justify-between px-1 text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${connected ? "bg-emerald-500" : "bg-amber-400"}`}
              />
              {connected ? (state?.demo ? "Demo API" : "Live API") : "Disconnected"}
            </span>
            <button
              type="button"
              onClick={refresh}
              className="rounded p-1 hover:bg-slate-200/60"
              title="Refresh"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-6 py-8 lg:px-10">
        <div className="mx-auto max-w-5xl">
          {error && !state ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
              <div className="font-semibold">Cannot reach sluice API ({error})</div>
              <p className="mt-1 text-xs text-amber-800">
                Start the factory backend with{" "}
                <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">
                  sluice serve --demo
                </code>{" "}
                (or <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono">sluice serve</code>{" "}
                in your repo), then refresh.
              </p>
            </div>
          ) : !state ? (
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <GitBranch className="h-4 w-4 animate-pulse" /> Loading factory state...
            </div>
          ) : (
            <>
              {tab === "morning" && (
                <MorningView state={state} onToast={showToast} onRefresh={refresh} />
              )}
              {tab === "board" && (
                <BoardView
                  state={state}
                  projectFilter={projectFilter}
                  onClearProject={() => setProjectFilter(null)}
                  onToast={showToast}
                  onRefresh={refresh}
                />
              )}
              {tab === "lander" && (
                <LanderWallsView state={state} onToast={showToast} onRefresh={refresh} />
              )}
              {tab === "skills" && (
                <SkillsView
                  state={state}
                  initialSkill={skillFocus}
                  onToast={showToast}
                  onRefresh={refresh}
                />
              )}
            </>
          )}
        </div>
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={commands} />

      {toast && (
        <div className="fixed right-6 bottom-6 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}

const NavItem: React.FC<{
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}> = ({ active, onClick, icon, label, badge }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left font-medium transition ${
      active
        ? "bg-white text-slate-900 shadow-xs ring-1 ring-slate-200/80"
        : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
    }`}
  >
    <span className="flex items-center gap-2.5">
      {icon}
      {label}
    </span>
    {badge !== undefined && (
      <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
        {badge}
      </span>
    )}
  </button>
);
