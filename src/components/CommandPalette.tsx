import React, { useEffect, useState } from "react";
import { Search, Sparkles, LayoutGrid, Shield, FileText, Play, GitMerge } from "lucide-react";

export interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
}

export const CommandPalette: React.FC<Props> = ({ open, onClose, items }) => {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = items.filter((item) =>
    `${item.label} ${item.hint ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/30 pt-24 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            autoFocus
            type="text"
            placeholder="Jump to view, project, skill, or action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
          <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs text-slate-400">No matching commands</div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  item.run();
                  onClose();
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <span className="flex items-center gap-2.5">
                  <span className="text-slate-400">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </span>
                {item.hint && <span className="font-mono text-xs text-slate-400">{item.hint}</span>}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export const PaletteIcons = {
  morning: <Sparkles className="h-4 w-4" />,
  board: <LayoutGrid className="h-4 w-4" />,
  lander: <Shield className="h-4 w-4" />,
  skills: <FileText className="h-4 w-4" />,
  play: <Play className="h-4 w-4" />,
  merge: <GitMerge className="h-4 w-4" />,
};
