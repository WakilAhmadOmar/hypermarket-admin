"use client";

import React, { useState } from "react";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import {
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  CheckboxField,
  Field,
  FileField,
  FormError,
  OtpField,
  TextInput,
} from "@/components/ui/FormControls";

export default function GatesPage() {
  const { t, state, showToast, toggleGate } = useAdmin();
  const [gateIdx, setGateIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = gateIdx !== null ? state.gates[gateIdx] : null;

  return (
    <div>
      <PageHeader title={t(T.gates)} />

      <Panel>
        <ResponsiveTable
          caption={t(T.gates)}
          headers={[
            "ID",
            t(T.detail),
            t("کانال|چینل|Channel"),
            t(T.status),
            "",
          ]}
          emptyMessage={t(T.noResults)}
          rows={state.gates.map((g, i) => [
            g.id,
            t(g.label),
            g.channel,
            <StatusTag key="st" tone={g.enabled ? "green" : "amber"}>
              {t(g.enabled ? T.passed : T.disabled)}
            </StatusTag>,
            <Button
              key="btn"
              size="sm"
              onClick={() => {
                if (state.actor !== "ADM-01") {
                  showToast(T.blocked);
                  return;
                }
                setError(null);
                setGateIdx(i);
              }}
            >
              {t(T.review)}
            </Button>,
          ])}
        />
        <div className="mt-3">
          <NoteBanner tone="soft">
            {t(
              "فعال‌سازی نیاز به سند امضاشده و تأیید مدیر ارشد دارد.|لاسلیک شوی سند پکار دی.|Signed evidence and Super Admin approval required."
            )}
          </NoteBanner>
        </div>
      </Panel>

      <Modal
        open={gateIdx !== null && selected !== null}
        title={selected?.id || ""}
        closeLabel={t(T.back)}
        onClose={() => setGateIdx(null)}
      >
        {selected && gateIdx !== null ? (
          <>
            <KeyValuePair label={t(T.detail)} value={t(selected.label)} />
            <form
              key={gateIdx}
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const err = toggleGate(
                  gateIdx,
                  !!fd.get("enabled"),
                  String(fd.get("reason") || "")
                );
                if (err) {
                  setError(t(err));
                  return;
                }
                setGateIdx(null);
              }}
            >
              <CheckboxField
                name="enabled"
                label={t(T.active)}
                defaultChecked={selected.enabled}
              />
              <FileField label={t(T.evidence)} />
              <Field label={t(T.reason)}>
                <TextInput name="reason" required />
              </Field>
              <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
              <FormError message={error} />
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
