# timer-app

Desktop countdown timer built with [Wails](https://wails.io) (Go + Angular).
Set a duration in hours; a notification is sent when it reaches zero.

## Requirements
- Go 1.26+, Node.js 22.22.3+ (required by Angular)
- Wails CLI: `go install github.com/wailsapp/wails/v2/cmd/wails@v2.17.4`
- Platform libraries: check with `wails doctor`

## Run
    go mod tidy
    wails dev

## Build and test
    wails build
    go test ./internal/...
