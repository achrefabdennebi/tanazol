import { Component, computed, inject, signal } from '@angular/core';
import { Status, TimerService } from './timer.service';

const pad = (n: number) => String(n).padStart(2, '0');
const field = (name: string, max: number, initial: number) => ({
  name,
  max,
  value: signal(pad(initial)),
});
type Field = ReturnType<typeof field>;

/** Status icons shown next to the percentage: Lucide's hourglass, circle-pause and bell-ring. */
const INDICATORS: Record<Status, { label: string; path: string }> = {
  idle: { label: '', path: '' },
  running: {
    label: 'Running',
    path: 'M5 22h14M5 2h14M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2',
  },
  paused: { label: 'Paused', path: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM10 15V9M14 15V9' },
  finished: {
    label: "Time's up",
    path: 'M10.268 21a2 2 0 0 0 3.464 0M22 8c0-2.3-.8-4.3-2-6M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326M4 2C2.8 3.7 2 5.7 2 8',
  },
};

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '(document:keydown)': 'shortcut($event)',
  },
})
export class App {
  private readonly timer = inject(TimerService);

  protected readonly pad = pad;
  protected readonly fields = [
    field('Hours', 99, 1),
    field('Minutes', 59, 0),
    field('Seconds', 59, 0),
  ];
  protected readonly error = signal('');
  protected readonly reduced = signal(false);

  protected readonly status = computed(() => this.timer.state().status);
  protected readonly active = computed(
    () => this.status() === 'running' || this.status() === 'paused',
  );
  protected readonly indicator = computed(() => INDICATORS[this.status()]);
  protected readonly display = computed(() => {
    const s = this.timer.state().remainingSeconds;
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(pad).join(':');
  });

  /** Share of the time that has passed. Rounded down, so 100% means no time is left. */
  protected readonly percent = computed(() => {
    const { status, remainingSeconds, totalSeconds } = this.timer.state();
    if (status === 'idle' || totalSeconds <= 0) return null;
    return `${Math.floor(((totalSeconds - remainingSeconds) * 100) / totalSeconds)}%`;
  });

  /** Colour of the digits: green at the start, through yellow, to red at the end. */
  protected readonly timeColor = computed(() => {
    const { status, remainingSeconds, totalSeconds } = this.timer.state();
    if (status === 'idle' || totalSeconds <= 0) return null;
    const left = remainingSeconds / totalSeconds;
    return left > 0.5
      ? `color-mix(in oklab, var(--time-full) ${(left - 0.5) * 200}%, var(--time-half))`
      : `color-mix(in oklab, var(--time-half) ${left * 200}%, var(--time-out))`;
  });

  /** Keeps the last two digits, so typing into a full field still works. */
  protected edit(field: Field, input: HTMLInputElement) {
    input.value = input.value.replace(/\D/g, '').slice(-2);
    field.value.set(input.value);
    this.error.set('');
  }

  protected step(field: Field, by: number, event: Event) {
    event.preventDefault();
    const size = field.max + 1;
    field.value.set(pad((Number(field.value()) + by + size) % size));
    this.error.set('');
  }

  /** Enter starts, Space (or a click in the window) stops or resumes, Escape resets. */
  protected shortcut(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === 'Escape') {
      if (this.status() !== 'idle') this.reset();
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // Leave the keys to a focused Reduce or Close button.
    if ((event.target as Element).closest('button')) return;

    event.preventDefault();
    if (event.repeat) return;
    if (event.key === ' ') this.toggle();
    else if (!this.active()) this.start();
  }

  protected async toggle() {
    if (this.status() === 'running') await this.timer.pause();
    else if (this.status() === 'paused') await this.timer.resume();
  }

  private async start() {
    this.error.set('');
    const [hours, minutes, seconds] = this.fields.map((f) => Number(f.value()));
    try {
      await this.timer.start(hours, minutes, seconds);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }

  private reset() {
    this.timer.reset();
  }

  protected async reduce() {
    await this.timer.reduce();
    this.reduced.set(true);
  }

  protected async restore() {
    await this.timer.restore();
    this.reduced.set(false);
  }

  protected close() {
    this.timer.close();
  }
}
