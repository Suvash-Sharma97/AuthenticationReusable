export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="auth-card">
      <h1>{title}</h1>
      {subtitle ? <p className="subtitle">{subtitle}</p> : null}
      {children}
    </div>
  );
}
