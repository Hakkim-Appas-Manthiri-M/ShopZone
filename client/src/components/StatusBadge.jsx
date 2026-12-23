export default function StatusBadge({ status }) {
  const key = (status || 'Pending').toLowerCase();
  const map = {
    pending: 'sz-status-pending',
    processing: 'sz-status-processing',
    shipped: 'sz-status-shipped',
    delivered: 'sz-status-delivered',
    cancelled: 'sz-status-cancelled',
  };
  return <span className={`sz-status-badge ${map[key] || 'sz-status-pending'}`}>{status}</span>;
}
