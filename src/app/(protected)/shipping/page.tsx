"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdmin } from "@/lib/store/admin-store";
import { DEMO_TODAY, type ShippingRule } from "@/lib/data/seed";
import { formatAFN, formatUsdFromAFN } from "@/lib/i18n/format";
import {
  FUNDING_SOURCES,
  SHIPPING_SCOPES,
  T,
  TEAM_FLEET_TYPES,
} from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import {
  PageHeader,
  Panel,
  SplitLayout,
} from "@/components/ui/Panel";
import {
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  CheckboxField,
  Field,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function ShippingPage() {
  const router = useRouter();
  const { lang, t, state, proposeShippingRule } = useAdmin();
  const rule = state.shippingRule;

  const renderShippingInfo = (r: ShippingRule, idx?: number) => (
    <div key={idx} className={idx !== undefined ? "border-t border-line pt-3 mt-3" : ""}>
      <KeyValuePair
        label={t(T.threshold)}
        value={
          <>
            <bdi dir="ltr">{formatAFN(r.amount, lang)}</bdi>{" "}
            <small className="text-[12px] font-[470] text-muted">
              <bdi dir="ltr">{formatUsdFromAFN(r.amount)}</bdi>
            </small>
          </>
        }
      />
      <KeyValuePair
        label={t(T.scope)}
        value={t(SHIPPING_SCOPES[r.scope])}
      />
      <KeyValuePair
        label={t(T.delivery)}
        value={t(TEAM_FLEET_TYPES[r.fleet])}
      />
      <KeyValuePair
        label={t(T.funding)}
        value={t(FUNDING_SOURCES[r.source])}
      />
      <KeyValuePair
        label={t(T.effectiveDate)}
        value={<bdi dir="ltr">{r.date || "—"}</bdi>}
      />
      <div className="mt-2">
        <StatusTag tone={r.on ? "green" : "gray"}>
          {t(r.on ? T.active : T.disabled)}
        </StatusTag>
      </div>
    </div>
  );

  return (
    <div>
      <PageHeader
        title={t(T.shipping)}
        action={
          <Link
            href="/approvals"
            className="text-[13px] font-[650] text-green hover:underline px-1.5 py-1"
          >
            {t(T.approvals)}
          </Link>
        }
      />

      <SplitLayout
        left={
          <Panel title={t("نسخهٔ جدید|نوې نسخه|New version")}>
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const proposal: ShippingRule = {
                  on: !!fd.get("enabled"),
                  amount: Number(fd.get("amount")),
                  scope: Number(fd.get("scope")),
                  fleet: Number(fd.get("fleet")),
                  source: Number(fd.get("source")),
                  date: String(fd.get("date") || DEMO_TODAY),
                  version: rule.version + 1,
                };
                proposeShippingRule(proposal, String(fd.get("r") || ""));
                router.push("/approvals");
              }}
            >
              <CheckboxField
                name="enabled"
                label={t(T.active)}
                defaultChecked={rule.on}
              />
              <Field label={t(T.threshold)}>
                <TextInput
                  name="amount"
                  type="number"
                  defaultValue={rule.amount}
                  min={0}
                  max={999999}
                  step={0.01}
                  required
                />
              </Field>
              <Field label={t(T.scope)}>
                <SelectInput name="scope" defaultValue={String(rule.scope)}>
                  {SHIPPING_SCOPES.map((s, i) => (
                    <option key={i} value={i}>
                      {t(s)}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label={t(T.couriers)}>
                <SelectInput name="fleet" defaultValue={String(rule.fleet)}>
                  {TEAM_FLEET_TYPES.map((s, i) => (
                    <option key={i} value={i}>
                      {t(s)}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label={t(T.funding)}>
                <SelectInput name="source" defaultValue={String(rule.source)}>
                  {FUNDING_SOURCES.map((s, i) => (
                    <option key={i} value={i}>
                      {t(s)}
                    </option>
                  ))}
                </SelectInput>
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
                <TextInput name="r" required />
              </Field>
              <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
              <Button type="submit" variant="primary">
                {t(T.sendReview)}
              </Button>
            </form>
          </Panel>
        }
        right={
          <>
            <Panel title={`V${rule.version}`}>{renderShippingInfo(rule)}</Panel>

            <Panel title={t(T.history)}>
              <NoteBanner tone="soft">
                {t(
                  "مبلغ خالص پس از تخفیف و پیش از ارسال ملاک است. کمبود کالا معافیت را از بین نمی‌برد.|د تخفیف وروسته بیه. کمښت وړیا لېږد نه بدلوي.|Net goods after discounts. Stockouts preserve the waiver."
                )}
              </NoteBanner>
              {state.shippingRulesHistory.map((item, idx) =>
                renderShippingInfo(item, idx)
              )}
              <div className="mt-2">
                <KeyValuePair
                  label="V2 · 2026-09-01"
                  value={<bdi dir="ltr">{formatAFN(3500, lang)}</bdi>}
                />
              </div>
            </Panel>
          </>
        }
      />
    </div>
  );
}
