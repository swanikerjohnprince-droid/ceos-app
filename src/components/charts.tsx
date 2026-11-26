import { useId, useState } from "react";
import { departmentColor, type Department } from "../data/company";

/* ---------- Department distribution
   Job: magnitude comparison across four named categories.
   Form: horizontal bars, one measure, every bar directly labelled, so no
   legend box is needed and identity never rests on colour alone. */

export function DepartmentBars({
  data,
  onSelect,
}: {
  data: { name: Department; headcount: number; openRoles: number }[];
  onSelect?: (name: Department) => void;
}) {
  const max = Math.max(...data.map((item) => item.headcount));
  const [hovered, setHovered] = useState<Department | null>(null);

  return (
    <figure className="chart-figure">
      <div className="bar-chart">
        {data.map((item) => (
          <button
            key={item.name}
            type="button"
            className="bar-row"
            onClick={() => onSelect?.(item.name)}
            onPointerEnter={() => setHovered(item.name)}
            onPointerLeave={() => setHovered(null)}
            style={{
              background: "none",
              border: 0,
              padding: 0,
              cursor: onSelect ? "pointer" : "default",
              textAlign: "left",
            }}
          >
            <span className="bar-label">{item.name}</span>
            <span className="bar-value">
              {item.headcount}
              {item.openRoles ? (
                <span className="caption" style={{ marginLeft: 6, fontWeight: 600 }}>
                  +{item.openRoles} open
                </span>
              ) : null}
            </span>
            <span className="bar-track">
              <span
                className="bar-fill"
                style={{
                  width: `${(item.headcount / max) * 100}%`,
                  background: departmentColor[item.name],
                  opacity: hovered && hovered !== item.name ? 0.55 : 1,
                  transition: "opacity 180ms cubic-bezier(0.23, 1, 0.32, 1)",
                }}
              />
            </span>
          </button>
        ))}
      </div>
      <figcaption className="caption" style={{ marginTop: "var(--space-100)" }}>
        Active headcount by division. Open roles are shown beside each figure.
      </figcaption>
    </figure>
  );
}

/* ---------- Headcount trend
   Job: change over time for a single series. One axis, area under a 2px line,
   crosshair tooltip on hover, no legend because the title names the series. */

export function TrendChart({
  data,
}: {
  data: { month: string; value: number }[];
}) {
  const gradientId = useId();
  const [active, setActive] = useState<number | null>(null);

  const width = 640;
  const height = 200;
  const padX = 16;
  const padTop = 16;
  const padBottom = 28;

  const values = data.map((point) => point.value);
  const min = Math.min(...values) - 4;
  const max = Math.max(...values) + 4;
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const x = (index: number) =>
    padX + (index / (data.length - 1)) * innerW;
  const y = (value: number) =>
    padTop + innerH - ((value - min) / (max - min)) * innerH;

  const line = data
    .map((point, index) => `${index === 0 ? "M" : "L"}${x(index)},${y(point.value)}`)
    .join(" ");
  const area = `${line} L${x(data.length - 1)},${padTop + innerH} L${x(0)},${padTop + innerH} Z`;

  const gridValues = [min + 4, (min + max) / 2, max - 4];

  return (
    <figure className="chart-figure">
      <svg
        className="line-chart"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Total headcount rose from ${data[0].value} in ${data[0].month} to ${data[data.length - 1].value} in ${data[data.length - 1].month}.`}
        onPointerLeave={() => setActive(null)}
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect();
          const ratio = (event.clientX - box.left) / box.width;
          const index = Math.round(ratio * (data.length - 1));
          setActive(index >= 0 && index < data.length ? index : null);
        }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--blue)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--blue)" stopOpacity="0" />
          </linearGradient>
        </defs>

        {gridValues.map((value) => (
          <g key={value}>
            <line
              className="chart-grid-line"
              x1={padX}
              x2={width - padX}
              y1={y(value)}
              y2={y(value)}
            />
            <text
              className="chart-axis-label"
              x={padX + 2}
              y={y(value) - 5}
            >
              {Math.round(value)}
            </text>
          </g>
        ))}

        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--blue)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {active !== null ? (
          <g>
            <line
              x1={x(active)}
              x2={x(active)}
              y1={padTop}
              y2={padTop + innerH}
              stroke="var(--line-strong)"
              strokeWidth="1"
            />
            <circle
              cx={x(active)}
              cy={y(data[active].value)}
              r="5"
              fill="var(--blue)"
              stroke="var(--surface)"
              strokeWidth="2"
            />
          </g>
        ) : null}

        {data.map((point, index) =>
          index % 2 === 0 || index === data.length - 1 ? (
            <text
              key={point.month}
              className="chart-axis-label"
              x={x(index)}
              y={height - 8}
              textAnchor="middle"
            >
              {point.month}
            </text>
          ) : null,
        )}
      </svg>

      <figcaption className="caption" style={{ marginTop: "var(--space-75)" }}>
        {active !== null
          ? `${data[active].month}: ${data[active].value} employees`
          : "Total headcount, rolling twelve months. Point at the line for a month."}
      </figcaption>
    </figure>
  );
}

/* ---------- Leave status
   Job: parts of a whole across four states. Form: one stacked bar with a
   two pixel surface gap between segments, plus a legend and direct counts. */

export function LeaveStack({
  segments,
}: {
  segments: { label: string; value: number; color: string }[];
}) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);

  return (
    <figure className="chart-figure">
      <div className="stack-bar" role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(", ")}>
        {segments.map((segment) => (
          <span
            key={segment.label}
            style={{
              width: `${(segment.value / total) * 100}%`,
              background: segment.color,
            }}
          />
        ))}
      </div>
      <div className="chart-legend">
        {segments.map((segment) => (
          <span className="chart-legend-item" key={segment.label}>
            <span
              className="chart-swatch"
              style={{ background: segment.color }}
              aria-hidden="true"
            />
            {segment.label}
            <strong style={{ fontVariantNumeric: "tabular-nums" }}>{segment.value}</strong>
          </span>
        ))}
      </div>
    </figure>
  );
}

/* ---------- Table view for a chart, for readers who cannot use the plot ---- */

export function ChartTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: string[];
  rows: (string | number)[][];
}) {
  return (
    <div className="table-wrap" style={{ marginTop: "var(--space-100)" }}>
      <table className="data-table">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {head.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("-")}>
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={cell} scope="row" style={{ fontWeight: 600 }}>
                    {cell}
                  </th>
                ) : (
                  <td key={cell}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
