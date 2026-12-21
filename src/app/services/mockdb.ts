import { Task } from "./task.model";

/** Mock data from the assessment's sample payload. Not real security. */
export const MOCK_DB = {
  auth: {
    users: [{ username: 'admin', password: 'Admin@123', displayName: 'Admin User' }],
  },
  uiConfig: {
    toasts: { loginError: 'Invalid username or password' },
  },
  tasks: [
    {
      id: 1,
      name: 'Design Login Screen',
      status: 'In Progress',
      assignedTo: 'John Doe',
      priority: 'High',
      description: 'Create responsive login screen with validation',
      imageUrl: 'task-placeholder.svg',
      details: { createdDate: '2026-03-01', dueDate: '2026-03-10', notes: 'Ensure mobile-first design' },
    },
    {
      id: 2,
      name: 'Implement Task Table',
      status: 'Completed',
      assignedTo: 'Jane Smith',
      priority: 'Medium',
      description: 'Display task list in table view',
      imageUrl: 'task-placeholder.svg',
      details: { createdDate: '2026-03-02', dueDate: '2026-03-08', notes: 'Add sorting if possible' },
    },
  ] as Task[],
};