import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Funnel, Users, UserPlus, X } from "@phosphor-icons/react";
import { useWorkspace } from "../state/WorkspaceContext";
import { departments, type Department } from "../data/company";
import {
  Avatar,
  Badge,
  EmptyState,
  FilterRow,
  SearchField,
  statusTone,
} from "../components/ui";
import { useSession } from "../state/SessionContext";

export function People() {
  const { employees } = useWorkspace();
  const { account } = useSession();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [department, setDepartment] = useState(
    params.get("department") ?? "All",
  );
  const [status, setStatus] = useState(params.get("status") ?? "All");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return employees.filter((employee) => {
      const matchesQuery =
        needle === "" ||
        employee.name.toLowerCase().includes(needle) ||
        employee.title.toLowerCase().includes(needle) ||
        employee.id.toLowerCase().includes(needle) ||
        employee.email.toLowerCase().includes(needle);
      const matchesDepartment =
        department === "All" || employee.department === department;
      const matchesStatus =
        status === "All" ||
        (status === "Open"
          ? employee.status === "Active"
          : employee.status === status);
      return matchesQuery && matchesDepartment && matchesStatus;
    });
  }, [employees, query, department, status]);

  const activeFilterCount =
    (department !== "All" ? 1 : 0) + (status !== "All" ? 1 : 0);

  const clearFilters = () => {
    setDepartment("All");
    setStatus("All");
    setParams({});
  };

  return (
    <div className="page">
      <div className="row-between" style={{ alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title">People</h1>
          <p className="body-sm ink-3" style={{ marginTop: 4 }}>
            Showing {filtered.length} of 248 employees
          </p>
        </div>
        {account?.role === "hr" ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate("/people/new")}
          >
            <UserPlus size={16} aria-hidden="true" />
            Add
          </button>
        ) : null}
      </div>

      <div className="stack stack-100" style={{ marginTop: "var(--space-300)" }}>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search by name, role or ID"
          label="Search employees"
        />

        <FilterRow
          label="Department"
          value={department}
          onChange={setDepartment}
          options={[
            { value: "All", label: "All departments" },
            ...departments.map((item) => ({ value: item, label: item })),
          ]}
        />

        <FilterRow
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            { value: "All", label: "All statuses" },
            { value: "Active", label: "Active" },
            { value: "On leave", label: "On leave" },
            { value: "On probation", label: "Probation" },
            { value: "Former", label: "Former" },
          ]}
        />

        {activeFilterCount > 0 ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={clearFilters}
            style={{ alignSelf: "flex-start" }}
          >
            <X size={14} aria-hidden="true" />
            Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
          </button>
        ) : null}
      </div>

      <section className="section">
        {filtered.length === 0 ? (
          <EmptyState
            title="No employees match these filters"
            detail="Try a different department, status or search term."
            action={
              <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
                <Funnel size={14} aria-hidden="true" />
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="card-list">
            {filtered.map((employee) => (
              <button
                key={employee.id}
                type="button"
                className="row-item"
                onClick={() => navigate(`/people/${employee.id}`)}
              >
                <Avatar
                  initials={employee.initials}
                  name={employee.name}
                  size="sm"
                />
                <span className="grow">
                  <span className="row-title truncate" style={{ display: "block" }}>
                    {employee.name}
                  </span>
                  <span className="row-sub truncate" style={{ display: "block" }}>
                    {employee.title} · {employee.department}
                  </span>
                </span>
                <Badge tone={statusTone(employee.status)} dot>
                  {employee.status}
                </Badge>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="section">
        <div className="card card-quiet">
          <div className="row" style={{ gap: "var(--space-100)" }}>
            <Users size={20} style={{ color: "var(--ink-3)" }} aria-hidden="true" />
            <p className="body-sm ink-3 grow">
              The full register holds 248 records across four divisions. This
              prototype carries a representative slice of twenty two, with
              organisation totals shown on the dashboard.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

export function departmentLabel(value: string): Department | string {
  return value;
}
