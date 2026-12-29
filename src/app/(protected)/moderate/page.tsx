"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  ListItemRow,
  PageHeader,
  Panel,
  SplitLayout,
  TitleLines,
} from "@/components/ui/Panel";
import { EmptyState, StatusTag } from "@/components/ui/StatusTag";
import {
  CheckboxField,
  Field,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function ModeratePage() {
  const { t, state, moderateItem, saveCategory } = useAdmin();
  const [modIndex, setModIndex] = useState<number | null>(null);
  const [catTarget, setCatTarget] = useState<number | "new" | null>(null);

  const selectedMod = modIndex !== null ? state.mods[modIndex] : null;
  const catParts =
    catTarget !== null
      ? (catTarget === "new" ? "||" : state.cats[catTarget] || "||").split("|")
      : ["", "", ""];

  return (
    <div>
      <PageHeader title={t(T.moderate)} />

      <SplitLayout
        left={
          <Panel title={t(T.moderate)}>
            {state.mods.length > 0 ? (
              state.mods.map((item, idx) => (
                <ListItemRow
                  key={idx}
                  left={
                    <TitleLines
                      title={t(item.name)}
                      sub={
                        state.sellers[item.sellerIndex]
                          ? t(state.sellers[item.sellerIndex].name)
                          : "—"
                      }
                    />
                  }
                  right={
                    item.done ? (
                      <StatusTag tone={item.done === T.reject ? "red" : "green"}>
                        {t(item.done)}
                      </StatusTag>
                    ) : (
                      <Button onClick={() => setModIndex(idx)}>
                        {t(T.review)}
                      </Button>
                    )
                  }
                />
              ))
            ) : (
              <EmptyState message={t(T.noResults)} />
            )}
          </Panel>
        }
        right={
          <Panel
            title={t(T.categories)}
            action={
              <Button
                variant="icon"
                aria-label={t(T.add)}
                title={t(T.add)}
                onClick={() => setCatTarget("new")}
              >
                <Plus size={19} />
              </Button>
            }
          >
            {state.cats.length > 0 ? (
              state.cats.map((cat, idx) => (
                <ListItemRow
                  key={idx}
                  left={<TitleLines title={t(cat)} />}
                  right={
                    <Button variant="link" onClick={() => setCatTarget(idx)}>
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
        open={modIndex !== null && selectedMod !== null}
        title={t(T.moderate)}
        closeLabel={t(T.back)}
        onClose={() => setModIndex(null)}
      >
        {selectedMod && modIndex !== null ? (
          <>
            <TitleLines
              title={t(selectedMod.name)}
              sub={
                state.sellers[selectedMod.sellerIndex]
                  ? t(state.sellers[selectedMod.sellerIndex].name)
                  : "—"
              }
            />
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                moderateItem(
                  modIndex,
                  Number(fd.get("value")) === 1,
                  String(fd.get("reason") || "")
                );
                setModIndex(null);
              }}
            >
              <Field label={t(T.status)}>
                <SelectInput name="value" defaultValue="0">
                  <option value="0">{t(T.approve)}</option>
                  <option value="1">{t(T.reject)}</option>
                </SelectInput>
              </Field>
              <Field label={t(T.reason)}>
                <TextInput name="reason" required />
              </Field>
              <Button type="submit" variant="primary">
                {t(T.save)}
              </Button>
            </form>
          </>
        ) : null}
      </Modal>

      <Modal
        open={catTarget !== null}
        title={t(T.products)}
        closeLabel={t(T.back)}
        onClose={() => setCatTarget(null)}
      >
        {catTarget !== null ? (
          <form
            key={String(catTarget)}
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              saveCategory(
                catTarget,
                String(fd.get("fa") || ""),
                String(fd.get("ps") || ""),
                String(fd.get("en") || "")
              );
              setCatTarget(null);
            }}
          >
            <Field label="دری">
              <TextInput name="fa" defaultValue={catParts[0]} required />
            </Field>
            <Field label="پښتو">
              <TextInput name="ps" defaultValue={catParts[1]} required />
            </Field>
            <Field label="English">
              <TextInput name="en" defaultValue={catParts[2]} required />
            </Field>
            <Field label={t("گروه اصلی|اصلي ډله|Parent")}>
              <SelectInput name="parent" defaultValue="0">
                {["—", ...state.cats].map((c, i) => (
                  <option key={i} value={i}>
                    {t(c)}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <Field label={t("ترتیب|ترتیب|Position")}>
              <TextInput
                name="pos"
                type="number"
                defaultValue={
                  catTarget === "new" ? state.cats.length + 1 : catTarget + 1
                }
                min={1}
                required
              />
            </Field>
            <CheckboxField name="enabled" label={t(T.active)} defaultChecked />
            <Button type="submit" variant="primary">
              {t(T.save)}
            </Button>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
