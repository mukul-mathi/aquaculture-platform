export default function AlertBox({ type = 'info', message }) {
  const styles = {
    info:    'bg-blue-100 text-blue-800 border-blue-300',
    success: 'bg-green-100 text-green-800 border-green-300',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    error:   'bg-red-100 text-red-800 border-red-300',
  };
  return (
    <div className={`border rounded p-3 text-sm ${styles[type]}`}>
      {message}
    </div>
  );
}
