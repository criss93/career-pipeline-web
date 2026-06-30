import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmationDialog } from "../components/ConfirmationDialog";
import {
  createCompany,
  deleteCompany,
  listCompaniesSummary,
  updateCompany,
  type CompanySummary,
  type CreateCompanyPayload
} from "../features/applications/api";

const emptyCompanyForm: CreateCompanyPayload = {
  name: "",
  website: "",
  industry: ""
};

export const CompaniesPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CreateCompanyPayload>(emptyCompanyForm);
  const [editingCompany, setEditingCompany] = useState<CompanySummary | null>(null);
  const [companyToDelete, setCompanyToDelete] = useState<CompanySummary | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const companiesQuery = useQuery({
    queryKey: ["companies-summary"],
    queryFn: listCompaniesSummary
  });

  const invalidateCompanies = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["companies-summary"] }),
      queryClient.invalidateQueries({ queryKey: ["companies"] })
    ]);
  };

  const saveMutation = useMutation({
    mutationFn: (payload: CreateCompanyPayload) =>
      editingCompany ? updateCompany(editingCompany.id, payload) : createCompany(payload),
    onSuccess: async () => {
      setForm(emptyCompanyForm);
      setEditingCompany(null);
      setFormError(null);
      await invalidateCompanies();
    },
    onError: () => {
      setFormError("The company could not be saved.");
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCompany,
    onSuccess: async () => {
      setCompanyToDelete(null);
      await invalidateCompanies();
    }
  });

  const isBusy = saveMutation.isPending || deleteMutation.isPending;
  const companies = companiesQuery.data?.data ?? [];
  const totalApplications = companies.reduce((total, company) => total + company.applicationCount, 0);

  const handleSubmit = () => {
    const name = form.name.trim();
    const website = form.website?.trim();
    const industry = form.industry?.trim();
    if (name.length < 2) {
      setFormError("Enter at least 2 characters.");
      return;
    }

    setFormError(null);
    void saveMutation.mutateAsync({
      name,
      ...(website ? { website } : {}),
      ...(industry ? { industry } : {})
    });
  };

  return (
    <section className="page-stack" aria-label="Companies">
      <header className="page-hero page-hero--companies">
        <div>
          <h1>Company workspace</h1>
          <span>Manage target companies separately from applications and keep the application form focused.</span>
        </div>
      </header>

      <div className="companies-layout">
        <form
          className="panel company-editor"
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmit();
          }}
          aria-label="Company editor"
        >
          <div className="form-header">
            <h2>{editingCompany ? "Edit company" : "Add company"}</h2>
            {formError ? <p role="alert">{formError}</p> : null}
          </div>
          <label>
            Company name
            <input
              value={form.name}
              disabled={isBusy}
              onChange={(event) => {
                setForm((current) => ({ ...current, name: event.target.value }));
              }}
            />
          </label>
          <label>
            Website
            <input
              value={form.website ?? ""}
              disabled={isBusy}
              placeholder="https://..."
              onChange={(event) => {
                setForm((current) => ({ ...current, website: event.target.value }));
              }}
            />
          </label>
          <label>
            Industry
            <input
              value={form.industry ?? ""}
              disabled={isBusy}
              onChange={(event) => {
                setForm((current) => ({ ...current, industry: event.target.value }));
              }}
            />
          </label>
          <div className="company-editor__actions">
            {editingCompany ? (
              <button
                type="button"
                className="secondary-button"
                disabled={isBusy}
                onClick={() => {
                  setEditingCompany(null);
                  setForm(emptyCompanyForm);
                  setFormError(null);
                }}
              >
                Cancel
              </button>
            ) : null}
            <button type="submit" className="primary-button" disabled={isBusy}>
              {saveMutation.isPending ? "Saving..." : editingCompany ? "Save company" : "Create company"}
            </button>
          </div>
        </form>

        <section className="companies-panel" aria-label="Companies list">
          <div className="companies-panel__header">
            <div>
              <span>Portfolio targets</span>
              <strong>{companiesQuery.isLoading ? "..." : companies.length} companies</strong>
            </div>
            <div>
              <span>Tracked roles</span>
              <strong>{companiesQuery.isLoading ? "..." : totalApplications}</strong>
            </div>
          </div>

          <div className="company-list">
            {companies.map((company) => (
              <article className="company-card" key={company.id}>
                <div className="company-card__icon">
                  <Building2 aria-hidden="true" size={21} />
                </div>
                <div className="company-card__body">
                  <h2>{company.name}</h2>
                  <span>{company.industry ?? "No industry"}</span>
                  {company.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer">
                      <ExternalLink aria-hidden="true" size={14} />
                      Website
                    </a>
                  ) : null}
                </div>
                <div className="company-card__metric">
                  <strong>{company.applicationCount}</strong>
                  <span>roles</span>
                </div>
                <div className="row-actions">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Edit ${company.name}`}
                    onClick={() => {
                      setEditingCompany(company);
                      setForm({
                        name: company.name,
                        website: company.website ?? "",
                        industry: company.industry ?? ""
                      });
                      setFormError(null);
                    }}
                  >
                    <Pencil aria-hidden="true" size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-button icon-button--danger"
                    aria-label={`Delete ${company.name}`}
                    onClick={() => {
                      setCompanyToDelete(company);
                    }}
                  >
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {companyToDelete ? (
        <ConfirmationDialog
          title={companyToDelete.applicationCount ? "Company cannot be deleted" : "Delete company?"}
          description={
            companyToDelete.applicationCount
              ? `${companyToDelete.name} has associated applications. Remove those applications before deleting this company.`
              : `${companyToDelete.name} will be permanently removed.`
          }
          cancelLabel={companyToDelete.applicationCount ? "" : "Cancel"}
          confirmLabel={companyToDelete.applicationCount ? "OK" : "Delete"}
          isPending={deleteMutation.isPending}
          variant={companyToDelete.applicationCount ? "warning" : "danger"}
          onCancel={() => {
            setCompanyToDelete(null);
          }}
          onConfirm={() => {
            if (companyToDelete.applicationCount) {
              setCompanyToDelete(null);
              return;
            }
            void deleteMutation.mutateAsync(companyToDelete.id);
          }}
        />
      ) : null}
    </section>
  );
};
