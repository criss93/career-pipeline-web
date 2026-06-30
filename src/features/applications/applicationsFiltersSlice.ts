import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ApplicationSortBy, SortDirection } from "./api";
import type { ApplicationStatus } from "./types";

type ApplicationsFiltersState = {
  search: string;
  status: ApplicationStatus | "all";
  page: number;
  pageSize: number;
  sortBy: ApplicationSortBy;
  sortDirection: SortDirection;
};

const initialState: ApplicationsFiltersState = {
  search: "",
  status: "all",
  page: 1,
  pageSize: 20,
  sortBy: "updatedAt",
  sortDirection: "desc"
};

const applicationsFiltersSlice = createSlice({
  name: "applicationsFilters",
  initialState,
  reducers: {
    searchChanged(state, action: PayloadAction<string>) {
      state.search = action.payload;
      state.page = 1;
    },
    statusChanged(state, action: PayloadAction<ApplicationStatus | "all">) {
      state.status = action.payload;
      state.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    sortChanged(state, action: PayloadAction<ApplicationSortBy>) {
      if (state.sortBy === action.payload) {
        state.sortDirection = state.sortDirection === "asc" ? "desc" : "asc";
      } else {
        state.sortBy = action.payload;
        state.sortDirection = "asc";
      }
      state.page = 1;
    }
  }
});

export const { pageChanged, searchChanged, sortChanged, statusChanged } = applicationsFiltersSlice.actions;
export const applicationsFiltersReducer = applicationsFiltersSlice.reducer;
