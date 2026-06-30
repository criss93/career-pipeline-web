import { AlertTriangle, Info } from "lucide-react";

type ConfirmationDialogVariant = "default" | "danger" | "warning";

type ConfirmationDialogProps = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isPending?: boolean;
  variant?: ConfirmationDialogVariant;
  onConfirm: () => void;
  onCancel?: () => void;
};

export const ConfirmationDialog = ({
  title,
  description,
  confirmLabel = "OK",
  cancelLabel,
  isPending = false,
  variant = "default",
  onConfirm,
  onCancel
}: ConfirmationDialogProps) => {
  const Icon = variant === "danger" || variant === "warning" ? AlertTriangle : Info;
  const hasCancelAction = Boolean(cancelLabel && onCancel);

  return (
    <div className="confirm-dialog-backdrop" role="presentation">
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
        <header className="confirm-dialog__header">
          <span className={`confirm-dialog__icon confirm-dialog__icon--${variant}`}>
            <Icon aria-hidden="true" size={20} />
          </span>
          <div>
            <h2 id="confirm-dialog-title">{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
        </header>

        <footer className="confirm-dialog__actions">
          {hasCancelAction ? (
            <button type="button" className="secondary-button" disabled={isPending} onClick={onCancel}>
              {cancelLabel}
            </button>
          ) : null}
          <button
            type="button"
            className={variant === "danger" ? "confirm-dialog__danger-action" : "primary-button"}
            disabled={isPending}
            onClick={onConfirm}
          >
            {isPending ? "Working..." : confirmLabel}
          </button>
        </footer>
      </section>
    </div>
  );
};
