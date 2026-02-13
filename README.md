# Teleprompter

A browser-based floating teleprompter for video calls. Uses Chrome's Document Picture-in-Picture API to create an always-on-top scrolling text overlay that floats above Microsoft Teams, Zoom, or any other app — no installation required.

## Why This Exists

Reading notes during video calls means looking away from the camera. This teleprompter floats a small window near your webcam so you can read while maintaining eye contact.

## Prerequisites

- **Node.js 18+** — [Download here](https://nodejs.org/)
- **Chrome 116+** or **Edge 116+** (required for Document Picture-in-Picture API)

## Quick Start

```bash
git clone git@github.com:nakurian/teleprompt.git
cd teleprompt
npm install
npm run dev
```

Open **http://localhost:3000** in Chrome or Edge.

## How to Use

1. **Paste your script** into the text editor — formatting from websites (paragraphs, headings, lists) is automatically preserved
2. Click **Float** to launch the always-on-top floating window
3. **Position the floating window** near your webcam
4. Click **Play** to start scrolling (or press `Space`)
5. **Adjust speed, font size, and background opacity** from the control bar at the bottom of the main page
6. Open your video call app — the floating window stays on top

### Controls

| Control | Description |
|---------|-------------|
| **Play / Pause** | Start or stop auto-scrolling |
| **Speed** (1–10) | Scroll speed — 1 is a slow crawl, 10 is fast |
| **Size** (18–64px) | Font size in the teleprompter |
| **BG** (30–100%) | Background darkness of the teleprompter |
| **Reset** | Stop scrolling and jump back to the top |
| **Edit / Prompter** | Switch between text editor and teleprompter preview |
| **Float / Unfloat** | Open or close the floating Picture-in-Picture window |

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `Arrow Up` / `Arrow Down` | Adjust scroll speed |
| `+` / `-` | Adjust font size |
| `Escape` | Stop and reset to top |

> Keyboard shortcuts are disabled while typing in the text editor.

## Browser Support

| Browser | Supported | Notes |
|---------|-----------|-------|
| Chrome 116+ | Yes | Full Document PiP support |
| Edge 116+ | Yes | Full support (Chromium-based) |
| Firefox | No | Document PiP API not available |
| Safari | No | Document PiP API not available |

This covers the typical setup for Teams/Zoom users on desktop.

## Tech Stack

- **Next.js 16** with App Router
- **React 19** + TypeScript
- **Tailwind CSS v4**
- **Zustand** for state management
- **Document Picture-in-Picture API** for the floating always-on-top window

## Project Structure

```
src/
├── app/
│   ├── page.tsx               # Main page — composes all components
│   ├── layout.tsx             # Root layout with metadata
│   └── globals.css            # Tailwind imports + custom styles
├── components/
│   ├── Teleprompter.tsx       # Scrolling text display with reading guideline
│   ├── TextEditor.tsx         # Script input with HTML paste support
│   ├── ControlBar.tsx         # Playback, display controls, and keyboard shortcuts
│   └── PipLauncher.tsx        # Float/unfloat button with browser support detection
├── hooks/
│   ├── useAutoScroll.ts       # 60fps scroll engine with fractional pixel accumulator
│   └── usePictureInPicture.ts # Document PiP window lifecycle management
└── stores/
    └── teleprompterStore.ts   # Zustand state (text, speed, fontSize, opacity, playback)
```

## How It Works

The app uses the [Document Picture-in-Picture API](https://developer.chrome.com/docs/web-platform/document-picture-in-picture/) to move the teleprompter DOM node into a browser-managed floating window. This window is always-on-top at the OS level, so it floats above Teams, Zoom, or any other app.

Key technical details:
- The floating window **shares the same JavaScript context** as the main page — Zustand state, React hooks, and event handlers all work seamlessly across both windows
- Stylesheets are **copied into the PiP window** so the teleprompter renders identically
- The scroll engine uses **requestAnimationFrame** at 60fps with a **fractional pixel accumulator** — this allows sub-pixel scroll speeds (e.g., 0.15 px/frame at speed 1) without the browser rounding them to zero
- When the floating window is closed, the teleprompter DOM node is **moved back** to the main page automatically

## Notes

- The floating window is always-on-top, managed by the OS through the browser's PiP API
- Pasting from websites preserves paragraph structure, headings, and list formatting
- The control bar stays in the main browser tab — the floating window only shows the scrolling text
- Closing the floating window returns the teleprompter back to the main page
- True window transparency (seeing through to the desktop) is not possible with Document PiP — that would require an Electron wrapper

## License

Private project.
