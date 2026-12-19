// Jab list khaali ho tab dikhne wala friendly box.
const EmptyState = ({ icon: Icon, title, text, action }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 px-6 py-10 text-center dark:border-slate-800">
    {Icon && (
      <span className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <Icon className="size-6" />
      </span>
    )}
    <p className="font-semibold text-slate-700 dark:text-slate-200">{title}</p>
    {text && <p className="mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">{text}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
