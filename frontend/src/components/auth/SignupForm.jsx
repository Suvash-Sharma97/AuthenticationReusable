import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/authApi';
import AuthCard from '../common/AuthCard';
import FeedbackMessage from '../common/FeedbackMessage';
import InputField from '../common/InputField';
import LoaderButton from '../common/LoaderButton';

const initialForm = {
  name: '',
  username: '',
  email: '',
  password: '',
  dateOfBirth: ''
};

export default function SignupForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Name is required';
    if (!form.username.trim()) nextErrors.username = 'Username is required';
    if (!form.email.trim()) nextErrors.email = 'Email is required';
    if (!form.password || form.password.length < 8) nextErrors.password = 'Password must be at least 8 characters';
    if (!form.dateOfBirth) nextErrors.dateOfBirth = 'Date of birth is required';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authApi.signup(form);
      setMessage(response.data.message);
      setTimeout(() => {
        navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`);
      }, 700);
    } catch (error) {
      const apiErrors = error.response?.data?.data;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors(apiErrors);
      }
      setMessage(error.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="Create Account" subtitle="Sign up to receive verification OTP on email">
      <form className="auth-form" onSubmit={onSubmit}>
        <InputField label="Name" name="name" value={form.name} onChange={onChange} error={errors.name} />
        <InputField label="Username" name="username" value={form.username} onChange={onChange} error={errors.username} />
        <InputField label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
        <InputField label="Password" name="password" type="password" value={form.password} onChange={onChange} error={errors.password} />
        <InputField label="Date of Birth" name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={onChange} error={errors.dateOfBirth} />

        <LoaderButton type="submit" loading={loading}>Sign Up</LoaderButton>
        <FeedbackMessage type={message.includes('failed') ? 'error' : 'success'} message={message} />
      </form>

      <p className="switch-link">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  );
}
