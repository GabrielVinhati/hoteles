"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { mockHotelsPage } from "@/lib/mock-data";
import type { HotelListItem } from "@/lib/mock-data";
import { Icon } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import type { Hotel, Page } from "@/types";

const contractLabels: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  active: {
    label: "Contrato Activo",
    bg: "bg-tertiary-fixed",
    text: "text-on-tertiary-fixed-variant",
    dot: "bg-tertiary",
  },
  draft: {
    label: "Borrador",
    bg: "bg-surface-container-high",
    text: "text-on-surface-variant",
    dot: "bg-outline",
  },
  expired: {
    label: "Contrato Expirado",
    bg: "bg-error-container",
    text: "text-on-error-container",
    dot: "bg-error",
  },
};

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex text-amber-400 text-sm">
      {Array.from({ length: 5 }, (_, i) => (
        <Icon
          key={i}
          name="star"
          filled={i < count}
          className={`text-base ${i < count ? "text-amber-400" : "text-surface-dim"}`}
        />
      ))}
    </div>
  );
}

export default function HotelsPage() {
  const [hotels, setHotels] = useState<HotelListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const pageSize = 10;

  const fetchHotels = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page - 1),
      size: String(pageSize),
      sort: "name,asc",
    });
    if (search) params.set("name", search);
    if (cityFilter) params.set("city", cityFilter);

    api
      .get<Page<Hotel>>(`/hotels?${params}`)
      .then((res) => {
        setHotels(res.content as HotelListItem[]);
        setTotalPages(res.totalPages);
        setTotalElements(res.totalElements);
      })
      .catch(() => {
        setHotels(mockHotelsPage.content);
        setTotalPages(mockHotelsPage.totalPages);
        setTotalElements(mockHotelsPage.totalElements);
      })
      .finally(() => setLoading(false));
  }, [page, search, cityFilter]);

  useEffect(() => {
    fetchHotels();
  }, [fetchHotels]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      name: form.get("name"),
      address: form.get("address"),
      city: form.get("city"),
      country: form.get("country"),
      stars: Number(form.get("stars")),
      phone: form.get("phone"),
      email: form.get("email"),
      active: true,
    };
    await api.post("/hotels", body);
    setShowForm(false);
    setPage(1);
    fetchHotels();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-on-surface tracking-tight">
            Gestión de Hoteles
          </h2>
          <p className="text-sm text-on-surface-variant mt-1">
            Administra el inventario de propiedades, disponibilidad y estado de
            contratos.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-surface-container-lowest text-primary text-sm font-medium rounded-md hover:bg-surface-container-low transition-colors flex items-center gap-2 shadow-sm">
            <Icon name="download" className="text-sm" />
            Exportar
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-gradient-to-r from-primary to-primary-container text-on-primary text-sm font-medium rounded-md hover:opacity-90 transition-opacity flex items-center gap-2 shadow-sm"
          >
            <Icon name="add_business" className="text-sm" />
            {showForm ? "Cancelar" : "Añadir Nuevo Hotel"}
          </button>
        </div>
      </div>

      {/* Create Hotel Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40">
          <div className="relative bg-surface-container-lowest rounded-xl shadow-[0px_12px_32px_rgba(25,28,30,0.06)] p-8 w-full max-w-2xl mx-4">
            <div className="absolute left-0 top-4 bottom-4 w-0.5 rounded-full bg-primary" />
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-on-surface">
                Nuevo Hotel
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="h-9 w-9 rounded-lg hover:bg-surface-container flex items-center justify-center transition-colors"
              >
                <Icon name="close" className="text-xl text-on-surface-variant" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Nombre
                  </label>
                  <input
                    name="name"
                    placeholder="Nombre del hotel"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Dirección
                  </label>
                  <input
                    name="address"
                    placeholder="Dirección"
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Ciudad
                  </label>
                  <input
                    name="city"
                    placeholder="Ciudad"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    País
                  </label>
                  <input
                    name="country"
                    placeholder="País"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Estrellas
                  </label>
                  <select
                    name="stars"
                    required
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    {[1, 2, 3, 4, 5].map((s) => (
                      <option key={s} value={s}>
                        {s} Estrella{s > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Teléfono
                  </label>
                  <input
                    name="phone"
                    placeholder="Teléfono"
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-[0.6875rem] font-semibold uppercase tracking-wider text-on-surface-variant mb-1.5 block">
                    Email
                  </label>
                  <input
                    name="email"
                    type="email"
                    placeholder="Email"
                    className="w-full rounded-lg bg-surface-container-low px-3 py-2.5 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant text-sm font-medium hover:bg-surface-container transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors"
                >
                  Guardar Hotel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-surface-container-low rounded-lg p-4 mb-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:w-96">
          <Icon
            name="search"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant"
          />
          <input
            type="text"
            placeholder="Buscar por nombre de hotel o ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 bg-surface-container-lowest rounded-md text-sm focus:ring-2 focus:ring-primary/20 text-on-surface shadow-sm placeholder-on-surface-variant/60"
          />
        </div>
        <div className="flex-1 flex flex-wrap items-center gap-3 w-full">
          <div className="relative min-w-[160px]">
            <select
              value={cityFilter}
              onChange={(e) => {
                setCityFilter(e.target.value);
                setPage(1);
              }}
              className="w-full appearance-none bg-surface-container-lowest py-2 pl-3 pr-8 rounded-md text-sm text-on-surface focus:ring-2 focus:ring-primary/20 shadow-sm cursor-pointer"
            >
              <option value="">Ciudad / Destino</option>
              <option value="Cancún">Cancún</option>
              <option value="Madrid">Madrid</option>
              <option value="Chamonix">Chamonix</option>
            </select>
            <Icon
              name="expand_more"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant pointer-events-none"
            />
          </div>
          <div className="relative min-w-[160px]">
            <select className="w-full appearance-none bg-surface-container-lowest py-2 pl-3 pr-8 rounded-md text-sm text-on-surface focus:ring-2 focus:ring-primary/20 shadow-sm cursor-pointer">
              <option value="">Cadena Hotelera</option>
              <option value="melia">Meliá</option>
              <option value="nh">NH Hotels</option>
              <option value="barcelo">Barceló</option>
            </select>
            <Icon
              name="expand_more"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant pointer-events-none"
            />
          </div>
          <div className="relative min-w-[160px]">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full appearance-none bg-surface-container-lowest py-2 pl-3 pr-8 rounded-md text-sm text-on-surface focus:ring-2 focus:ring-primary/20 shadow-sm cursor-pointer"
            >
              <option value="">Estado Contrato</option>
              <option value="active">Activo</option>
              <option value="draft">Borrador</option>
              <option value="expired">Expirado</option>
            </select>
            <Icon
              name="expand_more"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-surface-container-lowest rounded-xl shadow-[0_12px_32px_rgba(25,28,30,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[0.6875rem] font-semibold tracking-wider uppercase">
                <th className="py-4 px-6 font-semibold">Hotel</th>
                <th className="py-4 px-6 font-semibold">Categoría</th>
                <th className="py-4 px-6 font-semibold">Ubicación</th>
                <th className="py-4 px-6 font-semibold">Habitaciones</th>
                <th className="py-4 px-6 font-semibold">Estado</th>
                <th className="py-4 px-6 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm text-on-surface">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-10 bg-surface-container-low rounded animate-pulse" />
                    </td>
                  </tr>
                ))
              ) : hotels.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center text-on-surface-variant"
                  >
                    No se encontraron hoteles
                  </td>
                </tr>
              ) : (
                hotels.map((hotel, idx) => {
                  const contract =
                    contractLabels[hotel.contractStatus ?? "active"];
                  return (
                    <tr
                      key={hotel.id}
                      className={`hover:bg-secondary-container/30 transition-colors group ${
                        idx % 2 === 1 ? "bg-surface-container-low/30" : ""
                      }`}
                    >
                      {/* Hotel */}
                      <td className="py-4 px-6 relative">
                        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-md overflow-hidden bg-surface-container-high flex-shrink-0">
                            {hotel.imageUrl ? (
                              <img
                                alt={hotel.name}
                                className="w-full h-full object-cover"
                                src={hotel.imageUrl}
                              />
                            ) : (
                              <div className="w-full h-full bg-surface-variant flex items-center justify-center text-on-surface-variant">
                                <Icon name="apartment" className="text-xl" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-on-surface">
                              {hotel.name}
                            </p>
                            <p className="text-xs text-on-surface-variant">
                              ID: HTL-{String(hotel.id).padStart(4, "0")}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="py-4 px-6">
                        <StarRating count={hotel.stars} />
                        <p className="text-xs text-on-surface-variant mt-0.5">
                          {hotel.propertyType ??
                            `${hotel.stars}-star hotel`}
                        </p>
                      </td>

                      {/* Ubicación */}
                      <td className="py-4 px-6">
                        <p className="font-medium">
                          {hotel.city}, {hotel.country}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          {hotel.zone ?? hotel.address}
                        </p>
                      </td>

                      {/* Habitaciones */}
                      <td className="py-4 px-6">
                        <p className="font-medium">
                          {hotel.totalRooms ?? "—"}{" "}
                          <span className="text-xs text-on-surface-variant font-normal">
                            total
                          </span>
                        </p>
                        {hotel.availableToday !== undefined && (
                          <p
                            className={`text-xs font-medium mt-0.5 ${
                              hotel.availableToday === 0
                                ? "text-error"
                                : "text-primary"
                            }`}
                          >
                            {hotel.availableToday} disp. hoy
                          </p>
                        )}
                      </td>

                      {/* Estado */}
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${contract.bg} ${contract.text}`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${contract.dot} mr-1.5`}
                          />
                          {contract.label}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="py-4 px-6 text-right">
                        <button
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-md transition-colors"
                          title="Editar"
                        >
                          <Icon name="edit" className="text-xl" />
                        </button>
                        <Link
                          href={`/hotels/${hotel.id}`}
                          className="p-1.5 text-on-surface-variant hover:text-primary hover:bg-surface-container rounded-md transition-colors inline-flex"
                          title="Ver Detalles"
                        >
                          <Icon name="chevron_right" className="text-xl" />
                        </Link>
                      </td>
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
  );
}
