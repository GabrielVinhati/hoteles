import { render, screen, fireEvent } from "@testing-library/react";
import { RoomCard } from "@/components/ui/room-card";

describe("RoomCard", () => {
  it("renders room name and description", () => {
    render(
      <RoomCard name="Deluxe Suite" description="A spacious room with ocean view" />
    );
    expect(screen.getByText("Deluxe Suite")).toBeInTheDocument();
    expect(screen.getByText("A spacious room with ocean view")).toBeInTheDocument();
  });

  it("shows Premium badge when isPremium=true", () => {
    render(<RoomCard name="Royal Suite" isPremium />);
    expect(screen.getByText("Premium")).toBeInTheDocument();
  });

  it("renders amenities list", () => {
    const amenities = [
      { icon: "wifi", label: "Wi-Fi" },
      { icon: "ac_unit", label: "Air Conditioning" },
      { icon: "tv", label: "Smart TV" },
    ];
    render(<RoomCard name="Standard Room" amenities={amenities} />);
    expect(screen.getByText("Wi-Fi")).toBeInTheDocument();
    expect(screen.getByText("Air Conditioning")).toBeInTheDocument();
    expect(screen.getByText("Smart TV")).toBeInTheDocument();
  });

  it("calls onEdit when edit button clicked", () => {
    const handleEdit = jest.fn();
    render(<RoomCard name="Room 101" onEdit={handleEdit} />);
    const editButton = screen.getByTitle("Edit");
    fireEvent.click(editButton);
    expect(handleEdit).toHaveBeenCalledTimes(1);
  });

  it("calls onDelete when delete button clicked", () => {
    const handleDelete = jest.fn();
    render(<RoomCard name="Room 102" onDelete={handleDelete} />);
    const deleteButton = screen.getByTitle("Delete");
    fireEvent.click(deleteButton);
    expect(handleDelete).toHaveBeenCalledTimes(1);
  });
});
