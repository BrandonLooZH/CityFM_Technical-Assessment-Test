export type TaskStatus = 'To Do' | 'In Progress' | 'Completed';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Project {
  projectId: number;
  projectName: string;
  projectParticipants: string[];
  projectStatus: TaskStatus;
  projectPriority: TaskPriority;
  projectDescription: string;
  projectDetails: { projectCreatedDate: string; projectDueDate: string };
}

export interface Task {
  id: number;
  belongsTo: number;
  name: string;
  status: TaskStatus;
  assignedTo: string;
  priority: TaskPriority;
  description: string;
  imageUrl: string;
  details: { createdDate: string; dueDate: string; notes: string };
}

export type NewProject = Omit<Project, 'projectId'>;
export type NewTask = Omit<Task, 'id'>;
