export interface Summary {
  landed: number;
  bounced: number;
  flaky: number;
  reverts: number;
  pending_decisions: number;
  open_ideas: number;
  active_tasks: number;
  repro_hit_rate: number;
  total_agent_sec: number;
  gate_summary: string;
}

export interface ProjectInfo {
  name: string;
  charter: string;
  may_touch: string[];
}

export interface Decision {
  id: string;
  title: string;
  summary: string;
  skill: string;
  area: string;
  situation: string;
  options: string[];
  recommended: number;
  evidence?: string;
  bot?: string;
  created_at?: string;
}

export interface Idea {
  id: string;
  title: string;
  source?: string;
  project: string;
  stage: "backlog" | "research" | "formalize" | "ready" | "dropped" | string;
  notes?: string;
  done_when?: string[];
  created_at?: string;
}

export interface TaskView {
  id: string;
  title: string;
  project: string;
  goal: string;
  done_when: string[];
  priority: number;
  status: string;
  reason?: string;
}

export interface CallStats {
  code: number;
  timed_out?: boolean;
  duration_ms: number;
  out_bytes: number;
}

export interface Round {
  candidates: Record<string, string>;
  claimed: number;
  live: string[];
  base_failing?: string[];
  blocked: Record<string, string[]>;
  stats?: Record<string, CallStats>;
  winner?: string;
}

export interface RunOutcome {
  task: string;
  base: string;
  seed: number;
  status: string;
  reason?: string;
  commit?: string;
  rounds: Round[];
}

export interface LedgerEvent {
  event: "landed" | "bounced" | "flaky" | string;
  id: string;
  submission: string;
  base: string;
  main?: string;
  reason?: string;
  at?: string;
}

export interface WallView {
  name: string;
  min_work: number;
  work: number;
  status: "pass" | "fail" | "idle" | string;
  note?: string;
  quick: boolean;
}

export interface AutonomyArea {
  area: string;
  agreed: number;
  total: number;
  bound_pct: number;
  decide: boolean;
}

export interface SkillView {
  name: string;
  words: number;
  max_words: number;
  text: string;
  status: string;
  rule_count: number;
  case_count: number;
  autonomy?: AutonomyArea[];
  problems?: string[];
}

export interface FactoryState {
  demo: boolean;
  repo: string;
  branch: string;
  head: string;
  updated_at: string;
  summary: Summary;
  projects: ProjectInfo[];
  decisions: Decision[];
  ideas: Idea[];
  tasks: TaskView[];
  runs: RunOutcome[];
  ledger: LedgerEvent[];
  walls: WallView[];
  skills: SkillView[];
}
