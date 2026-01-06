export enum TimerMode {
  FOCUS = 'FOCUS',
  SHORT_BREAK = 'SHORT_BREAK',
}

export enum TimerState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  FINISHED = 'FINISHED',
}

export interface DailyStat {
  date: string; // YYYY-MM-DD
  count: number;
  minutes: number;
}

export interface Settings {
  focusDuration: number; // in minutes
  shortBreakDuration: number; // in minutes
}

export const DEFAULT_SETTINGS: Settings = {
  focusDuration: 25,
  shortBreakDuration: 5,
};