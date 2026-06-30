import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, Trash2, X } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";
import { CustomSelect } from "../../components/CustomSelect";
import {
  deleteApplication,
  editApplicationSchema,
  updateApplication,
  type EditApplicationFormInput,
  type EditApplicationFormValues,
  type UpdateApplicationPayload
} from "./api";
import { applicationStatusMeta, type Application, type ApplicationStatus } from "./types";

const formStatuses = ["wishlist", "applied", "screening", "interview", "offer", "rejected", "accepted", "archived"] as const;

const statusOptions: {
  value: ApplicationStatus;
  label: string;
  tone: "neutral" | "info" | "screening" | "progress" | "success" | "danger";
}[] = formStatuses.map((status) => ({
  value: status,
  label: applicationStatusMeta[status].label,
  tone: applicationStatusMeta[status].tone
}));

const locationOptions = [
  { value: "Remote", label: "Remote" },
  { value: "Hybrid", label: "Hybrid" },
  { value: "On-site", label: "On-site" }
];

const toPayload = (values: EditApplicationFormValues): UpdateApplicationPayload => {
  const payload: UpdateApplicationPayload = {
    positionTitle: values.positionTitle,
    sourceUrl: values.sourceUrl ?? "",
    status: values.status,
    location: values.location ?? "",
    notes: values.notes ?? ""
  };

  if (typeof values.salaryMin === "number") payload.salaryMin = values.salaryMin;
  if (typeof values.salaryMax === "number") payload.salaryMax = values.salaryMax;

  return payload;
};

type ApplicationDetailDialogProps = {
  application: Application;
  onClose: () => void;
};

export const ApplicationDetailDialog = ({ application, onClose }: ApplicationDetailDialogProps) => {
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const form = useForm<EditApplicationFormInput, unknown, EditApplicationFormValues>({
    resolver: zodResolver(editApplicationSchema),
    defaultValues: {
      positionTitle: application.positionTitle,
      sourceUrl: application.sourceUrl ?? "",
      status: application.status,
      location: application.location ?? "",
      salaryMin: application.salaryMin ?? "",
      salaryMax: application.salaryMax ?? "",
      notes: application.notes ?? ""
    }
  });

  const invalidateApplicationData = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["applications"] }),
      queryClient.invalidateQueries({ queryKey: ["analytics-summary"] })
    ]);
  };

  const updateMutation = useMutation({
    mutationFn: (values: EditApplicationFormValues) => updateApplication(application.id, toPayload(values)),
    onSuccess: async () => {
      await invalidateApplicationData();
      onClose();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteApplication(application.id),
    onSuccess: async () => {
      await invalidateApplicationData();
      onClose();
    }
  });

  const isBusy = updateMutation.isPending || deleteMutation.isPending || form.formState.isSubmitting;

  return (
    <div className="dialog-backdrop" role="presentation">
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="application-detail-title">
        <header className="dialog__header">
          <div>
            <p>Application detail</p>
            <h2 id="application-detail-title">{application.positionTitle}</h2>
          </div>
          <button type="button" className="icon-button" aria-label="Close detail" onClick={onClose} disabled={isBusy}>
            <X aria-hidden="true" size={20} />
          </button>
        </header>

        <form
          className="dialog-form"
          onSubmit={(event) => {
            void form.handleSubmit((values) => updateMutation.mutateAsync(values))(event);
          }}
        >
          <label>
            Company
            <div className="readonly-field">{application.companyName}</div>
          </label>

          <label>
            Role
            <input {...form.register("positionTitle")} disabled={isBusy} />
            {form.formState.errors.positionTitle ? (
              <span className="field-error">{form.formState.errors.positionTitle.message}</span>
            ) : null}
          </label>

          <label>
            Status
            <Controller
              control={form.control}
              name="status"
              render={({ field }) => (
                <CustomSelect label="Status" value={field.value} disabled={isBusy} options={statusOptions} onChange={field.onChange} />
              )}
            />
          </label>

          <label>
            Location
            <Controller
              control={form.control}
              name="location"
              render={({ field }) => (
                <CustomSelect
                  label="Location"
                  value={field.value ?? ""}
                  disabled={isBusy}
                  placeholder="Select location"
                  options={locationOptions}
                  onChange={field.onChange}
                />
              )}
            />
          </label>

          <label className="full-span">
            Source URL
            <input {...form.register("sourceUrl")} disabled={isBusy} placeholder="https://..." />
          </label>

          <label>
            Salary min
            <input type="number" min="0" {...form.register("salaryMin")} disabled={isBusy} />
          </label>

          <label>
            Salary max
            <input type="number" min="0" {...form.register("salaryMax")} disabled={isBusy} />
            {form.formState.errors.salaryMax ? (
              <span className="field-error">{form.formState.errors.salaryMax.message}</span>
            ) : null}
          </label>

          <label className="full-span">
            Notes
            <textarea {...form.register("notes")} disabled={isBusy} rows={6} />
          </label>

          <div className="dialog-meta">
            <span>Created {new Date(application.createdAt).toLocaleString()}</span>
            <span>Last updated {new Date(application.updatedAt).toLocaleString()}</span>
            {application.sourceUrl ? (
              <a href={application.sourceUrl} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" size={15} />
                Open source
              </a>
            ) : null}
          </div>

          {(updateMutation.isError || deleteMutation.isError) && (
            <p className="field-error full-span" role="alert">
              The change could not be saved. Try again.
            </p>
          )}

          <footer className="dialog-actions">
            <button
              type="button"
              className="danger-button"
              disabled={isBusy}
              onClick={() => {
                setIsDeleteDialogOpen(true);
              }}
            >
              <Trash2 aria-hidden="true" size={17} />
              Delete
            </button>
            <div>
              <button type="button" className="secondary-button" disabled={isBusy} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="primary-button" disabled={isBusy}>
                {updateMutation.isPending ? "Saving..." : "Save changes"}
              </button>
            </div>
          </footer>
        </form>
      </section>
      {isDeleteDialogOpen ? (
        <ConfirmationDialog
          title="Delete application?"
          description={`${application.positionTitle} at ${application.companyName} will be permanently removed.`}
          cancelLabel="Cancel"
          confirmLabel="Delete"
          isPending={deleteMutation.isPending}
          variant="danger"
          onCancel={() => {
            setIsDeleteDialogOpen(false);
          }}
          onConfirm={() => {
            void deleteMutation.mutateAsync();
          }}
        />
      ) : null}
    </div>
  );
};
