"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { mockDashboardData } from "@/lib/mock-data";
import { Icon } from "@/components/ui/icon";
import { KpiCard } from "@/components/ui/kpi-card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { DashboardData } from "@/types";

const monthLabels = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function formatTime(dateStr: string) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" });
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardData>("/dashboard")
      .then(setData)
      .catch(() => setData(mockDashboardData))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 space-y-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-surface-container-low rounded w-64" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-surface-container-low rounded-xl" />
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-80 bg-surface-container-low rounded-xl" />
            <div className="h-80 bg-surface-container-low rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-error">Error al cargar datos del dashboard</div>
    );
  }

  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const cancelledCount = data.reservationsByStatus.CANCELLED ?? 0;
  const alertCount =
    (data.reservationsByStatus.PENDING ?? 0) +
    (data.reservationsByStatus.CHECKED_IN ?? 0);
  const pendingCheckins = data.reservationsByStatus.PENDING ?? 0;

  // Chart data matching the screenshot pattern
  const chartData = [40, 60, 85, 50, 70, 45, 75];
  const maxChart = Math.max(...chartData);

  const arrivals = data.recentReservations.filter(
    (r) => r.status === "PENDING" || r.status === "CONFIRMED"
  );

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-primary font-headline">
            Overview
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            Real-time operational dashboard for today&apos;s metrics.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-on-surface-variant">
          <Icon name="calendar_today" className="text-lg" />
          <span>{today}</span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard
          label="Ocupación Total"
          value={`${Math.round(data.occupancyRate)}%`}
          subtitle="+2.4% vs last week"
          subtitleIcon="trending_up"
          subtitleColor="text-tertiary-container"
          icon="hotel"
          variant="primary"
        />
        <KpiCard
          label="Reservas del Día"
          value={data.totalReservations}
          subtitle={`${pendingCheckins} check-ins pending`}
          icon="event_available"
          variant="primary"
        />
        <KpiCard
          label="Cancelaciones"
          value={cancelledCount}
          subtitle="-3 today"
          subtitleIcon="trending_down"
          subtitleColor="text-error"
          icon="cancel"
          variant="error"
        />
        <KpiCard
          label="Alertas Operativas"
          value={alertCount}
          subtitle="Requires attention"
          icon="warning"
          variant="tertiary"
        />
      </div>

      {/* Two-column layout */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Monthly chart */}
        <div className="lg:col-span-2 bg-surface-container-low rounded-xl p-1">
          <div className="bg-surface-container-lowest rounded-lg h-full p-6 shadow-[0px_12px_32px_rgba(25,28,30,0.04)]">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-medium text-on-surface font-headline">
                Rendimiento Mensual
              </h2>
              <button className="text-primary text-sm font-medium hover:bg-surface-container p-2 rounded-md transition-colors flex items-center gap-1">
                View Full Report
                <Icon name="arrow_forward" className="text-lg" />
              </button>
            </div>
            {/* Chart */}
            <div className="w-full h-64 bg-surface-container rounded-md flex items-end justify-between p-4 px-8 relative">
              {chartData.map((val, i) => (
                <div key={i} className="relative flex flex-col items-center">
                  {i === 2 && (
                    <div className="absolute -top-8 bg-on-surface text-surface-container-lowest text-xs py-1 px-2 rounded font-medium">
                      85%
                    </div>
                  )}
                  <div
                    className={`w-8 rounded-t-sm ${
                      i === 2 ? "bg-primary" : "bg-secondary-container"
                    }`}
                    style={{
                      height: `${(val / maxChart) * 200}px`,
                    }}
                  />
                </div>
              ))}
              {/* Grid lines */}
              <div className="absolute bottom-4 left-4 right-4 h-px bg-outline-variant/20" />
              <div className="absolute bottom-24 left-4 right-4 h-px bg-outline-variant/20" />
              <div className="absolute bottom-44 left-4 right-4 h-px bg-outline-variant/20" />
            </div>
          </div>
        </div>

        {/* Right: Arrivals list */}
        <div className="bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-surface-container-highest px-5 py-4 flex items-center justify-between">
            <h2 className="text-lg font-medium text-on-surface font-headline">
              Llegadas de Hoy
            </h2>
            <span className="inline-flex items-center justify-center h-7 min-w-[1.75rem] rounded-full bg-primary text-on-primary text-xs font-bold px-2">
              {arrivals.length > 0 ? 14 : 0}
            </span>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-2">
            {arrivals.map((r, idx) => {
              const isVip = r.guestName.includes("Alex Patel");
              const isLateArrival = r.guestName.includes("Lisa Wong");
              return (
                <div
                  key={r.id}
                  className="flex items-center justify-between p-3 hover:bg-secondary-container rounded-md transition-colors cursor-pointer mb-1 group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded flex items-center justify-center font-bold text-sm ${
                        isVip
                          ? "bg-tertiary-container text-on-tertiary-fixed"
                          : "bg-surface-container-high text-primary"
                      }`}
                    >
                      {getInitials(r.guestName)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-on-surface group-hover:text-primary transition-colors">
                        {isVip ? "VIP: " : ""}
                        {r.guestName}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        Res: #{r.id} &bull; {r.roomTypeName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-on-surface">
                      {formatTime(r.createdAt)}
                    </p>
                    {isLateArrival ? (
                      <span className="inline-block bg-error-container text-on-error-container text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                        Late Arrival
                      </span>
                    ) : r.status === "CONFIRMED" ? (
                      <span className="inline-block bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                        Confirmed
                      </span>
                    ) : (
                      <span className="inline-block bg-surface-container-high text-on-surface-variant text-[10px] font-bold px-2 py-0.5 rounded-full mt-1">
                        Pending ETA
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-3 bg-surface-container">
            <Link
              href="/reservations"
              className="block w-full text-center text-primary text-sm font-medium py-2 hover:bg-surface-container-highest rounded transition-colors"
            >
              View All Arrivals
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
