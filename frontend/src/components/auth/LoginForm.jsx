import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import { useAuth } from '../../context/AuthContext';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

export default function LoginForm() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!identifier || !password) {
      setError('Email/username and password are required');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.login({ identifier, password });
      login(response.data.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Welcome Back" subtitle="Login with your email or username">
      <form className="auth-form" onSubmit={onSubmit}>
        <InputField label="Email or Username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} />
        <InputField label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <LoaderButton type="submit" loading={loading}>Login</LoaderButton>
      </form>

      <FeedbackMessage type="error" message={error} />

      <div className="link-row">
        <Link to="/signup">Create account</Link>
        <Link to="/forgot-password">Forgot password?</Link>
      </div>
    </AuthCard>
  );
}
