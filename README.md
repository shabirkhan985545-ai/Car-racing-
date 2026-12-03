# Ultimate Street Racing 3D

A playable 3D street racing game built with **HTML5, CSS3, JavaScript, Three.js, and Web Audio API**, packaged for both **Web / GitHub Pages** and **Android** (via hardware-accelerated WebView + native tilt sensor bridge).

## Features

- **3D Racing Environment**: Dynamic spline tracks with elevation hills, road markings, skyscrapers, mountains, trees, streetlights, roadside barriers, 3D clouds, and Day/Night lighting modes.
- **8 Selectable Cars (5 Categories)**: Sports Cars, Muscle Cars, Supercars, Racing Cars, and Hypercars — each with rotating/steering wheels, headlights, brake lights, nitro exhaust flames, and suspension pitch/roll.
- **Real Vehicle Physics**: 6-gear torque curve, lateral tire grip, handbrake drifting, nitro boost, guardrail sliding, and vehicle-to-vehicle collisions.
- **6 Game Modes**: Career Mode, Free Drive, Time Trial, Traffic Racing, Championship, and Endless Highway.
- **6 Tracks**: Modern City Highway, Mountain Roads, Desert Highway, Forest Racing Track, Night City, and Coastal Road.
- **3D Customization Garage**: Metallic paint swatches, 5 wheel rim styles, and 5-level upgrades for Engine, Tires, Brakes, and Nitro.
- **Mobile & Desktop Controls**: Multi-touch on-screen buttons, keyboard (`WASD` / `Arrows`, `Space` handbrake, `Shift` nitro, `C` camera), and optional mobile gyroscope tilt steering.
- **Procedural Web Audio**: Synthesized engine RPM harmonics, tire screech, nitro turbine, collision crunch, and synthwave soundtrack with Sound/Music toggles.
- **4 Graphics Tiers**: Low, Medium, High, and Ultra quality presets with automatic LocalStorage progress saving.

## Project Structure

```text
3d-racing-car-game/
├── index.html                           # GitHub Pages root redirect entry
├── README.md                            # Project documentation
├── .gitignore                           # Excludes build outputs, keystores, and temp files
├── .github/
│   └── workflows/
│       └── validate-and-deploy.yml      # Auto-validation & GitHub Pages deployment
└── app/
    └── src/main/
        ├── assets/                      # Core WebGL / Three.js Game
        │   ├── index.html               # Game UI, HUD, Garage & Menus
        │   ├── style.css                # Responsive Racing Dashboard & Controls CSS
        │   ├── game.js                  # 3D Scene, Tracks, Cars, Modes & Progression
        │   ├── physics.js               # 3D TrackSpline & VehiclePhysics Engine
        │   ├── controls.js              # Multi-Touch, Keyboard & Gyroscope Input
        │   ├── audio.js                 # Web Audio API Procedural SFX & Music
        │   └── lib/
        │       └── three.min.js         # Offline Three.js r128 Bundle
        ├── java/com/example/
        │   └── MainActivity.kt          # Android WebView Host & Tilt Sensor Bridge
        └── res/                         # Android Adaptive Icons & Resources
```

## How to Run Locally

### Option 1: Play in Browser
Serve the project using any local HTTP server (for example, Python or Node):

```bash
cd app/src/main/assets
python3 -m http.server 8080
```
Open `http://localhost:8080` in your desktop or mobile browser.

### Option 2: Run as Android App
Open the project root in **Android Studio** (or run `gradle :app:assembleDebug`) and install onto an Android device or emulator (minSdk 24+).

## How to Deploy on GitHub Pages

1. Push this repository to GitHub (`main` branch).
2. Go to your repository **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **GitHub Actions** (recommended — uses `.github/workflows/validate-and-deploy.yml` to validate all JS files and publish `app/src/main/assets` directly) **or** choose **Deploy from a branch → `main` / `(root)`**.
4. Once deployed, open `https://<your-github-username>.github.io/3d-racing-car-game/`.

## Pushing Updates to GitHub

After making changes to the game, push updates with:

```bash
git add .
git commit -m "Update Ultimate Street Racing 3D"
git push origin main
```
