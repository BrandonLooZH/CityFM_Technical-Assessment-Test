export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  name: string;
  status: TaskStatus;
  assignedTo: string;
  priority: TaskPriority;
  description: string;
  imageUrl: string;
  details: { createdDate: string; dueDate: string; notes: string };
}

export type NewTask = Omit<Task, 'id'>;