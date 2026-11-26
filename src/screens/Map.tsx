import { useMemo, useState } from "react";
import { MapPin, Buildings } from "@phosphor-icons/react";
import { offices } from "../data/company";
import { Badge, DetailItem, FilterRow, SectionHead, Sheet } from "../components/ui";

export function WorkforceMap() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [department, setDepartment] = useState("All");
  const site = offices.find((office) => office.id === openId);

  const byType = [
    { label: "Head office", color: "var(--navy-800)" },
    { label: "Studio", color: "var(--chart-1)" },
    { label: "Broadcast", color: "var(--chart-2)" },
    { label: "Bureau", color: "var(--chart-3)" },
    { label: "Field", color: "var(--chart-4)" },
  ];

  const typeColor = (type: string) =>
    byType.find((entry) => entry.label === type)?.color ?? "var(--navy-800)";

  const mapDepartments = useMemo(
    () => Array.from(new Set(offices.map((office) => office.department))),
    [],
  );

  const shown = useMemo(
    () =>
      department === "All"
        ? offices
        : offices.filter((office) => office.department === department),
    [department],
  );

  const staffInView = shown.reduce((total, office) => total + office.staff, 0);

  return (
    <div className="page">
      <h1 className="page-title">Workforce map</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Seven sites, 248 employees across Ghana
      </p>

      <section className="section">
        <FilterRow
          label="Filter by department"
          value={department}
          onChange={setDepartment}
          options={[
            { value: "All", label: "All departments" },
            ...mapDepartments.map((item) => ({ value: item, label: item })),
          ]}
        />
      </section>

      <section className="section">
        <div className="map-frame">
          <svg
            viewBox="0 0 100 100"
            style={{ width: "100%", height: "auto", display: "block" }}
            role="img"
            aria-label="Map of Meridian Media Group sites across Ghana"
          >
            <rect width="100" height="100" fill="var(--surface-3)" />
            {/* Simplified outline of Ghana's coastline and interior boundary */}
            <path
              d="M14,10 L62,14 L74,30 L84,42 L78,56 L68,62 L66,78 L56,92 L40,88 L34,74 L24,62 L18,48 L12,36 Z"
              fill="var(--surface)"
              stroke="var(--line-strong)"
              strokeWidth="0.5"
            />
            <path
              d="M34,74 L44,62 L56,64 L66,50"
              fill="none"
              stroke="var(--line)"
              strokeWidth="0.4"
              strokeDasharray="2 2"
            />
            <circle cx="36" cy="60" r="1.2" fill="var(--cloud)" stroke="var(--line-strong)" strokeWidth="0.3" />
            <circle cx="30" cy="44" r="1" fill="var(--cloud)" stroke="var(--line-strong)" strokeWidth="0.3" />
            <circle cx="44" cy="34" r="1.4" fill="var(--cloud)" stroke="var(--line-strong)" strokeWidth="0.3" />

            {offices.map((office) => {
              const isOpen = openId === office.id;
              const dimmed =
                department !== "All" && office.department !== department;
              const size = 1.8 + Math.min(office.staff / 40, 3);
              return (
                <g
                  key={office.id}
                  onClick={() => setOpenId(office.id)}
                  style={{ cursor: "pointer", opacity: dimmed ? 0.25 : 1 }}
                >
                  <circle
                    cx={office.x}
                    cy={office.y}
                    r={size + 1.6}
                    fill={typeColor(office.type)}
                    opacity={isOpen ? 0.22 : 0.12}
                  />
                  <circle
                    cx={office.x}
                    cy={office.y}
                    r={size}
                    fill={typeColor(office.type)}
                    stroke="var(--surface)"
                    strokeWidth="0.8"
                  />
                </g>
              );
            })}
          </svg>

          <div className="map-legend">
            {byType.map((entry) => (
              <span className="chart-legend-item" key={entry.label}>
                <span
                  className="chart-swatch"
                  style={{ background: entry.color }}
                  aria-hidden="true"
                />
                {entry.label}
              </span>
            ))}
          </div>
        </div>
        <p className="caption" style={{ marginTop: "var(--space-100)" }}>
          Marker size reflects the number of employees at each site. Tap a
          marker for detail.
        </p>
      </section>

      <section className="section">
        <SectionHead
          title="Sites"
          action={
            <span className="caption">
              {shown.length} shown · {staffInView} staff
            </span>
          }
        />
        <div className="card-list">
          {shown.map((office) => (
            <button
              key={office.id}
              type="button"
              className="row-item"
              onClick={() => setOpenId(office.id)}
            >
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: typeColor(office.type),
                  flex: "none",
                }}
                aria-hidden="true"
              />
              <span className="grow">
                <span className="row-title truncate" style={{ display: "block" }}>
                  {office.name}
                </span>
                <span className="row-sub truncate" style={{ display: "block" }}>
                  {office.area} · {office.department}
                </span>
              </span>
              <Badge tone="blue">{office.staff}</Badge>
            </button>
          ))}
        </div>
        <p className="caption" style={{ marginTop: "var(--space-200)" }}>
          Locations are shown at area level only. Home addresses are never
          shown, and field assignments are recorded only where consent was
          given.
        </p>
      </section>

      <Sheet
        open={Boolean(site)}
        title={site?.name ?? "Site"}
        onClose={() => setOpenId(null)}
      >
        {site ? (
          <div className="stack stack-200">
            <div className="row" style={{ gap: "var(--space-75)" }}>
              <MapPin size={18} className="ink-3" aria-hidden="true" />
              <span className="body-sm">{site.area}</span>
            </div>
            <div className="row" style={{ gap: "var(--space-75)" }}>
              <Buildings size={18} className="ink-3" aria-hidden="true" />
              <span className="body-sm">
                {site.department} · {site.type}
              </span>
            </div>
            <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <DetailItem label="Employees" value={site.staff} />
              <DetailItem
                label="Share of workforce"
                value={`${Math.round((site.staff / 248) * 100)}%`}
              />
            </div>
            <div className="notice">
              <span className="grow">
                This site is staffed by the {site.department} division. Overtime
                and travel are governed by the field policy.
              </span>
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
