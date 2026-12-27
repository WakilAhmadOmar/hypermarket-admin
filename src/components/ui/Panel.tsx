import React from "react";

export function Panel({
  title,
  action,
  className = "",
  children,
}: {
  title?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`hm-panel rounded-[17px] border border-line bg-white p-3.5 sm:p-[17px] xl:p-[22px] shadow-[var(--shadow)] min-w-0 ${className}`}
    >
      {title ? (
        <div className="mb-3 md:mb-4 flex flex-wrap items-center justify-between gap-1.5">
          <h2>{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 md:mb-[22px] flex flex-wrap items-center justify-between gap-2.5">
      <div className="min-w-0">
        <h1>{title}</h1>
        {subtitle ? (
          <p className="mt-1 text-muted text-[12px] md:text-[14px]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </div>
  );
}

export function SplitLayout({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(266px,1fr)] xl:grid-cols-[minmax(0,1.9fr)_minmax(290px,1fr)] gap-3 md:gap-5 items-start">
      <div className="flex flex-col gap-3 sm:gap-3.5 md:gap-4 min-w-0">{left}</div>
      <div className="flex flex-col gap-3 sm:gap-3.5 md:gap-4 min-w-0">{right}</div>
    </div>
  );
}

export function TwoColumnGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-5 items-start ${className}`}
    >
      {children}
    </div>
  );
}

export function ListItemRow({
  left,
  right,
  className = "",
}: {
  left: React.ReactNode;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2.5 py-[15px] border-b border-line last:border-b-0 last:pb-0 ${className}`}
    >
      <div className="min-w-0">{left}</div>
      {right ? <div className="flex flex-wrap items-center gap-2">{right}</div> : null}
    </div>
  );
}

export function TitleLines({
  title,
  sub,
}: {
  title: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <strong className="block">{title}</strong>
      {sub ? (
        <small className="block text-[12px] font-[470] leading-[1.7] text-muted">
          {sub}
        </small>
      ) : null}
    </div>
  );
}
