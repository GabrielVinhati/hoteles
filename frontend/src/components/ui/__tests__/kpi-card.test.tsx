import { render, screen } from "@testing-library/react";
import { KpiCard } from "@/components/ui/kpi-card";

describe("KpiCard", () => {
  it("renders label, value, and subtitle", () => {
    render(
      <KpiCard
        label="Total Revenue"
        value="$12,500"
        subtitle="+8% from last month"
        icon="payments"
      />
    );
    expect(screen.getByText("Total Revenue")).toBeInTheDocument();
    expect(screen.getByText("$12,500")).toBeInTheDocument();
    expect(screen.getByText("+8% from last month")).toBeInTheDocument();
  });

  it("renders with primary variant by default", () => {
    const { container } = render(
      <KpiCard label="Bookings" value={42} icon="calendar_month" />
    );
    const accent = container.querySelector(".bg-primary");
    expect(accent).toBeInTheDocument();
  });

  it("renders subtitle icon when provided", () => {
    render(
      <KpiCard
        label="Occupancy"
        value="85%"
        subtitle="Trending up"
        subtitleIcon="trending_up"
        icon="hotel"
      />
    );
    expect(screen.getByText("trending_up")).toBeInTheDocument();
    expect(screen.getByText("Trending up")).toBeInTheDocument();
  });

  it("renders with error variant accent", () => {
    const { container } = render(
      <KpiCard
        label="Cancellations"
        value={5}
        icon="cancel"
        variant="error"
      />
    );
    const accent = container.querySelector(".bg-error");
    expect(accent).toBeInTheDocument();
  });
});
