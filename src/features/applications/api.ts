import { z } from "zod";
import { apiRequest, createIdempotencyKey } from "../../lib/api";
import type { Application, ApplicationStatus, Company, PageResponse } from "./types";

export type ApplicationSortBy = "role" | "company" | "status" | "location" | "salary" | "updatedAt" | "createdAt";
export type SortDirection = "asc" | "desc";

export type ApplicationFilters = {
  page: number;
  pageSize: number;
  search: string;
  status: ApplicationStatus | "all";
  sortBy: ApplicationSortBy;
  sortDirection: SortDirection;
};

export type CreateApplicationPayload = {
  companyId: string;
  positionTitle: string;
  sourceUrl?: string;
  status: ApplicationStatus;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  notes?: string;
  appliedAt?: string;
};

export type UpdateApplicationPayload = Omit<CreateApplicationPayload, "companyId">;

export type CreateCompanyPayload = {
  name: string;
  website?: string;
  industry?: string;
};

export type UpdateCompanyPayload = Partial<CreateCompanyPayload>;

export type CompanySummary = Company & {
  applicationCount: number;
  lastApplicationAt: string | null;
};

export type ActivityMetric = "created" | "updated";

export const createApplicationSchema = z
  .object({
    companyId: z.uuid("Select a company"),
    positionTitle: z.string().trim().min(2, "Enter at least 2 characters").max(180),
    sourceUrl: z.url("Enter a valid URL").optional().or(z.literal("")),
    status: z.enum(["wishlist", "applied", "screening", "interview", "offer", "rejected", "accepted", "archived"]),
    location: z.string().max(120).optional(),
    salaryMin: z.coerce.number().int().min(0).optional().or(z.literal("")),
    salaryMax: z.coerce.number().int().min(0).optional().or(z.literal("")),
    notes: z.string().max(4000).optional()
  })
  .refine(
    (value) =>
      value.salaryMin === "" ||
      value.salaryMax === "" ||
      value.salaryMin === undefined ||
      value.salaryMax === undefined ||
      value.salaryMin <= value.salaryMax,
    {
      path: ["salaryMax"],
      message: "Maximum salary must be greater than minimum salary"
    },
  );

export type CreateApplicationFormInput = z.input<typeof createApplicationSchema>;
export type CreateApplicationFormValues = z.output<typeof createApplicationSchema>;

export const editApplicationSchema = z
  .object({
    positionTitle: z.string().trim().min(2, "Enter at least 2 characters").max(180),
    sourceUrl: z.url("Enter a valid URL").optional().or(z.literal("")),
    status: z.enum(["wishlist", "applied", "screening", "interview", "offer", "rejected", "accepted", "archived"]),
    location: z.string().max(120).optional(),
    salaryMin: z.coerce.number().int().min(0).optional().or(z.literal("")),
    salaryMax: z.coerce.number().int().min(0).optional().or(z.literal("")),
    notes: z.string().max(4000).optional()
  })
  .refine(
    (value) =>
      value.salaryMin === "" ||
      value.salaryMax === "" ||
      value.salaryMin === undefined ||
      value.salaryMax === undefined ||
      value.salaryMin <= value.salaryMax,
    {
      path: ["salaryMax"],
      message: "Maximum salary must be greater than minimum salary"
    },
  );

export type EditApplicationFormInput = z.input<typeof editApplicationSchema>;
export type EditApplicationFormValues = z.output<typeof editApplicationSchema>;

export const listApplications = (filters: ApplicationFilters) => {
  const params = new URLSearchParams({
    page: String(filters.page),
    pageSize: String(filters.pageSize)
  });

  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status !== "all") params.set("status", filters.status);
  params.set("sortBy", filters.sortBy);
  params.set("sortDirection", filters.sortDirection);

  return apiRequest<PageResponse<Application>>(`/api/applications?${params.toString()}`);
};

export const listCompanies = () => apiRequest<PageResponse<Company>>("/api/companies?pageSize=100");

export const createCompany = (payload: CreateCompanyPayload) =>
  apiRequest<{ data: Company }>("/api/companies", {
    method: "POST",
    body: JSON.stringify(payload)
  });

export const updateCompany = (id: string, payload: UpdateCompanyPayload) =>
  apiRequest<{ data: Company }>(`/api/companies/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });

export const deleteCompany = (id: string) =>
  apiRequest<undefined>(`/api/companies/${id}`, {
    method: "DELETE"
  });

export const listCompaniesSummary = () => apiRequest<{ data: CompanySummary[] }>("/api/companies/summary");

export const createApplication = (payload: CreateApplicationPayload) =>
  apiRequest<{ data: Application }>("/api/applications", {
    method: "POST",
    idempotencyKey: createIdempotencyKey(),
    body: JSON.stringify(payload)
  });

export const updateApplication = (id: string, payload: UpdateApplicationPayload) =>
  apiRequest<{ data: Application }>(`/api/applications/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });

export const deleteApplication = (id: string) =>
  apiRequest<undefined>(`/api/applications/${id}`, {
    method: "DELETE"
  });

export const getAnalyticsSummary = () =>
  apiRequest<{
    data: {
      totals: {
        total: number;
        active: number;
        applied: number;
        interviews: number;
        offers: number;
        accepted: number;
        rejected: number;
      };
      funnel: { status: ApplicationStatus; count: number }[];
    };
  }>("/api/analytics/summary");

export const getStatusDistribution = () =>
  apiRequest<{
    data: { status: ApplicationStatus; count: number }[];
  }>("/api/analytics/status-distribution");

export const getApplicationActivity = ({ weeks, metric }: { weeks: number; metric: ActivityMetric }) =>
  apiRequest<{
    data: { weekStart: string; count: number }[];
  }>(`/api/analytics/activity?${new URLSearchParams({ weeks: String(weeks), metric }).toString()}`);
