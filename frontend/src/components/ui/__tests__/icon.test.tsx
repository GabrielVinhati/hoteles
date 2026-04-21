import { render, screen } from "@testing-library/react";
import { Icon } from "@/components/ui/icon";

describe("Icon", () => {
  it("renders icon name as text content", () => {
    render(<Icon name="home" />);
    expect(screen.getByText("home")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    render(<Icon name="home" className="text-lg text-red-500" />);
    const el = screen.getByText("home");
    expect(el).toHaveClass("material-symbols-outlined");
    expect(el).toHaveClass("text-lg");
    expect(el).toHaveClass("text-red-500");
  });

  it("applies filled style when filled=true", () => {
    render(<Icon name="star" filled />);
    const el = screen.getByText("star");
    expect(el.style.fontVariationSettings).toBe("'FILL' 1");
  });

  it("does not apply filled style by default", () => {
    render(<Icon name="star" />);
    const el = screen.getByText("star");
    expect(el.style.fontVariationSettings).toBe("");
  });
});
