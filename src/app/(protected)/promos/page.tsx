"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { DEMO_TODAY } from "@/lib/data/seed";
import { formatAFN } from "@/lib/i18n/format";
import { FUNDING_SOURCES, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  ListItemRow,
  PageHeader,
  Panel,
  SplitLayout,
  TitleLines,
} from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { EmptyState, StatusTag } from "@/components/ui/StatusTag";
import {
  Field,
  FormError,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function PromosPage() {
  const { lang, t, state, addPromo, editCmsPage } = useAdmin();
  const [newPromoOpen, setNewPromoOpen] = useState(false);
  const [pageIdx, setPageIdx] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <PageHeader
        title={t(T.promos)}
        action={
          <Button
            variant="primary"
            onClick={() => {
              setError(null);
              setNewPromoOpen(true);
            }}
          >
            <Plus size={18} />
            <span>{t(T.add)}</span>
          </Button>
        }
      />

      <SplitLayout
        left={
          <Panel title={t(T.promos)}>
            <ResponsiveTable
              caption={t(T.promos)}
              headers={[
                t("کد|کوډ|Code"),
                t(T.amount),
                t(T.funding),
                t(T.status),
              ]}
              emptyMessage={t(T.noResults)}
              rows={state.promos.map((p) => [
                p.code,
                <bdi key="amt" dir="ltr">
                  {formatAFN(p.amount, lang)}
                </bdi>,
                t(p.funding),
                <StatusTag key="st" tone="green">
                  {t(p.status)}
                </StatusTag>,
              ])}
            />
          </Panel>
        }
        right={
          <Panel title={t(T.pages)}>
            {state.cmsPages.length > 0 ? (
              state.cmsPages.map((p, idx) => (
                <ListItemRow
                  key={idx}
                  left={<TitleLines title={t(p)} />}
                  right={
                    <Button variant="link" onClick={() => setPageIdx(idx)}>
                      {t(T.edit)}
                    </Button>
                  }
                />
              ))
            ) : (
              <EmptyState message={t(T.noResults)} />
            )}
          </Panel>
        }
      />

      <Modal
        open={newPromoOpen}
        title={t(T.promos)}
        closeLabel={t(T.back)}
        onClose={() => setNewPromoOpen(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const err = addPromo({
              code: String(fd.get("code") || "").trim(),
              value: Number(fd.get("v")),
              fundingIndex: Number(fd.get("f")),
              from: String(fd.get("a") || ""),
              to: String(fd.get("b") || ""),
            });
            if (err) {
              setError(t(err));
              return;
            }
            setNewPromoOpen(false);
          }}
        >
          <Field label={t("کد|کوډ|Code")}>
            <TextInput name="code" required />
          </Field>
          <Field label="AFN">
            <TextInput
              name="v"
              type="number"
              defaultValue={100}
              min={1}
              required
            />
          </Field>
          <Field label={t(T.funding)}>
            <SelectInput name="f" defaultValue="0">
              {FUNDING_SOURCES.map((s, i) => (
                <option key={i} value={i}>
                  {t(s)}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label={t(T.from)}>
            <TextInput
              name="a"
              type="date"
              defaultValue={DEMO_TODAY}
              required
            />
          </Field>
          <Field label={t(T.to)}>
            <TextInput name="b" type="date" required />
          </Field>
          <FormError message={error} />
          <Button type="submit" variant="primary">
            {t(T.save)}
          </Button>
        </form>
      </Modal>

      <Modal
        open={pageIdx !== null}
        title={t(T.promos)}
        closeLabel={t(T.back)}
        onClose={() => setPageIdx(null)}
      >
        {pageIdx !== null ? (
          <form
            key={pageIdx}
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              editCmsPage(pageIdx, String(fd.get("title") || ""));
              setPageIdx(null);
            }}
          >
            <Field label={t("عنوان|سرلیک|Title")}>
              <TextInput
                name="title"
                defaultValue={t(state.cmsPages[pageIdx])}
                required
              />
            </Field>
            <Field label={t("متن|متن|Content")}>
              <TextInput name="text" required />
            </Field>
            <Button type="submit" variant="primary">
              {t(T.save)}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
