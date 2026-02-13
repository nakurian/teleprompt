# Teleprompter

A browser-based floating teleprompter for video calls. Uses Chrome's Document Picture-in-Picture API to create an always-on-top scrolling text overlay that floats above Microsoft Teams, Zoom, or any other app — no installation required.

## Why This Exists

Reading notes during video calls means looking away from the camera. This teleprompter floats a small window near your webcam so you can read while maintaining eye contact.

## Quick Start

```bash
git clone <your-repo-url>
cd teleprompt
npm install
npm run dev
```

Open **http://localhost:3000** in Chrome or Edge.

## How to Use

1. **Paste your script** into the text editor
2. Click **Float** to launch the always-on-top floating window
3. Position the floating window near your webcam
4. Click **Play** to start scrolling
5. Adjust speed, font size, and background opacity from the control bar

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `Arrow Up` / `Arrow Down` | Adjust scroll speed |
| `+` / `-` | Adjust font size |
| `Escape` | Stop and reset to top |

> Keyboard shortcuts are disabled while typing in the text editor.

## Browser Support

| Browser | Supported |
|---------|-----------|
| Chrome 116+ | Yes |
| Edge 116+ | Yes |
| Firefox | No — Document PiP API not available |
| Safari | No — Document PiP API not available |

This covers the typical setup for Teams/Zoom users on desktop.

## Tech Stack

- **Next.js** with App Router
- **React 19** + TypeScript
- **Tailwind CSS v4**
- **Zustand** for state management
- **Document Picture-in-Picture API** for the floating window

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── Teleprompter.tsx      # Scrolling text display
│   ├── TextEditor.tsx        # Script input with HTML paste support
│   ├── ControlBar.tsx        # Playback and display controls
│   └── PipLauncher.tsx       # Float/unfloat button
├── hooks/
│   ├── useAutoScroll.ts      # 60fps scroll engine with fractional accumulator
│   └── usePictureInPicture.ts # Document PiP window management
└── stores/
    └── teleprompterStore.ts  # Zustand state store
```

## Notes

- The floating window is always-on-top, managed by the OS through the browser's PiP API
- Pasting from websites preserves paragraph structure, headings, and list formatting
- The control bar stays in the main browser tab — the floating window only shows the scrolling text
- Closing the floating window returns the teleprompter back to the main page
