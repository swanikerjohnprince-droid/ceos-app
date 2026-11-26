import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  leaveRequests as seedLeave,
  candidates as seedCandidates,
  archiveRecords as seedArchive,
  workforceReports as seedReports,
  departmentReports as seedDepartmentReports,
  type LeaveRequest,
  type LeaveStatus,
  type Candidate,
  type WorkforceReport,
  type ReportStatus,
  type DepartmentReport,
  type DepartmentReportStatus,
} from "../data/workflow";
import { employees as seedEmployees, type Employee } from "../data/employees";

interface WorkspaceValue {
  employees: Employee[];
  leave: LeaveRequest[];
  candidates: Candidate[];
  reports: WorkforceReport[];
  departmentReports: DepartmentReport[];
  archive: typeof seedArchive;
  decideLeave: (id: string, status: Extract<LeaveStatus, "Approved" | "Declined">) => void;
  advanceCandidate: (id: string) => void;
  toggleOnboardingTask: (id: string, index: number) => void;
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: string, patch: Partial<Employee>) => void;
  updateReport: (id: string, patch: Partial<WorkforceReport>) => void;
  publishReport: (id: string) => void;
  submitDepartmentReport: (id: string) => void;
  reviewDepartmentReport: (id: string, status: Extract<DepartmentReportStatus, "Reviewed" | "Returned">) => void;
}

const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(seedEmployees);
  const [leave, setLeave] = useState<LeaveRequest[]>(seedLeave);
  const [candidates, setCandidates] = useState<Candidate[]>(seedCandidates);
  const [reports, setReports] = useState<WorkforceReport[]>(seedReports);
  const [departmentReports, setDepartmentReports] =
    useState<DepartmentReport[]>(seedDepartmentReports);
  const [archive] = useState(seedArchive);

  const decideLeave = useCallback(
    (id: string, status: Extract<LeaveStatus, "Approved" | "Declined">) => {
      setLeave((current) =>
        current.map((request) =>
          request.id === id ? { ...request, status } : request,
        ),
      );
    },
    [],
  );

  const advanceCandidate = useCallback((id: string) => {
    const order: Candidate["stage"][] = [
      "Applied",
      "Screening",
      "Interview",
      "Offer",
      "Hired",
    ];
    setCandidates((current) =>
      current.map((candidate) => {
        if (candidate.id !== id) return candidate;
        const next = order[Math.min(order.indexOf(candidate.stage) + 1, order.length - 1)];
        return { ...candidate, stage: next };
      }),
    );
  }, []);

  const addEmployee = useCallback((employee: Employee) => {
    setEmployees((current) => [employee, ...current]);
  }, []);

  const toggleOnboardingTask = useCallback((id: string, index: number) => {
    setCandidates((current) =>
      current.map((candidate) => {
        if (candidate.id !== id) return candidate;
        return {
          ...candidate,
          onboarding: candidate.onboarding.map((item, position) =>
            position === index ? { ...item, done: !item.done } : item,
          ),
        };
      }),
    );
  }, []);

  const submitDepartmentReport = useCallback((id: string) => {
    setDepartmentReports((current) =>
      current.map((report) =>
        report.id === id
          ? { ...report, status: "Submitted" as DepartmentReportStatus, submittedOn: "25 Nov 2026" }
          : report,
      ),
    );
  }, []);

  const reviewDepartmentReport = useCallback(
    (id: string, status: Extract<DepartmentReportStatus, "Reviewed" | "Returned">) => {
      setDepartmentReports((current) =>
        current.map((report) =>
          report.id === id
            ? {
                ...report,
                status,
                reviewedOn: "25 Nov 2026",
                reviewedBy: "Kwesi Mensah",
              }
            : report,
        ),
      );
    },
    [],
  );

  const updateEmployee = useCallback((id: string, patch: Partial<Employee>) => {
    setEmployees((current) =>
      current.map((employee) =>
        employee.id === id ? { ...employee, ...patch } : employee,
      ),
    );
  }, []);

  const updateReport = useCallback((id: string, patch: Partial<WorkforceReport>) => {
    setReports((current) =>
      current.map((report) => (report.id === id ? { ...report, ...patch } : report)),
    );
  }, []);

  const publishReport = useCallback((id: string) => {
    setReports((current) =>
      current.map((report) =>
        report.id === id
          ? { ...report, status: "Published" as ReportStatus, publishedOn: "25 Nov 2026" }
          : report,
      ),
    );
  }, []);

  const value = useMemo<WorkspaceValue>(
    () => ({
      employees,
      leave,
      candidates,
      reports,
      departmentReports,
      archive,
      decideLeave,
      advanceCandidate,
      toggleOnboardingTask,
      addEmployee,
      updateEmployee,
      updateReport,
      publishReport,
      submitDepartmentReport,
      reviewDepartmentReport,
    }),
    [
      employees,
      leave,
      candidates,
      reports,
      departmentReports,
      archive,
      decideLeave,
      advanceCandidate,
      toggleOnboardingTask,
      addEmployee,
      updateEmployee,
      updateReport,
      publishReport,
      submitDepartmentReport,
      reviewDepartmentReport,
    ],
  );

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return value;
}
