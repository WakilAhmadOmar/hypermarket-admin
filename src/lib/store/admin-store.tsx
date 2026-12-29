"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createInitialAdminState,
  DEMO_TODAY,
  type AdminState,
  type ApprovalActionPayload,
  type ApprovalItem,
  type ShippingRule,
} from "../data/seed";
import { LOCALE_META, pickText, type LangIndex, type TriText } from "../i18n/types";
import { formatAFN, formatUSDFromCents } from "../i18n/format";
import {
  APPLICANT_NAME,
  FLEET_NAMES,
  FUNDING_SOURCES,
  SHIPPING_SCOPES,
  T,
  TEAM_FLEET_TYPES,
} from "../i18n/translations";

const STORAGE_KEY = "hyperme_admin_state_v2";
const LANG_COOKIE = "hyperme_lang";

const SERVER_SNAPSHOT: AdminState = createInitialAdminState();
let clientSnapshot: AdminState | null = null;
const storeListeners = new Set<() => void>();

function getStoreSnapshot(): AdminState {
  if (clientSnapshot !== null) return clientSnapshot;
  let base = SERVER_SNAPSHOT;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminState>;
      base = { ...SERVER_SNAPSHOT, ...parsed };
    }
  } catch {
    // Ignore malformed storage
  }
  clientSnapshot = base;
  return clientSnapshot;
}

function getServerStoreSnapshot(): AdminState {
  return SERVER_SNAPSHOT;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => storeListeners.delete(listener);
}

function updateStore(updater: (prev: AdminState) => AdminState): void {
  const prev = getStoreSnapshot();
  const next = updater(prev);
  clientSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  storeListeners.forEach((l) => l());
}

export type GlobalModalKind =
  | null
  | { type: "language" }
  | { type: "alerts" }
  | { type: "prefs" }
  | { type: "account" }
  | { type: "security" }
  | { type: "switchActor" }
  | { type: "resetPassword" }
  | { type: "guide"; routeKey: string };

interface AdminContextValue {
  lang: LangIndex;
  setLang: (lang: LangIndex) => void;
  t: (text: string | TriText) => string;
  state: AdminState;
  toastMessage: string | null;
  showToast: (msg: string | TriText) => void;
  globalModal: GlobalModalKind;
  setGlobalModal: (m: GlobalModalKind) => void;
  recordAudit: (summary: string) => void;
  resetDemo: () => void;

  // Auth & Operator
  switchOperator: () => void;
  savePrefs: (prefs: [boolean, boolean, boolean, boolean]) => void;
  togglePeriod: () => void;
  selectSeller: (index: number) => void;

  // Approvals & Proposals
  proposeApproval: (
    label: string,
    summary: string,
    payload: ApprovalActionPayload
  ) => void;
  decideApproval: (
    index: number,
    approve: boolean,
    reason: string
  ) => string | null;

  // Sellers & SLA
  reviewApplication: (params: {
    decision: 0 | 1 | 2;
    valid: boolean;
    startDate: string;
    reason: string;
  }) => string | null;
  suspendSeller: (sellerIndex: number, statusIndex: 0 | 1, reason: string) => void;

  // Moderation & Promos
  moderateItem: (index: number, reject: boolean, reason: string) => void;
  saveCategory: (
    index: number | "new",
    fa: string,
    ps: string,
    en: string
  ) => void;
  addPromo: (params: {
    code: string;
    value: number;
    fundingIndex: number;
    from: string;
    to: string;
  }) => string | null;
  editCmsPage: (index: number, title: string) => void;

  // Finance & Treasury
  proposeShippingRule: (rule: ShippingRule, reason: string) => void;
  matchBankFeed: (params: {
    ref: string;
    currencyIndex: number;
    value: number;
    note: string;
  }) => string | null;
  resolveVarianceTicket: (resolution: string) => void;
  importBankFile: () => void;
  createSettlementRun: (params: {
    sellerIndex: number;
    when: string;
    cadenceIndex: number;
    methodIndex: number;
  }) => string | null;
  advanceSettlementStage: (
    index: number,
    reason?: string
  ) => "needsReason" | "needsPayment" | "needsApproval" | "ok";
  recordSettlementPayment: (index: number) => void;
  submitCashPayout: (secondCustodian: string) => string | null;
  submitVaultCount: (amount: number) => void;
  proposeRebalance: (usdAmount: number, rate: number, reason: string) => void;
  toggleFxFallback: () => void;
  cancelOrder: (index: number, reason: string) => void;

  // Operations & Settings
  resolveClaim: (
    index: number,
    statusChoice: 0 | 1 | 2,
    overrideExpired: boolean,
    reason: string
  ) => string | null;
  addCourier: (name: string) => void;
  assignTrip: (ref: string, courierIndex: number) => string | null;
  advanceTripStep: (index: number) => void;
  collectTripCash: (
    index: number,
    amount: number,
    receipt: string
  ) => boolean;
  completeTripPod: (index: number) => void;
  reportTripIncident: (index: number, item: string, remedy: number) => void;
  failTrip: (index: number, reason: string) => void;
  reviewCompliance: (index: number, flagged: boolean, reason: string) => void;
  toggleGate: (
    index: number,
    enabled: boolean,
    reason: string
  ) => string | null;
  inviteStaff: (email: string, role: string) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({
  children,
  initialLang = 0,
}: {
  children: React.ReactNode;
  initialLang?: LangIndex;
}) {
  const [lang, setLangState] = useState<LangIndex>(initialLang);
  const state = useSyncExternalStore(
    subscribeStore,
    getStoreSnapshot,
    getServerStoreSnapshot
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [globalModal, setGlobalModal] = useState<GlobalModalKind>(null);

  useEffect(() => {
    const meta = LOCALE_META[lang];
    document.documentElement.dir = meta.dir;
    document.documentElement.lang = meta.code;
  }, [lang]);

  const t = useCallback(
    (text: string | TriText) => pickText(text, lang),
    [lang]
  );

  const showToast = useCallback(
    (msg: string | TriText) => {
      const resolved = pickText(msg, lang);
      setToastMessage(resolved);
    },
    [lang]
  );

  useEffect(() => {
    if (!toastMessage) return;
    const id = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(id);
  }, [toastMessage]);

  const setLang = useCallback((next: LangIndex) => {
    setLangState(next);
    document.cookie = `${LANG_COOKIE}=${next};path=/;max-age=31536000;SameSite=Lax`;
  }, []);

  const recordAudit = useCallback(
    (summary: string) => {
      const resolved = pickText(summary, lang);
      updateStore((prev) => ({
        ...prev,
        reports: [
          { at: new Date().toISOString(), s: resolved, actor: prev.actor },
          ...prev.reports,
        ],
        alerts: [resolved, ...prev.alerts],
      }));
    },
    [lang]
  );

  const commitFeedback = useCallback(
    (summary: string | TriText, toastText: string | TriText = summary) => {
      const resolved = pickText(summary, lang);
      updateStore((prev) => ({
        ...prev,
        reports: [
          { at: new Date().toISOString(), s: resolved, actor: prev.actor },
          ...prev.reports,
        ],
        alerts: [resolved, ...prev.alerts],
      }));
      showToast(toastText);
    },
    [lang, showToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = createInitialAdminState();
    updateStore(() => fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast(T.saved);
  }, [showToast]);

  const switchOperator = useCallback(() => {
    updateStore((prev) => {
      const nextActor = prev.actor === "ADM-01" ? "ADM-02" : "ADM-01";
      return {
        ...prev,
        actor: nextActor,
        reports: [
          { at: new Date().toISOString(), s: nextActor, actor: nextActor },
          ...prev.reports,
        ],
        alerts: [nextActor, ...prev.alerts],
      };
    });
    showToast(state.actor === "ADM-01" ? "ADM-02" : "ADM-01");
  }, [showToast, state.actor]);

  const savePrefs = useCallback(
    (prefs: [boolean, boolean, boolean, boolean]) => {
      updateStore((prev) => ({ ...prev, prefs }));
      commitFeedback(T.saved);
    },
    [commitFeedback]
  );

  const togglePeriod = useCallback(() => {
    updateStore((prev) => ({ ...prev, period: prev.period === 0 ? 1 : 0 }));
  }, []);

  const selectSeller = useCallback((index: number) => {
    updateStore((prev) => ({ ...prev, selectedSeller: index }));
  }, []);

  const proposeApproval = useCallback(
    (label: string, summary: string, payload: ApprovalActionPayload) => {
      const msg = `${pickText(label, lang)} · ${pickText(summary, lang)} · ${pickText(T.pending, lang)}`;
      updateStore((prev) => {
        const nextItem: ApprovalItem = {
          no: prev.approvals.length + 1,
          label,
          summary,
          by: prev.actor,
          done: "",
          payload,
        };
        return {
          ...prev,
          approvals: [nextItem, ...prev.approvals],
          reports: [
            { at: new Date().toISOString(), s: msg, actor: prev.actor },
            ...prev.reports,
          ],
          alerts: [msg, ...prev.alerts],
        };
      });
      showToast(T.sendReview);
    },
    [lang, showToast]
  );

  const decideApproval = useCallback(
    (index: number, approve: boolean, reason: string): string | null => {
      const item = state.approvals[index];
      if (!item || item.done || item.by === state.actor) {
        return T.noSelfApprove;
      }

      if (approve) {
        const p = item.payload;
        if (p.kind === "sla") {
          const target = state.sellers[p.sellerIndex];
          if (!target || target.version !== p.expectedVersion) return T.blocked;
        } else if (p.kind === "shipping") {
          if (p.rule.version !== state.shippingRule.version + 1) return T.blocked;
        } else if (p.kind === "rebalance") {
          if (p.usdAmount > state.usdFunds || !state.gates[4]?.enabled) {
            return T.blocked;
          }
        }
      }

      const decisionLabel = approve ? T.passed : T.reject;
      const auditLine = `${pickText(item.label, lang)} · ${pickText(decisionLabel, lang)} · ${reason}`;

      updateStore((prev) => {
        const nextApprovals = prev.approvals.map((a, i) =>
          i === index ? { ...a, who: prev.actor, done: decisionLabel } : a
        );
        let nextSellers = prev.sellers;
        let nextShippingRule = prev.shippingRule;
        let nextShippingHistory = prev.shippingRulesHistory;
        let nextFeeds = prev.feeds;
        let nextRuns = prev.runs;
        let nextFunds = prev.funds;
        let nextUsdFunds = prev.usdFunds;
        let nextEntries = prev.entries;

        const p = item.payload;
        if (approve) {
          if (p.kind === "sla") {
            nextSellers = prev.sellers.map((s, idx) => {
              if (idx !== p.sellerIndex) return s;
              const updatedHistory = [p.summary, ...s.history];
              if (p.date === DEMO_TODAY) {
                return {
                  ...s,
                  bps: p.bps,
                  deadline: p.deadline,
                  minEta: p.minEta,
                  maxEta: p.maxEta,
                  timeout: p.timeout,
                  date: p.date,
                  version: p.expectedVersion + 1,
                  history: updatedHistory,
                };
              }
              return { ...s, history: updatedHistory };
            });
          } else if (p.kind === "shipping") {
            if (p.rule.date === DEMO_TODAY) {
              nextShippingHistory = [prev.shippingRule, ...prev.shippingRulesHistory];
              nextShippingRule = p.rule;
            } else {
              nextShippingHistory = [p.rule, ...prev.shippingRulesHistory];
            }
          } else if (p.kind === "bankMatch") {
            nextFeeds = prev.feeds.map((f, idx) =>
              idx === p.feedIndex ? { ...f, status: T.passed } : f
            );
          } else if (p.kind === "settlement") {
            nextRuns = prev.runs.map((r) =>
              r.no === p.runNo ? { ...r, statusIndex: 3 } : r
            );
          } else if (p.kind === "rebalance") {
            const afn = p.usdAmount * p.rate;
            nextFunds = prev.funds + afn;
            nextUsdFunds = prev.usdFunds - p.usdAmount;
            const jId = `TR-${prev.entries.length}`;
            nextEntries = [
              ...prev.entries,
              {
                id: jId,
                currency: "AFN",
                amount: afn,
                debit: "AFN_CASH_VAULT",
                credit: "AFN_TREASURY_CLEARING",
              },
              {
                id: jId,
                currency: "USD",
                amount: p.usdAmount,
                debit: "USD_TREASURY_CLEARING",
                credit: "USD_BANK_COLLECTION",
              },
            ];
          }
        } else {
          if (p.kind === "bankMatch") {
            nextFeeds = prev.feeds.map((f, idx) =>
              idx === p.feedIndex ? { ...f, status: T.pending } : f
            );
          } else if (p.kind === "settlement") {
            nextRuns = prev.runs.map((r) =>
              r.no === p.runNo ? { ...r, statusIndex: 1 } : r
            );
          }
        }

        return {
          ...prev,
          approvals: nextApprovals,
          sellers: nextSellers,
          shippingRule: nextShippingRule,
          shippingRulesHistory: nextShippingHistory,
          feeds: nextFeeds,
          runs: nextRuns,
          funds: nextFunds,
          usdFunds: nextUsdFunds,
          entries: nextEntries,
          reports: [
            { at: new Date().toISOString(), s: auditLine, actor: prev.actor },
            ...prev.reports,
          ],
          alerts: [auditLine, ...prev.alerts],
        };
      });

      showToast(auditLine);
      return null;
    },
    [lang, showToast, state.actor, state.approvals, state.gates, state.sellers, state.shippingRule.version, state.usdFunds]
  );

  const reviewApplication: AdminContextValue["reviewApplication"] = useCallback(
    ({ decision, valid, startDate, reason }) => {
      if (decision === 1 && (!valid || state.checks.some((c) => c.flag))) {
        return T.blocked;
      }
      const nextState = [T.underReview, T.passed, T.reject][decision];
      const msg = `${pickText(nextState, lang)} · ${startDate} · ${reason}`;
      updateStore((prev) => {
        let nextSellers = prev.sellers;
        if (decision === 1 && prev.sellers.length === 3) {
          nextSellers = [
            ...prev.sellers,
            {
              ...prev.sellers[0],
              id: 3,
              name: APPLICANT_NAME,
              status: "در انتظار قرارداد|تړون ته په تمه|Contract pending",
              history: [],
            },
          ];
        }
        return {
          ...prev,
          applicationState: nextState,
          sellers: nextSellers,
          reports: [
            { at: new Date().toISOString(), s: msg, actor: prev.actor },
            ...prev.reports,
          ],
          alerts: [msg, ...prev.alerts],
        };
      });
      showToast(msg);
      return null;
    },
    [lang, showToast, state.checks]
  );

  const suspendSeller = useCallback(
    (sellerIndex: number, statusIndex: 0 | 1, reason: string) => {
      const nextStatus = statusIndex ? T.closed : T.suspend;
      const sellerName = state.sellers[sellerIndex]?.name || "";
      const msg = `${pickText(sellerName, lang)} · ${reason}`;
      updateStore((prev) => ({
        ...prev,
        sellers: prev.sellers.map((s, i) =>
          i === sellerIndex ? { ...s, status: nextStatus } : s
        ),
        reports: [
          { at: new Date().toISOString(), s: msg, actor: prev.actor },
          ...prev.reports,
        ],
        alerts: [msg, ...prev.alerts],
      }));
      showToast(msg);
    },
    [lang, showToast, state.sellers]
  );

  const moderateItem = useCallback(
    (index: number, reject: boolean, reason: string) => {
      const item = state.mods[index];
      const status = reject ? T.reject : T.passed;
      const msg = `${pickText(item.name, lang)} · ${reason}`;
      updateStore((prev) => ({
        ...prev,
        mods: prev.mods.map((m, i) => (i === index ? { ...m, done: status } : m)),
        reports: [
          { at: new Date().toISOString(), s: msg, actor: prev.actor },
          ...prev.reports,
        ],
        alerts: [msg, ...prev.alerts],
      }));
      showToast(msg);
    },
    [lang, showToast, state.mods]
  );

  const saveCategory = useCallback(
    (index: number | "new", fa: string, ps: string, en: string) => {
      const label = [fa, ps, en].join("|");
      updateStore((prev) => ({
        ...prev,
        cats:
          index === "new"
            ? [...prev.cats, label]
            : prev.cats.map((c, i) => (i === index ? label : c)),
      }));
      commitFeedback(label);
    },
    [commitFeedback]
  );

  const addPromo: AdminContextValue["addPromo"] = useCallback(
    ({ code, value, fundingIndex, from, to }) => {
      if (to < from || state.promos.some((p) => p.code === code)) {
        return T.blocked;
      }
      updateStore((prev) => ({
        ...prev,
        promos: [
          ...prev.promos,
          {
            code,
            amount: value,
            funding: FUNDING_SOURCES[fundingIndex],
            status: T.active,
          },
        ],
      }));
      commitFeedback(T.saved);
      return null;
    },
    [commitFeedback, state.promos]
  );

  const editCmsPage = useCallback(
    (index: number, title: string) => {
      updateStore((prev) => ({
        ...prev,
        cmsPages: prev.cmsPages.map((p, i) => (i === index ? title : p)),
      }));
      commitFeedback(T.saved);
    },
    [commitFeedback]
  );

  const proposeShippingRule = useCallback(
    (proposal: ShippingRule, reason: string) => {
      const summary = `${pickText(proposal.on ? T.active : T.disabled, lang)} · ${formatAFN(proposal.amount, lang)} · ${pickText(SHIPPING_SCOPES[proposal.scope], lang)} · ${pickText(TEAM_FLEET_TYPES[proposal.fleet], lang)} · ${pickText(FUNDING_SOURCES[proposal.source], lang)} · ${proposal.date} · ${reason}`;
      proposeApproval(T.shipping, summary, {
        kind: "shipping",
        expectedVersion: state.shippingRule.version,
        rule: proposal,
      });
    },
    [lang, proposeApproval, state.shippingRule.version]
  );

  const matchBankFeed: AdminContextValue["matchBankFeed"] = useCallback(
    ({ ref, currencyIndex, value, note }) => {
      if (
        ref !== state.feeds[0]?.ref ||
        currencyIndex !== 0 ||
        value !== 100 ||
        !state.gates[1]?.enabled
      ) {
        return T.blocked;
      }
      updateStore((prev) => ({
        ...prev,
        feeds: prev.feeds.map((f, i) =>
          i === 0 ? { ...f, status: T.underReview } : f
        ),
      }));
      proposeApproval(T.match, `USD-HM-4812 · $100.00 · ${note}`, {
        kind: "bankMatch",
        feedIndex: 0,
      });
      return null;
    },
    [proposeApproval, state.feeds, state.gates]
  );

  const resolveVarianceTicket = useCallback(
    (resolution: string) => {
      updateStore((prev) => ({ ...prev, ticketResolved: true }));
      commitFeedback(`COD-02 · ${resolution}`);
    },
    [commitFeedback]
  );

  const importBankFile = useCallback(() => {
    commitFeedback(`MT940 · ${pickText(T.pending, lang)}`);
  }, [commitFeedback, lang]);

  const createSettlementRun: AdminContextValue["createSettlementRun"] =
    useCallback(
      ({ sellerIndex, when, cadenceIndex, methodIndex }) => {
        const key = `${sellerIndex}-${when}-${cadenceIndex}`;
        const seller = state.sellers[sellerIndex];
        if (
          state.runs.some((r) => r.key === key) ||
          !seller ||
          seller.status !== T.active
        ) {
          return T.blocked;
        }
        const fee = seller.bps;
        updateStore((prev) => ({
          ...prev,
          runs: [
            ...prev.runs,
            {
              no: `STL-${47 + prev.runs.length}`,
              key,
              sellerIndex,
              gross: 10000,
              fee,
              offset: 0,
              net: 10000 - fee,
              statusIndex: 0,
              cadence: cadenceIndex ? T.weekly : T.daily,
              method: methodIndex ? "Wallet" : T.bank,
            },
          ],
        }));
        commitFeedback(T.draft);
        return null;
      },
      [commitFeedback, state.runs, state.sellers]
    );

  const advanceSettlementStage = useCallback(
    (index: number, reason?: string) => {
      const run = state.runs[index];
      if (!run) return "ok" as const;
      if (run.statusIndex === 1) {
        if (!reason) return "needsReason" as const;
        updateStore((prev) => ({
          ...prev,
          runs: prev.runs.map((r, i) =>
            i === index ? { ...r, statusIndex: 2 } : r
          ),
        }));
        proposeApproval(
          T.settle,
          `${run.no} · ${formatAFN(run.net, lang)} · ${reason}`,
          { kind: "settlement", runNo: run.no }
        );
        return "needsApproval" as const;
      }
      if (run.statusIndex === 4) {
        return "needsPayment" as const;
      }
      const nextStage = run.statusIndex + 1;
      updateStore((prev) => ({
        ...prev,
        runs: prev.runs.map((r, i) =>
          i === index ? { ...r, statusIndex: nextStage } : r
        ),
      }));
      commitFeedback(T.saved);
      return "ok" as const;
    },
    [commitFeedback, lang, proposeApproval, state.runs]
  );

  const recordSettlementPayment = useCallback(
    (index: number) => {
      updateStore((prev) => ({
        ...prev,
        runs: prev.runs.map((r, i) =>
          i === index ? { ...r, statusIndex: 5 } : r
        ),
      }));
      commitFeedback(T.paid);
    },
    [commitFeedback]
  );

  const submitCashPayout = useCallback(
    (secondCustodian: string): string | null => {
      if (
        state.cashHanded ||
        !state.gates[5]?.enabled ||
        state.checks[1]?.flag ||
        state.sellers[0]?.status !== T.active ||
        secondCustodian.trim() !== "CASH-09" ||
        state.funds < 294630
      ) {
        return T.blocked;
      }
      updateStore((prev) => ({
        ...prev,
        cashHanded: true,
        funds: prev.funds - 294630,
        runs: prev.runs.map((r, i) => (i === 0 ? { ...r, statusIndex: 5 } : r)),
        entries: [
          ...prev.entries,
          {
            id: "R-000781",
            currency: "AFN",
            amount: 294630,
            debit: "SELLER_PAYABLE_AFN",
            credit: "AFN_CASH_VAULT",
          },
        ],
      }));
      commitFeedback(`R-000781 · ${pickText(T.paid, lang)}`);
      return null;
    },
    [commitFeedback, lang, state.cashHanded, state.checks, state.funds, state.gates, state.sellers]
  );

  const submitVaultCount = useCallback(
    (amount: number) => {
      updateStore((prev) => ({ ...prev, vaultCount: amount }));
      commitFeedback(T.variance);
    },
    [commitFeedback]
  );

  const proposeRebalance = useCallback(
    (usdAmount: number, rate: number, reason: string) => {
      const afn = usdAmount * rate;
      const summary = `${formatUSDFromCents(usdAmount * 100)} → ${formatAFN(afn, lang)} · ${reason}`;
      proposeApproval(T.rebalance, summary, {
        kind: "rebalance",
        usdAmount,
        rate,
      });
    },
    [lang, proposeApproval]
  );

  const toggleFxFallback = useCallback(() => {
    updateStore((prev) => ({ ...prev, fxFallback: !prev.fxFallback }));
    commitFeedback(T.fx);
  }, [commitFeedback]);

  const cancelOrder = useCallback(
    (index: number, reason: string) => {
      const row = state.orderRows[index];
      updateStore((prev) => ({
        ...prev,
        orderRows: prev.orderRows.map((o, i) =>
          i === index ? { ...o, status: T.canceled } : o
        ),
      }));
      commitFeedback(`${row?.no} · ${reason}`);
    },
    [commitFeedback, state.orderRows]
  );

  const resolveClaim: AdminContextValue["resolveClaim"] = useCallback(
    (index, statusChoice, overrideExpired, reason) => {
      const claim = state.claims[index];
      if (!claim) return T.blocked;
      if (statusChoice !== 2 && claim.hours > claim.limit && !overrideExpired) {
        return T.blocked;
      }
      const res = [T.refund, T.replace, T.reject][statusChoice];
      updateStore((prev) => ({
        ...prev,
        claims: prev.claims.map((c, i) =>
          i === index ? { ...c, resolution: res } : c
        ),
      }));
      commitFeedback(`${claim.no} · ${pickText(res, lang)} · ${reason}`);
      return null;
    },
    [commitFeedback, lang, state.claims]
  );

  const addCourier = useCallback(
    (name: string) => {
      const entry = `${name} · ${pickText(T.pending, lang)}`;
      updateStore((prev) => ({
        ...prev,
        fleetLog: [entry, ...prev.fleetLog],
      }));
      commitFeedback(T.pending);
    },
    [commitFeedback, lang]
  );

  const assignTrip = useCallback(
    (ref: string, courierIndex: number): string | null => {
      if (state.trips.some((tr) => tr.ref === ref)) return T.blocked;
      updateStore((prev) => ({
        ...prev,
        trips: [
          ...prev.trips,
          { ref, step: 0, cash: false, courierIndex, due: 0 },
        ],
      }));
      commitFeedback(T.assignCourier);
      return null;
    },
    [commitFeedback, state.trips]
  );

  const advanceTripStep = useCallback((index: number) => {
    updateStore((prev) => ({
      ...prev,
      trips: prev.trips.map((tr, i) =>
        i === index && tr.step < 5 ? { ...tr, step: tr.step + 1 } : tr
      ),
    }));
  }, []);

  const collectTripCash = useCallback(
    (index: number, amount: number, receipt: string): boolean => {
      const tr = state.trips[index];
      if (!tr) return false;
      const diff = tr.due - amount;
      const logLine = `${tr.ref} · ${receipt} · ${formatAFN(amount, lang)} · ${pickText(T.variance, lang)} ${formatAFN(diff, lang)} · ${state.roster[tr.courierIndex]} · ${new Date().toISOString()}`;
      updateStore((prev) => ({
        ...prev,
        fleetLog: [logLine, ...prev.fleetLog],
        trips: prev.trips.map((item, i) =>
          i === index
            ? { ...item, collect: amount, step: diff ? 7 : item.step }
            : item
        ),
      }));
      if (diff !== 0) {
        commitFeedback(T.failed);
        return false;
      }
      return true;
    },
    [commitFeedback, lang, state.roster, state.trips]
  );

  const completeTripPod = useCallback(
    (index: number) => {
      const tr = state.trips[index];
      if (!tr) return;
      const logLine = `${tr.ref} · ${pickText(T.delivered, lang)}`;
      updateStore((prev) => ({
        ...prev,
        fleetLog: [logLine, ...prev.fleetLog],
        trips: prev.trips.map((item, i) =>
          i === index ? { ...item, step: 6 } : item
        ),
      }));
      commitFeedback(T.delivered);
    },
    [commitFeedback, lang, state.trips]
  );

  const reportTripIncident = useCallback(
    (index: number, itemName: string, remedy: number) => {
      const tr = state.trips[index];
      if (!tr) return;
      const logLine = `${tr.ref} · ${pickText(T.reportDamage, lang)} · ${itemName} · ${pickText(remedy ? T.replace : T.refund, lang)} (${pickText(FLEET_NAMES[0], lang)})`;
      updateStore((prev) => ({
        ...prev,
        fleetLog: [logLine, ...prev.fleetLog],
      }));
      commitFeedback(T.reportDamage);
    },
    [commitFeedback, lang, state.trips]
  );

  const failTrip = useCallback(
    (index: number, reason: string) => {
      const tr = state.trips[index];
      if (!tr) return;
      updateStore((prev) => ({
        ...prev,
        fleetLog: [`${tr.ref} · ${reason}`, ...prev.fleetLog],
        trips: prev.trips.map((item, i) =>
          i === index ? { ...item, step: 7 } : item
        ),
      }));
      commitFeedback(T.failed);
    },
    [commitFeedback, state.trips]
  );

  const reviewCompliance = useCallback(
    (index: number, flagged: boolean, reason: string) => {
      const c = state.checks[index];
      updateStore((prev) => ({
        ...prev,
        checks: prev.checks.map((item, i) =>
          i === index ? { ...item, flag: flagged } : item
        ),
      }));
      commitFeedback(`${pickText(c.name, lang)} · ${reason}`);
    },
    [commitFeedback, lang, state.checks]
  );

  const toggleGate = useCallback(
    (index: number, enabled: boolean, reason: string): string | null => {
      if (state.actor !== "ADM-01") return T.blocked;
      updateStore((prev) => ({
        ...prev,
        gates: prev.gates.map((g, i) => (i === index ? { ...g, enabled } : g)),
      }));
      commitFeedback(`LG-${index + 1} · ${reason}`);
      return null;
    },
    [commitFeedback, state.actor]
  );

  const inviteStaff = useCallback(
    (email: string, role: string) => {
      updateStore((prev) => ({
        ...prev,
        employees: [...prev.employees, { name: email, role, approved: false }],
      }));
      commitFeedback(T.saved);
    },
    [commitFeedback]
  );

  const value = useMemo<AdminContextValue>(
    () => ({
      lang,
      setLang,
      t,
      state,
      toastMessage,
      showToast,
      globalModal,
      setGlobalModal,
      recordAudit,
      resetDemo,
      switchOperator,
      savePrefs,
      togglePeriod,
      selectSeller,
      proposeApproval,
      decideApproval,
      reviewApplication,
      suspendSeller,
      moderateItem,
      saveCategory,
      addPromo,
      editCmsPage,
      proposeShippingRule,
      matchBankFeed,
      resolveVarianceTicket,
      importBankFile,
      createSettlementRun,
      advanceSettlementStage,
      recordSettlementPayment,
      submitCashPayout,
      submitVaultCount,
      proposeRebalance,
      toggleFxFallback,
      cancelOrder,
      resolveClaim,
      addCourier,
      assignTrip,
      advanceTripStep,
      collectTripCash,
      completeTripPod,
      reportTripIncident,
      failTrip,
      reviewCompliance,
      toggleGate,
      inviteStaff,
    }),
    [
      lang,
      setLang,
      t,
      state,
      toastMessage,
      showToast,
      globalModal,
      recordAudit,
      resetDemo,
      switchOperator,
      savePrefs,
      togglePeriod,
      selectSeller,
      proposeApproval,
      decideApproval,
      reviewApplication,
      suspendSeller,
      moderateItem,
      saveCategory,
      addPromo,
      editCmsPage,
      proposeShippingRule,
      matchBankFeed,
      resolveVarianceTicket,
      importBankFile,
      createSettlementRun,
      advanceSettlementStage,
      recordSettlementPayment,
      submitCashPayout,
      submitVaultCount,
      proposeRebalance,
      toggleFxFallback,
      cancelOrder,
      resolveClaim,
      addCourier,
      assignTrip,
      advanceTripStep,
      collectTripCash,
      completeTripPod,
      reportTripIncident,
      failTrip,
      reviewCompliance,
      toggleGate,
      inviteStaff,
    ]
  );

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
}

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used inside AdminProvider");
  return ctx;
}
