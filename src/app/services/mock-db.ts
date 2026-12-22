import { UI_CONFIG } from '../config/ui-config';
import { Project, Task } from './task.model';

/** Mock data from the assessment's sample payload. Not real security. */
export const MOCK_DB = {
  auth: {
    users: [{ username: 'admin', password: 'Admin@123', displayName: 'Admin User' }],
  },
  uiConfig: UI_CONFIG,
  projects: [
    {
      projectId: 1,
      projectName: 'City FM Technical Assessment Test',
      projectParticipants: ['Andrew', 'Biyonce', 'Cassandra'],
      projectStatus: 'In Progress',
      projectPriority: 'High',
      projectDescription: 'Create A Simple Task Management Website',
      projectDetails: { projectCreatedDate: '2026-12-21', projectDueDate: '2026-12-25' },
    },{
      projectId: 2,
      projectName: 'Gunpla Showcase',
      projectParticipants: ['Cyrus'],
      projectStatus: 'Complete',
      projectPriority: 'High',
      projectDescription: '',
      projectDetails: { projectCreatedDate: '2026-12-21', projectDueDate: '2026-12-25' },
    },
  ] as Project[],
  tasks: [
    {
      id: 1,
      belongsTo: 1,
      name: 'Design Login Screen',
      status: 'In Progress',
      assignedTo: 'Andrew',
      priority: 'High',
      description: 'Create responsive login screen with validation',
      imageUrl: 'task-placeholder.svg',
      details: {
        createdDate: '2026-03-01',
        dueDate: '2026-03-10',
        notes: 'Ensure mobile-first design',
      },
    },
    {
      id: 2,
      belongsTo: 1,
      name: 'Implement Task Table',
      status: 'Completed',
      assignedTo: 'Biyonce',
      priority: 'Medium',
      description: 'Display task list in table view',
      imageUrl: 'task-placeholder.svg',
      details: {
        createdDate: '2026-03-02',
        dueDate: '2026-03-08',
        notes: 'Add sorting if possible',
      },
    },
  ] as Task[],
};
