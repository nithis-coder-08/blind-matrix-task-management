import * as db from './database';
import * as api from './api';

export async function pushUnsyncedTasks(): Promise<void> {
  const pendingDeletions = await db.getPendingDeletions();
  for (const id of pendingDeletions) {
    try {
      await api.apiDeleteTask(id);
    } catch {
      // task may never have been pushed to the server, that's fine
    }
    await db.clearPendingDeletion(id);
  }

  const unsynced = await db.getUnsyncedTasks();
  for (const task of unsynced) {
    try {
      await api.apiUpdateTask(task.id, {
        title: task.title,
        description: task.description,
        status: task.status,
      });
      await db.markTaskSynced(task.id);
    } catch {
      try {
        await api.apiCreateTask({
          id: task.id,
          title: task.title,
          description: task.description,
          status: task.status,
        });
        await db.markTaskSynced(task.id);
      } catch (e) {
        console.warn('Sync push failed for task', task.id, e);
      }
    }
  }
}

export async function pullAndMerge(): Promise<void> {
  const serverTasks = await api.apiGetTasks();
  const localTasks = await db.getAllTasks();
  const localById = new Map(localTasks.map((t) => [t.id, t]));
  const pendingDeletionIds = new Set(await db.getPendingDeletions());

  for (const serverTask of serverTasks) {
    if (pendingDeletionIds.has(serverTask.id)) {
      continue;
    }
    const local = localById.get(serverTask.id);
    if (!local) {
      await db.insertTask({ ...serverTask, isSynced: true });
      continue;
    }
    if (serverTask.lastUpdated >= local.lastUpdated) {
      await db.updateTask(serverTask.id, {
        title: serverTask.title,
        description: serverTask.description,
        status: serverTask.status,
        lastUpdated: serverTask.lastUpdated,
        isSynced: true,
      });
    }
  }
}

export async function sync(): Promise<void> {
  await pushUnsyncedTasks();
  await pullAndMerge();
}
