# Optional local audio overrides

The sound system synthesizes its effects with the Web Audio API by default. Optional files are looked up locally at runtime; a missing or unsupported file falls back to procedural synthesis.

Supported non-combat override names:
- `engine_loop.ogg` / `engine_loop.mp3` (loop)
- `tire_hiss_loop.ogg` / `tire_hiss_loop.mp3` (loop)
- `tire_flat_thump.ogg` / `tire_flat_thump.mp3` (one-shot)
- `rim_scrape_loop.ogg` / `rim_scrape_loop.mp3` (loop)
- `mud_splash.ogg` / `mud_splash.mp3` (one-shot)
- `brake_squeal.ogg` / `brake_squeal.mp3` (loop-like one-shot)
- `wind_ambience.ogg` / `wind_ambience.mp3` (loop)
- `woods_ambience.ogg` / `woods_ambience.mp3` (loop)
- `collision.ogg` / `collision.mp3` (one-shot)
- `ui_click.ogg` / `ui_click.mp3` (one-shot)

Combat sound recipes are disabled with the combat subsystem. Only use audio that you have permission to include. No files are required for the game to run.
