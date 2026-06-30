import { Search } from "lucide-react";
import { useId } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { CustomSelect } from "../../components/CustomSelect";
import { applicationStatuses, applicationStatusMeta, type ApplicationStatus } from "./types";
import { searchChanged, statusChanged } from "./applicationsFiltersSlice";

const statusFilterOptions: (
  | { value: "all"; label: string }
  | { value: ApplicationStatus; label: string; tone: "neutral" | "info" | "screening" | "progress" | "success" | "danger" }
)[] = [
  { value: "all", label: "All statuses" },
  ...applicationStatuses.map((status) => ({
    value: status,
    label: applicationStatusMeta[status].label,
    tone: applicationStatusMeta[status].tone
  }))
];

export const ApplicationFilters = () => {
  const searchId = useId();
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.applicationsFilters);

  return (
    <section className="filters" aria-label="Application filters">
      <label className="search-field" htmlFor={searchId}>
        <Search aria-hidden="true" size={18} />
        <input
          id={searchId}
          type="search"
          value={filters.search}
          onChange={(event) => dispatch(searchChanged(event.target.value))}
          placeholder="Search role or company"
        />
      </label>

      <CustomSelect
        label="Filter by status"
        value={filters.status}
        options={statusFilterOptions}
        onChange={(value) => dispatch(statusChanged(value))}
      />
    </section>
  );
};
