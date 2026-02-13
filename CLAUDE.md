# CLAUDE.md — Project Guide for Claude Code

## Project
Teleprompt — a floating teleprompter for video calls with two modes:
- **Browser mode** (`npm run dev`) — Chrome/Edge Document PiP API
- **Electron mode** (`npm run electron:dev`) — true transparent overlay

## Tech Stack
- Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Zustand 5
- Electron 35 (optional, for transparent overlay)
- BroadcastChannel API for cross-window state sync

## Commands
- `npm run dev` — Start Next.js dev server (browser mode)
- `npm run electron:dev` — Start Next.js + Electron (transparent overlay mode)
- `npm run build` — Production build (Next.js only)
- `npx tsc --noEmit` — Type-check without emitting

## Architecture

### State Management
- Single Zustand store: `src/stores/teleprompterStore.ts`
- BroadcastChannel middleware syncs state between Electron windows (same localhost origin)
- New windows request full state via `request-state` / `full-state` handshake
- `isReceiving` guard prevents infinite broadcast loops

### Electron
- `electron/main.js` — **plain CommonJS** (not TypeScript — `tsx` cannot run Electron's main process)
- `electron/preload.js` — exposes `window.electronAPI` via contextBridge
- Global shortcut `Cmd+Shift+L` toggles overlay click-through lock
- Overlay starts interactive (moveable/resizable), user locks when positioned

### Routes
- `/` — Main app (editor, controls, teleprompter)
- `/overlay` — Transparent overlay (Electron only, loaded in frameless window)

## Key Patterns
- `PipLauncher.tsx` auto-detects Electron (`window.electronAPI`) vs browser and renders appropriate UI
- Teleprompter component is shared between main window and overlay — no duplication
- Auto-scroll uses `requestAnimationFrame` with fractional pixel accumulator for sub-pixel speeds
- Overlay drag handle uses `-webkit-app-region: drag` CSS (cast as `React.CSSProperties`)

## Things to Know
- Electron main process must run via `electron .`, never via `tsx` or `node`
- `setIgnoreMouseEvents(true, { forward: true })` — hover-based unlock is unreliable due to IPC latency; use explicit lock/unlock instead
- macOS transparent windows need: `transparent: true`, `frame: false`, `hasShadow: false`
- BroadcastChannel only delivers messages to *other* windows (not the sender), and only messages sent *after* subscription
- The `package.json` `"main"` field points to `electron/main.js` (used by Electron, ignored by Next.js)

## File Overview
```
electron/main.js              — Electron main process (windows, IPC, global shortcuts)
electron/preload.js            — contextBridge for secure renderer ↔ main communication
src/app/page.tsx               — Main page composition
src/app/overlay/page.tsx       — Transparent overlay route
src/stores/teleprompterStore.ts — Zustand store + BroadcastChannel sync
src/components/PipLauncher.tsx — Float button (Electron-aware)
src/components/Teleprompter.tsx — Scrolling text display
src/components/ControlBar.tsx  — Playback/display controls + keyboard shortcuts
src/components/TextEditor.tsx  — Script input with HTML paste conversion
src/hooks/useAutoScroll.ts     — 60fps scroll engine
src/hooks/usePictureInPicture.ts — Browser Document PiP lifecycle
src/types/electron.d.ts        — TypeScript declarations for window.electronAPI
```
