import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { BarChart3, LineChart, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { getApplicationActivity, getStatusDistribution, type ActivityMetric } from "../applications/api";
import { applicationStatusMeta, applicationStatuses, type ApplicationStatus } from "../applications/types";

const statusOrder = applicationStatuses.filter((status) => status !== "archived");

const parseWeekDate = (value: string) => {
  const dateOnlyValue = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value;
  const date = new Date(dateOnlyValue);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatWeek = (value: string) => {
  const date = parseWeekDate(value);
  if (!date) return "Unknown";

  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(date);
};

export const PipelineCharts = ({ compact = false }: { compact?: boolean }) => {
  const [activeStatus, setActiveStatus] = useState<ApplicationStatus | null>(null);
  const [activePoint, setActivePoint] = useState<number | null>(null);
  const [metric, setMetric] = useState<ActivityMetric>("created");
  const [weeks, setWeeks] = useState(8);

  const distributionQuery = useQuery({
    queryKey: ["analytics-status-distribution"],
    queryFn: getStatusDistribution
  });

  const activityQuery = useQuery({
    queryKey: ["analytics-activity", weeks, metric],
    queryFn: () => getApplicationActivity({ weeks, metric }),
    placeholderData: keepPreviousData
  });

  const distribution = useMemo(() => {
    const counts = new Map(distributionQuery.data?.data.map((item) => [item.status, item.count]) ?? []);
    return statusOrder.map((status) => ({
      status,
      label: applicationStatusMeta[status].label,
      tone: applicationStatusMeta[status].tone,
      count: counts.get(status) ?? 0
    }));
  }, [distributionQuery.data?.data]);

  const maxStatusCount = Math.max(...distribution.map((item) => item.count), 1);
  const totalStatusCount = distribution.reduce((total, item) => total + item.count, 0);
  const selectedStatus = distribution.find((item) => item.status === activeStatus) ?? distribution[0];
  const selectedStatusPercentage =
    selectedStatus && totalStatusCount ? Math.round((selectedStatus.count / totalStatusCount) * 100) : 0;

  const activity = activityQuery.data?.data ?? [];
  const maxActivityCount = Math.max(...activity.map((item) => item.count), 1);
  const chartWidth = 360;
  const chartHeight = compact ? 150 : 190;
  const padding = { top: 16, right: 18, bottom: 28, left: 28 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const points = activity.map((item, index) => {
    const x = padding.left + (activity.length <= 1 ? innerWidth / 2 : (index / (activity.length - 1)) * innerWidth);
    const y = padding.top + innerHeight - (item.count / maxActivityCount) * innerHeight;
    return { ...item, x, y };
  });
  const path = points.map((point, index) => `${index === 0 ? "M" : "L"} ${String(point.x)} ${String(point.y)}`).join(" ");
  const areaPath = points.length
    ? `${path} L ${String(points.at(-1)?.x ?? padding.left)} ${String(padding.top + innerHeight)} L ${String(points[0]?.x ?? padding.left)} ${
        String(padding.top + innerHeight)
      } Z`
    : "";
  const selectedPoint = activePoint === null ? null : points[activePoint];
  const tooltipPosition = selectedPoint
    ? {
        left: `${String((selectedPoint.x / chartWidth) * 100)}%`,
        top: `${String((selectedPoint.y / chartHeight) * 100)}%`
      }
    : undefined;

  return (
    <section className={`charts-grid${compact ? " charts-grid--compact" : ""}`} aria-label="Pipeline analytics charts">
      <article className="chart-panel chart-panel--distribution">
        <header className="chart-panel__header">
          <div>
            <span>
              <BarChart3 aria-hidden="true" size={16} />
              Pipeline shape
            </span>
            <h2>Status distribution</h2>
          </div>
          <strong className="chart-panel__total">
            {distributionQuery.isLoading ? "..." : totalStatusCount}
            <span>roles</span>
          </strong>
        </header>

        <div className="status-distribution-layout">
          <div className="status-bars" role="list" aria-label="Applications by status">
            {distribution.map((item) => {
              const percentage = totalStatusCount ? Math.round((item.count / totalStatusCount) * 100) : 0;
              return (
                <div
                  role="listitem"
                  tabIndex={0}
                  className={`status-bar status-bar--${item.tone}${activeStatus === item.status ? " status-bar--active" : ""}`}
                  key={item.status}
                  onMouseEnter={() => {
                    setActiveStatus(item.status);
                  }}
                  onMouseLeave={() => {
                    setActiveStatus(null);
                  }}
                  onFocus={() => {
                    setActiveStatus(item.status);
                  }}
                  onBlur={() => {
                    setActiveStatus(null);
                  }}
                >
                  <span className="status-bar__label">{item.label}</span>
                  <span className="status-bar__track">
                    <span style={{ width: `${String((item.count / maxStatusCount) * 100)}%` }} />
                  </span>
                  <span className="status-bar__count">{item.count}</span>
                  <span className="status-bar__percent">{percentage}%</span>
                </div>
              );
            })}
          </div>

          {selectedStatus ? (
            <aside className={`status-breakdown status-breakdown--${selectedStatus.tone}`} aria-label="Selected status breakdown">
              <span>{selectedStatus.label}</span>
              <strong>{selectedStatus.count}</strong>
              <p>{selectedStatusPercentage}% of tracked applications are currently in this stage.</p>
              <div className="status-breakdown__meter">
                <span style={{ width: `${String(selectedStatusPercentage)}%` }} />
              </div>
            </aside>
          ) : null}
        </div>
      </article>

      <article className="chart-panel chart-panel--activity">
        <header className="chart-panel__header">
          <div>
            <span>
              <LineChart aria-hidden="true" size={16} />
              Search rhythm
            </span>
            <h2>Application activity</h2>
          </div>
          <div className="chart-controls" aria-label="Activity chart controls">
            <SlidersHorizontal aria-hidden="true" size={15} />
            {[4, 8, 12].map((value) => (
              <button
                type="button"
                className={weeks === value ? "chart-control chart-control--active" : "chart-control"}
                key={value}
                onClick={() => {
                  setWeeks(value);
                }}
              >
                {value}w
              </button>
            ))}
            {(["created", "updated"] as const).map((value) => (
              <button
                type="button"
                className={metric === value ? "chart-control chart-control--active" : "chart-control"}
                key={value}
                onClick={() => {
                  setMetric(value);
                }}
              >
                {value === "created" ? "Created" : "Updated"}
              </button>
            ))}
          </div>
        </header>

        <div className="activity-chart">
          {activityQuery.isLoading ? (
            <div className="chart-loading">Loading activity</div>
          ) : (
            <>
              <svg viewBox={`0 0 ${String(chartWidth)} ${String(chartHeight)}`} role="img" aria-label="Weekly application activity">
                <defs>
                  <linearGradient id="activityGradient" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#125c57" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#125c57" stopOpacity="0.02" />
                  </linearGradient>
                </defs>
                <line x1={padding.left} x2={chartWidth - padding.right} y1={padding.top + innerHeight} y2={padding.top + innerHeight} />
                {areaPath ? <path className="activity-chart__area" d={areaPath} /> : null}
                {path ? <path className="activity-chart__line" d={path} /> : null}
                {points.map((point, index) => (
                  <g key={point.weekStart}>
                    <circle
                      className={activePoint === index ? "activity-chart__point activity-chart__point--active" : "activity-chart__point"}
                      cx={point.x}
                      cy={point.y}
                      r={activePoint === index ? 6 : 4}
                      onMouseEnter={() => {
                        setActivePoint(index);
                      }}
                      onMouseLeave={() => {
                        setActivePoint(null);
                      }}
                      onFocus={() => {
                        setActivePoint(index);
                      }}
                      onBlur={() => {
                        setActivePoint(null);
                      }}
                      tabIndex={0}
                    />
                    {index === 0 || index === points.length - 1 ? (
                      <text x={point.x} y={chartHeight - 8} textAnchor={index === 0 ? "start" : "end"}>
                        {formatWeek(point.weekStart)}
                      </text>
                    ) : null}
                  </g>
                ))}
              </svg>
              {selectedPoint && tooltipPosition ? (
                <div className="activity-tooltip" style={tooltipPosition} aria-live="polite">
                  <strong>{selectedPoint.count}</strong>
                  <span>{formatWeek(selectedPoint.weekStart)}</span>
                </div>
              ) : null}
            </>
          )}
        </div>
      </article>
    </section>
  );
};
