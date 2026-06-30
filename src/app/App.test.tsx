import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { store } from "./store";

const renderApp = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </Provider>,
  );
};

describe("App", () => {
  it("renders the application workspace", async () => {
    window.history.replaceState(null, "", "/");
    renderApp();

    expect(await screen.findByRole("heading", { name: /application tracking workspace/i })).toBeInTheDocument();
    expect(await screen.findByRole("form", { name: /create application/i })).toBeInTheDocument();
  });
});
