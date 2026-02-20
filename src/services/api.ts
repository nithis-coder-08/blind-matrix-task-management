import type { Task, CreateTaskPayload, UpdateTaskPayload } from '../types/task';
import { API_DELAY_MS } from '../constants';

let mockServerTasks: Map<string, Task> = new Map();

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiGetTasks(): Promise<Task[]> {
  await delay(API_DELAY_MS);
  return Array.from(mockServerTasks.values()).sort((a, b) => b.lastUpdated - a.lastUpdated);
}

export async function apiCreateTask(payload: CreateTaskPayload): Promise<Task> {
  await delay(API_DELAY_MS);
  const id = payload.id ?? `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const now = Date.now();
  const task: Task = {
    id,
    title: payload.title,
    description: payload.description,
    status: payload.status ?? 'Pending',
    lastUpdated: now,
    isSynced: true,
  };
  mockServerTasks.set(id, task);
  return task;
}

export async function apiUpdateTask(id: string, payload: UpdateTaskPayload): Promise<Task> {
  await delay(API_DELAY_MS);
  const existing = mockServerTasks.get(id);
  if (!existing) {
    throw new Error(`Task not found: ${id}`);
  }
  const now = Date.now();
  const updated: Task = {
    ...existing,
    ...payload,
    lastUpdated: now,
    isSynced: true,
  };
  mockServerTasks.set(id, updated);
  return updated;
}

export async function apiDeleteTask(id: string): Promise<void> {
  await delay(API_DELAY_MS);
  mockServerTasks.delete(id);
}
