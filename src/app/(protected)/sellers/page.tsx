"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAdmin } from "@/lib/store/admin-store";
import { DEMO_TODAY } from "@/lib/data/seed";
import { APPLICANT_NAME, T } from "@/lib/i18n/translations";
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
  CheckboxField,
  Field,
  FormError,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function SellersPage() {
  const router = useRouter();
  const { t, state, selectSeller, reviewApplication } = useAdmin();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasComplianceFlag = state.checks.some((c) => c.flag);

  return (
    <div>
      <PageHeader title={t(T.sellers)} />

      <Panel title={t(T.sellerApp)}>
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <TitleLines title={t(APPLICANT_NAME)} sub="HR-2661 · Herat" />
          <div className="flex flex-wrap items-center gap-2">
            <StatusTag
              tone={
                state.applicationState === T.passed
                  ? "green"
                  : state.applicationState === T.reject
                  ? "red"
                  : "amber"
              }
            >
              {t(state.applicationState)}
            </StatusTag>
            <Button
              variant="primary"
              onClick={() => {
                setError(null);
                setOpen(true);
              }}
            >
              {t(T.review)}
            </Button>
          </div>
        </div>
      </Panel>

      <div className="my-[18px]">
        <Panel title={t(T.sellers)}>
          <ResponsiveTable
            caption={t(T.sellers)}
            headers={[
              t(T.seller),
              t(T.contract),
              t(T.commission),
              t(T.status),
              "",
            ]}
            emptyMessage={t(T.noResults)}
            rows={state.sellers.map((s, i) => [
              t(s.name),
              "V3 · AFN",
              <bdi key="bps" dir="ltr">
                {s.bps} bps
              </bdi>,
              <StatusTag
                key="st"
                tone={s.status === T.active ? "green" : "red"}
              >
                {t(s.status)}
              </StatusTag>,
              <Button
                key="btn"
                size="sm"
                onClick={() => {
                  selectSeller(i);
                  router.push("/sla");
                }}
              >
                {t(T.detail)}
              </Button>,
            ])}
          />
        </Panel>
      </div>

      <Modal
        open={open}
        title={t(T.sellerApp)}
        closeLabel={t(T.back)}
        onClose={() => setOpen(false)}
      >
        <TitleLines title={t(APPLICANT_NAME)} sub="HR-2661 · TIN 9300231" />
        <KeyValuePair label={t(T.address)} value={t(T.addressHerat)} />
        <KeyValuePair
          label={t("مدیر|مدیر|Executive")}
          value="سعید نوری"
        />
        <KeyValuePair
          label={t("مالک|مالک|Owner")}
          value="حمید صادقی · 60%"
        />
        <KeyValuePair label={t(T.payees)} value="احمد صمدی" />
        <KeyValuePair label={t(T.evidence)} value="LIC-17 · TIN-31 · ID-81" />

        {hasComplianceFlag ? (
          <>
            <NoteBanner tone="red">
              {t(
                "تا رفع تطابق مشکوک، تأیید مسدود است.|تر کتنې پورې بند دی.|Blocked until cleared by Compliance."
              )}
            </NoteBanner>
            <Link
              href="/compliance"
              className="text-[13px] font-[650] text-green hover:underline"
              onClick={() => setOpen(false)}
            >
              {t(T.compliance)}
            </Link>
          </>
        ) : null}

        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const err = reviewApplication({
              decision: Number(fd.get("decision")) as 0 | 1 | 2,
              valid: !!fd.get("valid"),
              startDate: String(fd.get("start") || DEMO_TODAY),
              reason: String(fd.get("reason") || ""),
            });
            if (err) {
              setError(t(err));
              return;
            }
            setOpen(false);
          }}
        >
          <Field label={t(T.status)}>
            <SelectInput name="decision" defaultValue="0">
              <option value="0">{t(T.underReview)}</option>
              <option value="1">{t(T.approve)}</option>
              <option value="2">{t(T.reject)}</option>
            </SelectInput>
          </Field>
          <CheckboxField
            name="valid"
            label={t(
              "اسناد هایپرمارکت و مالکیت معتبر است|اسناد تایید شول|License & ownership verified"
            )}
          />
          <Field label={t(T.effectiveDate)}>
            <TextInput
              name="start"
              type="date"
              defaultValue={DEMO_TODAY}
              required
            />
          </Field>
          <Field label={t(T.reason)}>
            <TextInput name="reason" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <FormError message={error} />
          <Button type="submit" variant="primary">
            {t(T.save)}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
