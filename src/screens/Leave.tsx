import { useMemo, useState } from "react";
import {
  CalendarDots,
  Check,
  X,
  Clock,
  List as ListIcon,
  Warning,
} from "@phosphor-icons/react";
import { useWorkspace } from "../state/WorkspaceContext";
import { leaveBalances } from "../data/workflow";
import {
  Avatar,
  Badge,
  DetailItem,
  EmptyState,
  FilterRow,
  SectionHead,
  Sheet,
  statusTone,
} from "../components/ui";
import { LeaveStack } from "../components/charts";
import { toast } from "sonner";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function shortDate(value: string) {
  return new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

/* Two requests in the same department overlap when one starts before the
   other ends. Overlap is what creates a staffing conflict, so it is derived
   from the dates rather than stored on the record. */
function overlaps(
  a: { from: string; to: string },
  b: { from: string; to: string },
) {
  return a.from <= b.to && b.from <= a.to;
}

export function Leave() {
  const { leave, decideLeave } = useWorkspace();
  const [filter, setFilter] = useState("Pending");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [detailId, setDetailId] = useState<string | null>(null);

  const detail = leave.find((request) => request.id === detailId);

  const filtered = useMemo(
    () =>
      filter === "All"
        ? leave
        : leave.filter((request) => request.status === filter),
    [leave, filter],
  );

  /* Department staffing conflicts: approved and pending leave in the same
     department on the same days. */
  const conflicts = useMemo(() => {
    const active = leave.filter(
      (request) => request.status === "Approved" || request.status === "Pending",
    );
    const found: { department: string; people: string[]; ids: string[] }[] = [];

    active.forEach((request, index) => {
      const partners = active.slice(index + 1).filter(
        (other) =>
          other.department === request.department &&
          overlaps(request, other),
      );
      if (partners.length === 0) return;
      const existing = found.find(
        (entry) => entry.department === request.department,
      );
      const names = [request.employee, ...partners.map((p) => p.employee)];
      const ids = [request.id, ...partners.map((p) => p.id)];
      if (existing) {
        existing.people = Array.from(new Set([...existing.people, ...names]));
        existing.ids = Array.from(new Set([...existing.ids, ...ids]));
      } else {
        found.push({ department: request.department, people: names, ids });
      }
    });

    return found;
  }, [leave]);

  const segments = [
    { label: "Pending", value: leaveBalances.pending, color: "var(--warning)" },
    { label: "Approved", value: leaveBalances.approvedThisMonth, color: "var(--good)" },
    { label: "On leave now", value: leaveBalances.onLeaveNow, color: "var(--blue)" },
    { label: "Declined", value: leaveBalances.declinedThisMonth, color: "var(--critical)" },
  ];

  const decide = (id: string, status: "Approved" | "Declined") => {
    decideLeave(id, status);
    setDetailId(null);
    toast.success(
      status === "Approved" ? "Leave request approved" : "Leave request declined",
      {
        description:
          status === "Approved"
            ? "The employee and their manager have been notified."
            : "The employee has been notified with your note.",
      },
    );
  };

  return (
    <div className="page">
      <h1 className="page-title">Leave</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Requests and balances across the group
      </p>

      <section className="section">
        <div className="card">
          <h2 className="card-title">Leave this month</h2>
          <div style={{ marginTop: "var(--space-200)" }}>
            <LeaveStack segments={segments} />
          </div>
        </div>
      </section>

      {conflicts.length > 0 ? (
        <section className="section">
          <SectionHead title="Department staffing conflicts" />
          <div className="card-list">
            {conflicts.map((conflict) => (
              <div className="row-item" key={conflict.department}>
                <span style={{ color: "var(--warning)", marginTop: 2 }}>
                  <Warning size={18} weight="fill" aria-hidden="true" />
                </span>
                <span className="grow">
                  <span className="row-title" style={{ display: "block" }}>
                    {conflict.people.length} in {conflict.department}
                  </span>
                  <span className="row-sub" style={{ display: "block", marginTop: 2 }}>
                    {conflict.people.join(", ")} have leave on the same days.
                  </span>
                </span>
              </div>
            ))}
          </div>
          <div className="notice notice-warning" style={{ marginTop: "var(--space-200)" }}>
            <span className="grow">
              Coverage below the rota floor for {conflicts[0].department}. Confirm
              cover before approving further leave in this period.
            </span>
          </div>
        </section>
      ) : null}

      <section className="section">
        <SectionHead
          title="Requests"
          action={
            <div className="segmented" role="tablist" aria-label="Leave view">
              <button
                type="button"
                role="tab"
                aria-selected={view === "list"}
                onClick={() => setView("list")}
              >
                List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "calendar"}
                onClick={() => setView("calendar")}
              >
                Calendar
              </button>
            </div>
          }
        />

        <div className="stack stack-100">
          <FilterRow
            label="Leave status"
            value={filter}
            onChange={setFilter}
            options={[
              { value: "Pending", label: "Pending" },
              { value: "Approved", label: "Approved" },
              { value: "Declined", label: "Declined" },
              { value: "All", label: "All" },
            ]}
          />
        </div>

        <div style={{ marginTop: "var(--space-200)" }}>
          {view === "calendar" ? (
            <LeaveCalendar requests={filtered} onOpen={setDetailId} />
          ) : filtered.length === 0 ? (
            <EmptyState
              title="Nothing here"
              detail="There are no leave requests with this status."
            />
          ) : (
            <div className="card-list">
              {filtered.map((request) => (
                <button
                  key={request.id}
                  type="button"
                  className="row-item"
                  onClick={() => setDetailId(request.id)}
                >
                  <Avatar
                    initials={request.initials}
                    name={request.employee}
                    size="sm"
                  />
                  <span className="grow">
                    <span className="row-title truncate" style={{ display: "block" }}>
                      {request.employee}
                    </span>
                    <span className="row-sub truncate" style={{ display: "block" }}>
                      {request.department} · {request.type} · {request.days} days
                    </span>
                    <span className="row-sub truncate" style={{ display: "block" }}>
                      {shortDate(request.from)} – {shortDate(request.to)} · back{" "}
                      {shortDate(request.returnToWork)}
                    </span>
                  </span>
                  <Badge tone={statusTone(request.status)} dot>
                    {request.status}
                  </Badge>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Sheet
        open={Boolean(detail)}
        title={detail ? `${detail.employee}` : "Leave request"}
        onClose={() => setDetailId(null)}
      >
        {detail ? (
          <div className="stack stack-200">
            <div className="row-between">
              <Badge tone={statusTone(detail.status)} dot>
                {detail.status}
              </Badge>
              <span className="caption">{detail.id}</span>
            </div>

            <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <DetailItem label="Leave type" value={detail.type} />
              <DetailItem label="Days" value={detail.days} />
              <DetailItem label="Department" value={detail.department} />
              <DetailItem label="Balance remaining" value={`${detail.balance} days`} />
              <DetailItem label="From" value={formatDate(detail.from)} />
              <DetailItem label="To" value={formatDate(detail.to)} />
              <DetailItem label="Return to work" value={formatDate(detail.returnToWork)} />
              <DetailItem label="Approver" value={detail.approver} />
              <DetailItem label="Submitted" value={formatDate(detail.submitted)} />
            </div>

            <div className="muted-panel">
              <p className="detail-key" style={{ marginBottom: 4 }}>
                Reason
              </p>
              <p className="body-sm ink-2">{detail.reason}</p>
              <p className="caption" style={{ marginTop: "var(--space-100)" }}>
                Medical details are not shown in the general leave view.
              </p>
            </div>

            {conflicts.some((conflict) => conflict.ids.includes(detail.id)) ? (
              <div className="notice notice-warning">
                <Warning size={18} aria-hidden="true" />
                <span className="grow">
                  {" "}
                  Another {detail.department} colleague is away on the same days.
                  Check the roster before approving.
                </span>
              </div>
            ) : null}

            {detail.status === "Pending" ? (
              <div className="row" style={{ gap: "var(--space-75)" }}>
                <button
                  type="button"
                  className="btn btn-primary grow"
                  onClick={() => decide(detail.id, "Approved")}
                >
                  <Check size={17} aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-secondary grow"
                  onClick={() => decide(detail.id, "Declined")}
                >
                  <X size={17} aria-hidden="true" />
                  Decline
                </button>
              </div>
            ) : (
              <div className="notice">
                <Clock size={18} aria-hidden="true" />
                Decided by {detail.approver}.
              </div>
            )}
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}

/* Month grid showing who is away on each day. */
function LeaveCalendar({
  requests,
  onOpen,
}: {
  requests: { id: string; employee: string; from: string; to: string }[];
  onOpen: (id: string) => void;
}) {
  const year = 2026;
  const month = 10; // November
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday
  const lead = (firstDay + 6) % 7; // start the grid on a Monday

  const cells: (number | null)[] = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const onDay = (day: number) =>
    requests.filter((request) => {
      const date = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      return request.from <= date && date <= request.to;
    });

  return (
    <div className="card">
      <div className="row" style={{ gap: 8, marginBottom: "var(--space-200)" }}>
        <CalendarDots size={18} className="ink-3" aria-hidden="true" />
        <span className="card-title">November 2026</span>
      </div>
      <div className="calendar">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <span className="calendar-head" key={day}>
            {day.slice(0, 1)}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) {
            return <span className="calendar-day muted" key={`pad-${index}`} />;
          }
          const away = onDay(day);
          return (
            <span
              key={day}
              className={`calendar-day${day === 25 ? " today" : ""}`}
              data-leave={away.length > 0 ? "true" : undefined}
            >
              {day}
            </span>
          );
        })}
      </div>
      <p className="caption" style={{ marginTop: "var(--space-200)" }}>
        A blue dot marks a day with leave in progress.
      </p>

      {requests.filter((request) =>
        request.from <= "2026-11-30" && request.to >= "2026-11-01",
      ).length > 0 ? (
        <div style={{ marginTop: "var(--space-300)" }}>
          <p className="detail-key" style={{ marginBottom: "var(--space-100)" }}>
            Away this month
          </p>
          <div className="check-list">
            {requests
              .filter(
                (request) =>
                  request.from <= "2026-11-30" && request.to >= "2026-11-01",
              )
              .map((request) => (
                <button
                  key={request.id}
                  type="button"
                  className="check-item"
                  onClick={() => onOpen(request.id)}
                  style={{
                    background: "none",
                    border: 0,
                    padding: 0,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <ListIcon size={16} aria-hidden="true" />
                  <span className="grow">
                    {request.employee} · {shortDate(request.from)} –{" "}
                    {shortDate(request.to)}
                  </span>
                </button>
              ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function LeaveCalendarPage() {
  const { leave } = useWorkspace();
  const [detailId, setDetailId] = useState<string | null>(null);
  const detail = leave.find((request) => request.id === detailId);

  return (
    <div className="page">
      <h1 className="page-title">Leave calendar</h1>
      <p className="body-sm ink-3" style={{ marginTop: 4 }}>
        Who is away across the group
      </p>
      <div style={{ marginTop: "var(--space-300)" }}>
        <LeaveCalendar
          requests={leave}
          onOpen={setDetailId}
        />
      </div>

      <Sheet
        open={Boolean(detail)}
        title={detail ? detail.employee : "Leave request"}
        onClose={() => setDetailId(null)}
      >
        {detail ? (
          <div className="stack stack-200">
            <Badge tone={statusTone(detail.status)} dot>
              {detail.status}
            </Badge>
            <div className="detail-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
              <DetailItem label="Department" value={detail.department} />
              <DetailItem label="Leave type" value={detail.type} />
              <DetailItem label="From" value={formatDate(detail.from)} />
              <DetailItem label="To" value={formatDate(detail.to)} />
              <DetailItem label="Return to work" value={formatDate(detail.returnToWork)} />
              <DetailItem label="Days" value={detail.days} />
            </div>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
