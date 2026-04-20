export default function FeedbackMessage({ type = 'success', message }) {
  if (!message) return null;
  return <div className={`message ${type}`}>{message}</div>;
}
