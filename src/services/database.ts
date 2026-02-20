import SQLite from 'react-native-sqlite-storage';
import type { Task } from '../types/task';
import { DB_NAME } from '../constants';

SQLite.enablePromise(true);

const TABLE_TASKS = 'tasks';
const TABLE_DELETED = 'deleted_tasks';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function openDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }
  const db = await SQLite.openDatabase({
    name: DB_NAME,
    location: 'default',
  });
  await db.executeSql(
    `CREATE TABLE IF NOT EXISTS ${TABLE_TASKS} (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('Pending', 'Completed')),
      lastUpdated INTEGER NOT NULL,
      isSynced INTEGER NOT NULL DEFAULT 0
    );`
  );
  await db.executeSql(
    `CREATE TABLE IF NOT EXISTS ${TABLE_DELETED} (
      id TEXT PRIMARY KEY NOT NULL
    );`
  );
  dbInstance = db;
  return db;
}

function rowToTask(row: any): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as Task['status'],
    lastUpdated: row.lastUpdated,
    isSynced: Boolean(row.isSynced),
  };
}

export async function getAllTasks(): Promise<Task[]> {
  const db = await openDatabase();
  const [result] = await db.executeSql(
    `SELECT id, title, description, status, lastUpdated, isSynced FROM ${TABLE_TASKS} ORDER BY lastUpdated DESC;`
  );
  const tasks: Task[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    tasks.push(rowToTask(result.rows.item(i)));
  }
  return tasks;
}

export async function insertTask(task: Task): Promise<void> {
  const db = await openDatabase();
  await db.executeSql(
    `INSERT INTO ${TABLE_TASKS} (id, title, description, status, lastUpdated, isSynced) VALUES (?, ?, ?, ?, ?, ?);`,
    [task.id, task.title, task.description, task.status, task.lastUpdated, task.isSynced ? 1 : 0]
  );
}

export async function updateTask(
  id: string,
  updates: Partial<Pick<Task, 'title' | 'description' | 'status' | 'lastUpdated' | 'isSynced'>>
): Promise<void> {
  const db = await openDatabase();
  const sets: string[] = [];
  const values: any[] = [];
  if (updates.title !== undefined) {
    sets.push('title = ?');
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    sets.push('description = ?');
    values.push(updates.description);
  }
  if (updates.status !== undefined) {
    sets.push('status = ?');
    values.push(updates.status);
  }
  if (updates.lastUpdated !== undefined) {
    sets.push('lastUpdated = ?');
    values.push(updates.lastUpdated);
  }
  if (updates.isSynced !== undefined) {
    sets.push('isSynced = ?');
    values.push(updates.isSynced ? 1 : 0);
  }
  if (sets.length === 0) return;
  values.push(id);
  await db.executeSql(
    `UPDATE ${TABLE_TASKS} SET ${sets.join(', ')} WHERE id = ?;`,
    values
  );
}

export async function deleteTask(id: string): Promise<void> {
  const db = await openDatabase();
  await db.executeSql(`DELETE FROM ${TABLE_TASKS} WHERE id = ?;`, [id]);
  await db.executeSql(
    `INSERT OR IGNORE INTO ${TABLE_DELETED} (id) VALUES (?);`,
    [id]
  );
}

export async function getPendingDeletions(): Promise<string[]> {
  const db = await openDatabase();
  const [result] = await db.executeSql(`SELECT id FROM ${TABLE_DELETED};`);
  const ids: string[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    ids.push(result.rows.item(i).id as string);
  }
  return ids;
}

export async function clearPendingDeletion(id: string): Promise<void> {
  const db = await openDatabase();
  await db.executeSql(`DELETE FROM ${TABLE_DELETED} WHERE id = ?;`, [id]);
}

export async function getUnsyncedTasks(): Promise<Task[]> {
  const db = await openDatabase();
  const [result] = await db.executeSql(
    `SELECT id, title, description, status, lastUpdated, isSynced FROM ${TABLE_TASKS} WHERE isSynced = 0 ORDER BY lastUpdated ASC;`
  );
  const tasks: Task[] = [];
  for (let i = 0; i < result.rows.length; i++) {
    tasks.push(rowToTask(result.rows.item(i)));
  }
  return tasks;
}

export async function markTaskSynced(id: string): Promise<void> {
  await updateTask(id, { isSynced: true });
}
