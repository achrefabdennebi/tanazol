import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type Status = 'idle' | 'running' | 'paused' | 'finished';
export type TimerState = { status: Status; remainingSeconds: number; totalSeconds: number };

// Injected by Wails at runtime.
declare global {
  interface Window {
    go: {
      main: {
        App: {
          Start(hours: number, minutes: number, seconds: number): Promise<void>;
          Pause(): Promise<void>;
          Resume(): Promise<void>;
          Reset(): Promise<void>;
          Reduce(workWidth: number, workHeight: number): Promise<void>;
          Restore(workWidth: number, workHeight: number): Promise<void>;
          Close(): Promise<void>;
        };
      };
    };
    runtime: {
      EventsOnMultiple(name: string, cb: (s: TimerState) => void, max: number): () => void;
    };
  }
}

/** The only place that talks to the Go backend. */
@Injectable({ providedIn: 'root' })
export class TimerService {
  private readonly current = signal<TimerState>({
    status: 'idle',
    remainingSeconds: 0,
    totalSeconds: 0,
  });
  readonly state = this.current.asReadonly();

  constructor() {
    const off = window.runtime.EventsOnMultiple('timer:state', (s) => this.current.set(s), -1);
    inject(DestroyRef).onDestroy(off);
  }

  start = (hours: number, minutes: number, seconds: number) =>
    window.go.main.App.Start(hours, minutes, seconds);
  pause = () => window.go.main.App.Pause();
  resume = () => window.go.main.App.Resume();
  reset = () => window.go.main.App.Reset();
  reduce = () => window.go.main.App.Reduce(screen.availWidth, screen.availHeight);
  restore = () => window.go.main.App.Restore(screen.availWidth, screen.availHeight);
  close = () => window.go.main.App.Close();
}
