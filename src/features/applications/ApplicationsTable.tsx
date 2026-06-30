import { flexRender, getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ArrowUpDown, BriefcaseBusiness, Eye, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { EmptyState } from "../../components/EmptyState";
import { ConfirmationDialog } from "../../components/ConfirmationDialog";
import { LoadingPanel } from "../../components/LoadingPanel";
import { StatusBadge } from "../../components/StatusBadge";
import { ApplicationDetailDialog } from "./ApplicationDetailDialog";
import { deleteApplication, listApplications, type ApplicationSortBy } from "./api";
import { pageChanged, sortChanged } from "./applicationsFiltersSlice";
import type { Application } from "./types";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

export const ApplicationsTable = () => {
  const queryClient = useQueryClient();
  const filters = useAppSelector((state) => state.applicationsFilters);
  const dispatch = useAppDispatch();
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [applicationToDelete, setApplicationToDelete] = useState<Application | null>(null);
  const applicationsQuery = useQuery({
    queryKey: ["applications", filters],
    queryFn: () => listApplications(filters)
  });

  const {
    mutateAsync: deleteApplicationAsync,
    isPending: isDeletePending,
    isError: isDeleteError
  } = useMutation({
    mutationFn: deleteApplication,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["applications"] }),
        queryClient.invalidateQueries({ queryKey: ["analytics-summary"] })
      ]);
    }
  });

  const handleDeleteApplication = useCallback(async () => {
    if (!applicationToDelete) return;

    await deleteApplicationAsync(applicationToDelete.id);
    setSelectedApplication((selected) => (selected?.id === applicationToDelete.id ? null : selected));
    setApplicationToDelete(null);
  }, [applicationToDelete, deleteApplicationAsync]);

  const renderSortableHeader = useCallback(
    (label: string, sortBy: ApplicationSortBy) => {
      const isActive = filters.sortBy === sortBy;
      const Icon = isActive ? (filters.sortDirection === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
      const directionLabel = isActive ? `Sorted ${filters.sortDirection === "asc" ? "ascending" : "descending"}` : "Not sorted";

      return (
        <button
          type="button"
          className={`sortable-header${isActive ? " sortable-header--active" : ""}`}
          aria-label={`${label}. ${directionLabel}. Toggle sort.`}
          onClick={() => {
            dispatch(sortChanged(sortBy));
          }}
        >
          <span>{label}</span>
          <Icon aria-hidden="true" size={14} />
        </button>
      );
    },
    [dispatch, filters.sortBy, filters.sortDirection],
  );

  const columns = useMemo<ColumnDef<Application>[]>(
    () => [
      {
        accessorKey: "positionTitle",
        header: () => renderSortableHeader("Role", "role"),
        cell: ({ row }) => (
          <div className="role-cell">
            <strong>{row.original.positionTitle}</strong>
            <span>{row.original.companyName}</span>
          </div>
        )
      },
      {
        accessorKey: "status",
        header: () => renderSortableHeader("Status", "status"),
        cell: ({ row }) => <StatusBadge status={row.original.status} />
      },
      {
        accessorKey: "location",
        header: () => renderSortableHeader("Location", "location"),
        cell: ({ row }) => row.original.location ?? "-"
      },
      {
        id: "salary",
        header: () => renderSortableHeader("Salary", "salary"),
        cell: ({ row }) => {
          const { salaryMin, salaryMax } = row.original;
          if (!salaryMin && !salaryMax) return "-";
          return `${salaryMin ? currencyFormatter.format(salaryMin) : "?"} - ${
            salaryMax ? currencyFormatter.format(salaryMax) : "?"
          }`;
        }
      },
      {
        accessorKey: "updatedAt",
        header: () => renderSortableHeader("Updated", "updatedAt"),
        cell: ({ row }) => new Date(row.original.updatedAt).toLocaleDateString()
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="row-actions">
            <button
              type="button"
              className="icon-button"
              aria-label={`Open ${row.original.positionTitle}`}
              onClick={() => {
                setSelectedApplication(row.original);
              }}
            >
              <Eye aria-hidden="true" size={17} />
            </button>
            <button
              type="button"
              className="icon-button icon-button--danger"
              aria-label={`Delete ${row.original.positionTitle}`}
              disabled={isDeletePending}
              onClick={() => {
                setApplicationToDelete(row.original);
              }}
            >
              <Trash2 aria-hidden="true" size={17} />
            </button>
          </div>
        )
      }
    ],
    [isDeletePending, renderSortableHeader],
  );

  const table = useReactTable({
    data: applicationsQuery.data?.data ?? [],
    columns,
    getCoreRowModel: getCoreRowModel()
  });

  if (applicationsQuery.isLoading) {
    return <LoadingPanel label="Loading applications" />;
  }

  if (applicationsQuery.isError) {
    return (
      <section className="results-stack" aria-label="Applications request state">
        <div className="request-alert" role="alert">
          <span>Could not load applications.</span>
          <button
            type="button"
            className="request-alert__action"
            onClick={() => {
              void applicationsQuery.refetch();
            }}
          >
            <RefreshCw aria-hidden="true" size={16} />
            Retry
          </button>
        </div>
        <EmptyState
          icon={BriefcaseBusiness}
          title="No results to show"
          detail="Results will appear here when the request succeeds."
        />
      </section>
    );
  }

  const applications = applicationsQuery.data;

  if (!applications || !applications.data.length) {
    return (
      <EmptyState
        icon={BriefcaseBusiness}
        title="No matching applications"
        detail="Change the filters or add a new application from the form."
      />
    );
  }

  return (
    <>
      <section className="panel" aria-label="Applications table">
        {isDeleteError ? (
          <div className="request-alert request-alert--inline" role="alert">
            <span>The application could not be deleted.</span>
          </div>
        ) : null}

        <div className="table-wrap">
          <table>
            <thead>
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <footer className="pagination">
          <button
            type="button"
            disabled={filters.page <= 1 || applicationsQuery.isFetching}
            onClick={() => dispatch(pageChanged(filters.page - 1))}
          >
            Previous
          </button>
          <span>
            Page {applications.meta.page} of {Math.max(applications.meta.pageCount, 1)}
          </span>
          <button
            type="button"
            disabled={filters.page >= applications.meta.pageCount || applicationsQuery.isFetching}
            onClick={() => dispatch(pageChanged(filters.page + 1))}
          >
            Next
          </button>
        </footer>
      </section>

      {selectedApplication ? (
        <ApplicationDetailDialog
          application={selectedApplication}
          onClose={() => {
            setSelectedApplication(null);
          }}
        />
      ) : null}

      {applicationToDelete ? (
        <ConfirmationDialog
          title="Delete application?"
          description={`${applicationToDelete.positionTitle} at ${applicationToDelete.companyName} will be permanently removed.`}
          cancelLabel="Cancel"
          confirmLabel="Delete"
          isPending={isDeletePending}
          variant="danger"
          onCancel={() => {
            setApplicationToDelete(null);
          }}
          onConfirm={() => {
            void handleDeleteApplication();
          }}
        />
      ) : null}
    </>
  );
};
