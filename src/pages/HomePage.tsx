import { ApplicationFilters } from "../features/applications/ApplicationFilters";
import { ApplicationsTable } from "../features/applications/ApplicationsTable";
import { CreateApplicationForm } from "../features/applications/CreateApplicationForm";
import { DashboardSummary } from "../features/dashboard/DashboardSummary";

export const HomePage = () => (
  <>
    <header className="page-hero page-hero--home">
      <div>
        <h1>Application tracking workspace</h1>
        <span>Track roles, update statuses, and keep your job search pipeline organized from one focused workspace.</span>
      </div>
    </header>

    <DashboardSummary />

    <div className="workspace-grid">
      <section className="workspace-main" aria-label="Applications workspace">
        <ApplicationFilters />
        <ApplicationsTable />
      </section>
      <aside>
        <CreateApplicationForm />
      </aside>
    </div>
  </>
);
