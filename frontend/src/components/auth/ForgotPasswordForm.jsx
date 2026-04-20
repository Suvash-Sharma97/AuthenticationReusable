import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!email) {
      setMessage('Email is required');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.forgotPassword({ email });
      setMessage(response.data.message);
      setTimeout(() => navigate(`/verify-reset-otp?email=${encodeURIComponent(email)}`), 700);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to start reset flow');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Forgot Password" subtitle="Get OTP to reset your password">
      <form className="auth-form" onSubmit={onSubmit}>
        <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <LoaderButton type="submit" loading={loading}>Send Reset OTP</LoaderButton>
      </form>

      <FeedbackMessage type={message.toLowerCase().includes('failed') ? 'error' : 'success'} message={message} />

      <p className="switch-link">
        Go back to <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  );
}
