/** UI text and wizard steps, from the assessment's sample `uiConfig`. */
export const UI_CONFIG = {
  toasts: {
    loginSuccess: 'Login successful',
    loginError: 'Invalid username or password',
    taskCreated: 'Task created successfully',
    taskUpdated: 'Task updated successfully',
    taskDeleted: 'Task deleted',
    validationError: 'Please fix validation errors',
    saveError: "Couldn't save the task. Please try again.",
  },
  steps: ['Task Information', 'Assignment Details', 'Review & Submit'],
} as const;
