export default function LoaderButton({ loading, children, ...props }) {
  return (
    <button {...props} disabled={loading || props.disabled}>
      {loading ? 'Please wait...' : children}
    </button>
  );
}
