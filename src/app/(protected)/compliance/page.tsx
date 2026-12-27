"use client";

import React, { useState } from "react";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel, TitleLines } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { NoteBanner, StatusTag } from "@/components/ui/StatusTag";
import {
  CheckboxField,
  Field,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function CompliancePage() {
  const { t, state, reviewCompliance } = useAdmin();
  const [idx, setIdx] = useState<number | null>(null);

  const selected = idx !== null ? state.checks[idx] : null;

  return (
    <div>
      <PageHeader title={t(T.compliance)} />

      <Panel title="AML · UN · OFAC">
        <ResponsiveTable
          caption="AML · UN · OFAC"
          headers={[t(T.fullName), t("نوع|ډول|Type"), t(T.status), ""]}
          emptyMessage={t(T.noResults)}
          rows={state.checks.map((x, i) => [
            t(x.name),
            t(x.kind),
            <StatusTag key="st" tone={x.flag ? "red" : "green"}>
              {t(x.flag ? T.blocked : T.passed)}
            </StatusTag>,
            <Button key="btn" size="sm" onClick={() => setIdx(i)}>
              {t(T.review)}
            </Button>,
          ])}
        />
        <div className="mt-3">
          <NoteBanner tone="amber">
            {t(
              "تطابق احتمالی، ثبت و تراکنش را تا بررسی مسئول تطبیق متوقف می‌کند.|تر کتنې معاملې بندې دي.|Potential matches block onboarding and transactions pending compliance review."
            )}
          </NoteBanner>
        </div>
      </Panel>

      <Modal
        open={idx !== null && selected !== null}
        title={t(T.compliance)}
        closeLabel={t(T.back)}
        onClose={() => setIdx(null)}
      >
        {selected && idx !== null ? (
          <>
            <TitleLines
              title={t(selected.name)}
              sub={`AML-${idx + 31} · ${t(selected.kind)}`}
            />
            <form
              key={idx}
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                reviewCompliance(
                  idx,
                  Number(fd.get("flag")) === 1,
                  String(fd.get("r") || "")
                );
                setIdx(null);
              }}
            >
              <Field label={t(T.status)}>
                <SelectInput name="flag" defaultValue={selected.flag ? "1" : "0"}>
                  <option value="0">{t(T.passed)}</option>
                  <option value="1">{t(T.blocked)}</option>
                </SelectInput>
              </Field>
              <Field label={t(T.reason)}>
                <TextInput name="r" required />
              </Field>
              <CheckboxField
                name="checked"
                required
                label={t(
                  "بررسی مسئول تطبیق|د مسؤول تایید|Compliance officer review"
                )}
              />
              <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
              <Button type="submit" variant="primary">
                {t(T.save)}
              </Button>
            </form>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
