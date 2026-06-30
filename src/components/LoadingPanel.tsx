export const LoadingPanel = ({ label = "Loading data" }: { label?: string }) => (
  <div className="panel loading-panel" role="status" aria-live="polite" aria-label={label}>
    <div className="skeleton skeleton--title" />
    <div className="skeleton-row">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
    <div className="skeleton-row">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
    </div>
    <span className="sr-only">{label}</span>
  </div>
);
