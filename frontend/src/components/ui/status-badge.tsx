const statusStyles: Record<string, string> = {
  CONFIRMED: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  ACTIVE: "bg-tertiary-fixed text-on-tertiary-fixed-variant",
  PENDING: "bg-secondary-container text-on-secondary-container",
  CANCELLED: "bg-error-container text-on-error-container",
  CHECKED_IN: "bg-primary-fixed text-primary",
  CHECKED_OUT: "bg-surface-container-high text-on-surface-variant",
};

const dotColors: Record<string, string> = {
  CONFIRMED: "bg-tertiary",
  ACTIVE: "bg-tertiary",
  PENDING: "bg-secondary",
  CANCELLED: "bg-error",
  CHECKED_IN: "bg-primary",
  CHECKED_OUT: "bg-outline",
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  showDot?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  label,
  showDot = true,
  className = "",
}: StatusBadgeProps) {
  const key = status.toUpperCase().replace(/\s+/g, "_");
  const style = statusStyles[key] ?? "bg-surface-container text-on-surface-variant";
  const dot = dotColors[key] ?? "bg-outline";
  const displayLabel = label ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style} ${className}`}
    >
      {showDot && (
        <span className={`inline-block h-1.5 w-1.5 rounded-full ${dot}`} />
      )}
      {displayLabel}
    </span>
  );
}
