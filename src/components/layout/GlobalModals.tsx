"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { logoutAction } from "@/lib/auth/actions";
import { LOCALE_META, type LangIndex } from "@/lib/i18n/types";
import { SRS_REFS, T } from "@/lib/i18n/translations";
import { Button } from "../ui/Button";
import { Modal, Toast } from "../ui/Modal";
import {
  CheckboxField,
  Field,
  FormError,
  OtpField,
  TextInput,
} from "../ui/FormControls";
import {
  EmptyState,
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "../ui/StatusTag";
import { TitleLines } from "../ui/Panel";
import { getUserDisplay, type SessionUserInfo } from "./AdminShell";

export function GlobalModals({
  sessionUser,
}: {
  sessionUser?: SessionUserInfo | null;
}) {
  const {
    lang,
    setLang,
    t,
    state,
    toastMessage,
    globalModal,
    setGlobalModal,
    switchOperator,
    savePrefs,
    showToast,
  } = useAdmin();
  const router = useRouter();
  const [resetStep, setResetStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);
  const { displayName, displaySub, email, role } = getUserDisplay(sessionUser);

  const handleSignOut = async () => {
    setGlobalModal(null);
    await logoutAction();
  };

  const close = () => {
    setError(null);
    setResetStep(1);
    setGlobalModal(null);
  };

  return (
    <>
      <Toast message={toastMessage} />

      <Modal
        open={globalModal?.type === "language"}
        title={t(T.language)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        {([0, 1, 2] as LangIndex[]).map((idx) => (
          <Button
            key={idx}
            variant={lang === idx ? "soft" : "default"}
            onClick={() => {
              setLang(idx);
              close();
            }}
          >
            {lang === idx ? <Check size={18} /> : null}
            {LOCALE_META[idx].label}
          </Button>
        ))}
      </Modal>

      <Modal
        open={globalModal?.type === "alerts"}
        title={t(T.notifications)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        {state.alerts.length ? (
          state.alerts.map((a, idx) => (
            <NoteBanner key={idx} tone="soft" icon={<Bell size={18} />}>
              {a}
            </NoteBanner>
          ))
        ) : (
          <EmptyState message={t(T.noResults)} />
        )}
        <Button
          variant="link"
          onClick={() => setGlobalModal({ type: "prefs" })}
        >
          {t(T.preferences)}
        </Button>
      </Modal>

      <Modal
        open={globalModal?.type === "prefs"}
        title={t(T.notifications)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            savePrefs([
              !!fd.get("p0"),
              !!fd.get("p1"),
              !!fd.get("p2"),
              !!fd.get("p3"),
            ]);
            close();
          }}
        >
          {[T.email, T.inApp, "SMS", "WhatsApp"].map((label, idx) => (
            <CheckboxField
              key={idx}
              name={`p${idx}`}
              defaultChecked={state.prefs[idx]}
              label={t(label)}
            />
          ))}
          <Button type="submit" variant="primary">
            {t(T.save)}
          </Button>
        </form>
      </Modal>

      <Modal
        open={globalModal?.type === "account"}
        title={t(T.account)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TitleLines title={displayName} sub={displaySub || t(T.sessionVerified)} />
          <StatusTag tone="green">{t(T.active)}</StatusTag>
        </div>
        {email ? <KeyValuePair label={t(T.email)} value={email} /> : null}
        {role ? (
          <KeyValuePair label={t("نقش|رول|Role")} value={role} />
        ) : null}
        <Button onClick={() => setGlobalModal({ type: "prefs" })}>
          <Bell size={18} />
          {t(T.notifications)}
        </Button>
        <Button onClick={() => setGlobalModal({ type: "security" })}>
          <ShieldCheck size={18} />
          {t(T.security)}
        </Button>
        <Button variant="danger" onClick={() => void handleSignOut()}>
          <LogOut size={18} />
          {t(T.logout)}
        </Button>
      </Modal>

      <Modal
        open={globalModal?.type === "switchActor"}
        title={t(T.account)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            switchOperator();
            close();
          }}
        >
          <KeyValuePair label={t(T.user)} value={state.actor} />
          <KeyValuePair
            label={t(T.otherUser)}
            value={state.actor === "ADM-01" ? "ADM-02" : "ADM-01"}
          />
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <Button type="submit" variant="primary">
            {t(T.confirm)}
          </Button>
        </form>
      </Modal>

      <Modal
        open={globalModal?.type === "security"}
        title={t(T.accountSecurity)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        <NoteBanner tone="soft" icon={<ShieldCheck size={18} />}>
          {t(T.sessionVerified)}
        </NoteBanner>
        <Button
          onClick={() => {
            setResetStep(1);
            setGlobalModal({ type: "resetPassword" });
          }}
        >
          {t(T.resetPassword)}
        </Button>
        <Button variant="danger" onClick={() => void handleSignOut()}>
          <LogOut size={18} />
          {t(T.signOutAll)}
        </Button>
      </Modal>

      <Modal
        open={globalModal?.type === "resetPassword"}
        title={t(T.resetPassword)}
        closeLabel={t(T.back)}
        onClose={close}
      >
        {resetStep === 1 ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setResetStep(2);
            }}
          >
            <Field label={t(T.email)}>
              <TextInput name="email" type="email" required />
            </Field>
            <NoteBanner tone="soft">{t(T.noEmailDemo)}</NoteBanner>
            <Button type="submit" variant="primary">
              {t(T.submit)}
            </Button>
          </form>
        ) : (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              showToast(T.saved);
              close();
            }}
          >
            <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
            <Field label={t(T.password)}>
              <TextInput
                name="pass"
                type="password"
                required
                minLength={6}
              />
            </Field>
            <FormError message={error} />
            <Button type="submit" variant="primary">
              {t(T.save)}
            </Button>
          </form>
        )}
      </Modal>

      <Modal
        open={globalModal?.type === "guide"}
        title="SRS · v1.5"
        closeLabel={t(T.back)}
        onClose={close}
      >
        {globalModal?.type === "guide" ? (
          <>
            <TitleLines
              title={t("بندهای مرتبط|اړوند مادې|Related requirements")}
              sub={
                <bdi dir="ltr">
                  {SRS_REFS[globalModal.routeKey] || "`9.2 · `14 · `15"}
                </bdi>
              }
            />
            <NoteBanner tone="blue">
              {t(
                "داده‌ها آزمایشی‌اند و با بارگذاری دوباره پاک می‌شوند. از معلومات و اسناد واقعی استفاده نکنید.|دا ازمایښتي معلومات دي. په بیا پرانیستلو پاکېږي. اصلي اسناد مه کاروئ.|Sample data resets on reload. Use fictitious details and files only."
              )}
            </NoteBanner>
            {[
              [T.approvals, "/approvals"],
              [T.shipping, "/shipping"],
              [T.gates, "/gates"],
              [T.audit, "/audit"],
            ].map(([label, href]) => (
              <Button
                key={href}
                onClick={() => {
                  close();
                  router.push(href);
                }}
              >
                {t(label)}
              </Button>
            ))}
          </>
        ) : null}
      </Modal>
    </>
  );
}
