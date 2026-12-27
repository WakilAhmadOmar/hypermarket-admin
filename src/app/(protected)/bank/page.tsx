"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatAFN, formatUSDFromCents } from "@/lib/i18n/format";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  PageHeader,
  Panel,
  TwoColumnGrid,
} from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import {
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  Field,
  FileField,
  FormError,
  OtpField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function BankPage() {
  const router = useRouter();
  const {
    lang,
    t,
    state,
    matchBankFeed,
    resolveVarianceTicket,
    importBankFile,
  } = useAdmin();

  const [modal, setModal] = useState<
    | null
    | { type: "import" }
    | { type: "match" }
    | { type: "ticket" }
    | { type: "feed"; index: number }
  >(null);
  const [error, setError] = useState<string | null>(null);

  const selectedFeed =
    modal?.type === "feed" ? state.feeds[modal.index] : null;

  return (
    <div>
      <PageHeader
        title={t(T.bankFeed)}
        action={
          <Button
            onClick={() => {
              setError(null);
              setModal({ type: "import" });
            }}
          >
            <Upload size={18} />
            <span>MT940 / ISO 20022</span>
          </Button>
        }
      />

      <Panel title={`USD · ${t(T.bank)}`}>
        <ResponsiveTable
          caption={`USD · ${t(T.bank)}`}
          headers={[
            t("مرجع|کوډ|Reference"),
            t("انتظار|تمه|Expected"),
            t("وصول|ترلاسه|Received"),
            t(T.status),
            "",
          ]}
          emptyMessage={t(T.noResults)}
          rows={state.feeds.map((f, idx) => [
            f.ref,
            <bdi key="exp" dir="ltr">
              {formatUSDFromCents(f.expected)}
            </bdi>,
            <bdi key="rec" dir="ltr">
              {f.currency === "USD"
                ? formatUSDFromCents(f.received)
                : formatAFN(f.received / 100, lang)}
            </bdi>,
            <StatusTag
              key="st"
              tone={f.status === T.passed ? "green" : "amber"}
            >
              {t(f.status)}
            </StatusTag>,
            idx === 0 && f.status === T.pending ? (
              <Button
                key="act"
                size="sm"
                onClick={() => {
                  setError(null);
                  setModal({ type: "match" });
                }}
              >
                {t(T.match)}
              </Button>
            ) : (
              <Button
                key="act"
                variant="link"
                onClick={() => setModal({ type: "feed", index: idx })}
              >
                {t(T.detail)}
              </Button>
            ),
          ])}
        />
      </Panel>

      <div className="my-[18px]">
        <TwoColumnGrid>
          <Panel title={t(T.variance)}>
            <KeyValuePair
              label="COD · CR-02"
              value={<bdi dir="ltr">{formatAFN(150, lang)}</bdi>}
            />
            <KeyValuePair label={t(T.user)} value="FIN-03" />
            <div className="mt-2">
              {state.ticketResolved ? (
                <StatusTag tone="green">{t(T.reviewed)}</StatusTag>
              ) : (
                <Button
                  onClick={() => {
                    setError(null);
                    setModal({ type: "ticket" });
                  }}
                >
                  {t(T.review)}
                </Button>
              )}
            </div>
          </Panel>

          <Panel title="HesabPay · Webhooks">
            <KeyValuePair
              label="HP-2921"
              value={<StatusTag tone="green">{t(T.passed)}</StatusTag>}
            />
            <KeyValuePair
              label="HP-2922"
              value={
                <StatusTag tone="red">{`401 · ${t(T.blocked)}`}</StatusTag>
              }
            />
            <KeyValuePair
              label="HP-2921 · Retry"
              value="Duplicate · 0 AFN"
            />
          </Panel>
        </TwoColumnGrid>
      </div>

      {/* Import MT940 */}
      <Modal
        open={modal?.type === "import"}
        title={t(T.bankFeed)}
        closeLabel={t(T.back)}
        onClose={() => setModal(null)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            importBankFile();
            setModal(null);
          }}
        >
          <FileField label="MT940 / XML" name="feed" />
          <NoteBanner tone="soft">{t(T.sampleData)}</NoteBanner>
          <Button type="submit" variant="primary">
            {t(T.submit)}
          </Button>
        </form>
      </Modal>

      {/* Feed Details */}
      <Modal
        open={modal?.type === "feed" && selectedFeed !== null}
        title={selectedFeed?.ref || ""}
        closeLabel={t(T.back)}
        onClose={() => setModal(null)}
      >
        {selectedFeed ? (
          <>
            <KeyValuePair
              label={t(T.status)}
              value={t(selectedFeed.status)}
            />
            <KeyValuePair
              label={t(T.variance)}
              value={
                selectedFeed.currency === "USD"
                  ? formatUSDFromCents(
                      Math.abs(selectedFeed.expected - selectedFeed.received)
                    )
                  : "AFN ≠ USD"
              }
            />
            <NoteBanner tone="soft">
              {t(
                "تطبیق فقط با مرجع، ارز و مبلغ یکسان مجاز است.|کوډ، پیسې او اندازه باید یو وي.|Reference, currency and amount must all match."
              )}
            </NoteBanner>
          </>
        ) : null}
      </Modal>

      {/* Match Modal */}
      <Modal
        open={modal?.type === "match"}
        title={t(T.match)}
        closeLabel={t(T.back)}
        onClose={() => setModal(null)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const err = matchBankFeed({
              ref: String(fd.get("r") || ""),
              currencyIndex: Number(fd.get("currency")),
              value: Number(fd.get("value")),
              note: String(fd.get("note") || ""),
            });
            if (err) {
              setError(t(err));
              return;
            }
            setModal(null);
            router.push("/approvals");
          }}
        >
          <Field label={t("مرجع|کوډ|Reference")}>
            <TextInput
              name="r"
              defaultValue={state.feeds[0]?.ref || ""}
              required
            />
          </Field>
          <Field label={t("ارز|پیسې|Currency")}>
            <SelectInput name="currency" defaultValue="0">
              <option value="0">USD</option>
              <option value="1">AFN</option>
            </SelectInput>
          </Field>
          <Field label="USD">
            <TextInput
              name="value"
              type="number"
              defaultValue={100}
              min={0.01}
              max={100000}
              step={0.01}
              required
            />
          </Field>
          <Field label={t(T.reason)}>
            <TextInput name="note" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <FormError message={error} />
          <Button type="submit" variant="primary">
            {t(T.sendReview)}
          </Button>
        </form>
      </Modal>

      {/* Variance Ticket */}
      <Modal
        open={modal?.type === "ticket"}
        title={t(T.variance)}
        closeLabel={t(T.back)}
        onClose={() => setModal(null)}
      >
        <KeyValuePair
          label="COD · CR-02"
          value={<bdi dir="ltr">{formatAFN(150, lang)}</bdi>}
        />
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            resolveVarianceTicket(String(fd.get("r") || ""));
            setModal(null);
          }}
        >
          <Field label={t("نتیجه|پایله|Resolution")}>
            <TextInput name="r" required />
          </Field>
          <OtpField label={t(T.mfa)} demoHint={t(T.demoCode)} />
          <Button type="submit" variant="primary">
            {t(T.save)}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
