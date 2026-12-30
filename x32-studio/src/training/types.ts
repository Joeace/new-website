import type { SectionId } from "../console/Panel";
import type { Fault, Mix, Monitor, State } from "../model/types";

export type Level = "Beginner" | "Intermediate" | "Advanced";
/** What a check can look at: the console now, how it was at the start of the task, and the live meters. */
export interface Ctx { s: State; start: State; m: typeof import("../audio/engine").meters }
export interface Setup { mix: Mix; faults?: Fault[]; select?: number; inLayer?: number; grpLayer?: number; monitor?: Partial<Monitor>; play?: boolean }
export interface Question { q: string; options: string[]; answer: number; why: string }
export interface Step { title: string; text: string; see?: SectionId; check?: (c: Ctx) => boolean; doing?: string; setup?: () => Setup }
export interface Lesson { id: string; level: Level; title: string; goal: string; minutes: number; setup: () => Setup; steps: Step[]; quiz: Question[] }

export interface Goal { label: string; /** 0 to 1. */ score: (c: Ctx) => number; tip: string }
export interface Exercise { id: string; kind: "Mix" | "EQ" | "Dynamics" | "Routing"; level: Level; title: string; brief: string; setup: () => Setup; goals: Goal[]; hints: string[]; answer: string; see?: SectionId }

export interface Cue { who: string; cue: string; limit: number; see?: SectionId; setup?: (s: State) => Partial<Pick<State, "mix" | "faults">>; check: (c: Ctx) => boolean; good: string; fix: string }
export interface Sim { id: string; level: Level; title: string; brief: string; setup: () => Setup; cues: Cue[] }
