import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

export default function ResetPasswordForm() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || '');
  const [resetToken, setResetToken] = useState(location.state?.resetToken || '');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!location.state?.resetToken) {
      setMessage('Reset token missing. Please verify OTP again.');
    }
  }, [location.state]);

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!email || !resetToken || newPassword.length < 8) {
      setMessage('Provide email, reset token, and password (min 8 chars)');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.resetPassword({ email, resetToken, newPassword });
      setMessage(response.data.message);
      setTimeout(() => navigate('/login'), 900);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Password reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Reset Password" subtitle="Set your new password securely">
      <form className="auth-form" onSubmit={onSubmit}>
        <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <InputField label="Reset Token" value={resetToken} onChange={(e) => setResetToken(e.target.value)} />
        <InputField label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <LoaderButton type="submit" loading={loading}>Reset Password</LoaderButton>
      </form>

      <FeedbackMessage type={message.toLowerCase().includes('failed') || message.toLowerCase().includes('missing') ? 'error' : 'success'} message={message} />

      <p className="switch-link">
        Back to <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  );
}
