package main

import (
	goruntime "runtime"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// Window sizes, in logical pixels.
const (
	windowWidth     = 720
	windowHeight    = 560
	windowMinWidth  = 480
	windowMinHeight = 420

	toastWidth  = 280
	toastHeight = 72
	toastMargin = 16
)

// Reduce shrinks the window to a small always-on-top toast in the bottom right
// corner. workWidth and workHeight are the size of the screen area not covered
// by the taskbar or dock, which only the webview knows (screen.availWidth).
func (a *App) Reduce(workWidth, workHeight int) {
	if a.reduced {
		return
	}
	if runtime.WindowIsMaximised(a.ctx) {
		runtime.WindowUnmaximise(a.ctx)
	}
	a.fullWidth, a.fullHeight = runtime.WindowGetSize(a.ctx)
	a.reduced = true

	runtime.WindowSetMinSize(a.ctx, toastWidth, toastHeight)
	runtime.WindowSetMaxSize(a.ctx, toastWidth, toastHeight)
	a.place(workWidth-toastWidth-toastMargin, workHeight-toastHeight-toastMargin, toastWidth, toastHeight)
	runtime.WindowSetAlwaysOnTop(a.ctx, true)
}

// Restore brings the full window back, centred, at the size it had before.
func (a *App) Restore(workWidth, workHeight int) {
	if !a.reduced {
		return
	}
	a.reduced = false
	runtime.WindowSetAlwaysOnTop(a.ctx, false)
	runtime.WindowSetMaxSize(a.ctx, 0, 0) // no maximum
	runtime.WindowSetMinSize(a.ctx, windowMinWidth, windowMinHeight)
	a.place((workWidth-a.fullWidth)/2, (workHeight-a.fullHeight)/2, a.fullWidth, a.fullHeight)
}

// place resizes and moves the window, in logical pixels within the work area.
func (a *App) place(x, y, width, height int) {
	// On Linux new size limits are applied asynchronously, but a resize is
	// clamped to the current ones at once. Reading the size waits for them.
	runtime.WindowGetSize(a.ctx)
	runtime.WindowSetSize(a.ctx, width, height)
	scale := a.positionScale()
	runtime.WindowSetPosition(a.ctx, int(float64(x)*scale), int(float64(y)*scale))
}

// Close quits the app.
func (a *App) Close() { runtime.Quit(a.ctx) }

// positionScale converts logical pixels to the unit WindowSetPosition expects:
// physical pixels on Windows, logical pixels elsewhere.
func (a *App) positionScale() float64 {
	if goruntime.GOOS != "windows" {
		return 1
	}
	screens, err := runtime.ScreenGetAll(a.ctx)
	if err != nil {
		return 1
	}
	for _, s := range screens {
		if s.IsCurrent && s.Size.Width > 0 {
			return float64(s.PhysicalSize.Width) / float64(s.Size.Width)
		}
	}
	return 1
}
