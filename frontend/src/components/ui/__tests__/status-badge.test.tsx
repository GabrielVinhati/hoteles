import { render, screen } from "@testing-library/react";
import { StatusBadge } from "@/components/ui/status-badge";

describe("StatusBadge", () => {
  it("renders with CONFIRMED status showing correct label", () => {
    render(<StatusBadge status="CONFIRMED" />);
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
  });

  it("renders custom label when provided", () => {
    render(<StatusBadge status="CONFIRMED" label="Custom Label" />);
    expect(screen.getByText("Custom Label")).toBeInTheDocument();
    expect(screen.queryByText("Confirmed")).not.toBeInTheDocument();
  });

  it("shows dot by default", () => {
    const { container } = render(<StatusBadge status="ACTIVE" />);
    const dot = container.querySelector(".rounded-full.h-1\\.5.w-1\\.5");
    expect(dot).toBeInTheDocument();
  });

  it("hides dot when showDot=false", () => {
    const { container } = render(<StatusBadge status="ACTIVE" showDot={false} />);
    const dot = container.querySelector(".rounded-full.h-1\\.5.w-1\\.5");
    expect(dot).not.toBeInTheDocument();
  });

  it("handles unknown status gracefully", () => {
    render(<StatusBadge status="UNKNOWN_STATUS" />);
    const badge = screen.getByText("Unknown status");
    expect(badge).toBeInTheDocument();
    const wrapper = badge.closest("span");
    expect(wrapper).toHaveClass("bg-surface-container");
    expect(wrapper).toHaveClass("text-on-surface-variant");
  });
});
