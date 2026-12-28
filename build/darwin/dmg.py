# dmgbuild settings: the window that opens with the .dmg, where the user
# drags Tanazol onto the Applications folder. Used by dmg.sh.
app = defines["app"]  # noqa: F821 (dmgbuild provides it)

files = [(app, "Tanazol.app")]
symlinks = {"Applications": "/Applications"}
hide_extensions = ["Tanazol.app"]
icon = app + "/Contents/Resources/iconfile.icns"

background = "builtin-arrow"
window_rect = ((200, 200), (640, 280))
default_view = "icon-view"
icon_size = 128
text_size = 14
icon_locations = {"Tanazol.app": (140, 120), "Applications": (500, 120)}
