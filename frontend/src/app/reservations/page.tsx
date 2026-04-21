"use client";

import { useEffect, useState, useCallback } from "react";
import { api } from "@/lib/api";
import { mockReservationsList } from "@/lib/mock-data";
import type { ReservationListItem } from "@/lib/mock-data";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import type { Reservation, Page } from "@/types";

const statusStyles: Record<string, { bg: string; text: string; label: string }> = {
  CONFIRMED: {
    bg: "bg-tertiary-fixed",
    text: "text-on-tertiary-fixed-variant",
    label: "Confirmada",
  },
  PENDING: {
    bg: "bg-secondary-container",
    text: "text-on-secondary-container",
    label: "Pendiente",
  },
  CANCELLED: {
    bg: "bg-error-container",
    text: "text-on-error-container",
    label: "Cancelada",
  },
};

const paymentInfo: Record<string, { icon: string; label: string; color: string }> = {
  paid: { icon: "check_circle", label: "Paid", color: "text-tertiary" },
  awaiting: { icon: "schedule", label: "Awaiting Dep.", color: "text-on-surface-variant" },
  refunded: { icon: "cancel", label: "Refunded", color: "text-error" },
};

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatDateShort(dateStr: string) {
  return new Date(dateStr + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<ReservationListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [loading, setLoading] = useState(true);

  const pageSize = 10;

  const fetchReservations = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page - 1),
      size: String(pageSize),
      sort: "createdAt,desc",
    });
    if (statusFilter) params.set("status", statusFilter);

    api
      .get<Page<Reservation>>(`/reservations?${params}`)
      .then((res) => {
        // Map API data to display format
        const items: ReservationListItem[] = res.content.map((r) => {
          const ci = new Date(r.checkIn);
          const co = new Date(r.checkOut);
          const nights = Math.max(
            1,
            Math.round((co.getTime() - ci.getTime()) / 86400000)
          );
          let ps: "paid" | "awaiting" | "refunded" = "awaiting";
          if (r.status === "CANCELLED") ps = "refunded";
          else if (r.status === "CONFIRMED" || r.status === "CHECKED_OUT")
            ps = "paid";

          return {
            id: r.id,
            resCode: `#RES-${String(r.id).padStart(4, "0")}`,
            source: "Direct Booking",
            guestName: r.guestName,
            guestEmail: r.guestEmail,
            hotelName: r.hotelName,
            roomTypeName: r.roomTypeName,
            checkIn: r.checkIn.split("T")[0],
            checkOut: r.checkOut.split("T")[0],
            nights,
            status: r.status as "CONFIRMED" | "PENDING" | "CANCELLED",
            totalPrice: r.totalPrice,
            currency: "€",
            paymentStatus: ps,
          };
        });
        setReservations(items);
        setTotalPages(res.totalPages);
        setTotalElements(res.totalElements);
      })
      .catch(() => {
        setReservations(mockReservationsList);
        setTotalPages(32);
        setTotalElements(128);
      })
      .finally(() => setLoading(false));
  }, [page, statusFilter]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <header className="bg-surface sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-on-surface font-headline">
          Reservas
        </h2>
        <div className="flex items-center gap-4">
          <div className="relative hidden sm:block">
            <Icon
              name="search"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-on-surface-variant"
            />
            <input
              className="pl-10 pr-4 py-2 bg-surface-container-low rounded-md text-sm focus:ring-1 focus:ring-primary w-64 text-on-surface placeholder-on-surface-variant"
              placeholder="Search booking ID..."
              type="text"
            />
          </div>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <Icon name="notifications" className="text-xl" />
          </button>
          <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-sm">
            JD
          </div>
        </div>
      </header>

      <div className="p-6 max-w-[1200px] mx-auto space-y-6">
        {/* Filters Bar */}
        <div className="bg-surface-container-lowest p-4 rounded-lg shadow-[0_4px_16px_rgba(25,28,30,0.04)] flex flex-wrap gap-4 items-end">
          {/* Date range */}
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Check-in Date Range
            </label>
            <div className="flex items-center bg-primary-fixed rounded-md px-3 py-2 text-primary font-medium text-sm">
              <Icon name="calendar_today" className="text-lg mr-2" />
              12 Oct 2023 - 26 Oct 2023
            </div>
          </div>

          {/* Payment status */}
          <div className="w-48">
            <label className="block text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Payment Status
            </label>
            <div className="relative">
              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full bg-surface-container-low rounded-md px-3 py-2 text-sm text-on-surface appearance-none focus:ring-1 focus:ring-primary"
              >
                <option value="">All Statuses</option>
                <option value="paid">Paid</option>
                <option value="awaiting">Pending</option>
                <option value="refunded">Refunded</option>
              </select>
              <Icon
                name="expand_more"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-on-surface-variant pointer-events-none"
              />
            </div>
          </div>

          {/* Booking status */}
          <div className="w-48">
            <label className="block text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
              Booking Status
            </label>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-surface-container-low rounded-md px-3 py-2 text-sm text-on-surface appearance-none focus:ring-1 focus:ring-primary"
              >
                <option value="">All Statuses</option>
                <option value="CONFIRMED">Confirmada</option>
                <option value="PENDING">Pendiente</option>
                <option value="CANCELLED">Cancelada</option>
              </select>
              <Icon
                name="expand_more"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lg text-on-surface-variant pointer-events-none"
              />
            </div>
          </div>

          {/* More Filters */}
          <button className="bg-surface-container text-on-surface px-4 py-2 rounded-md text-sm font-medium hover:bg-surface-container-high transition-colors flex items-center gap-2">
            <Icon name="filter_list" className="text-lg" />
            More Filters
          </button>
        </div>

        {/* Data Table */}
        <div className="bg-surface-container-lowest rounded-lg shadow-[0_12px_32px_rgba(25,28,30,0.06)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-surface-container-low text-[0.6875rem] font-semibold text-on-surface-variant uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">ID Reserva</th>
                  <th className="px-6 py-4 font-semibold">Cliente</th>
                  <th className="px-6 py-4 font-semibold">Hotel &amp; Room</th>
                  <th className="px-6 py-4 font-semibold">Fechas (In - Out)</th>
                  <th className="px-6 py-4 font-semibold">Estado</th>
                  <th className="px-6 py-4 font-semibold text-right">Importe</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(4)].map((_, i) => (
                    <tr key={i}>
                      <td colSpan={6} className="px-6 py-4">
                        <div className="h-10 bg-surface-container-low rounded animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : reservations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-12 text-center text-on-surface-variant"
                    >
                      No reservations found
                    </td>
                  </tr>
                ) : (
                  reservations.map((r, idx) => {
                    const st = statusStyles[r.status] ?? statusStyles.PENDING;
                    const pay = paymentInfo[r.paymentStatus] ?? paymentInfo.awaiting;
                    const isCancelled = r.status === "CANCELLED";

                    return (
                      <tr
                        key={r.id}
                        className={`group relative hover:bg-secondary-container/50 transition-colors ${
                          idx % 2 === 1
                            ? "bg-surface-container-low"
                            : "bg-surface-container-lowest"
                        }`}
                      >
                        {/* ID Reserva */}
                        <td className="px-6 py-4">
                          <div className="font-medium text-primary">
                            {r.resCode}
                          </div>
                          <div className="text-xs text-on-surface-variant mt-0.5">
                            {r.source}
                          </div>
                        </td>

                        {/* Cliente */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-xs font-bold text-on-surface flex-shrink-0">
                              {getInitials(r.guestName)}
                            </div>
                            <div>
                              <div className="font-medium text-on-surface">
                                {r.guestName}
                              </div>
                              <div className="text-xs text-on-surface-variant">
                                {r.guestEmail}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Hotel & Room */}
                        <td className="px-6 py-4">
                          <div className="font-medium text-on-surface">
                            {r.hotelName}
                          </div>
                          <div className="text-xs text-on-surface-variant mt-0.5">
                            {r.roomTypeName}
                          </div>
                        </td>

                        {/* Fechas */}
                        <td className="px-6 py-4">
                          <div className="text-on-surface">
                            {formatDateShort(r.checkIn)} -{" "}
                            {formatDateShort(r.checkOut)}
                          </div>
                          <div className="text-xs text-on-surface-variant mt-0.5">
                            {r.nights} night{r.nights > 1 ? "s" : ""}
                          </div>
                        </td>

                        {/* Estado */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${st.bg} ${st.text}`}
                          >
                            {st.label}
                          </span>
                        </td>

                        {/* Importe */}
                        <td className="px-6 py-4 text-right">
                          <div
                            className={`font-medium ${
                              isCancelled
                                ? "line-through text-on-surface-variant"
                                : "text-on-surface"
                            }`}
                          >
                            {r.currency}{" "}
                            {r.totalPrice.toLocaleString("en-US", {
                              minimumFractionDigits: 2,
                            })}
                          </div>
                          <div
                            className={`text-xs mt-0.5 flex items-center justify-end gap-1 ${pay.color}`}
                          >
                            <Icon name={pay.icon} className="text-sm" />
                            {pay.label}
                          </div>
                        </td>

                        {/* Hover accent bar */}
                        <td className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 bg-surface-container-lowest">
            <Pagination
              page={page}
              totalPages={totalPages}
              totalElements={totalElements}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
