import clsx from "clsx";
import { applicationStatusMeta, type ApplicationStatus } from "../features/applications/types";

export const StatusBadge = ({ status }: { status: ApplicationStatus }) => (
  <span className={clsx("status-badge", `status-badge--${applicationStatusMeta[status].tone}`)}>
    {applicationStatusMeta[status].label}
  </span>
);
