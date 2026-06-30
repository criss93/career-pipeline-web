export const applicationStatuses = [
  "wishlist",
  "applied",
  "screening",
  "interview",
  "offer",
  "rejected",
  "accepted",
  "archived"
] as const;

export type ApplicationStatus = (typeof applicationStatuses)[number];

export const applicationStatusMeta: Record<
  ApplicationStatus,
  {
    label: string;
    tone: "neutral" | "info" | "screening" | "progress" | "success" | "danger";
  }
> = {
  wishlist: { label: "Wishlist", tone: "neutral" },
  applied: { label: "Applied", tone: "info" },
  screening: { label: "Screening", tone: "screening" },
  interview: { label: "Interview", tone: "progress" },
  offer: { label: "Offer", tone: "success" },
  rejected: { label: "Rejected", tone: "danger" },
  accepted: { label: "Accepted", tone: "success" },
  archived: { label: "Archived", tone: "neutral" }
};

export type Application = {
  id: string;
  companyId: string;
  companyName: string;
  positionTitle: string;
  sourceUrl: string | null;
  status: ApplicationStatus;
  location: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  notes: string | null;
  appliedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Company = {
  id: string;
  name: string;
  website: string | null;
  industry: string | null;
};

export type PageMeta = {
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
};

export type PageResponse<T> = {
  data: T[];
  meta: PageMeta;
};
