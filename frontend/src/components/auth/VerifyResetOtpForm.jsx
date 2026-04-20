import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

export default function VerifyResetOtpForm() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!email || !otp) {
      setMessage('Email and OTP are required');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.verifyResetOtp({ email, otp });
      const resetToken = response.data.data.resetToken;
      navigate('/reset-password', { state: { email, resetToken } });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Verify Reset OTP" subtitle="Verify code before setting a new password">
      <form className="auth-form" onSubmit={onSubmit}>
        <InputField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <InputField label="OTP" value={otp} onChange={(e) => setOtp(e.target.value)} maxLength={6} />
        <LoaderButton type="submit" loading={loading}>Verify</LoaderButton>
      </form>
      <FeedbackMessage type="error" message={message} />
    </AuthCard>
  );
}
