import apiClient from './client';

export const authApi = {
  signup: (payload) => apiClient.post('/api/auth/signup', payload),
  verifySignupOtp: (payload) => apiClient.post('/api/auth/verify-otp', payload),
  resendSignupOtp: (payload) => apiClient.post('/api/auth/resend-otp', payload),
  login: (payload) => apiClient.post('/api/auth/login', payload),
  forgotPassword: (payload) => apiClient.post('/api/password/forgot', payload),
  verifyResetOtp: (payload) => apiClient.post('/api/password/verify-otp', payload),
  resetPassword: (payload) => apiClient.post('/api/password/reset', payload),
  getProfile: () => apiClient.get('/api/users/me')
};
