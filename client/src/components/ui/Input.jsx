export default function Input({
  label,
  id,
  error,
  as = 'input',
  className = '',
  children,
  ...props
}) {
  const baseClass =
    'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100';

  const Tag = as;

  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <Tag id={id} className={`${baseClass} ${error ? 'border-rose-500' : ''} ${className}`} {...props}>
        {children}
      </Tag>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
