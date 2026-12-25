import { Component, computed, inject, signal } from '@angular/core';
import { TimerService } from './timer.service';

const pad = (n: number) => String(n).padStart(2, '0');
const field = (name: string, max: number, initial: number) => ({
  name,
  max,
  value: signal(pad(initial)),
});
type Field = ReturnType<typeof field>;

@Component({
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '(document:keydown)': 'shortcut($event)',
    '[class.tinted]': 'background() !== null',
    '[style.background-color]': 'background()',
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
  protected readonly label = computed(
    () =>
      ({ idle: 'Start', running: 'Pause', paused: 'Resume', finished: 'Restart' })[this.status()],
  );
  protected readonly caption = computed(
    () =>
      ({ idle: '', running: 'Time left', paused: 'Paused', finished: "Time's up" })[this.status()],
  );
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

  /** Green (hue 120) at the start, through yellow, to red (hue 0) at the end. */
  protected readonly background = computed(() => {
    const { status, remainingSeconds, totalSeconds } = this.timer.state();
    if (status === 'idle' || totalSeconds <= 0) return null;
    return `hsl(${(120 * remainingSeconds) / totalSeconds} 75% 60%)`;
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

  /** Enter starts, Space pauses or resumes, Escape resets. */
  protected shortcut(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const button = (event.target as Element).closest('button');

    if (event.key === 'Escape') {
      if (this.status() !== 'idle') this.reset();
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    // Leave the keys to a focused Reset, Reduce or Close button.
    if (button && button.type !== 'submit') return;
    // Space presses a focused Start button as usual.
    if (event.key === ' ' && button && this.status() === 'idle') return;

    event.preventDefault(); // or a focused button would act on the key too
    if (!event.repeat && this.active() === (event.key === ' ')) this.submit();
  }

  protected async submit() {
    this.error.set('');
    try {
      if (this.status() === 'running') await this.timer.pause();
      else if (this.status() === 'paused') await this.timer.resume();
      else {
        const [hours, minutes, seconds] = this.fields.map((f) => Number(f.value()));
        await this.timer.start(hours, minutes, seconds);
      }
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : String(e));
    }
  }

  protected reset() {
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
