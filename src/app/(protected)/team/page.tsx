"use client";

import React, { useState } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { ROLE_OPTIONS, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { NoteBanner, StatusTag } from "@/components/ui/StatusTag";
import {
  Field,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function TeamPage() {
  const { t, state, inviteStaff } = useAdmin();
  const [open, setOpen] = useState(false);

  return (
    <div>
      <PageHeader
        title={t(T.team)}
        action={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <UserPlus size={18} />
            <span>{t(T.add)}</span>
          </Button>
        }
      />

      <Panel>
        <ResponsiveTable
          caption={t(T.team)}
          headers={[
            t(T.user),
            t("نقش|رول|Role"),
            "MFA",
            t(T.status),
          ]}
          emptyMessage={t(T.noResults)}
          rows={state.employees.map((x) => [
            x.name,
            x.role,
            <StatusTag key="mfa" tone={x.approved ? "green" : "amber"}>
              {t(x.approved ? T.passed : T.pending)}
            </StatusTag>,
            <StatusTag key="st" tone={x.approved ? "green" : "gray"}>
              {t(x.approved ? T.active : T.pending)}
            </StatusTag>,
          ])}
        />
        <div className="mt-3">
          <NoteBanner tone="soft" icon={<ShieldCheck size={18} />}>
            {t(
              "تأیید دومرحله‌ای برای مدیریت و امور مالی اجباری است.|د مدیریت او مالي چارو دوه پړاوه تایید لازمي دی.|MFA is mandatory for administrators and finance operators."
            )}
          </NoteBanner>
        </div>
      </Panel>

      <Modal
        open={open}
        title={t(T.team)}
        closeLabel={t(T.back)}
        onClose={() => setOpen(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            inviteStaff(
              String(fd.get("mail") || ""),
              ROLE_OPTIONS[Number(fd.get("role"))] || "Finance"
            );
            setOpen(false);
          }}
        >
          <Field label={t(T.email)}>
            <TextInput name="mail" type="email" required />
          </Field>
          <Field label={t("نقش|رول|Role")}>
            <SelectInput name="role" defaultValue="0">
              {ROLE_OPTIONS.map((r, i) => (
                <option key={r} value={i}>
                  {r}
                </option>
              ))}
            </SelectInput>
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <Button type="submit" variant="primary">
            {t(T.submit)}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
