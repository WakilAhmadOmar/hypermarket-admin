"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, Plus } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { DEMO_TODAY } from "@/lib/data/seed";
import { formatAFN } from "@/lib/i18n/format";
import { downloadCsv } from "@/lib/utils/csv";
import {
  SETTLEMENT_STAGES,
  T,
} from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel, TitleLines } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import {
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  Field,
  FormError,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function SettlePage() {
  const router = useRouter();
  const {
    lang,
    t,
    state,
    recordAudit,
    createSettlementRun,
    advanceSettlementStage,
    recordSettlementPayment,
  } = useAdmin();

  const [newOpen, setNewOpen] = useState(false);
  const [viewIndex, setViewIndex] = useState<number | null>(null);
  const [stagePrompt, setStagePrompt] = useState<
    null | { index: number; mode: "review" | "payment" }
  >(null);
  const [error, setError] = useState<string | null>(null);

  const selectedRun = viewIndex !== null ? state.runs[viewIndex] : null;

  const handleExport = () => {
    const headers = [
      "ID",
      t(T.seller),
      t(T.grossSales),
      t(T.commission),
      t(T.deductions),
      t(T.netPayable),
      t(T.status),
    ];
    const rows = state.runs.map((r) => [
      `${r.no} · ${t(r.cadence)}`,
      state.sellers[r.sellerIndex]
        ? t(state.sellers[r.sellerIndex].name)
        : "—",
      formatAFN(r.gross, lang),
      formatAFN(r.fee, lang),
      formatAFN(r.offset, lang),
      formatAFN(r.net, lang),
      r.net < 0
        ? t("انتقال مانده|لېږد|Carry forward")
        : t(SETTLEMENT_STAGES[r.statusIndex]),
    ]);
    downloadCsv("Hyperme-settle.csv", headers, rows);
    recordAudit("CSV · settle");
  };

  return (
    <div>
      <PageHeader
        title={t(T.settle)}
        action={
          <>
            <Button onClick={handleExport}>
              <Download size={18} />
              <span>{t(T.exportCsv)}</span>
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setError(null);
                setNewOpen(true);
              }}
            >
              <Plus size={18} />
              <span>{t(T.newItem)}</span>
            </Button>
          </>
        }
      />

      <Panel title={t(T.settlementCycle)}>
        <ResponsiveTable
          caption={t(T.settlementCycle)}
          headers={[
            "ID",
            t(T.seller),
            t(T.grossSales),
            t(T.commission),
            t(T.deductions),
            t(T.netPayable),
            t(T.status),
            "",
          ].map((h) => h)}
          emptyMessage={t(T.noResults)}
          rows={state.runs.map((r, i) => [
            <TitleLines key="id" title={r.no} sub={t(r.cadence)} />,
            state.sellers[r.sellerIndex]
              ? t(state.sellers[r.sellerIndex].name)
              : "—",
            <bdi key="g" dir="ltr">
              {formatAFN(r.gross, lang)}
            </bdi>,
            <bdi key="f" dir="ltr">
              {formatAFN(r.fee, lang)}
            </bdi>,
            <bdi key="o" dir="ltr">
              {formatAFN(r.offset, lang)}
            </bdi>,
            <bdi key="n" dir="ltr">
              {formatAFN(r.net, lang)}
            </bdi>,
            <StatusTag
              key="st"
              tone={r.statusIndex === 5 ? "green" : "amber"}
            >
              {r.net < 0
                ? t("انتقال مانده|لېږد|Carry forward")
                : t(SETTLEMENT_STAGES[r.statusIndex])}
            </StatusTag>,
            <Button
              key="v"
              size="sm"
              onClick={() => {
                setViewIndex(i);
              }}
            >
              {t(T.view)}
            </Button>,
          ])}
        />
        <div className="mt-3">
          <NoteBanner tone="soft">
            {t(
              "قیمت افغانی ثبت‌شده در سفارش مبنای تسویه است. ماندهٔ منفی به دورهٔ بعد می‌رود.|تصفیه په افغانۍ ده.|Uses locked AFN goods prices. Negative balances carry forward."
            )}
          </NoteBanner>
        </div>
      </Panel>

      {/* New Settlement Run */}
      <Modal
        open={newOpen}
        title={t(T.settlementCycle)}
        closeLabel={t(T.back)}
        onClose={() => setNewOpen(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const err = createSettlementRun({
              sellerIndex: Number(fd.get("j")),
              when: String(fd.get("when") || DEMO_TODAY),
              cadenceIndex: Number(fd.get("cad")),
              methodIndex: Number(fd.get("method")),
            });
            if (err) {
              setError(t(err));
              return;
            }
            setNewOpen(false);
          }}
        >
          <Field label={t(T.seller)}>
            <SelectInput name="j" defaultValue="0">
              {state.sellers.length > 0 ? (
                state.sellers.map((s, i) => (
                  <option key={s.id} value={i}>
                    {t(s.name)}
                  </option>
                ))
              ) : (
                <option value="0">—</option>
              )}
            </SelectInput>
          </Field>
          <Field label={t(T.settlementCycle)}>
            <SelectInput name="cad" defaultValue="0">
              <option value="0">{t(T.daily)}</option>
              <option value="1">{t(T.weekly)}</option>
            </SelectInput>
          </Field>
          <Field label={t(T.effectiveDate)}>
            <TextInput
              name="when"
              type="date"
              defaultValue={DEMO_TODAY}
              required
            />
          </Field>
          <Field label={t(T.payment)}>
            <SelectInput name="method" defaultValue="0">
              <option value="0">{t(T.bank)}</option>
              <option value="1">{t(T.wallet)}</option>
            </SelectInput>
          </Field>
          <NoteBanner tone="soft">{t(T.sampleData)}</NoteBanner>
          <FormError message={error} />
          <Button type="submit" variant="primary">
            {t(T.save)}
          </Button>
        </form>
      </Modal>

      {/* Run Detail Modal */}
      <Modal
        open={viewIndex !== null && selectedRun !== null && stagePrompt === null}
        title={selectedRun?.no || ""}
        closeLabel={t(T.back)}
        onClose={() => setViewIndex(null)}
      >
        {selectedRun && viewIndex !== null ? (
          <>
            <KeyValuePair
              label={t(T.seller)}
              value={
                state.sellers[selectedRun.sellerIndex]
                  ? t(state.sellers[selectedRun.sellerIndex].name)
                  : "—"
              }
            />
            <KeyValuePair
              label={t(T.payment)}
              value={t(selectedRun.method)}
            />
            <KeyValuePair
              label={t(T.netPayable)}
              value={<bdi dir="ltr">{formatAFN(selectedRun.net, lang)}</bdi>}
            />
            <KeyValuePair
              label={t(T.status)}
              value={t(SETTLEMENT_STAGES[selectedRun.statusIndex])}
            />

            {selectedRun.statusIndex === 0 ? (
              <Button
                variant="primary"
                onClick={() => advanceSettlementStage(viewIndex)}
              >
                {t(T.review)}
              </Button>
            ) : selectedRun.statusIndex === 1 ? (
              <Button
                variant="primary"
                onClick={() =>
                  setStagePrompt({ index: viewIndex, mode: "review" })
                }
              >
                {t(T.sendReview)}
              </Button>
            ) : selectedRun.statusIndex === 2 ? (
              <Link
                href="/approvals"
                className="text-[13px] font-[650] text-green hover:underline"
                onClick={() => setViewIndex(null)}
              >
                {t(T.approvals)}
              </Link>
            ) : selectedRun.statusIndex === 3 ? (
              <Button
                variant="primary"
                onClick={() => advanceSettlementStage(viewIndex)}
              >
                {t(SETTLEMENT_STAGES[4])}
              </Button>
            ) : selectedRun.statusIndex === 4 ? (
              selectedRun.method === T.cashOut ? (
                <Button
                  variant="primary"
                  onClick={() => {
                    setViewIndex(null);
                    router.push("/cash");
                  }}
                >
                  {t(T.cashOut)}
                </Button>
              ) : (
                <Button
                  variant="primary"
                  onClick={() =>
                    setStagePrompt({ index: viewIndex, mode: "payment" })
                  }
                >
                  {t("ثبت سند پرداخت|رسید|Record payment")}
                </Button>
              )
            ) : (
              <StatusTag tone="green">
                {selectedRun.net < 0 ? "Carry forward" : t(T.paid)}
              </StatusTag>
            )}
          </>
        ) : null}
      </Modal>

      {/* Sub-modal for Settlement Approval / Payment */}
      <Modal
        open={stagePrompt !== null}
        title={stagePrompt?.mode === "review" ? t(T.settle) : t(T.payment)}
        closeLabel={t(T.back)}
        onClose={() => setStagePrompt(null)}
      >
        {stagePrompt?.mode === "review" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              advanceSettlementStage(
                stagePrompt.index,
                String(fd.get("r") || "")
              );
              setStagePrompt(null);
              setViewIndex(null);
              router.push("/approvals");
            }}
          >
            <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
            <Field label={t(T.reason)}>
              <TextInput name="r" required />
            </Field>
            <Button type="submit" variant="primary">
              {t(T.sendReview)}
            </Button>
          </form>
        ) : stagePrompt?.mode === "payment" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              recordSettlementPayment(stagePrompt.index);
              setStagePrompt(null);
              setViewIndex(null);
            }}
          >
            <Field label={t(T.evidence)}>
              <TextInput name="proof" required />
            </Field>
            <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
            <Button type="submit" variant="primary">
              {t(T.save)}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
