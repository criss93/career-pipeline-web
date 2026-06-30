import type { LucideIcon } from "lucide-react";

type EmptyStateProps = {
  title: string;
  detail: string;
  icon: LucideIcon;
  tone?: "neutral" | "danger";
  action?: {
    label: string;
    onClick: () => void;
  };
};

export const EmptyState = ({ title, detail, icon: Icon, tone = "neutral", action }: EmptyStateProps) => (
  <div className={`empty-state empty-state--${tone}`} role={tone === "danger" ? "alert" : "status"}>
    <div className="empty-state__icon" aria-hidden="true">
      <Icon size={28} />
    </div>
    <h2>{title}</h2>
    <p>{detail}</p>
    {action ? (
      <button type="button" className="secondary-button" onClick={action.onClick}>
        {action.label}
      </button>
    ) : null}
  </div>
);
