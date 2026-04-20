import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

export default function OtpVerificationForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const verifyOtp = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    if (!email || !otp) {
      setError('Email and OTP are required');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.verifySignupOtp({ email, otp });
      setMessage(response.data.message);
      setTimeout(() => navigate('/login'), 700);
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setMessage('');
    setError('');
    if (!email) {
      setError('Email is required');
      return;
    }

    try {
      const response = await authApi.resendSignupOtp({ email });
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    }
  };

  return (
    <AuthCard title="Verify OTP" subtitle="Enter the verification code sent to your email">
      <form className="auth-form" onSubmit={verifyOtp}>
        <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <InputField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} />
        <LoaderButton type="submit" loading={loading}>Verify OTP</LoaderButton>
      </form>

      <button className="secondary-btn" type="button" onClick={resendOtp}>
        Resend OTP
      </button>

      <FeedbackMessage type="error" message={error} />
      <FeedbackMessage type="success" message={message} />

      <p className="switch-link">
        Back to <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  );
}
