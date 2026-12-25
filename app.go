package main

import (
	"context"
	"log"
	"time"

	"github.com/wailsapp/wails/v2/pkg/runtime"

	"timer-app/internal/countdown"
)

type App struct {
	ctx   context.Context
	timer *countdown.Countdown

	// Window state, see window.go.
	reduced               bool
	fullWidth, fullHeight int
}

func NewApp() *App {
	return &App{timer: countdown.New()}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	if err := runtime.InitializeNotifications(ctx); err != nil {
		log.Println("notifications:", err)
	} else if ok, err := runtime.RequestNotificationAuthorization(ctx); err != nil || !ok {
		log.Println("notifications not authorized:", err)
	}
	go a.loop()
}

func (a *App) shutdown(ctx context.Context) {
	runtime.CleanupNotifications(ctx)
}

func (a *App) loop() {
	ticker := time.NewTicker(250 * time.Millisecond)
	defer ticker.Stop()
	for {
		select {
		case <-a.ctx.Done():
			return
		case <-ticker.C:
			state, justFinished := a.timer.Tick()
			runtime.EventsEmit(a.ctx, "timer:state", state)
			if justFinished {
				a.notify()
			}
		}
	}
}

func (a *App) notify() {
	err := runtime.SendNotification(a.ctx, runtime.NotificationOptions{
		ID:    "timer-finished",
		Title: "Time's up",
		Body:  "Your countdown has finished.",
	})
	if err != nil {
		log.Println("send notification:", err)
	}
	runtime.WindowUnminimise(a.ctx)
	runtime.WindowShow(a.ctx)
}

// The methods below are callable from the frontend.

func (a *App) Start(hours float64) error { return a.timer.Start(hours) }
func (a *App) Pause()                    { a.timer.Pause() }
func (a *App) Resume()                   { a.timer.Resume() }
func (a *App) Reset()                    { a.timer.Reset() }
