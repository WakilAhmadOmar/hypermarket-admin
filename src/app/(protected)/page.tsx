"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  Landmark,
  ListChecks,
  Percent,
  ShieldAlert,
  ShoppingBag,
  Store,
  Truck,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatAFN, formatNum } from "@/lib/i18n/format";
import { REPORT_CHART_VALUES } from "@/lib/data/seed";
import { CHART_DAYS, SHOP_NAMES, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import {
  PageHeader,
  Panel,
  SplitLayout,
  TitleLines,
} from "@/components/ui/Panel";
import { StatCard, WeeklyBarChart } from "@/components/ui/StatCard";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import {
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";

export default function OverviewPage() {
  const router = useRouter();
  const { lang, t, state, togglePeriod, selectSeller } = useAdmin();

  const nums =
    state.period === 1
      ? [538000, 193, 281, 25824, 12600]
      : [3305000, 1148, 1692, 158640, 81300];

  const periodLabel = state.period === 1 ? t(T.today) : t(T.last7Days);
  const pendingApprovals = state.approvals.filter((x) => !x.done).length;
  const blockedCompliance = state.checks.filter((x) => x.flag).length;
  const Chevron = lang === 2 ? ChevronRight : ChevronLeft;

  const chartItems = REPORT_CHART_VALUES.map((val, i) => ({
    label: t(CHART_DAYS[i]),
    value: val,
    formatted: formatNum(val, lang),
  }));

  const storeActivityRows = SHOP_NAMES.map((name, i) => [
    t(name),
    formatNum([6, 4, 0][i], lang),
    formatNum([9, 3, 1][i], lang),
    formatNum([41, 33, 27][i], lang),
    <Button
      key={i}
      variant="link"
      onClick={() => {
        selectSeller(i);
        router.push("/sla");
      }}
    >
      {t(T.view)}
    </Button>,
  ]);

  const vaultShortfall = 600000 - state.funds;

  return (
    <div>
      <PageHeader
        title={t(T.marketplaceOverview)}
        subtitle={t(T.dateText)}
        action={
          <Button onClick={togglePeriod}>
            <CalendarDays size={18} />
            <span>{state.period === 1 ? t(T.today) : t(T.last7Days)}</span>
          </Button>
        }
      />

      <div className="mb-4 md:mb-[22px] grid grid-cols-2 xl:grid-cols-4 gap-2.5 md:gap-4 items-stretch">
        <StatCard
          icon={<ChartNoAxesCombined size={21} />}
          title={t(T.grossSales)}
          value={<bdi dir="ltr">{formatAFN(nums[0], lang)}</bdi>}
          sub={`${periodLabel} · GMV`}
          tone="green"
          sparkIndex={0}
          onClick={() => router.push("/reports")}
        />
        <StatCard
          icon={<ShoppingBag size={21} />}
          title={t(T.parentOrders)}
          value={formatNum(nums[1], lang)}
          sub={`${formatNum(nums[2], lang)} ${t(T.subOrders)}`}
          tone="blue"
          sparkIndex={1}
          onClick={() => router.push("/reports")}
        />
        <StatCard
          icon={<Percent size={21} />}
          title={t(T.commission)}
          value={<bdi dir="ltr">{formatAFN(nums[3], lang)}</bdi>}
          sub={`4.8% · ${t(T.sellers)}`}
          tone="purple"
          sparkIndex={2}
          onClick={() => router.push("/sla")}
        />
        <StatCard
          icon={<Truck size={21} />}
          title={t(T.deliverySubsidy)}
          value={<bdi dir="ltr">{formatAFN(nums[4], lang)}</bdi>}
          sub={t(T.shipping)}
          tone="amber"
          sparkIndex={3}
          onClick={() => router.push("/shipping")}
        />
      </div>

      <SplitLayout
        left={
          <>
            <Panel
              title={t(T.dailySales)}
              action={<StatusTag tone="gray">AFN × 1,000</StatusTag>}
            >
              <WeeklyBarChart items={chartItems} />
            </Panel>

            <Panel
              title={t(T.storeActivity)}
              action={
                <Link
                  href="/reports"
                  className="text-[13px] font-[650] text-green hover:underline px-1.5 py-1"
                >
                  {t(T.reports)}
                </Link>
              }
            >
              <ResponsiveTable
                caption={t(T.storeActivity)}
                headers={[
                  t(T.seller),
                  t(T.preparing),
                  t(T.inTransit),
                  t(T.delivered),
                  "",
                ]}
                rows={storeActivityRows}
                emptyMessage={t(T.noResults)}
              />
            </Panel>
          </>
        }
        right={
          <>
            <Panel title={t(T.needsAttention)}>
              <div className="divide-y divide-line">
                {[
                  {
                    icon: <ListChecks size={19} />,
                    tone: "bg-[#fff1d7] text-[#874809]",
                    title: t(T.approvals),
                    sub: `${formatNum(pendingApprovals, lang)} ${t(T.pending)}`,
                    href: "/approvals",
                  },
                  {
                    icon: <ShieldAlert size={19} />,
                    tone: "bg-[#fcece6] text-[#ae3826]",
                    title: t(T.compliance),
                    sub: `${formatNum(blockedCompliance, lang)} ${t(T.blocked)}`,
                    href: "/compliance",
                  },
                  {
                    icon: <Landmark size={19} />,
                    tone: "bg-[#e8f1ff] text-[#2e5992]",
                    title: t(T.bankFeed),
                    sub: state.ticketResolved
                      ? t(T.reviewed)
                      : `${formatAFN(150, lang)} · COD`,
                    href: "/bank",
                  },
                  {
                    icon: <Store size={19} />,
                    tone: "bg-mint text-green",
                    title: t(T.sellers),
                    sub: t(state.applicationState),
                    href: "/sellers",
                  },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex w-full items-center gap-3 py-3.5 text-start hover:bg-[#f7faf9] transition-colors"
                  >
                    <span
                      className={`inline-grid h-10 w-10 shrink-0 place-items-center rounded-[12px] ${item.tone}`}
                    >
                      {item.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <TitleLines title={item.title} sub={item.sub} />
                    </div>
                    <Chevron size={16} className="shrink-0 text-muted" />
                  </Link>
                ))}
              </div>
            </Panel>

            <Panel
              title={t(T.cashVault)}
              action={
                <Link
                  href="/treasury"
                  className="text-[13px] font-[650] text-green hover:underline px-1.5 py-1"
                >
                  {t(T.treasury)}
                </Link>
              }
            >
              <div className="text-[24px] font-[750] tracking-[-0.035em] mb-2">
                <bdi dir="ltr">{formatAFN(state.funds, lang)}</bdi>
              </div>
              <KeyValuePair
                label={t(T.minFloat)}
                value={<bdi dir="ltr">{formatAFN(600000, lang)}</bdi>}
              />
              <div className="mt-2">
                <NoteBanner tone={vaultShortfall > 0 ? "amber" : "green"}>
                  {vaultShortfall > 0 ? (
                    <>
                      {t(T.floatShortfall)} ·{" "}
                      <bdi dir="ltr">{formatAFN(vaultShortfall, lang)}</bdi>
                    </>
                  ) : (
                    t(T.passed)
                  )}
                </NoteBanner>
              </div>
            </Panel>
          </>
        }
      />
    </div>
  );
}
