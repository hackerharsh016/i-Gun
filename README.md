# 🎯 iGUN - Web-Based FPS with Native Mobile Controller

![iGun Banner](https://img.shields.io/badge/Status-40% Completed-success?style=for-the-badge)
![Tech Stack](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Three.js](https://img.shields.io/badge/Three.js-black?style=for-the-badge&logo=three.js&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-010101?style=for-the-badge&logo=socket.io&logoColor=white)

iGun is an advanced, fully browser-based First Person Shooter (FPS) built entirely with Web Technologies. It features a unique cross-device control scheme: **your smartphone acts as the physical gun controller** using native HTML5 sensor APIs synced in real-time over WebSockets to your desktop screen.

---

## ✨ Key Features

- **📱 Phone-as-a-Controller (Zero App Install):** Simply scan a QR code or visit a link on your phone. The game hooks directly into your phone's native hardware (Gyroscope & Accelerometer) via Web APIs.
- **⚡ Zero-Latency Sync:** Device orientation and motion data are streamed in real-time to the desktop client via WebSockets, allowing you to aim by physically moving your phone and shoot by jerking it forward.
- **🎨 AAA "Bodycam" Aesthetics:** Features a heavily stylized, gritty atmosphere with procedural heavy rain, additive blending, dynamic lighting, and a glassmorphism UI.
- **💥 WebAssembly Physics Engine:** Powered by Rapier Physics, the game features precise raycast shooting and highly realistic procedural "ragdoll" animations when enemies are eliminated.
- **🏙️ Procedural Generation:** The entire 3D environment (Indian street-style buildings, puddles, streetlamps, and weather) is procedurally generated using math and primitive geometry, ensuring blazing-fast load times without relying on heavy external 3D models.

---

## 🛠️ Technology Stack

iGun pushes the limits of what is possible in a web browser. Here is exactly what powers it:

### Frontend & 3D Engine
* **[React](https://reactjs.org/) & [Vite](https://vitejs.dev/):** The core UI framework and hyper-fast build tool.
* **[Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber):** The backbone of the graphics engine. R3F allows us to write complex 3D math and WebGL rendering using standard declarative React components.
* **[Zustand](https://github.com/pmndrs/zustand):** A tiny, blazing-fast state manager. It acts as the central brain for game state (health, score, ammo) outside the React render cycle, ensuring the 3D graphics never lag when the UI updates.
* **[Tailwind CSS](https://tailwindcss.com/):** Used for styling the highly modern, glowing 2D HUD overlays.

### Physics & Networking
* **[Rapier (@react-three/rapier)](https://rapier.rs/):** A high-performance physics engine written in Rust and compiled to WebAssembly (Wasm). It handles rigid body collisions, gravity, bullet raycasting, and complex ragdoll torque calculations.
* **WebSockets & HTML5 Device APIs:** Utilizing the W3C `DeviceOrientationEvent` and `DeviceMotionEvent` to capture 3D spatial data, and standard TCP WebSockets to blast that data to the desktop instantly.

---

## 🎮 How to Play

### 1. Installation
Clone the repository and install the dependencies:
```bash
git clone https://github.com/yourusername/igun.git
cd igun
npm install
```

### 2. Running Locally
Start the Vite development server (which also automatically spins up the WebSocket server on the same port):
```bash
npm run dev
```

### 3. Connecting the Controller
1. Open the provided `localhost` or Local IP link on your **desktop browser**.
2. Grab your smartphone and navigate to the exact same Local Network IP (e.g., `http://192.168.x.x:5173`).
3. Tap **"CONNECT"** on your phone.
4. **Hold your phone flat like a gun** (pointing the top edge forward toward your monitor) and tap **"CALIBRATE"**.
5. Physically move your phone around to aim on the desktop screen. **Jerk the phone forward** forcefully to shoot!

---

## 📂 Project Structure

```text
src/
├── components/
│   ├── Environment.tsx     # Procedural 3D city, rain, and lighting
│   ├── MobileController.tsx # HTML5 sensor logic & WebSocket broadcaster
│   ├── PlayerRig.tsx       # First-person camera, WebSocket receiver & physics
│   ├── Enemy.tsx           # Rapier rigidbodies and ragdoll collapse math
│   ├── EnemyManager.tsx    # Wave spawning system
│   ├── Weapon.tsx          # 3D gun model rendering and recoil logic
│   └── HUD.tsx             # Tailwind-powered glassmorphism UI overlays
├── store/
│   ├── useGameStore.ts     # Zustand global state (Health, Ammo, Score)
│   └── ControllerState.ts  # Singleton for tracking raw WebSocket input
└── utils/
    └── AudioEngine.ts      # Native Web Audio API for spatial sound
```

---

## 🛡️ Security & Privacy
This repository contains no hardcoded IP addresses or external API keys. The local IP address resolution for the mobile pairing is handled dynamically at runtime using Node's `os.networkInterfaces()` within `vite.config.ts`. 

---

*Built with ❤️ pushing the boundaries of WebGL.*
