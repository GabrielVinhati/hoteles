"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "dashboard" },
  { href: "/hotels", label: "Hotels", icon: "hotel" },
  { href: "/hotels", label: "Rooms", icon: "bed" },
  { href: "/inventory", label: "Availability", icon: "calendar_month" },
  { href: "/reservations", label: "Reservations", icon: "event_note" },
  { href: "/analytics", label: "Analytics", icon: "bar_chart" },
];

const bottomItems = [
  { href: "#", label: "Support", icon: "help" },
  { href: "#", label: "Sign Out", icon: "logout" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 z-40 h-screen w-64 bg-surface-container-low flex-col">
      {/* Logo area */}
      <div className="flex items-center gap-3 px-5 py-6">
        <div>
          <h1 className="text-lg font-bold text-primary tracking-tight">
            Global Travel Ops
          </h1>
          <p className="text-xs text-on-surface-variant">Admin Portal</p>
        </div>
      </div>

      {/* New Booking button */}
      <div className="px-4 pt-5 pb-2">
        <button className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary shadow-sm hover:bg-primary-container transition-colors">
          <Icon name="add" className="text-lg" />
          New Booking
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors relative ${
                active
                  ? "bg-surface-container-lowest text-primary shadow-sm border-l-4 border-primary font-bold"
                  : "text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              <Icon
                name={item.icon}
                className={`text-xl ${active ? "text-primary" : ""}`}
                filled={active}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom links */}
      <div className="px-3 py-4 bg-surface-container space-y-0.5">
        {bottomItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <Icon name={item.icon} className="text-xl" />
            {item.label}
          </Link>
        ))}
      </div>
    </aside>
  );
}
