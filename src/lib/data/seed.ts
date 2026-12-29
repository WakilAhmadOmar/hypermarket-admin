import { T } from "../i18n/translations";

export const DEMO_TODAY = "";

export interface SellerRecord {
  id: number;
  name: string;
  bps: number;
  deadline: number;
  minEta: number;
  maxEta: number;
  timeout: number;
  version: number;
  date: string;
  status: string;
  history: string[];
}

export interface ShippingRule {
  amount: number;
  on: boolean;
  scope: number;
  fleet: number;
  source: number;
  date: string;
  version: number;
}

export type ApprovalActionPayload =
  | {
      kind: "sla";
      sellerIndex: number;
      expectedVersion: number;
      bps: number;
      deadline: number;
      minEta: number;
      maxEta: number;
      timeout: number;
      date: string;
      summary: string;
    }
  | {
      kind: "shipping";
      expectedVersion: number;
      rule: ShippingRule;
    }
  | {
      kind: "bankMatch";
      feedIndex: number;
    }
  | {
      kind: "settlement";
      runNo: string;
    }
  | {
      kind: "rebalance";
      usdAmount: number;
      rate: number;
    };

export interface ApprovalItem {
  no: number;
  label: string;
  summary: string;
  by: string;
  who?: string;
  done: "" | string; // "" when pending, otherwise T.passed or T.reject
  payload: ApprovalActionPayload;
}

export interface ComplianceCheck {
  name: string;
  kind: string;
  flag: boolean;
}

export interface LaunchGate {
  id: string;
  label: string;
  channel: string;
  enabled: boolean;
}

export interface BankFeedItem {
  ref: string;
  expected: number; // cents for USD, or AFN*100
  received: number;
  currency: "USD" | "AFN";
  status: string;
}

export interface SettlementRun {
  no: string;
  key?: string;
  sellerIndex: number;
  gross: number;
  fee: number;
  offset: number;
  net: number;
  statusIndex: number;
  cadence: string;
  method: string;
}

export interface JournalEntry {
  id: string;
  currency: "AFN" | "USD";
  amount: number;
  debit: string;
  credit: string;
}

export interface ModerationItem {
  name: string;
  sellerIndex: number;
  done?: string;
}

export interface PromoItem {
  code: string;
  amount: number;
  funding: string;
  status: string;
}

export interface ReturnClaim {
  no: string;
  kind: string;
  hours: number;
  limit: number;
  method: string;
  resolution?: string;
}

export interface OrderRow {
  no: string;
  sub: string;
  status: string;
  currency: "USD" | "AFN";
  value: number;
}

export interface TripItem {
  ref: string;
  step: number;
  cash: boolean;
  courierIndex: number;
  due: number;
  collect?: number;
}

export interface StaffMember {
  name: string;
  role: string;
  approved: boolean;
}

export interface AuditEvent {
  at: string;
  actor: string;
  s: string;
}

export interface AdminState {
  actor: "ADM-01" | "ADM-02";
  selectedSeller: number;
  period: 0 | 1; // 0 = 7 days, 1 = today
  applicationState: string;
  sellers: SellerRecord[];
  shippingRule: ShippingRule;
  shippingRulesHistory: ShippingRule[];
  approvals: ApprovalItem[];
  gates: LaunchGate[];
  checks: ComplianceCheck[];
  fxFallback: boolean;
  feeds: BankFeedItem[];
  ticketResolved: boolean;
  runs: SettlementRun[];
  cashHanded: boolean;
  vaultCount: number | null;
  funds: number;
  bankAFN: number;
  usdFunds: number;
  localWallet: number;
  entries: JournalEntry[];
  mods: ModerationItem[];
  cats: string[];
  promos: PromoItem[];
  cmsPages: string[];
  claims: ReturnClaim[];
  orderRows: OrderRow[];
  roster: string[];
  trips: TripItem[];
  fleetLog: string[];
  employees: StaffMember[];
  reports: AuditEvent[];
  alerts: string[];
  prefs: [boolean, boolean, boolean, boolean];
}

export const GOOD_TITLES: readonly string[] = [];

export const REPORT_CHART_VALUES = [0, 0, 0, 0, 0, 0, 0];
export const FX_CACHE_RATES: number[] = [];

export const UNASSIGNED_ADMIN_DISPATCH: readonly {
  id: string;
  vendor: boolean;
}[] = [];

export function createInitialAdminState(): AdminState {
  return {
    actor: "ADM-01",
    selectedSeller: 0,
    period: 0,
    applicationState: T.noResults,
    sellers: [],
    shippingRule: {
      amount: 0,
      on: false,
      scope: 0,
      fleet: 0,
      source: 0,
      date: "",
      version: 0,
    },
    shippingRulesHistory: [],
    approvals: [],
    gates: [],
    checks: [],
    fxFallback: false,
    feeds: [],
    ticketResolved: false,
    runs: [],
    cashHanded: false,
    vaultCount: null,
    funds: 0,
    bankAFN: 0,
    usdFunds: 0,
    localWallet: 0,
    entries: [],
    mods: [],
    cats: [],
    promos: [],
    cmsPages: [],
    claims: [],
    orderRows: [],
    roster: [],
    trips: [],
    fleetLog: [],
    employees: [],
    reports: [],
    alerts: [],
    prefs: [false, false, false, false],
  };
}
