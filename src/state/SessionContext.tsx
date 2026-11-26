import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Role = "ceo" | "hr";

export interface Account {
  name: string;
  initials: string;
  title: string;
  email: string;
  role: Role;
  workspace: string;
}

interface SessionValue {
  account: Account | null;
  signedIn: boolean;
  mfaEmail: string | null;
  salaryAccess: boolean;
  signIn: (email: string, password: string) => { ok: boolean; error?: string };
  requestMfa: (email: string) => void;
  verifyMfa: (code: string) => { ok: boolean; error?: string };
  signOut: () => void;
  toggleSalaryAccess: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

/* Prototype accounts. The role is derived from the address so the guide's
   role based routing can be demonstrated end to end. */
export const prototypeAccounts: (Account & { password: string; hint: string })[] = [
  {
    name: "Ama Serwaa Boateng",
    initials: "AB",
    title: "Chief Executive Officer",
    email: "ama.boateng@meridianmedia.gh",
    password: "meridian2026",
    role: "ceo",
    workspace: "Meridian Media Group",
    hint: "Executive view with salary intelligence",
  },
  {
    name: "Kwesi Mensah",
    initials: "KM",
    title: "Head of People Operations",
    email: "kwesi.mensah@meridianmedia.gh",
    password: "meridian2026",
    role: "hr",
    workspace: "Meridian Media Group",
    hint: "People operations view with records and recruitment",
  },
];

const accountFor = (email: string) =>
  prototypeAccounts.find(
    (account) => account.email.toLowerCase() === email.trim().toLowerCase(),
  );

export function SessionProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [mfaEmail, setMfaEmail] = useState<string | null>(null);
  const [salaryAccess, setSalaryAccess] = useState(false);

  const signIn = useCallback((email: string, password: string) => {
    const match = accountFor(email);
    if (!match) {
      return { ok: false, error: "We could not find that account in this workspace." };
    }
    if (match.password !== password) {
      return { ok: false, error: "That password is not correct for this account." };
    }
    setMfaEmail(match.email);
    return { ok: true };
  }, []);

  const requestMfa = useCallback((email: string) => {
    setMfaEmail(email);
  }, []);

  const verifyMfa = useCallback(
    (code: string) => {
      if (!mfaEmail) {
        return { ok: false, error: "Your sign in attempt expired. Start again." };
      }
      if (code.trim().length !== 6) {
        return { ok: false, error: "Enter the six digit code from your authenticator." };
      }
      const match = accountFor(mfaEmail);
      if (!match) {
        return { ok: false, error: "We could not find that account in this workspace." };
      }
      const { password: _password, hint: _hint, ...profile } = match;
      setAccount(profile);
      setMfaEmail(null);
      return { ok: true };
    },
    [mfaEmail],
  );

  const signOut = useCallback(() => {
    setAccount(null);
    setMfaEmail(null);
    setSalaryAccess(false);
  }, []);

  const toggleSalaryAccess = useCallback(() => {
    setSalaryAccess((value) => !value);
  }, []);

  useEffect(() => {
    if (!account && window.location.hash.startsWith("#/")) {
      // no-op: routing handles redirects
    }
  }, [account]);

  const value = useMemo<SessionValue>(
    () => ({
      account,
      signedIn: Boolean(account),
      mfaEmail,
      salaryAccess,
      signIn,
      requestMfa,
      verifyMfa,
      signOut,
      toggleSalaryAccess,
    }),
    [
      account,
      mfaEmail,
      salaryAccess,
      signIn,
      requestMfa,
      verifyMfa,
      signOut,
      toggleSalaryAccess,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("useSession must be used inside SessionProvider");
  }
  return value;
}
