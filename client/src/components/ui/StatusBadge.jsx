import { STATUS_BADGE_STYLES } from '../../constants/applications';

const STATUS_DOT_STYLES = {
  Applied: 'bg-blue-600',
  'Under Review': 'bg-amber-600',
  Shortlisted: 'bg-indigo-600',
  Interview: 'bg-purple-600',
  Offer: 'bg-emerald-600',
  Rejected: 'bg-rose-600',
};

export default function StatusBadge({ status }) {
  const style = STATUS_BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  const dotStyle = STATUS_DOT_STYLES[status] || 'bg-slate-500';
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotStyle}`} aria-hidden="true" />
      {status}
    </span>
  );
}
