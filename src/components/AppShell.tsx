import type { ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Bell,
  ChartPieSlice,
  Files,
  House,
  MapPin,
  SignOut,
  Users,
  Wallet,
  CalendarDots,
  UserPlus,
  Archive,
  ClipboardText,
  Gear,
} from "@phosphor-icons/react";
import { useSession } from "../state/SessionContext";
import { Avatar } from "./ui";

export interface NavItem {
  to: string;
  label: string;
  icon: typeof House;
  end?: boolean;
}

export const ceoNav: NavItem[] = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/people", label: "People", icon: Users },
  { to: "/leave", label: "Leave", icon: CalendarDots },
  { to: "/map", label: "Map", icon: MapPin },
  { to: "/reports", label: "Reports", icon: ClipboardText },
];

export const hrNav: NavItem[] = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/people", label: "Records", icon: Files },
  { to: "/leave", label: "Leave", icon: CalendarDots },
  { to: "/recruitment", label: "Hiring", icon: UserPlus },
  { to: "/archive", label: "Archive", icon: Archive },
  { to: "/reports", label: "Reports", icon: ClipboardText },
];

export function navFor(role: "ceo" | "hr") {
  return role === "ceo" ? ceoNav : hrNav;
}

/* ---------- Top bar ---------- */

export function TopBar({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}) {
  const { signOut } = useSession();

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">
            <ChartPieSlice size={17} weight="fill" color="#ffffff" />
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="brand-name truncate">{title}</div>
            {subtitle ? <div className="brand-sub truncate">{subtitle}</div> : null}
          </div>
        </div>
        <span className="topbar-title">{title}</span>
        <div className="topbar-actions">
          {right}
          <NavLink
            to="/alerts"
            className="icon-btn icon-btn-dot"
            aria-label="Notifications"
          >
            <Bell size={19} />
          </NavLink>
          <button
            type="button"
            className="icon-btn"
            onClick={signOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <SignOut size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Bottom navigation (mobile) ---------- */

export function BottomNav() {
  const { account } = useSession();
  const items = navFor(account?.role ?? "ceo");

  return (
    <nav
      className="bottom-nav"
      aria-label="Primary"
      style={{ "--nav-count": items.length } as React.CSSProperties}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className="bottom-nav-item"
        >
          {({ isActive }) => (
            <>
              <item.icon
                size={21}
                weight={isActive ? "fill" : "regular"}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

/* ---------- Side navigation (desktop) ---------- */

export function SideNav() {
  const { account } = useSession();
  const items = navFor(account?.role ?? "ceo");
  const location = useLocation();

  const extras =
    account?.role === "ceo"
      ? [{ to: "/salary", label: "Salary intelligence", icon: Wallet }]
      : [{ to: "/recruitment", label: "Open roles", icon: UserPlus }];

  return (
    <aside className="sidebar">
      <div className="brand-lockup">
        <span className="brand-mark" aria-hidden="true">
          <ChartPieSlice size={17} weight="fill" color="#ffffff" />
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="brand-name truncate">The CEO&apos;s App</div>
          <div className="brand-sub truncate">Meridian Media Group</div>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Primary">
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className="sidebar-link">
            <item.icon size={19} aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
        <div
          style={{
            height: 1,
            background: "rgba(255,255,255,0.12)",
            margin: "var(--space-100) 0",
          }}
        />
        {extras.map((item) => (
          <NavLink key={item.to} to={item.to} className="sidebar-link">
            <item.icon size={19} aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
        <NavLink
          to="/alerts"
          className="sidebar-link"
          aria-current={location.pathname === "/alerts" ? "page" : undefined}
        >
          <Bell size={19} aria-hidden="true" />
          Alerts
        </NavLink>
        <NavLink to="/settings" className="sidebar-link">
          <Gear size={19} aria-hidden="true" />
          Settings
        </NavLink>
      </nav>

      <div className="sidebar-foot">
        <div className="row" style={{ gap: "var(--space-100)" }}>
          <Avatar
            initials={account?.initials ?? "?"}
            name={account?.name ?? "Account"}
            size="sm"
          />
          <div style={{ minWidth: 0 }}>
            <div
              className="body-sm"
              style={{ fontWeight: 700, color: "var(--white)" }}
            >
              {account?.name}
            </div>
            <div className="caption" style={{ color: "rgba(255,255,255,0.6)" }}>
              {account?.title}
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
