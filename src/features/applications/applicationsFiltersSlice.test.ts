import { describe, expect, it } from "vitest";
import {
  applicationsFiltersReducer,
  pageChanged,
  searchChanged,
  sortChanged,
  statusChanged
} from "./applicationsFiltersSlice";

describe("applicationsFiltersSlice", () => {
  it("resets pagination when search changes", () => {
    const state = applicationsFiltersReducer(undefined, pageChanged(4));
    const nextState = applicationsFiltersReducer(state, searchChanged("react"));

    expect(nextState).toMatchObject({
      search: "react",
      page: 1
    });
  });

  it("resets pagination when status changes", () => {
    const state = applicationsFiltersReducer(undefined, pageChanged(3));
    const nextState = applicationsFiltersReducer(state, statusChanged("interview"));

    expect(nextState).toMatchObject({
      status: "interview",
      page: 1
    });
  });

  it("toggles sort direction for the same column and resets pagination", () => {
    const state = applicationsFiltersReducer(undefined, pageChanged(5));
    const sortedState = applicationsFiltersReducer(state, sortChanged("role"));
    const toggledState = applicationsFiltersReducer(sortedState, sortChanged("role"));

    expect(sortedState).toMatchObject({
      sortBy: "role",
      sortDirection: "asc",
      page: 1
    });
    expect(toggledState).toMatchObject({
      sortBy: "role",
      sortDirection: "desc",
      page: 1
    });
  });
});
