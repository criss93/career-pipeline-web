import { Activity, Gauge, Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getAnalyticsSummary } from "../features/applications/api";
import { PipelineCharts } from "../features/analytics/PipelineCharts";

export const AnalyticsPage = () => {
  const summaryQuery = useQuery({
    queryKey: ["analytics-summary"],
    queryFn: getAnalyticsSummary
  });
  const totals = summaryQuery.data?.data.totals;
  const total = totals?.total ?? 0;
  const activeRoles = totals?.active ?? 0;
  const interviewRate = total ? Math.round(((totals?.interviews ?? 0) / total) * 100) : 0;
  const offerRate = total ? Math.round(((totals?.offers ?? 0) / total) * 100) : 0;

  return (
    <section className="page-stack" aria-label="Analytics">
      <header className="page-hero page-hero--analytics">
        <div>
          <h1>Pipeline intelligence</h1>
          <span>Explore how your search is moving, where roles cluster, and which stages need attention.</span>
        </div>
      </header>

      <div className="insight-grid">
        <article className="insight-card">
          <Target aria-hidden="true" size={22} />
          <span>Interview rate</span>
          <strong>{summaryQuery.isLoading ? "..." : `${String(interviewRate)}%`}</strong>
        </article>
        <article className="insight-card">
          <Gauge aria-hidden="true" size={22} />
          <span>Offer rate</span>
          <strong>{summaryQuery.isLoading ? "..." : `${String(offerRate)}%`}</strong>
        </article>
        <article className="insight-card">
          <Activity aria-hidden="true" size={22} />
          <span>Active roles</span>
          <strong>{summaryQuery.isLoading ? "..." : activeRoles}</strong>
        </article>
      </div>

      <PipelineCharts />
    </section>
  );
};
