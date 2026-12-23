import "./style.css";

type Status = "idle" | "running" | "paused" | "finished";
type State = { status: Status; remainingSeconds: number };

// Injected by Wails at runtime.
declare global {
  interface Window {
    go: {
      main: {
        App: {
          Start(hours: number): Promise<void>;
          Pause(): Promise<void>;
          Resume(): Promise<void>;
          Reset(): Promise<void>;
        };
      };
    };
    runtime: { EventsOnMultiple(name: string, cb: (s: State) => void, max: number): void };
  }
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const display = $("display");
const form = $<HTMLFormElement>("form");
const hours = $<HTMLInputElement>("hours");
const primary = $<HTMLButtonElement>("primary");
const error = $("error");

let status: Status = "idle";

const pad = (n: number) => String(n).padStart(2, "0");
const format = (s: number) =>
  `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

window.runtime.EventsOnMultiple("timer:state", (state) => {
  status = state.status;
  display.textContent = format(state.remainingSeconds);
  primary.textContent =
    status === "running" ? "Pause" : status === "paused" ? "Resume" : "Start";
  hours.disabled = status === "running" || status === "paused";
}, -1);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const app = window.go.main.App;
  error.textContent = "";
  try {
    if (status === "running") await app.Pause();
    else if (status === "paused") await app.Resume();
    else await app.Start(Number(hours.value));
  } catch (e) {
    error.textContent = String(e);
  }
});

$("reset").addEventListener("click", () => window.go.main.App.Reset());
