import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimerService } from './timer.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
  host: {
    '[class.tinted]': 'background() !== null',
    '[style.background-color]': 'background()',
  },
})
export class App {
  private readonly timer = inject(TimerService);

  protected hours = 1;
  protected minutes = 0;
  protected seconds = 0;
  protected readonly error = signal('');
  protected readonly reduced = signal(false);

  private readonly status = computed(() => this.timer.state().status);
  protected readonly active = computed(
    () => this.status() === 'running' || this.status() === 'paused',
  );
  protected readonly label = computed(() =>
    this.status() === 'running' ? 'Pause' : this.status() === 'paused' ? 'Resume' : 'Start',
  );
  protected readonly display = computed(() => {
    const s = this.timer.state().remainingSeconds;
    return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  });

  /** Green (hue 120) at the start, through yellow, to red (hue 0) at the end. */
  protected readonly background = computed(() => {
    const { status, remainingSeconds, totalSeconds } = this.timer.state();
    if (status === 'idle' || totalSeconds <= 0) return null;
    return `hsl(${(120 * remainingSeconds) / totalSeconds} 75% 60%)`;
  });

  protected async submit() {
    this.error.set('');
    try {
      if (this.status() === 'running') await this.timer.pause();
      else if (this.status() === 'paused') await this.timer.resume();
      else await this.timer.start(this.hours, this.minutes, this.seconds);
    } catch (e) {
      this.error.set(String(e));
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
