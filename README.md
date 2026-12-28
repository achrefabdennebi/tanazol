<img src="frontend/public/logo.svg" alt="Tanazol logo" width="96">

# Tanazol

A desktop countdown timer built with [Wails](https://wails.io) (Go) and Angular.
Set a duration in hours, minutes and seconds, and get a notification when it reaches zero.

## Features
- Durations from one second to 99 h 59 min 59 s
- Start, pause, resume and reset
- Keyboard shortcuts while the app is focused: Enter starts, Space stops or resumes, Esc resets
- Click in the window to stop or resume
- Time spent with the computer asleep still counts
- Countdown digits fade from green to red as time runs out
- Light or dark, following the system setting
- Percentage of the time that has passed, reaching 100% when no time is left
- Reduce the window to a small always-on-top countdown at the bottom right of the screen

## Install
Download the latest version from the [releases page](https://github.com/achrefabdennebi/tanazol/releases).

**macOS:** open the `.dmg` and drag Tanazol onto the Applications folder.
The app is not signed with an Apple certificate, so macOS blocks it the first time:
1. Open Tanazol from Applications, then close the warning.
2. Open **System Settings → Privacy & Security** and scroll down.
3. Click **Open Anyway** next to Tanazol, and confirm.

**Windows:** run the `-installer.exe` file, or use the other `.exe` without installing.
If Windows shows a warning, click **More info**, then **Run anyway**.

## Build requirements
- Go 1.26+
- Node.js 22.22.3+
- Wails CLI: `go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.4`
- Platform libraries: run `wails doctor` to check

## Getting started
```sh
git clone https://github.com/achrefabdennebi/tanazol
cd tanazol
go mod tidy
wails dev
```

To test the notification quickly, set 0 hours, 0 minutes and 10 seconds.

## Build and test
```sh
wails build              # output in build/bin
go test ./internal/...   # timer logic
build/darwin/dmg.sh Tanazol.dmg   # macOS only, after wails build
```

## Project structure
```
main.go, app.go        Wails app and bindings
window.go              reduce, restore and close the window
build/darwin/dmg.*     the macOS .dmg and its install window
internal/countdown/    timer logic and tests
frontend/              Angular app
frontend/public/logo.svg   logo; favicon.ico and the icons in build/ are rendered from it
```

## Status
The timer tests and the frontend build pass. The desktop app has been run on Linux (X11), but not yet on Windows or macOS.
Desktop only: mobile is not supported.

Instructions for coding agents are in [AGENTS.md](AGENTS.md).
