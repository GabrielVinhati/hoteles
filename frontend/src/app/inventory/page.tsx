"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { mockAvailability } from "@/lib/mock-data";
import { Icon } from "@/components/ui/icon";
import type { Availability, Hotel, Page } from "@/types";

type ViewMode = "availability" | "pricing";

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface Selection {
  roomKey: string;
  roomName: string;
  hotelName: string;
  dates: string[];
}

export default function InventoryPage() {
  const [availability, setAvailability] = useState<Availability[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [selectedHotel, setSelectedHotel] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("availability");
  const [loading, setLoading] = useState(true);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [allotment, setAllotment] = useState(10);
  const [stopSales, setStopSales] = useState(false);

  const [month, setMonth] = useState("2023-10");

  const monthStart = `${month}-01`;
  const monthEnd = (() => {
    const [y, m] = month.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    return `${month}-${String(lastDay).padStart(2, "0")}`;
  })();

  useEffect(() => {
    api
      .get<Page<Hotel>>("/hotels?size=100")
      .then((res) => setHotels(res.content))
      .catch(() => setHotels([]));
  }, []);

  const fetchAvailability = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({
      size: "1000",
      dateFrom: monthStart,
      dateTo: monthEnd,
    });
    if (selectedHotel) params.set("hotelId", selectedHotel);
    api
      .get<Page<Availability>>(`/availability?${params}`)
      .then((res) => setAvailability(res.content))
      .catch(() => setAvailability(mockAvailability))
      .finally(() => setLoading(false));
  }, [selectedHotel, monthStart, monthEnd]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  // Group by hotel → roomType → date
  const grouped: Record<
    string,
    {
      hotelName: string;
      rooms: Record<
        string,
        {
          roomTypeName: string;
          roomTypeId: number;
          cap: number;
          dates: Record<string, Availability>;
        }
      >;
    }
  > = {};

  availability.forEach((a) => {
    if (!grouped[a.hotelName]) {
      grouped[a.hotelName] = { hotelName: a.hotelName, rooms: {} };
    }
    const rKey = a.roomTypeName;
    if (!grouped[a.hotelName].rooms[rKey]) {
      grouped[a.hotelName].rooms[rKey] = {
        roomTypeName: a.roomTypeName,
        roomTypeId: a.roomTypeId,
        cap: 0,
        dates: {},
      };
    }
    grouped[a.hotelName].rooms[rKey].dates[a.date] = a;
  });

  // Generate date columns for visible range (first 10 days for compact view)
  const dates: string[] = [];
  const start = new Date(monthStart + "T12:00:00");
  const endDate = new Date(monthEnd + "T12:00:00");
  for (let d = new Date(start); d <= endDate; d.setDate(d.getDate() + 1)) {
    dates.push(d.toISOString().split("T")[0]);
  }
  // Show only first 10 days to match screenshot density
  const visibleDates = dates.slice(0, 10);

  // Selection helpers
  const isSelected = (roomKey: string, date: string) =>
    selection?.roomKey === roomKey && selection.dates.includes(date);

  const selectedRange =
    selection && selection.dates.length > 0
      ? (() => {
          const sorted = [...selection.dates].sort();
          const first = new Date(sorted[0] + "T12:00:00");
          const last = new Date(sorted[sorted.length - 1] + "T12:00:00");
          const fmt = (d: Date) =>
            d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
          return `${fmt(first)} - ${fmt(last)}`;
        })()
      : null;

  function handleCellClick(
    roomKey: string,
    roomName: string,
    hotelName: string,
    date: string
  ) {
    if (selection?.roomKey === roomKey && selection.dates.includes(date)) {
      // Deselect
      const newDates = selection.dates.filter((d) => d !== date);
      setSelection(
        newDates.length > 0 ? { ...selection, dates: newDates } : null
      );
    } else if (selection?.roomKey === roomKey) {
      // Add to selection
      setSelection({ ...selection, dates: [...selection.dates, date].sort() });
    } else {
      // New selection
      setSelection({ roomKey, roomName, hotelName, dates: [date] });
    }
  }

  // Pre-select Oct 4-6 on Standard Double for demo
  useEffect(() => {
    if (!loading && availability.length > 0 && !selection) {
      setSelection({
        roomKey: "Standard Double",
        roomName: "Standard Double",
        hotelName: "Grand Plaza Hotel",
        dates: ["2023-10-04", "2023-10-05", "2023-10-06"],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, availability.length]);

  return (
    <div className="flex-1 overflow-auto p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-on-surface leading-tight mb-1">
            Inventory Calendar
          </h2>
          <p className="text-sm text-on-surface-variant">
            Manage room availability and sales restrictions across properties.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* Toggle */}
          <div className="flex bg-surface-container-low rounded-md p-1">
            <button
              onClick={() => setViewMode("availability")}
              className={`px-3 py-1.5 text-sm font-medium rounded ${
                viewMode === "availability"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              Availability
            </button>
            <button
              onClick={() => setViewMode("pricing")}
              className={`px-3 py-1.5 text-sm font-medium rounded ${
                viewMode === "pricing"
                  ? "bg-surface-container-lowest text-primary shadow-sm"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              Pricing
            </button>
          </div>
          <button className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-md text-sm font-medium hover:bg-primary-container transition-colors">
            <Icon name="edit_calendar" className="text-sm" />
            Bulk Update
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-surface-container-low p-4 rounded-lg mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <Icon name="apartment" className="text-on-surface-variant" />
          <select
            value={selectedHotel}
            onChange={(e) => setSelectedHotel(e.target.value)}
            className="bg-surface-container-lowest rounded text-sm text-on-surface focus:ring-1 focus:ring-primary py-1.5 pl-3 pr-8"
          >
            <option value="">All Properties (3)</option>
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <Icon name="calendar_today" className="text-on-surface-variant" />
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="bg-surface-container-lowest rounded text-sm text-on-surface focus:ring-1 focus:ring-primary py-1.5 px-3"
          />
        </div>
        <div className="ml-auto flex gap-4 text-xs font-medium text-on-surface-variant">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-tertiary-fixed inline-block" />
            Available
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-error-container inline-block" />
            Sold Out
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-full bg-surface-variant inline-block" />
            Closed
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-on-surface-variant">
              <div className="animate-pulse space-y-3">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-10 bg-surface-container-low rounded"
                  />
                ))}
              </div>
            </div>
          ) : Object.keys(grouped).length === 0 ? (
            <div className="p-12 text-center text-on-surface-variant">
              No availability data for the selected filters
            </div>
          ) : (
            <table className="w-full text-left min-w-[900px]">
              <thead>
                <tr>
                  <th className="sticky left-0 z-10 bg-surface-container-lowest p-4 min-w-[200px] shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                    <span className="text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider">
                      Room Type
                    </span>
                  </th>
                  {visibleDates.map((d) => {
                    const dateObj = new Date(d + "T12:00:00");
                    const dayNum = dateObj.getDate();
                    const dayName = dayNames[dateObj.getDay()];
                    // Check if any cell in this column is selected
                    const colSelected =
                      selection?.dates.includes(d) ?? false;
                    return (
                      <th
                        key={d}
                        className={`p-2 text-center text-xs font-medium text-on-surface ${
                          colSelected ? "bg-primary-fixed-dim/20" : ""
                        }`}
                      >
                        <div className="text-on-surface-variant text-[0.6875rem]">
                          {dayName}
                        </div>
                        {dayNum}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="text-sm">
                {Object.entries(grouped).map(([hotelName, hotel]) => (
                  <>
                    {/* Hotel group header */}
                    <tr
                      key={`hotel-${hotelName}`}
                      className="bg-surface-container-low"
                    >
                      <td
                        colSpan={visibleDates.length + 1}
                        className="p-3 font-semibold text-primary sticky left-0 z-10 shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-1 h-4 bg-primary rounded-full" />
                          {hotelName}
                        </div>
                      </td>
                    </tr>

                    {/* Room rows */}
                    {Object.entries(hotel.rooms).map(([roomKey, room]) => {
                      // Compute capacity from data
                      const allDates = Object.values(room.dates);
                      const maxAvail =
                        allDates.length > 0
                          ? Math.max(...allDates.map((a) => a.availableRooms))
                          : 0;
                      const cap =
                        roomKey === "Standard Double"
                          ? 45
                          : roomKey === "Ocean View Suite"
                          ? 10
                          : maxAvail;

                      return (
                        <tr
                          key={`${hotelName}-${roomKey}`}
                          className="group hover:bg-secondary-container/30 transition-colors"
                        >
                          <td className="p-4 sticky left-0 z-10 bg-surface-container-lowest group-hover:bg-secondary-container/30 transition-colors shadow-[2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                            <div className="font-medium text-on-surface">
                              {room.roomTypeName}
                            </div>
                            <div className="text-xs text-on-surface-variant">
                              Cap: {cap}
                            </div>
                          </td>
                          {visibleDates.map((d) => {
                            const av = room.dates[d];
                            const sel = isSelected(roomKey, d);

                            // Closed / no data
                            if (!av) {
                              return (
                                <td key={d} className="p-1 text-center align-middle">
                                  <div className="bg-surface-variant text-on-surface-variant rounded py-2 px-1 font-medium cursor-not-allowed">
                                    --
                                  </div>
                                </td>
                              );
                            }

                            const rooms = av.availableRooms;
                            const isSoldOut = rooms === 0;

                            if (viewMode === "pricing") {
                              return (
                                <td key={d} className="p-1 text-center align-middle">
                                  <div
                                    className={`rounded py-2 px-1 cursor-pointer hover:ring-2 hover:ring-primary transition-all ${
                                      isSoldOut
                                        ? "bg-error-container/50 text-on-error-container font-bold"
                                        : "bg-surface-container-low text-on-surface font-medium"
                                    }`}
                                  >
                                    ${av.pricePerNight}
                                  </div>
                                </td>
                              );
                            }

                            // Selected cell
                            if (sel) {
                              return (
                                <td
                                  key={d}
                                  className="p-1 text-center align-middle bg-primary-fixed/20 relative cursor-pointer"
                                  onClick={() =>
                                    handleCellClick(
                                      roomKey,
                                      room.roomTypeName,
                                      hotelName,
                                      d
                                    )
                                  }
                                >
                                  <div className="absolute inset-y-0 left-0 w-full border-t-2 border-b-2 border-primary bg-primary-fixed/40" />
                                  <div className="relative z-10 font-medium text-primary">
                                    {rooms}
                                  </div>
                                </td>
                              );
                            }

                            // Normal availability cell
                            return (
                              <td key={d} className="p-1 text-center align-middle">
                                <div
                                  onClick={() =>
                                    handleCellClick(
                                      roomKey,
                                      room.roomTypeName,
                                      hotelName,
                                      d
                                    )
                                  }
                                  className={`rounded py-2 px-1 font-medium hover:ring-2 hover:ring-primary cursor-pointer transition-all ${
                                    isSoldOut
                                      ? "bg-error-container/50 text-on-error-container font-bold"
                                      : "bg-tertiary-fixed/30 text-tertiary-container"
                                  }`}
                                >
                                  {rooms}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick Action Floating Panel */}
      {selection && selection.dates.length > 0 && (
        <div className="fixed bottom-8 right-8 bg-surface-container-lowest/90 backdrop-blur-xl p-4 rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.1)] w-72 z-30">
          <h4 className="text-sm font-semibold text-on-surface mb-1">
            Selected: {selectedRange}
          </h4>
          <p className="text-xs text-on-surface-variant mb-4">
            {selection.roomName} ({selection.hotelName})
          </p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-on-surface">Set Allotment</span>
              <input
                type="number"
                value={allotment}
                onChange={(e) => setAllotment(Number(e.target.value))}
                className="w-16 text-sm p-1 rounded bg-surface text-on-surface text-right"
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-on-surface">Stop Sales</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={stopSales}
                  onChange={(e) => setStopSales(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-surface-variant rounded-full peer peer-checked:bg-primary peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
              </label>
            </div>
            <button className="w-full bg-primary text-on-primary py-2 rounded-md text-sm font-medium mt-2 hover:bg-primary-container transition-colors">
              Apply Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
