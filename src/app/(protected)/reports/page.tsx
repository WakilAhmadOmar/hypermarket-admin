"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatAFN, formatUSDFromCents } from "@/lib/i18n/format";
import { downloadCsv } from "@/lib/utils/csv";
import { SHOP_NAMES, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PageHeader,
  Panel,
  SplitLayout,
} from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { KeyValuePair, StatusTag } from "@/components/ui/StatusTag";
import { Field, OtpField, TextInput } from "@/components/ui/FormControls";

export default function ReportsPage() {
  const { lang, t, state, recordAudit, cancelOrder } = useAdmin();
  const [selectedOrderIdx, setSelectedOrderIdx] = useState<number | null>(null);
  const [cancelIdx, setCancelIdx] = useState<number | null>(null);

  const selectedOrder =
    selectedOrderIdx !== null ? state.orderRows[selectedOrderIdx] : null;

  const handleExport = () => {
    const headers = [
      "ID",
      t(T.subOrders),
      t(T.status),
      t(T.total),
    ];
    const rows = state.orderRows.map((o) => [
      o.no,
      o.sub,
      t(o.status),
      o.currency === "USD"
        ? formatUSDFromCents(o.value * 100)
        : formatAFN(o.value, lang),
    ]);
    downloadCsv("Hyperme-reports.csv", headers, rows);
    recordAudit("CSV · reports");
  };

  return (
    <div>
      <PageHeader
        title={t(T.reports)}
        subtitle={t(T.last7Days)}
        action={
          <Button onClick={handleExport}>
            <Download size={18} />
            <span>{t(T.exportCsv)}</span>
          </Button>
        }
      />

      <SplitLayout
        left={
          <Panel title={t(T.parentOrders)}>
            <ResponsiveTable
              caption={t(T.parentOrders)}
              headers={[
                "ID",
                t(T.subOrders),
                t(T.status),
                t(T.total),
                "",
              ]}
              emptyMessage={t(T.noResults)}
              rows={state.orderRows.map((o, i) => [
                o.no,
                o.sub,
                <StatusTag
                  key="st"
                  tone={o.status === T.canceled ? "red" : "green"}
                >
                  {t(o.status)}
                </StatusTag>,
                <bdi key="tot" dir="ltr">
                  {o.currency === "USD"
                    ? formatUSDFromCents(o.value * 100)
                    : formatAFN(o.value, lang)}
                </bdi>,
                <Button
                  key="btn"
                  size="sm"
                  onClick={() => setSelectedOrderIdx(i)}
                >
                  {t(T.detail)}
                </Button>,
              ])}
            />
          </Panel>
        }
        right={
          <Panel title={t(T.finance)}>
            <KeyValuePair
              label={t(T.grossSales)}
              value={<bdi dir="ltr">{formatAFN(3305000, lang)}</bdi>}
            />
            <KeyValuePair
              label={t(T.commission)}
              value={<bdi dir="ltr">{formatAFN(158640, lang)}</bdi>}
            />
            <KeyValuePair
              label={t(T.deliverySubsidy)}
              value={<bdi dir="ltr">{formatAFN(81300, lang)}</bdi>}
            />
            <KeyValuePair
              label={t("تخفیف|تخفیف|Promos")}
              value={<bdi dir="ltr">{formatAFN(15150, lang)}</bdi>}
            />
            <KeyValuePair
              label="FX"
              value={<bdi dir="ltr">{formatAFN(14920, lang)}</bdi>}
            />
            <KeyValuePair
              label={t(T.creditLiabilities)}
              value={<bdi dir="ltr">{formatUSDFromCents(481240)}</bdi>}
            />
            <KeyValuePair
              label={t(T.refund)}
              value={<bdi dir="ltr">{formatAFN(18250, lang)}</bdi>}
            />
            <div className="mt-2">
              <Link
                href="/settle"
                className="text-[13px] font-[650] text-green hover:underline"
              >
                {t(T.settle)}
              </Link>
            </div>
          </Panel>
        }
      />

      <Modal
        open={
          selectedOrderIdx !== null &&
          selectedOrder !== null &&
          cancelIdx === null
        }
        title={selectedOrder?.no || ""}
        closeLabel={t(T.back)}
        onClose={() => setSelectedOrderIdx(null)}
      >
        {selectedOrder && selectedOrderIdx !== null ? (
          <>
            <KeyValuePair label={t(T.subOrders)} value={selectedOrder.sub} />
            <KeyValuePair
              label={t(T.delivery)}
              value={t(selectedOrder.status)}
            />
            <KeyValuePair
              label={t(T.payment)}
              value={
                <bdi dir="ltr">
                  {selectedOrder.currency === "USD"
                    ? formatUSDFromCents(selectedOrder.value * 100)
                    : formatAFN(selectedOrder.value, lang)}
                </bdi>
              }
            />
            <KeyValuePair
              label="FX · Snapshot"
              value={<bdi dir="ltr">64.72 → 64 − 0.50 = 63.50</bdi>}
            />
            <KeyValuePair label={t(T.seller)} value={t(SHOP_NAMES[0])} />
            {selectedOrder.status !== T.delivered &&
            selectedOrder.status !== T.canceled ? (
              <Button
                variant="danger"
                onClick={() => setCancelIdx(selectedOrderIdx)}
              >
                {t(T.cancelOrder)}
              </Button>
            ) : null}
          </>
        ) : null}
      </Modal>

      <Modal
        open={cancelIdx !== null}
        title={t(T.cancelOrder)}
        closeLabel={t(T.back)}
        onClose={() => setCancelIdx(null)}
      >
        {cancelIdx !== null ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              cancelOrder(cancelIdx, String(fd.get("r") || ""));
              setCancelIdx(null);
              setSelectedOrderIdx(null);
            }}
          >
            <Field label={t(T.reason)}>
              <TextInput name="r" required />
            </Field>
            <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
            <Button type="submit" variant="primary">
              {t(T.confirm)}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
