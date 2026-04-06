export interface Task {
  id: string;
  name: string;
  status: string;
  statusColor: string;
  priority: 'urgent' | 'high' | 'normal' | 'low' | null;
  assignees: { id: number; username: string; color: string }[];
  tags: string[];
  due_date: number | null;
  url: string;
  list: string;
  updated: number;
}

export interface TasksResponse {
  tasks: Task[];
  cached: boolean;
  fetchedAt: number;
}

export type ViewMode = 'kanban' | 'assignee' | 'deadline';
