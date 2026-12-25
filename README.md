# timer-app

A desktop countdown timer built with [Wails](https://wails.io) (Go) and Angular.
Set a duration in hours, and get a notification when it reaches zero.

## Features
- Durations up to 99 hours, decimals allowed (`1.5` is 1 h 30 min)
- Start, pause, resume and reset
- Time spent with the computer asleep still counts
- Background fades from green to red as time runs out
- Reduce the window to a small always-on-top countdown at the bottom right of the screen

## Requirements
- Go 1.26+
- Node.js 22.22.3+
- Wails CLI: `go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.4`
- Platform libraries: run `wails doctor` to check

## Getting started
```sh
git clone https://github.com/achrefabdennebi/timer-app
cd timer-app
go mod tidy
wails dev
```

To test the notification quickly, enter `0.01` hours (36 seconds).

## Build and test
```sh
wails build              # output in build/bin
go test ./internal/...   # timer logic
```

## Project structure
```
main.go, app.go        Wails app and bindings
window.go              reduce, restore and close the window
internal/countdown/    timer logic and tests
frontend/              Angular app
```

## Status
The timer tests and the frontend build pass. The full desktop app has not been run yet.
Desktop only: mobile is not supported.

Instructions for coding agents are in [AGENTS.md](AGENTS.md).
