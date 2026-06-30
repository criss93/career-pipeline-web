import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ServerCrash } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders a retry action when provided", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    render(
      <EmptyState
        icon={ServerCrash}
        tone="danger"
        title="The API is not responding"
        detail="Check the backend process."
        action={{ label: "Retry connection", onClick: onRetry }}
      />,
    );

    await user.click(screen.getByRole("button", { name: /retry connection/i }));

    expect(screen.getByRole("alert")).toHaveTextContent("The API is not responding");
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
