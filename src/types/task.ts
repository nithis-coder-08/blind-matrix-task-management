export type TaskStatus = 'Pending' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  lastUpdated: number;
  isSynced: boolean;
}

export interface CreateTaskPayload {
  id?: string;
  title: string;
  description: string;
  status?: TaskStatus;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: TaskStatus;
}
