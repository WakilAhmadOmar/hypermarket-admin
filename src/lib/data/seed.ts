import {
  APPLICANT_NAME,
  INITIAL_CATS,
  SHOP_NAMES,
  T,
  FUNDING_SOURCES,
} from "../i18n/translations";

export const DEMO_TODAY = "2026-12-23";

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

export const GOOD_TITLES = [
  "انار قندهار|کندهاري انار|Kandahar pomegranates",
  "برنج سیله باسمتی|سیله باسمتي وریجې|Sella basmati rice",
  "روغن آفتاب‌پرست|د لمرګلي غوړي|Sunflower oil",
  "ماست تازه|تازه مستې|Fresh yogurt",
  "زعفران ممتاز هرات|هراتي زعفران|Herat saffron",
  "نان تنوری|تنوري ډوډۍ|Fresh naan",
  "گوشت گوسفند|د پسه غوښه|Lamb shoulder",
  "بادام هرات|هراتي بادام|Herat almonds",
  "چای سبز|شین چای|Loose green tea",
  "زردک تازه|تازه ګازرې|Fresh carrots",
  "نخود سبز منجمد|کنګل شوي نخود|Frozen peas",
  "مایع ظرف‌شویی|د لوښو مایع|Dish soap",
  "انگور هرات|هراتي انګور|Herat grapes",
  "مالته|مالټه|Oranges",
  "تخم مرغ محلی|کورني هګۍ|Local eggs",
  "سیب سرخ|سرې مڼې|Red apples",
] as const;

export const REPORT_CHART_VALUES = [412, 455, 438, 471, 502, 489, 538];
export const FX_CACHE_RATES = [64.88, 64.16, 63.95, 64.33];

export const UNASSIGNED_ADMIN_DISPATCH = [
  { id: "HM-4830-B", vendor: false },
  { id: "HM-4831-A", vendor: true },
] as const;

export function createInitialAdminState(): AdminState {
  return {
    actor: "ADM-01",
    selectedSeller: 0,
    period: 0,
    applicationState: T.underReview,
    sellers: [
      {
        id: 0,
        name: SHOP_NAMES[0],
        bps: 500,
        deadline: 48,
        minEta: 2,
        maxEta: 4,
        timeout: 15,
        version: 3,
        date: "2026-11-01",
        status: T.active,
        history: [],
      },
      {
        id: 1,
        name: SHOP_NAMES[1],
        bps: 450,
        deadline: 24,
        minEta: 1,
        maxEta: 3,
        timeout: 15,
        version: 3,
        date: "2026-11-01",
        status: T.active,
        history: [],
      },
      {
        id: 2,
        name: SHOP_NAMES[2],
        bps: 600,
        deadline: 24,
        minEta: 3,
        maxEta: 5,
        timeout: 15,
        version: 3,
        date: "2026-11-01",
        status: T.active,
        history: [],
      },
    ],
    shippingRule: {
      amount: 3000,
      on: true,
      scope: 0,
      fleet: 2,
      source: 0,
      date: "2026-11-01",
      version: 3,
    },
    shippingRulesHistory: [],
    approvals: [
      {
        no: 1,
        label: T.commission,
        summary: `${SHOP_NAMES[1]} · 450 → 475 bps · 2026-12-28`,
        by: "ADM-02",
        done: "",
        payload: {
          kind: "sla",
          sellerIndex: 1,
          expectedVersion: 3,
          bps: 475,
          deadline: 24,
          minEta: 1,
          maxEta: 3,
          timeout: 15,
          date: "2026-12-28",
          summary: "2026-12-28 · 475 bps",
        },
      },
    ],
    gates: [
      {
        id: "LG-1",
        label: "ساختار حقوقی|قانوني جوړښت|Legal framework",
        channel: "COD · HesabPay",
        enabled: true,
      },
      {
        id: "LG-2",
        label: "حساب بانکی دالر|ډالري بانک|USD collection",
        channel: "Bank · Credit",
        enabled: true,
      },
      { id: "LG-3", label: T.compliance, channel: "AML", enabled: true },
      {
        id: "LG-4",
        label: "شرکای وصول|شریکان|Collection partners",
        channel: "Partner USD",
        enabled: false,
      },
      { id: "LG-5", label: T.treasury, channel: "USD / AFN", enabled: true },
      { id: "LG-6", label: T.cashOut, channel: "Cash vault", enabled: true },
      {
        id: "LG-7",
        label: "HesabPay International",
        channel: "USD",
        enabled: false,
      },
    ],
    checks: [
      {
        name: "حمید صادقی",
        kind: "مالک ذی‌نفع|مالک|Owner",
        flag: true,
      },
      { name: "احمد صمدی", kind: T.payees, flag: false },
      { name: "CR-02", kind: T.couriers, flag: false },
      { name: "CU-91", kind: "مشتری|پېرودونکی|Buyer", flag: false },
      { name: APPLICANT_NAME, kind: T.seller, flag: false },
    ],
    fxFallback: false,
    feeds: [
      {
        ref: "USD-HM-4812",
        expected: 10000,
        received: 10000,
        currency: "USD",
        status: T.pending,
      },
      {
        ref: "USD-HM-4813",
        expected: 8000,
        received: 7500,
        currency: "USD",
        status: "حساب معلق|ځنډول شوی|Suspense",
      },
      {
        ref: "USD-HM-4814",
        expected: 5000,
        received: 5350,
        currency: "USD",
        status: T.creditLiabilities,
      },
      {
        ref: "USD-HM-4815",
        expected: 10000,
        received: 10000,
        currency: "AFN",
        status: T.blocked,
      },
    ],
    ticketResolved: false,
    runs: [
      {
        no: "STL-48",
        sellerIndex: 0,
        gross: 312400,
        fee: 15620,
        offset: -2150,
        net: 294630,
        statusIndex: 4,
        cadence: T.weekly,
        method: T.cashOut,
      },
      {
        no: "STL-49",
        sellerIndex: 1,
        gross: 58600,
        fee: 2637,
        offset: -300,
        net: 55663,
        statusIndex: 0,
        cadence: T.daily,
        method: T.bank,
      },
      {
        no: "STL-47",
        sellerIndex: 2,
        gross: 10000,
        fee: 600,
        offset: -9700,
        net: -300,
        statusIndex: 5,
        cadence: T.weekly,
        method: T.bank,
      },
    ],
    cashHanded: false,
    vaultCount: null,
    funds: 412000,
    bankAFN: 2400000,
    usdFunds: 82750,
    localWallet: 116000,
    entries: [
      {
        id: "J-88220",
        currency: "AFN",
        amount: 150,
        debit: "PLATFORM_SUBSIDY_EXPENSE",
        credit: "SELLER_PAYABLE_AFN",
      },
      {
        id: "J-88219",
        currency: "USD",
        amount: 100,
        debit: "USD_BANK_COLLECTION",
        credit: "CUSTOMER_SUSPENSE",
      },
      {
        id: "J-88218",
        currency: "AFN",
        amount: 317.5,
        debit: "CUSTOMER_RECEIVABLE_AFN",
        credit: "PLATFORM_COMMISSION_REVENUE_AFN",
      },
    ],
    mods: [
      { name: GOOD_TITLES[4], sellerIndex: 0 },
      { name: GOOD_TITLES[3], sellerIndex: 1 },
      {
        name: "گزینهٔ سفارشی · نوع بسته|د بستې ډول|Custom attribute · Pack type",
        sellerIndex: 2,
      },
    ],
    cats: [...INITIAL_CATS],
    promos: [
      {
        code: "HERAT",
        amount: 100,
        funding: FUNDING_SOURCES[0],
        status: T.active,
      },
    ],
    cmsPages: [
      "بنر فروشگاه|بینر|Store banner",
      "پرسش‌های متداول|پوښتنې|FAQ",
      "تخفیف روز|ورځنی تخفیف|Flash deals",
    ],
    claims: [
      {
        no: "HM-4816-A",
        kind: T.refund,
        hours: 24,
        limit: 48,
        method: "USD · Credit",
      },
      {
        no: "HM-4809-B",
        kind: T.replace,
        hours: 36,
        limit: 24,
        method: "AFN · COD",
      },
      {
        no: "HM-4818-B",
        kind: T.reportDamage,
        hours: 3,
        limit: 24,
        method: "AFN · HesabPay",
      },
    ],
    orderRows: [
      {
        no: "HM-4812",
        sub: "A · B",
        status: T.inTransit,
        currency: "USD",
        value: 100,
      },
      {
        no: "HM-4830",
        sub: "A",
        status: T.preparing,
        currency: "AFN",
        value: 1276,
      },
      {
        no: "HM-4808",
        sub: "A",
        status: T.delivered,
        currency: "AFN",
        value: 3460,
      },
    ],
    roster: ["حامد احمدی", "یوسف حیدری"],
    trips: [
      { ref: "HM-4812-B", step: 5, cash: false, courierIndex: 0, due: 0 },
      { ref: "HM-4811-A", step: 5, cash: true, courierIndex: 1, due: 1390 },
      { ref: "HM-4808-B", step: 0, cash: false, courierIndex: 1, due: 0 },
    ],
    fleetLog: [],
    employees: [
      { name: "نرگس امیری · ADM-01", role: "Super Admin", approved: true },
      { name: "مهدی رضایی · ADM-02", role: "Supervisor", approved: true },
      { name: "نازیه محمدی", role: "Compliance", approved: true },
    ],
    reports: [
      { at: "2026-12-23T06:12:00Z", actor: "SYS", s: "FX · 64.72 → 63.50" },
      {
        at: "2026-12-23T05:34:12Z",
        actor: "SEC-01",
        s: "403 · Cross-fleet access blocked",
      },
      {
        at: "2026-12-23T05:10:02Z",
        actor: "ADM-01",
        s: "Commission · 450 → 500 bps",
      },
    ],
    alerts: [T.noSelfApprove, "AFN · 412,000 / 600,000", T.compliance],
    prefs: [true, true, false, false],
  };
}
