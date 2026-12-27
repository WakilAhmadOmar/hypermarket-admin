"use client";

import React, { useActionState, useState } from "react";
import { Eye, EyeOff, Globe } from "lucide-react";
import { loginAction, type LoginActionState } from "@/lib/auth/actions";
import { LOCALE_META } from "@/lib/i18n/types";
import { T } from "@/lib/i18n/translations";
import { useAdmin } from "@/lib/store/admin-store";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { GlobalModals } from "@/components/layout/GlobalModals";
import { Button } from "@/components/ui/Button";
import { Field, FormError, TextInput } from "@/components/ui/FormControls";
import { Panel } from "@/components/ui/Panel";
import { NoteBanner } from "@/components/ui/StatusTag";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const { t, setGlobalModal, lang } = useAdmin();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [dismissedState, setDismissedState] =
    useState<LoginActionState>(null);
  const [state, formAction, isPending] = useActionState<
    LoginActionState,
    FormData
  >(loginAction, null);

  const isActiveState = state !== dismissedState;
  const isMfaStep = isActiveState && state?.step === "mfa";
  const mfaEmail = isMfaStep ? state.email : email.trim();
  const errorKey = isActiveState ? (state?.error ?? null) : null;

  const errorMessage =
    errorKey === "invalidCredentials"
      ? t(T.invalidCredentials)
      : errorKey === "invalidMfaCode"
        ? t(T.invalidMfaCode)
        : errorKey === "loginError"
          ? t(T.loginError)
          : null;

  return (
    <>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex max-w-[470px] flex-col items-stretch gap-4 px-5 py-[10vh]"
      >
        <div className="mx-auto">
          <BrandLogo />
        </div>

        <Panel title={t(T.login)}>
          {isMfaStep ? (
            <form className="flex flex-col gap-3" action={formAction}>
              <input type="hidden" name="step" value="mfa" />
              <input type="hidden" name="email" value={mfaEmail} />
              <input type="hidden" name="callbackUrl" value={callbackUrl} />

              <NoteBanner tone="soft">
                <span>{t(T.mfaPrompt)} </span>
                <strong dir="ltr" className="font-[700]">
                  {mfaEmail}
                </strong>
              </NoteBanner>

              <Field label={t(T.mfa)}>
                <TextInput
                  id="login-mfa-code"
                  name="code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  enterKeyHint="done"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  aria-invalid={errorKey ? true : undefined}
                  className="tracking-widest user-invalid:border-red"
                  autoFocus
                  required
                />
              </Field>

              <FormError message={errorMessage} />

              <div className="flex items-center gap-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={isPending}
                  className="flex-1 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {t(T.verifyCode)}
                </Button>
                <Button
                  type="button"
                  variant="clear"
                  disabled={isPending}
                  onClick={() => {
                    setDismissedState(state);
                    setCode("");
                  }}
                >
                  {t(T.back)}
                </Button>
              </div>
            </form>
          ) : (
            <form className="flex flex-col gap-3" action={formAction}>
              <input type="hidden" name="step" value="credentials" />
              <input type="hidden" name="callbackUrl" value={callbackUrl} />
              <Field label={t(T.email)}>
                <TextInput
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={errorKey ? true : undefined}
                  className="user-invalid:border-red"
                  required
                />
              </Field>

              <Field label={t(T.password)}>
                <div className="relative flex items-center">
                  <TextInput
                    id="login-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    enterKeyHint="done"
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-invalid={errorKey ? true : undefined}
                    className="pe-11 user-invalid:border-red"
                    required
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? t(T.hidePassword) : t(T.showPassword)
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute end-1.5 inline-grid h-9 w-9 place-items-center rounded-[7px] text-muted hover:bg-black/5 hover:text-ink"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </Field>

              <FormError message={errorMessage} />

              <Button
                type="submit"
                variant="primary"
                disabled={isPending}
                className="disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {t(T.login)}
              </Button>
            </form>
          )}
        </Panel>

        <div className="flex items-center justify-end">
          <Button
            variant="clear"
            onClick={() => setGlobalModal({ type: "language" })}
          >
            <Globe size={18} />
            <span>{LOCALE_META[lang].shortLabel}</span>
          </Button>
        </div>
      </main>
      <GlobalModals />
    </>
  );
}
