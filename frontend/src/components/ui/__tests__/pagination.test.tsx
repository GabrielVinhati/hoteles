import { render, screen, fireEvent } from "@testing-library/react";
import { Pagination } from "@/components/ui/pagination";

describe("Pagination", () => {
  it('renders page info text "Showing X to Y of Z results"', () => {
    render(
      <Pagination
        page={2}
        totalPages={5}
        totalElements={50}
        pageSize={10}
        onPageChange={jest.fn()}
      />
    );
    expect(screen.getByText("11")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("50")).toBeInTheDocument();
    expect(screen.getByText(/Showing/)).toBeInTheDocument();
    expect(screen.getByText(/results/)).toBeInTheDocument();
  });

  it("renders page buttons", () => {
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalElements={50}
        pageSize={10}
        onPageChange={jest.fn()}
      />
    );
    const buttons = screen.getAllByRole("button");
    // 5 page buttons + prev + next = 7
    expect(buttons).toHaveLength(7);
  });

  it("calls onPageChange when page button clicked", () => {
    const handlePageChange = jest.fn();
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalElements={50}
        pageSize={10}
        onPageChange={handlePageChange}
      />
    );
    fireEvent.click(screen.getByText("3"));
    expect(handlePageChange).toHaveBeenCalledWith(3);
  });

  it("disables previous button on first page", () => {
    render(
      <Pagination
        page={1}
        totalPages={5}
        totalElements={50}
        pageSize={10}
        onPageChange={jest.fn()}
      />
    );
    const prevButton = screen.getByText("chevron_left").closest("button");
    expect(prevButton).toBeDisabled();
  });

  it("returns null when totalPages <= 1", () => {
    const { container } = render(
      <Pagination
        page={1}
        totalPages={1}
        totalElements={5}
        pageSize={10}
        onPageChange={jest.fn()}
      />
    );
    expect(container.innerHTML).toBe("");
  });
});
