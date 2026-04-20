import { useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, setUser, logout } = useAuth();
  const [loading, setLoading] = useState(!user);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadProfile() {
      if (user) {
        setLoading(false);
        return;
      }

      try {
        const response = await authApi.getProfile();
        setUser(response.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [setUser, user]);

  if (loading) {
    return <div className="centered">Loading dashboard...</div>;
  }

  if (error) {
    return <div className="centered error-text">{error}</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <button className="secondary-btn" onClick={logout}>Logout</button>
      </header>

      <div className="profile-card">
        <h2>User Details</h2>
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Username:</strong> {user?.username}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Date of Birth:</strong> {user?.dateOfBirth}</p>
      </div>
    </div>
  );
}
