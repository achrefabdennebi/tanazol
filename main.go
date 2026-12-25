package main

import (
	"embed"
	"log"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/linux"
)

//go:embed all:frontend/dist
var assets embed.FS

// GTK ignores window icons as large as build/appicon.png.
//
//go:embed build/windowicon.png
var icon []byte

func main() {
	app := NewApp()
	err := wails.Run(&options.App{
		Title:       "Tanazol",
		Width:       windowWidth,
		Height:      windowHeight,
		MinWidth:    windowMinWidth,
		MinHeight:   windowMinHeight,
		Frameless:   true, // the frontend draws the title bar, so the toast has none
		AssetServer: &assetserver.Options{Assets: assets},
		OnStartup:   app.startup,
		OnShutdown:  app.shutdown,
		Bind:        []interface{}{app},
		Linux:       &linux.Options{Icon: icon}, // Windows and macOS take it from the build
	})
	if err != nil {
		log.Fatal(err)
	}
}
