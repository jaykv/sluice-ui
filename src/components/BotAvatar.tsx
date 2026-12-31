import React from "react";

const STYLES: Record<string, { bg: string; shape: string; label: string }> = {
  "Engineering Manager": { bg: "bg-emerald-500", shape: "rounded-full", label: "EM" },
  Researcher: { bg: "bg-violet-500", shape: "rounded-[40%_40%_50%_50%]", label: "R" },
  Backlog: { bg: "bg-amber-800", shape: "rounded-full", label: "B" },
  Research: { bg: "bg-sky-500", shape: "rounded-full", label: "Re" },
  Formalizer: { bg: "bg-teal-500", shape: "rounded-2xl", label: "F" },
  Executor: { bg: "bg-orange-500", shape: "rounded-lg", label: "Ex" },
  "Perf Demon": { bg: "bg-rose-500", shape: "rounded-full", label: "P" },
  Lander: { bg: "bg-pink-500", shape: "rounded-t-full rounded-b-md", label: "L" },
};

export const BotAvatar: React.FC<{ name: string; size?: "sm" | "md" | "lg" }> = ({
  name,
  size = "md",
}) => {
  const style = STYLES[name] ?? { bg: "bg-slate-700", shape: "rounded-full", label: name[0] ?? "?" };
  const dims =
    size === "sm"
      ? "w-5 h-5"
      : size === "lg"
      ? "w-10 h-10"
      : "w-7 h-7";
  const eye = size === "sm" ? "w-0.5 h-1.5" : size === "lg" ? "w-1 h-3" : "w-1 h-2";

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center gap-1 ${dims} ${style.bg} ${style.shape} shadow-xs`}
      title={name}
    >
      <span className={`${eye} rounded-full bg-white/95`} />
      <span className={`${eye} rounded-full bg-white/95`} />
    </span>
  );
};
