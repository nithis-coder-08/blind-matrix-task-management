import type { Task } from '../types/task';

export type RootStackParamList = {
  TaskList: undefined;
  AddEditTask: { task?: Task };
};
