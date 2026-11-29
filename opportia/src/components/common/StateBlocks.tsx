import React from 'react';

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
      <div>
        <h1 className="op-page-title mb-1">{title}</h1>
        {subtitle && <p className="small op-text-secondary mb-0">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function EmptyState({
  icon = 'bi-inbox',
  title,
  message,
  action,
}: {
  icon?: string;
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="op-card p-5 text-center">
      <i className={`bi ${icon} fs-2 op-text-secondary`} />
      <h2 className="op-heading fs-5 fw-bold mt-2 mb-1">{title}</h2>
      <p className="small op-text-secondary mb-3">{message}</p>
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2" role="alert">
      <div className="small">
        <i className="bi bi-exclamation-triangle-fill me-2" />
        {message}
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn btn-sm btn-outline-danger">
          Retry
        </button>
      )}
    </div>
  );
}

export function LoadingSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="row g-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="col-md-4">
          <div className="op-card p-4 placeholder-glow">
            <span className="placeholder col-6 mb-2" />
            <span className="placeholder col-10 mb-2" />
            <span className="placeholder col-8" />
          </div>
        </div>
      ))}
    </div>
  );
}
