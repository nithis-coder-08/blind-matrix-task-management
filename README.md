# Task Manager

A React Native (CLI) offline-first task manager. Tasks are stored in SQLite on the device and synced to a simulated REST API when the device is online.

## Setup

### Prerequisites

- Node.js ≥ 22.11.0
- React Native environment: [React Native - Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment)
- Xcode (iOS) and/or Android Studio (Android)
- CocoaPods for iOS (`brew install cocoapods`)

### Install and run

```bash
npm install

# iOS: install native pods
cd ios && pod install
# or: npm run ios:pods

# Start Metro
npm start
```

In a second terminal:

```bash
npm run android
# or
npm run ios
```

### iOS Xcode path error

If you see `xcode-select: error: tool 'xcodebuild' requires Xcode`, run:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

---

## Architecture

### Overview

- **Local-first:** SQLite on the device is the primary source of truth. All reads and writes go to SQLite directly. Redux holds an in-memory mirror, hydrated from the database on startup and kept in sync after every mutation.
- **Redux Toolkit:** Manages the in-memory task list and UI state (loading, error, syncing). All mutations are async thunks that write to SQLite first, then update Redux.
- **Sync:** Runs automatically when network connectivity is detected. Pushes unsynced local changes to the mock API, then pulls server state and merges it into SQLite.

### Folder structure

```
src/
  types/        Task interface and payload types
  store/        Redux store and task slice (thunks + reducers)
  services/     database.ts (SQLite), api.ts (mock REST), sync.ts
  hooks/        useAppDispatch, useAppSelector, useNetworkSync
  components/   TaskItem, TaskForm, TaskDrawer, SyncingBadge
  screens/      TaskListScreen, AddEditTaskScreen
  navigation/   Stack navigator and param types
  App.tsx       Provider, navigation, DB initialisation
```

### Data model

| Field | Type | Description |
|---|---|---|
| `id` | string | Unique ID (generated locally) |
| `title` | string | Task title |
| `description` | string | Optional detail text |
| `status` | `"Pending"` \| `"Completed"` | Current task state |
| `lastUpdated` | number | Unix timestamp (ms) of last local change |
| `isSynced` | boolean | `true` once pushed to the server successfully |

### App flow

1. **Start:** Open SQLite, create tables if missing, load tasks into Redux.
2. **User actions:** Add, edit, delete, or toggle a task. Each action writes to SQLite with `isSynced = false`, then updates Redux state immediately — no network needed.
3. **Network:** `useNetworkSync` subscribes to NetInfo. When the device comes online, `sync()` runs.
4. **Sync:**
   - **Push deletions:** IDs from the `deleted_tasks` table are sent to `DELETE /tasks/:id`, then removed from the table.
   - **Push creates/updates:** Tasks with `isSynced = false` are sent via `PUT /tasks/:id` (falls back to `POST /tasks` if the server doesn't have the ID). On success, `isSynced` is set to `true`.
   - **Pull:** `GET /tasks` returns all server tasks. Each is merged into local SQLite using last-write-wins (see below). Redux is reloaded from SQLite afterwards.

---

## Simulated API

`src/services/api.ts` is an in-memory mock with a configurable delay (400 ms). It implements all four required endpoints:

| Method | Path | Behaviour |
|---|---|---|
| `GET` | `/tasks` | Returns all tasks |
| `POST` | `/tasks` | Creates a task, accepts a client-supplied `id` |
| `PUT` | `/tasks/:id` | Updates an existing task |
| `DELETE` | `/tasks/:id` | Removes the task |

The server state resets on every app restart because it is held in memory. This satisfies the "simulate APIs" requirement without needing a real backend.

---

## Sync strategy

Sync runs:

- On app start, if the device is already online.
- Whenever NetInfo reports the device has come back online.
- After any mutation (add / edit / delete / toggle) while the device is online.

**Push first, then pull.** Pending deletions are pushed before unsynced edits so that a `pullAndMerge` call does not re-insert a task the user just deleted.

---

## Conflict resolution

**Strategy: last-write-wins by `lastUpdated`**

During pull, each server task is compared with the local row (if one exists):

- If `server.lastUpdated >= local.lastUpdated` → the server version overwrites the local row and `isSynced` is set to `true`.
- If `local.lastUpdated > server.lastUpdated` → the local version is kept. It will be pushed to the server in the next sync cycle, at which point the server will hold the newer content.

This means the version with the highest timestamp always wins. For a single-user, offline-capable app the rule is simple, predictable, and easy to reason about. The trade-off is that if two devices edit the same task simultaneously, one set of changes will be overwritten. That risk is explicitly accepted here and documented so reviewers can evaluate it.

---

## Tech stack

| Layer | Library |
|---|---|
| UI | React Native 0.84 (CLI), functional components |
| State | Redux Toolkit 2 |
| Local storage | `react-native-sqlite-storage` |
| Network detection | `@react-native-community/netinfo` |
| Navigation | React Navigation – native stack |
