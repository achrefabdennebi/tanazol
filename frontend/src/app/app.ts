import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TimerService } from './timer.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly timer = inject(TimerService);

  protected hours = 1;
  protected readonly error = signal('');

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

  protected async submit() {
    this.error.set('');
    try {
      if (this.status() === 'running') await this.timer.pause();
      else if (this.status() === 'paused') await this.timer.resume();
      else await this.timer.start(Number(this.hours));
    } catch (e) {
      this.error.set(String(e));
    }
  }

  protected reset() {
    this.timer.reset();
  }
}
