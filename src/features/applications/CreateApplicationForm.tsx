import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { CustomSelect } from "../../components/CustomSelect";
import {
  createApplication,
  createApplicationSchema,
  listCompanies,
  type CreateApplicationFormInput,
  type CreateApplicationFormValues,
  type CreateApplicationPayload
} from "./api";
import { applicationStatusMeta, type ApplicationStatus } from "./types";

const formStatuses = ["wishlist", "applied", "screening", "interview", "offer", "rejected"] as const;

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

const toPayload = (values: CreateApplicationFormValues): CreateApplicationPayload => {
  const payload: CreateApplicationPayload = {
    companyId: values.companyId,
    positionTitle: values.positionTitle,
    status: values.status
  };

  if (values.sourceUrl) payload.sourceUrl = values.sourceUrl;
  if (values.location) payload.location = values.location;
  if (typeof values.salaryMin === "number") payload.salaryMin = values.salaryMin;
  if (typeof values.salaryMax === "number") payload.salaryMax = values.salaryMax;
  if (values.notes) payload.notes = values.notes;

  return payload;
};

export const CreateApplicationForm = () => {
  const queryClient = useQueryClient();
  const companiesQuery = useQuery({
    queryKey: ["companies"],
    queryFn: listCompanies
  });

  const form = useForm<CreateApplicationFormInput, unknown, CreateApplicationFormValues>({
    resolver: zodResolver(createApplicationSchema),
    defaultValues: {
      companyId: "",
      positionTitle: "",
      sourceUrl: "",
      status: "wishlist",
      location: "",
      salaryMin: "",
      salaryMax: "",
      notes: ""
    }
  });

  const createMutation = useMutation({
    mutationFn: (values: CreateApplicationFormValues) => createApplication(toPayload(values)),
    onSuccess: async () => {
      form.reset();
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics-summary"] })
      ]);
    }
  });

  const isBusy = createMutation.isPending || form.formState.isSubmitting;

  return (
    <form
      className="panel form-grid"
      onSubmit={(event) => {
        void form.handleSubmit((values) => createMutation.mutateAsync(values))(event);
      }}
      aria-label="Create application"
    >
      <div className="form-header">
        <h2>Add application</h2>
        {createMutation.isError ? <p role="alert">The application could not be saved.</p> : null}
      </div>

      <div className="field full-span">
        <span className="field-label">Company</span>
        <Controller
          control={form.control}
          name="companyId"
          render={({ field }) => (
            <CustomSelect
              label="Company"
              value={field.value}
              disabled={isBusy || companiesQuery.isLoading}
              placeholder={companiesQuery.isLoading ? "Loading companies" : "Select company"}
              emptyMessage="No companies available"
              options={(companiesQuery.data?.data ?? []).map((company) => ({
                value: company.id,
                label: company.name
              }))}
              onChange={field.onChange}
            />
          )}
        />
        {form.formState.errors.companyId ? (
          <span className="field-error">{form.formState.errors.companyId.message}</span>
        ) : null}
      </div>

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
            <CustomSelect
              label="Status"
              value={field.value}
              disabled={isBusy}
              options={statusOptions}
              onChange={field.onChange}
            />
          )}
        />
      </label>

      <label>
        Source URL
        <input {...form.register("sourceUrl")} disabled={isBusy} placeholder="https://..." />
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
        <textarea {...form.register("notes")} disabled={isBusy} rows={4} />
      </label>

      <button className="primary-button" type="submit" disabled={isBusy}>
        <Plus aria-hidden="true" size={18} />
        {isBusy ? "Saving..." : "Add application"}
      </button>
    </form>
  );
};
