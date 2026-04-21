"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { mockHotel, mockRoomTypes } from "@/lib/mock-data";
import type { RoomTypeExtended } from "@/lib/mock-data";
import { Icon } from "@/components/ui/icon";
import { RoomCard } from "@/components/ui/room-card";
import type { Hotel, RoomType, Page } from "@/types";

export default function HotelDetailPage() {
  const { id } = useParams();
  const [hotel, setHotel] = useState<Hotel | null>(null);
  const [roomTypes, setRoomTypes] = useState<RoomTypeExtended[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRoomForm, setShowRoomForm] = useState(false);

  const fetchData = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get<Hotel>(`/hotels/${id}`),
      api.get<Page<RoomType>>(`/room-types?hotelId=${id}&size=50`),
    ])
      .then(([h, rt]) => {
        setHotel(h);
        setRoomTypes(rt.content);
      })
      .catch(() => {
        setHotel(mockHotel);
        setRoomTypes(mockRoomTypes);
      })
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleCreateRoom = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await api.post("/room-types", {
      hotelId: Number(id),
      name: form.get("name"),
      description: form.get("description"),
      maxOccupancy: Number(form.get("maxOccupancy")),
      basePricePerNight: Number(form.get("basePricePerNight")),
    });
    setShowRoomForm(false);
    fetchData();
  };

  const handleDeleteRoom = async (roomId: number) => {
    if (!confirm("Are you sure you want to delete this room type?")) return;
    await api.delete(`/room-types/${roomId}`);
    fetchData();
  };

  if (loading) {
    return (
      <div className="p-8 animate-pulse space-y-6">
        <div className="h-4 bg-surface-container-low rounded w-48" />
        <div className="h-10 bg-surface-container-low rounded w-72" />
        <div className="h-48 bg-surface-container-low rounded-xl" />
        <div className="grid xl:grid-cols-2 gap-6">
          <div className="h-52 bg-surface-container-low rounded-xl" />
          <div className="h-52 bg-surface-container-low rounded-xl" />
        </div>
      </div>
    );
  }

  if (!hotel) {
    return <div className="p-8 text-error">Hotel no encontrado</div>;
  }

  return (
    <div className="p-8 max-w-7xl mx-auto w-full flex-1">
      {/* Breadcrumbs & Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <nav className="flex items-center gap-2 text-sm text-on-surface-variant mb-2">
            <Link href="/hotels" className="hover:text-primary transition-colors">
              Hotels
            </Link>
            <Icon name="chevron_right" className="text-sm" />
            <span className="font-medium text-on-surface">{hotel.name}</span>
          </nav>
          <h1 className="text-3xl font-semibold text-on-surface flex items-center gap-3">
            {hotel.name}
            <span className="bg-tertiary-fixed text-on-tertiary-fixed-variant text-xs px-2 py-1 rounded-full font-bold uppercase tracking-wide">
              {hotel.active ? "Active" : "Inactive"}
            </span>
          </h1>
        </div>
        <button className="bg-surface-container-highest text-primary px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 hover:bg-surface-dim transition-colors">
          <Icon name="edit" className="text-lg" />
          Edit Details
        </button>
      </div>

      {/* Property Info Card */}
      <section className="bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] p-6 mb-10 relative overflow-hidden">
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Info Column */}
          <div className="col-span-2">
            <h2 className="text-lg font-medium text-on-surface mb-4">
              Property Information
            </h2>
            <div className="grid grid-cols-2 gap-y-6 gap-x-8">
              <div>
                <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                  Location
                </p>
                <p className="text-sm text-on-surface flex items-start gap-1">
                  <Icon
                    name="location_on"
                    className="text-base text-on-surface-variant mt-0.5 flex-shrink-0"
                  />
                  {hotel.address}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                  Contact
                </p>
                <p className="text-sm text-on-surface">
                  {hotel.phone || "—"}
                  <br />
                  {hotel.email || "—"}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                  Property Type
                </p>
                <p className="text-sm text-on-surface">
                  {hotel.stars}-Star Luxury Resort
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                  Total Capacity
                </p>
                <p className="text-sm text-on-surface">
                  142 Rooms / 4 Villas
                </p>
              </div>
            </div>
            <div className="mt-6">
              <p className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                Description
              </p>
              <p className="text-sm text-on-surface leading-relaxed max-w-2xl">
                An exclusive beachfront property offering premium amenities,
                multiple award-winning dining options, and a world-class spa.
                Designed for high-end leisure and corporate retreats.
              </p>
            </div>
          </div>

          {/* Image Column */}
          <div className="h-full min-h-[200px] rounded-lg overflow-hidden bg-surface-container relative">
            <img
              alt="Luxury resort beachfront property"
              className="absolute inset-0 w-full h-full object-cover"
              src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop"
            />
          </div>
        </div>
      </section>

      {/* Room Types Section */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-on-surface">
            Tipos de Habitación
          </h2>
          <button
            onClick={() => setShowRoomForm(!showRoomForm)}
            className="bg-primary text-on-primary bg-gradient-to-r from-primary to-primary-container px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Icon name="add" className="text-lg" />
            {showRoomForm ? "Cancel" : "Add Room Type"}
          </button>
        </div>

        {/* Add Room Form */}
        {showRoomForm && (
          <div className="relative bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] p-6 mb-6 overflow-hidden">
            <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full bg-tertiary" />
            <h3 className="text-base font-semibold text-on-surface mb-4">
              New Room Type
            </h3>
            <form onSubmit={handleCreateRoom} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Name
                  </label>
                  <input
                    name="name"
                    placeholder="e.g. Suite Deluxe"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Description
                  </label>
                  <input
                    name="description"
                    placeholder="Room description"
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Max Occupancy
                  </label>
                  <input
                    name="maxOccupancy"
                    type="number"
                    min="1"
                    placeholder="e.g. 4"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Base Price / Night
                  </label>
                  <input
                    name="basePricePerNight"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 150.00"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowRoomForm(false)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant text-sm font-medium hover:bg-surface-container transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors"
                >
                  Save Room Type
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Room Cards Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {roomTypes.length === 0 ? (
            <div className="col-span-full text-center py-12 text-on-surface-variant">
              No room types configured yet. Add your first room type above.
            </div>
          ) : (
            roomTypes.map((rt) => (
              <RoomCard
                key={rt.id}
                name={rt.name}
                description={rt.description}
                capacityLabel={rt.capacityLabel ?? `${rt.maxOccupancy} guests`}
                size={rt.size}
                amenities={rt.amenities}
                isPremium={
                  rt.isPremium ??
                  (rt.basePricePerNight >= 200 ||
                  rt.name.toLowerCase().includes("suite"))
                }
                onEdit={() => {}}
                onDelete={() => handleDeleteRoom(rt.id)}
              />
            ))
          )}
        </div>
      </section>
    </div>
  );
}
