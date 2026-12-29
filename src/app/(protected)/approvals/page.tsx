"use client";

import React, { useState } from "react";
import { LockKeyhole, ShieldCheck, Users } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel } from "@/components/ui/Panel";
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
  TextInput,
} from "@/components/ui/FormControls";

export default function ApprovalsPage() {
  const { t, state, setGlobalModal, decideApproval } = useAdmin();
  const [decisionModal, setDecisionModal] = useState<{
    index: number;
    approve: boolean;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedItem =
    decisionModal !== null ? state.approvals[decisionModal.index] : null;

  return (
    <div>
      <PageHeader
        title={t(T.approvals)}
        subtitle={`${t(T.user)} · ${state.actor}`}
        action={
          <Button onClick={() => setGlobalModal({ type: "switchActor" })}>
            <Users size={18} />
            <span>{t(T.switchOperator)}</span>
          </Button>
        }
      />

      <NoteBanner tone="blue" icon={<ShieldCheck size={18} />}>
        {t(T.noSelfApprove)}
      </NoteBanner>

      <div className="my-[18px] flex flex-col gap-4">
        {state.approvals.length > 0 ? (
          state.approvals.map((item, idx) => {
          const isSelf = item.by === state.actor;
          const statusTone =
            item.done === T.reject
              ? "red"
              : item.done
              ? "green"
              : "amber";

          return (
            <Panel
              key={item.no}
              title={t(item.label)}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <bdi dir="ltr">REQ-{100 + item.no}</bdi>
                  <StatusTag tone={statusTone}>
                    {t(item.done || T.pending)}
                  </StatusTag>
                </div>
              }
            >
              <p className="mb-2 text-[14px] text-muted">{t(item.summary)}</p>
              <KeyValuePair label={t(T.maker)} value={item.by} />
              {item.done ? (
                <KeyValuePair label={t(T.checker)} value={item.who} />
              ) : isSelf ? (
                <div className="mt-2">
                  <StatusTag tone="amber" icon={<LockKeyhole size={14} />}>
                    {t(T.noSelfApprove)}
                  </StatusTag>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant="primary"
                    onClick={() => {
                      setError(null);
                      setDecisionModal({ index: idx, approve: true });
                    }}
                  >
                    <ShieldCheck size={18} />
                    <span>{t(T.approve)}</span>
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setError(null);
                      setDecisionModal({ index: idx, approve: false });
                    }}
                  >
                    {t(T.reject)}
                  </Button>
                </div>
              )}
            </Panel>
          );
          })
        ) : (
          <Panel>
            <EmptyState message={t(T.noResults)} />
          </Panel>
        )}
      </div>

      <Modal
        open={decisionModal !== null && selectedItem !== null}
        title={selectedItem ? t(selectedItem.label) : ""}
        closeLabel={t(T.back)}
        onClose={() => setDecisionModal(null)}
      >
        {selectedItem && decisionModal ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const err = decideApproval(
                decisionModal.index,
                decisionModal.approve,
                String(fd.get("reason") || "")
              );
              if (err) {
                setError(t(err));
                return;
              }
              setDecisionModal(null);
            }}
          >
            <NoteBanner tone="soft">{t(selectedItem.summary)}</NoteBanner>
            <Field label={t(T.reason)}>
              <TextInput name="reason" required />
            </Field>
            <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
            <FormError message={error} />
            <Button type="submit" variant="primary">
              {t(decisionModal.approve ? T.approve : T.reject)}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
