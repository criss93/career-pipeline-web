import { configureStore } from "@reduxjs/toolkit";
import { applicationsFiltersReducer } from "../features/applications/applicationsFiltersSlice";

export const store = configureStore({
  reducer: {
    applicationsFilters: applicationsFiltersReducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: true,
      immutableCheck: true
    })
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
