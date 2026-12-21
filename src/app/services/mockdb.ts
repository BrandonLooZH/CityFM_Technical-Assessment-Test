/** Mock data from the assessment's sample payload. Not real security. */
export const MOCK_DB = {
  auth: {
    users: [{ username: 'admin', password: 'Admin@123', displayName: 'Admin User' }],
  },
  uiConfig: {
    toasts: { loginError: 'Invalid username or password' },
  },
};
