# Agent instructions

Tanazol, a desktop countdown timer: Wails v2 (Go) with an Angular 22 frontend.
The user sets a duration in hours, minutes and seconds and gets a notification when it ends.

## Layout
- `main.go`: Wails setup, embeds `frontend/dist`
- `app.go`: methods bound to the frontend, tick loop, notification
- `window.go`: reduce to a toast, restore and close the window
- `internal/countdown/`: timer logic, no Wails imports
- `frontend/src/app/timer.service.ts`: the only code that calls `window.go` / `window.runtime`
- `frontend/src/app/app.ts`, `app.html`: the screen

## Commands
- Run the app: `wails dev`
- Build the app: `wails build`
- Go tests: `go test ./internal/...`
- Frontend build: `cd frontend && npm install && npm run build`

## Conventions
- Go owns the timer state. The frontend only displays it, from the `timer:state` event.
- Count down to a wall-clock deadline, never by subtracting per tick, so sleep is counted.
- Put timer logic in `internal/countdown` and test it with the fake clock.
- Angular: standalone components and signals.
- A new method on `App` must also be added to the types in `timer.service.ts`.

## Before finishing a change
Run the Go tests and the frontend build. Keep `frontend/dist/.gitkeep`
(the Angular build deletes it, and `go:embed` needs the folder on a fresh clone).
