import { Icon } from "@/components/ui/icon";

const variantColors: Record<string, { accent: string; iconBg: string; iconText: string }> = {
  primary: {
    accent: "bg-primary",
    iconBg: "bg-primary-fixed",
    iconText: "text-primary",
  },
  error: {
    accent: "bg-error",
    iconBg: "bg-error-container",
    iconText: "text-error",
  },
  tertiary: {
    accent: "bg-tertiary",
    iconBg: "bg-tertiary-fixed",
    iconText: "text-tertiary",
  },
};

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  subtitleIcon?: string;
  subtitleColor?: string;
  icon: string;
  variant?: "primary" | "error" | "tertiary";
}

export function KpiCard({
  label,
  value,
  subtitle,
  subtitleIcon,
  subtitleColor,
  icon,
  variant = "primary",
}: KpiCardProps) {
  const colors = variantColors[variant];

  return (
    <div className="relative bg-surface-container-lowest rounded-lg shadow-[0px_12px_32px_rgba(25,28,30,0.06)] p-6 overflow-hidden flex flex-col justify-between">
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 w-0.5 h-full ${colors.accent}`} />

      {/* Upper row */}
      <div className="flex items-start justify-between mb-4">
        <span className="text-on-surface-variant font-label text-[0.6875rem] uppercase tracking-wider font-semibold">
          {label}
        </span>
        <div
          className={`h-9 w-9 rounded-full flex items-center justify-center ${colors.iconBg} bg-opacity-20`}
        >
          <Icon name={icon} className={`text-xl ${colors.iconText}`} />
        </div>
      </div>

      {/* Lower row */}
      <div>
        <p className="text-3xl font-bold text-on-surface font-headline mb-1">
          {value}
        </p>
        {subtitle && (
          <p
            className={`text-sm flex items-center gap-1 font-medium ${
              subtitleColor ?? "text-on-surface-variant"
            }`}
          >
            {subtitleIcon && (
              <Icon name={subtitleIcon} className="text-base" />
            )}
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
