import { useQuery } from "@tanstack/react-query";
import { Briefcase, CheckCircle2, MessageSquare, XCircle } from "lucide-react";
import { useAppDispatch } from "../../app/hooks";
import { getAnalyticsSummary } from "../applications/api";
import { statusChanged } from "../applications/applicationsFiltersSlice";
import type { ApplicationStatus } from "../applications/types";

type SummaryCard = {
  label: string;
  value: number;
  icon: typeof Briefcase;
  tone: "tracked" | "applied" | "interviews" | "rejected";
  status: ApplicationStatus | "all";
};

export const DashboardSummary = () => {
  const dispatch = useAppDispatch();
  const summaryQuery = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: getAnalyticsSummary
  });

  const totals = summaryQuery.data?.data.totals;

  const cards: SummaryCard[] = [
    { label: "Tracked roles", value: totals?.total ?? 0, icon: Briefcase, tone: "tracked", status: "all" },
    { label: "Applied", value: totals?.applied ?? 0, icon: CheckCircle2, tone: "applied", status: "applied" },
    { label: "Interviews", value: totals?.interviews ?? 0, icon: MessageSquare, tone: "interviews", status: "interview" },
    { label: "Rejected", value: totals?.rejected ?? 0, icon: XCircle, tone: "rejected", status: "rejected" }
  ];

  return (
    <section className="summary-grid" aria-label="Pipeline summary">
      {cards.map((card) => (
        <button
          type="button"
          className={`summary-card summary-card--${card.tone}`}
          key={card.label}
          onClick={() => {
            dispatch(statusChanged(card.status));
          }}
        >
          <card.icon aria-hidden="true" size={20} />
          <span>{card.label}</span>
          <strong>{summaryQuery.isLoading ? "..." : card.value}</strong>
        </button>
      ))}
    </section>
  );
};
