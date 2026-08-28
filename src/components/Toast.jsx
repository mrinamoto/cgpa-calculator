export default function Toast({ toast }) {
  if (!toast) return null;
  const isError = toast.type === 'error';
  return <div className={`toast ${toast.type || 'success'}`} role={isError ? 'alert' : 'status'} aria-live={isError ? 'assertive' : 'polite'}>{toast.message}</div>;
}
