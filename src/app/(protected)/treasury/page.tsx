"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  Check,
  Download,
  Globe,
  Landmark,
  Vault,
  Wallet,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatAFN, formatNum, formatUSDFromCents } from "@/lib/i18n/format";
import { downloadCsv } from "@/lib/utils/csv";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { StatCard } from "@/components/ui/StatCard";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { NoteBanner, StatusTag } from "@/components/ui/StatusTag";
import { Field, OtpField, TextInput } from "@/components/ui/FormControls";

export default function TreasuryPage() {
  const router = useRouter();
  const { lang, t, state, recordAudit, proposeRebalance } = useAdmin();
  const [open, setOpen] = useState(false);

  const handleExport = () => {
    const headers = [
      "ID",
      t("ارز|اسعار|Currency"),
      t("بدهکار|ډېبېټ|Debit"),
      t("بستانکار|کرېډېټ|Credit"),
      t(T.amount),
      t(T.variance),
    ];
    const rows = state.entries.map((e) => [
      e.id,
      e.currency,
      e.debit,
      e.credit,
      formatNum(e.amount, lang),
      "0.00",
    ]);
    downloadCsv("Hyperme-treasury.csv", headers, rows);
    recordAudit("CSV · treasury");
  };

  return (
    <div>
      <PageHeader
        title={t(T.treasury)}
        action={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <ArrowLeftRight size={18} />
            <span>{t(T.rebalance)}</span>
          </Button>
        }
      />

      <div className="mb-4 md:mb-[22px] grid grid-cols-2 xl:grid-cols-4 gap-2.5 md:gap-4 items-stretch">
        <StatCard
          icon={<Vault size={21} />}
          title={t(T.cashVault)}
          value={<bdi dir="ltr">{formatAFN(state.funds, lang)}</bdi>}
          sub={formatAFN(0, lang)}
          tone="amber"
          sparkIndex={0}
          onClick={() => router.push("/cash")}
        />
        <StatCard
          icon={<Landmark size={21} />}
          title={t(T.bank)}
          value={<bdi dir="ltr">{formatAFN(state.bankAFN, lang)}</bdi>}
          sub="AFN"
          tone="green"
          sparkIndex={1}
          onClick={() => router.push("/settle")}
        />
        <StatCard
          icon={<Wallet size={21} />}
          title={t(T.wallet)}
          value={<bdi dir="ltr">{formatAFN(state.localWallet, lang)}</bdi>}
          sub="AFN"
          tone="blue"
          sparkIndex={2}
          onClick={() => router.push("/reports")}
        />
        <StatCard
          icon={<Globe size={21} />}
          title={t("حساب خارجی|بهرنی حساب|USD account")}
          value={<bdi dir="ltr">{formatUSDFromCents(state.usdFunds * 100)}</bdi>}
          sub="USD"
          tone="purple"
          sparkIndex={3}
          onClick={() => router.push("/bank")}
        />
      </div>

      <Panel
        title={t(T.journals)}
        action={
          <Button onClick={handleExport}>
            <Download size={18} />
            <span>{t(T.exportCsv)}</span>
          </Button>
        }
      >
        <ResponsiveTable
          caption={t(T.journals)}
          headers={[
            "ID",
            t("ارز|اسعار|Currency"),
            t("بدهکار|ډېبېټ|Debit"),
            t("بستانکار|کرېډېټ|Credit"),
            t(T.amount),
            t(T.variance),
          ]}
          emptyMessage={t(T.noResults)}
          rows={state.entries.map((entry) => [
            entry.id,
            entry.currency,
            entry.debit,
            entry.credit,
            formatNum(entry.amount, lang),
            <StatusTag key="v" tone="green" icon={<Check size={14} />}>
              0.00
            </StatusTag>,
          ])}
        />
        <div className="mt-3">
          <NoteBanner tone="soft">
            {t(
              "بدهکار و بستانکار در هر ارز برابر است. اسناد ثبت‌شده قابل ویرایش نیستند.|هر اسعار برابر دي.|Each currency balances independently. Posted entries are read-only."
            )}
          </NoteBanner>
        </div>
      </Panel>

      <Modal
        open={open}
        title={t(T.rebalance)}
        closeLabel={t(T.back)}
        onClose={() => setOpen(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            proposeRebalance(
              Number(fd.get("value")),
              Number(fd.get("rate")),
              String(fd.get("r") || "")
            );
            setOpen(false);
            router.push("/approvals");
          }}
        >
          <Field label="USD">
            <TextInput
              name="value"
              type="number"
              defaultValue={100}
              min={1}
              max={state.usdFunds}
              required
            />
          </Field>
          <Field label="AFN / USD">
            <TextInput
              name="rate"
              type="number"
              defaultValue={64}
              min={1}
              max={120}
              step={0.01}
              required
            />
          </Field>
          <Field label={t(T.reason)}>
            <TextInput name="r" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <Button type="submit" variant="primary">
            {t(T.sendReview)}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
