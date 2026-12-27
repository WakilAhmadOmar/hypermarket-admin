"use client";

import React, { useState } from "react";
import { Printer } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatAFN } from "@/lib/i18n/format";
import { SHOP_NAMES, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import {
  PageHeader,
  Panel,
  SplitLayout,
} from "@/components/ui/Panel";
import { KeyValuePair, StatusTag } from "@/components/ui/StatusTag";
import {
  CheckboxField,
  Field,
  FileField,
  FormError,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function CashPage() {
  const { lang, t, state, submitCashPayout, submitVaultCount } = useAdmin();
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <PageHeader
        title={t(T.cashOut)}
        subtitle="STL-48 · R-000781"
        action={
          <Button onClick={() => window.print()}>
            <Printer size={18} />
            <span>{t(T.print)}</span>
          </Button>
        }
      />

      <SplitLayout
        left={
          <Panel title="R-000781">
            <KeyValuePair label={t(T.seller)} value={t(SHOP_NAMES[0])} />
            <KeyValuePair
              label={t(T.netPayable)}
              value={<bdi dir="ltr">{formatAFN(294630, lang)}</bdi>}
            />
            <KeyValuePair
              label={t(T.approvals)}
              value="ADM-02 ✓ · ADM-01 ✓"
            />

            {state.cashHanded ? (
              <div className="mt-3">
                <StatusTag tone="green">{t(T.paid)}</StatusTag>
              </div>
            ) : (
              <form
                className="mt-3 flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const err = submitCashPayout(String(fd.get("second") || ""));
                  if (err) {
                    setError(t(err));
                    return;
                  }
                  setError(null);
                }}
              >
                <Field label={t(T.payees)}>
                  <SelectInput name="person" defaultValue="0">
                    <option value="0">احمد صمدی · ID-4012</option>
                  </SelectInput>
                </Field>
                <Field label={t("مسئول دوم|دوهم مسؤول|Second custodian")}>
                  <TextInput
                    name="second"
                    defaultValue="CASH-09"
                    required
                  />
                </Field>
                <CheckboxField
                  name="both"
                  required
                  label={t(
                    "حضور هر دو مسئول و بررسی تذکره|د دواړو تایید|Two custodians present, ID verified"
                  )}
                />
                <Field label="OTP · 482016">
                  <TextInput
                    name="code"
                    type="text"
                    inputMode="numeric"
                    pattern="482016"
                    required
                  />
                </Field>
                <FileField
                  label={t(
                    "رسید امضاشده R-000781|لاسلیک شوی رسید|Signed receipt R-000781"
                  )}
                />
                <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
                <FormError message={error} />
                <Button type="submit" variant="primary">
                  {t(T.confirm)}
                </Button>
              </form>
            )}
          </Panel>
        }
        right={
          <>
            <Panel title={t("سقف پرداخت|د تادیې حد|Payout ceilings")}>
              <KeyValuePair
                label={t("تراکنش|راکړه ورکړه|Per payout")}
                value={<bdi dir="ltr">{formatAFN(300000, lang)}</bdi>}
              />
              <KeyValuePair
                label={t(T.daily)}
                value={<bdi dir="ltr">{formatAFN(500000, lang)}</bdi>}
              />
              <KeyValuePair
                label="LG-6"
                value={t(state.gates[5]?.enabled ? T.active : T.disabled)}
              />
              <KeyValuePair
                label={t(T.cashVault)}
                value={<bdi dir="ltr">{formatAFN(state.funds, lang)}</bdi>}
              />
            </Panel>

            <Panel title={t("شمارش روزانه|ورځنی شمېر|Daily count")}>
              <form
                className="flex flex-col gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  submitVaultCount(Number(fd.get("amount")));
                }}
              >
                <Field label="AFN">
                  <TextInput
                    name="amount"
                    type="number"
                    defaultValue={state.funds}
                    min={0}
                    max={9999999}
                    step={0.01}
                    required
                  />
                </Field>
                <Button type="submit" variant="primary">
                  {t(T.match)}
                </Button>
              </form>

              {state.vaultCount !== null ? (
                <div className="mt-3">
                  <KeyValuePair
                    label={t(T.variance)}
                    value={
                      <bdi dir="ltr">
                        {formatAFN(state.vaultCount - state.funds, lang)}
                      </bdi>
                    }
                  />
                </div>
              ) : null}
            </Panel>
          </>
        }
      />
    </div>
  );
}
