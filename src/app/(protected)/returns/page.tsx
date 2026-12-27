"use client";

import React, { useState } from "react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatNum } from "@/lib/i18n/format";
import { GOOD_TITLES } from "@/lib/data/seed";
import { FLEET_NAMES, T } from "@/lib/i18n/translations";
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

export default function ReturnsPage() {
  const { lang, t, state, resolveClaim } = useAdmin();
  const [claimIdx, setClaimIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedClaim = claimIdx !== null ? state.claims[claimIdx] : null;

  return (
    <div>
      <PageHeader title={t(T.returns)} />

      <Panel title={t(T.returns)}>
        <ResponsiveTable
          caption={t(T.returns)}
          headers={[
            "ID",
            t(T.detail),
            t(T.returnWindow),
            t(T.payment),
            t(T.status),
            "",
          ]}
          emptyMessage={t(T.noResults)}
          rows={state.claims.map((c, i) => {
            const expired = c.hours > c.limit;
            const statusText = c.resolution || (expired ? T.blocked : T.pending);
            return [
              c.no,
              t(c.kind),
              <bdi key="h" dir="ltr">
                {c.hours} / {c.limit} h
              </bdi>,
              c.method,
              <StatusTag
                key="st"
                tone={expired && !c.resolution ? "red" : "amber"}
              >
                {t(statusText)}
              </StatusTag>,
              c.resolution ? (
                ""
              ) : (
                <Button
                  key="btn"
                  size="sm"
                  onClick={() => {
                    setError(null);
                    setClaimIdx(i);
                  }}
                >
                  {t(T.review)}
                </Button>
              ),
            ];
          })}
        />

        <div className="mt-3">
          <NoteBanner tone="soft">
            {t(
              "خسارت پیک با جبران فوری و مسئولیت تیم مربوطه بررسی می‌شود.|د پیک زیان سمدستي ارزول کېږي.|Courier damage receives expedited compensation billed to the responsible fleet."
            )}
          </NoteBanner>
        </div>
      </Panel>

      <Modal
        open={claimIdx !== null && selectedClaim !== null}
        title={t(T.returns)}
        closeLabel={t(T.back)}
        onClose={() => setClaimIdx(null)}
      >
        {selectedClaim && claimIdx !== null ? (
          <>
            <TitleLines title={selectedClaim.no} sub={selectedClaim.method} />
            <KeyValuePair
              label={t(T.returnWindow)}
              value={
                <bdi dir="ltr">
                  {selectedClaim.hours} / {selectedClaim.limit} h
                </bdi>
              }
            />
            <KeyValuePair label={t(T.product)} value={t(GOOD_TITLES[1])} />
            <KeyValuePair label={t(T.qty)} value={formatNum(1, lang)} />
            {claimIdx === 2 ? (
              <KeyValuePair
                label={t("مسئول|مسؤول|Liability")}
                value={t(FLEET_NAMES[1])}
              />
            ) : null}

            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const err = resolveClaim(
                  claimIdx,
                  Number(fd.get("s")) as 0 | 1 | 2,
                  !!fd.get("override"),
                  String(fd.get("r") || "")
                );
                if (err) {
                  setError(t(err));
                  return;
                }
                setClaimIdx(null);
              }}
            >
              {selectedClaim.hours > selectedClaim.limit ? (
                <CheckboxField
                  name="override"
                  label={t(
                    "استثنای مهلت با دلیل|استثنا|Override expired window"
                  )}
                />
              ) : null}
              <Field label={t(T.status)}>
                <SelectInput name="s" defaultValue="0">
                  <option value="0">{t(T.refund)}</option>
                  <option value="1">{t(T.replace)}</option>
                  <option value="2">{t(T.reject)}</option>
                </SelectInput>
              </Field>
              <Field label={t(T.reason)}>
                <TextInput name="r" required />
              </Field>
              <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
              <FormError message={error} />
              <Button type="submit" variant="primary">
                {t(T.confirm)}
              </Button>
            </form>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
