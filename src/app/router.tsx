import { createRootRoute, createRoute, createRouter } from "@tanstack/react-router";
import { AppLayout } from "./AppLayout";
import { AnalyticsPage } from "../pages/AnalyticsPage";
import { CompaniesPage } from "../pages/CompaniesPage";
import { HomePage } from "../pages/HomePage";
import { NotFoundPage } from "../pages/NotFoundPage";

const rootRoute = createRootRoute({
  component: AppLayout,
  notFoundComponent: NotFoundPage
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage
});

const analyticsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "analytics",
  component: AnalyticsPage
});

const companiesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "companies",
  component: CompaniesPage
});

const routeTree = rootRoute.addChildren([homeRoute, analyticsRoute, companiesRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
