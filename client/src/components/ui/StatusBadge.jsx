import { STATUS_BADGE_STYLES } from '../../constants/applications';

export default function StatusBadge({ status }) {
  const style = STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}>
      {status}
    </span>
  );
}
