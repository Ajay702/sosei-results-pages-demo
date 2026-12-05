import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { auditHtml, type AuditResult } from "./audit";
import { SAMPLE_CAPTURES, type GoLiveCapture } from "./sites";

export interface Consent {
  optIn: boolean;
  optedInAt?: string;
  partnerReuse: boolean;
}

export interface ResultSite extends GoLiveCapture {
  consent: Consent;
  before: AuditResult;
  after: AuditResult;
}

interface Persisted {
  custom: GoLiveCapture[];
  consent: Record<string, Consent>;
}

const KEY = "sosei-results-demo:v1";
const DEFAULT: Persisted = {
  custom: [],
  // One example starts opted in so the public index is not empty on first load.
  consent: { "hartley-sons-stockport": { optIn: true, optedInAt: "2026-11-28T09:00:00Z", partnerReuse: true } },
};

function load(): Persisted {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
  } catch {
    return DEFAULT;
  }
}

interface Store {
  sites: ResultSite[];
  get: (slug: string) => ResultSite | undefined;
  setOptIn: (slug: string, on: boolean) => void;
  setPartnerReuse: (slug: string, on: boolean) => void;
  addCapture: (c: GoLiveCapture) => void;
  removeCapture: (slug: string) => void;
  reset: () => void;
}

const Ctx = createContext<Store | null>(null);
const auditCache = new Map<string, AuditResult>();
const cachedAudit = (html: string) => {
  let r = auditCache.get(html);
  if (!r) auditCache.set(html, (r = auditHtml(html)));
  return r;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(load);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(state)), [state]);

  const sites = useMemo<ResultSite[]>(
    () =>
      [...state.custom, ...SAMPLE_CAPTURES].map((c) => ({
        ...c,
        consent: state.consent[c.slug] ?? { optIn: false, partnerReuse: false },
        before: cachedAudit(c.oldHtml),
        after: cachedAudit(c.newHtml),
      })),
    [state],
  );

  const patch = useCallback((slug: string, p: Partial<Consent>) => {
    setState((s) => {
      const cur = s.consent[slug] ?? { optIn: false, partnerReuse: false };
      const next = { ...cur, ...p };
      if (p.optIn === true && !cur.optIn) next.optedInAt = new Date().toISOString();
      if (p.optIn === false) next.partnerReuse = false;
      return { ...s, consent: { ...s.consent, [slug]: next } };
    });
  }, []);

  const store: Store = {
    sites,
    get: (slug) => sites.find((s) => s.slug === slug),
    setOptIn: (slug, on) => patch(slug, { optIn: on }),
    setPartnerReuse: (slug, on) => patch(slug, on ? { partnerReuse: true } : { partnerReuse: false }),
    addCapture: (c) => setState((s) => ({ ...s, custom: [c, ...s.custom.filter((x) => x.slug !== c.slug)] })),
    removeCapture: (slug) =>
      setState((s) => {
        const consent = { ...s.consent };
        delete consent[slug];
        return { custom: s.custom.filter((x) => x.slug !== slug), consent };
      }),
    reset: () => setState(DEFAULT),
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}
