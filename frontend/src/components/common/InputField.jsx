export default function InputField({ label, error, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
      {error ? <small className="error-text">{error}</small> : null}
    </label>
  );
}
