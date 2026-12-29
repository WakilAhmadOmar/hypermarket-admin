"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { DEMO_TODAY } from "@/lib/data/seed";
import { formatNum } from "@/lib/i18n/format";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PageHeader,
  Panel,
  SplitLayout,
  TitleLines,
  TwoColumnGrid,
} from "@/components/ui/Panel";
import {
  EmptyState,
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  Field,
  FormError,
  OtpField,
  SelectInput,
  TabStrip,
  TextInput,
} from "@/components/ui/FormControls";

export default function SlaPage() {
  const router = useRouter();
  const {
    lang,
    t,
    state,
    selectSeller,
    proposeApproval,
    suspendSeller,
  } = useAdmin();
  const [modalMode, setModalMode] = useState<null | "edit" | "suspend">(null);
  const [error, setError] = useState<string | null>(null);

  const sellerIndex = Math.min(state.selectedSeller, state.sellers.length - 1);
  const seller = sellerIndex >= 0 ? state.sellers[sellerIndex] : undefined;

  if (!seller) {
    return (
      <div>
        <PageHeader title={t(T.sla)} />
        <Panel>
          <EmptyState message={t(T.noResults)} />
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={t(T.sla)}
        action={
          <StatusTag tone={seller.status === T.active ? "green" : "red"}>
            {t(seller.status)}
          </StatusTag>
        }
      />

      <TabStrip
        items={state.sellers.map((s) => t(s.name))}
        activeIndex={sellerIndex}
        onSelect={selectSeller}
      />

      <div className="my-[18px]">
        <SplitLayout
          left={
            <Panel title={`${t(seller.name)} · V${seller.version}`}>
              <KeyValuePair
                label={t(T.commission)}
                value={
                  <bdi dir="ltr">
                    {seller.bps} bps · {(seller.bps / 100).toFixed(2)}%
                  </bdi>
                }
              />
              <KeyValuePair
                label={t(T.returnWindow)}
                value={`${formatNum(seller.deadline, lang)} ${t(T.hours)}`}
              />
              <KeyValuePair
                label={t(T.deliveryEta)}
                value={
                  <>
                    <bdi dir="ltr">
                      {seller.minEta}–{seller.maxEta}
                    </bdi>{" "}
                    {t(T.hours)}
                  </>
                }
              />
              <KeyValuePair
                label={t(T.acceptWithin)}
                value={`${formatNum(seller.timeout, lang)} ${t(T.minutes)}`}
              />
              <KeyValuePair
                label={t(T.effectiveDate)}
                value={<bdi dir="ltr">{seller.date}</bdi>}
              />
              <hr className="my-3.5 border-t border-line" />
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => {
                    setError(null);
                    setModalMode("edit");
                  }}
                >
                  <Pencil size={17} />
                  <span>{t(T.edit)}</span>
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    setError(null);
                    setModalMode("suspend");
                  }}
                >
                  {t(T.suspend)}
                </Button>
              </div>
            </Panel>
          }
          right={
            <>
              <Panel title={t(T.contract)}>
                <KeyValuePair
                  label={t(T.settlementCycle)}
                  value={`AFN · ${t(T.weekly)}`}
                />
                <KeyValuePair
                  label={t("شماره|شمېره|Reference")}
                  value={`V3 · ${sellerIndex + 1}`}
                />
                <div className="mt-2">
                  <NoteBanner tone="soft">
                    {t(
                      "شرایط تازه فقط برای سفارش‌های آینده اعمال می‌شود.|یوازې نوې سپارښتنې.|New orders only."
                    )}
                  </NoteBanner>
                </div>
              </Panel>

              <Panel title={t(T.history)}>
                {seller.history.length ? (
                  <div className="flex flex-col gap-2">
                    {seller.history.map((entry, idx) => (
                      <NoteBanner key={idx} tone="soft">
                        {entry}
                      </NoteBanner>
                    ))}
                  </div>
                ) : (
                  <KeyValuePair label="V3" value={seller.date} />
                )}
              </Panel>
            </>
          }
        />
      </div>

      <Modal
        open={modalMode === "edit"}
        title={t(T.sla)}
        closeLabel={t(T.back)}
        onClose={() => setModalMode(null)}
      >
        <TitleLines title={t(seller.name)} />
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const bps = Number(fd.get("bps"));
            const deadline = Number(fd.get("deadline"));
            const minEta = Number(fd.get("min"));
            const maxEta = Number(fd.get("max"));
            const timeout = Number(fd.get("timeout"));
            const date = String(fd.get("date") || DEMO_TODAY);
            const why = String(fd.get("why") || "");

            if (maxEta < minEta) {
              setError(
                t("بازهٔ ساعت نامعتبر است.|ناسم وخت|Invalid ETA range")
              );
              return;
            }

            const summary = `${t(seller.name)} · ${seller.bps} → ${bps} bps · ${deadline} h · ETA ${minEta}–${maxEta} h · ${timeout} min · ${date} · ${why}`;
            proposeApproval(T.sla, summary, {
              kind: "sla",
              sellerIndex,
              expectedVersion: seller.version,
              bps,
              deadline,
              minEta,
              maxEta,
              timeout,
              date,
              summary,
            });
            setModalMode(null);
            router.push("/approvals");
          }}
        >
          <TwoColumnGrid>
            <Field label="bps">
              <TextInput
                name="bps"
                type="number"
                defaultValue={seller.bps}
                min={0}
                max={10000}
                required
              />
            </Field>
            <Field label={`${t(T.returnWindow)} (h)`}>
              <TextInput
                name="deadline"
                type="number"
                defaultValue={seller.deadline}
                min={1}
                max={999999}
                required
              />
            </Field>
            <Field label={t("حداقل ساعت|لږ ساعتونه|Min hours")}>
              <TextInput
                name="min"
                type="number"
                defaultValue={seller.minEta}
                min={1}
                max={999999}
                required
              />
            </Field>
            <Field label={t("حداکثر ساعت|ډېر ساعتونه|Max hours")}>
              <TextInput
                name="max"
                type="number"
                defaultValue={seller.maxEta}
                min={1}
                max={999999}
                required
              />
            </Field>
          </TwoColumnGrid>
          <Field label={`${t(T.acceptWithin)} (min)`}>
            <TextInput
              name="timeout"
              type="number"
              defaultValue={seller.timeout}
              min={1}
              max={999999}
              required
            />
          </Field>
          <Field label={t(T.effectiveDate)}>
            <TextInput
              name="date"
              type="date"
              defaultValue={DEMO_TODAY}
              min={DEMO_TODAY}
              required
            />
          </Field>
          <Field label={t(T.reason)}>
            <TextInput name="why" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <FormError message={error} />
          <Button type="submit" variant="primary">
            {t(T.sendReview)}
          </Button>
        </form>
      </Modal>

      <Modal
        open={modalMode === "suspend"}
        title={t(T.suspend)}
        closeLabel={t(T.back)}
        onClose={() => setModalMode(null)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            suspendSeller(
              sellerIndex,
              Number(fd.get("status")) as 0 | 1,
              String(fd.get("reason") || "")
            );
            setModalMode(null);
          }}
        >
          <Field label={t(T.status)}>
            <SelectInput name="status" defaultValue="0">
              <option value="0">{t(T.suspend)}</option>
              <option value="1">{t(T.closed)}</option>
            </SelectInput>
          </Field>
          <Field label={t(T.reason)}>
            <TextInput name="reason" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <Button type="submit" variant="primary">
            {t(T.confirm)}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
