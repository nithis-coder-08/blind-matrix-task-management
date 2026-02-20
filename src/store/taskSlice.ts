import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { Task, TaskStatus } from '../types/task';
import * as db from '../services/database';

export const loadTasksFromDb = createAsyncThunk('tasks/loadFromDb', async () => {
  return db.getAllTasks();
});

export const addTask = createAsyncThunk(
  'tasks/add',
  async (payload: { title: string; description: string }) => {
    const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const now = Date.now();
    const task: Task = {
      id,
      title: payload.title,
      description: payload.description,
      status: 'Pending',
      lastUpdated: now,
      isSynced: false,
    };
    await db.insertTask(task);
    return task;
  }
);

export const updateTask = createAsyncThunk(
  'tasks/update',
  async (
    { id, updates }: { id: string; updates: { title?: string; description?: string; status?: TaskStatus } },
    { getState, rejectWithValue }
  ) => {
    const state = getState() as { tasks: { items: Task[] } };
    const existing = state.tasks.items.find((t) => t.id === id);
    if (!existing) return rejectWithValue('Task not found');
    const now = Date.now();
    const updated: Task = {
      ...existing,
      ...updates,
      lastUpdated: now,
      isSynced: false,
    };
    await db.updateTask(id, {
      title: updated.title,
      description: updated.description,
      status: updated.status,
      lastUpdated: updated.lastUpdated,
      isSynced: false,
    });
    return updated;
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/delete',
  async (id: string, { dispatch }) => {
    await db.deleteTask(id);
    dispatch(requestSync());
    return id;
  }
);

export const markTaskSynced = createAsyncThunk(
  'tasks/markSynced',
  async (id: string) => {
    await db.markTaskSynced(id);
    return id;
  }
);

interface TaskState {
  items: Task[];
  loading: boolean;
  error: string | null;
  isSyncing: boolean;
  syncRequested: number;
}

const initialState: TaskState = {
  items: [],
  loading: true,
  error: null,
  isSyncing: false,
  syncRequested: 0,
};

const taskSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.items = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setSyncing: (state, action: PayloadAction<boolean>) => {
      state.isSyncing = action.payload;
    },
    requestSync: (state) => {
      state.syncRequested += 1;
    },
    clearSyncRequest: (state) => {
      state.syncRequested = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTasksFromDb.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadTasksFromDb.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.error = null;
      })
      .addCase(loadTasksFromDb.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to load tasks';
      })
      .addCase(addTask.fulfilled, (state, action) => {
        state.items.unshift(action.payload);
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(markTaskSynced.fulfilled, (state, action) => {
        const t = state.items.find((i) => i.id === action.payload);
        if (t) t.isSynced = true;
      });
  },
});

export const { setTasks, clearError, setSyncing, requestSync, clearSyncRequest } = taskSlice.actions;
export default taskSlice.reducer;
