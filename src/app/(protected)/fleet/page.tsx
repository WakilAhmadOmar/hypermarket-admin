"use client";

import React, { useState } from "react";
import {
  LockKeyhole,
  Navigation,
  Plus,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { UNASSIGNED_ADMIN_DISPATCH } from "@/lib/data/seed";
import { formatAFN } from "@/lib/i18n/format";
import { FLEET_NAMES, HANDOFF_STEPS, T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  ListItemRow,
  PageHeader,
  Panel,
  SplitLayout,
  TitleLines,
} from "@/components/ui/Panel";
import {
  EmptyState,
  KeyValuePair,
  NoteBanner,
  StatusTag,
} from "@/components/ui/StatusTag";
import {
  Field,
  FileField,
  SelectInput,
  TextInput,
} from "@/components/ui/FormControls";

export default function FleetPage() {
  const {
    lang,
    t,
    state,
    addCourier,
    assignTrip,
    advanceTripStep,
    collectTripCash,
    completeTripPod,
    reportTripIncident,
    failTrip,
  } = useAdmin();

  const [courierOpen, setCourierOpen] = useState(false);
  const [assignRef, setAssignRef] = useState<string | null>(null);
  const [tripIdx, setTripIdx] = useState<number | null>(null);
  const [tripSubModal, setTripSubModal] = useState<
    null | "cash" | "pod" | "incident" | "fail"
  >(null);

  const selectedTrip = tripIdx !== null ? state.trips[tripIdx] : null;
  const unassigned = UNASSIGNED_ADMIN_DISPATCH.filter(
    (task) => !state.trips.some((tr) => tr.ref === task.id)
  );

  return (
    <div>
      <PageHeader
        title={t(T.fleet)}
        action={
          <StatusTag tone="green" icon={<Truck size={14} />}>
            {t(FLEET_NAMES[0])}
          </StatusTag>
        }
      />

      <SplitLayout
        left={
          <>
            <Panel title={t(T.delivery)}>
              {state.trips.length === 0 && unassigned.length === 0 ? (
                <EmptyState message={t(T.noResults)} />
              ) : null}
              {state.trips.map((tr, i) => (
                <ListItemRow
                  key={tr.ref}
                  left={
                    <TitleLines
                      title={<bdi dir="ltr">{tr.ref}</bdi>}
                      sub={`${state.roster[tr.courierIndex]} · ${t(
                        tr.cash ? T.cod : T.paid
                      )}`}
                    />
                  }
                  right={
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusTag tone={tr.step === 7 ? "red" : "blue"}>
                        {t(HANDOFF_STEPS[tr.step])}
                      </StatusTag>
                      <Button
                        size="sm"
                        onClick={() => {
                          setTripSubModal(null);
                          setTripIdx(i);
                        }}
                      >
                        {t(T.detail)}
                      </Button>
                    </div>
                  }
                />
              ))}

              {unassigned.map((task) => (
                <ListItemRow
                  key={task.id}
                  left={
                    <TitleLines
                      title={<bdi dir="ltr">{task.id}</bdi>}
                      sub={t(FLEET_NAMES[task.vendor ? 1 : 0])}
                    />
                  }
                  right={
                    !task.vendor ? (
                      <Button
                        size="sm"
                        onClick={() => setAssignRef(task.id)}
                      >
                        {t(T.assignCourier)}
                      </Button>
                    ) : (
                      <StatusTag
                        tone="gray"
                        icon={<LockKeyhole size={14} />}
                      >
                        {t("فقط مشاهده|یوازې لوستل|Read only")}
                      </StatusTag>
                    )
                  }
                />
              ))}
            </Panel>

            <Panel title={t(T.history)}>
              {state.fleetLog.length ? (
                <div className="flex flex-col gap-2">
                  {state.fleetLog.map((entry, idx) => (
                    <NoteBanner key={idx} tone="soft">
                      {entry}
                    </NoteBanner>
                  ))}
                </div>
              ) : (
                <NoteBanner tone="soft">
                  {t(
                    "فقط مأموریت‌های تیم مربوطه قابل مدیریت است.|یوازې خپل ټیم.|Only your fleet can be assigned."
                  )}
                </NoteBanner>
              )}
            </Panel>
          </>
        }
        right={
          <Panel title={t(T.couriers)}>
            {state.roster.length > 0 ? (
              state.roster.map((name, i) => (
                <KeyValuePair key={i} label={name} value={`CR-0${i + 1}`} />
              ))
            ) : (
              <EmptyState message={t(T.noResults)} />
            )}
            <div className="mt-3">
              <Button variant="soft" onClick={() => setCourierOpen(true)}>
                <Plus size={18} />
                <span>{t(T.add)}</span>
              </Button>
            </div>
          </Panel>
        }
      />

      {/* Add Courier Modal */}
      <Modal
        open={courierOpen}
        title={t(T.couriers)}
        closeLabel={t(T.back)}
        onClose={() => setCourierOpen(false)}
      >
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            addCourier(String(fd.get("name") || ""));
            setCourierOpen(false);
          }}
        >
          <Field label={t(T.fullName)}>
            <TextInput name="name" required />
          </Field>
          <Field label={t(T.phone)}>
            <TextInput name="tel" type="tel" required />
          </Field>
          <Field label={t("وسیلهٔ نقلیه|موټر|Vehicle")}>
            <TextInput name="vehicle" required />
          </Field>
          <FileField label={t(T.evidence)} />
          <Button type="submit" variant="primary">
            {t(T.sendReview)}
          </Button>
        </form>
      </Modal>

      {/* Assign Courier Modal */}
      <Modal
        open={assignRef !== null}
        title={t(T.assignCourier)}
        closeLabel={t(T.back)}
        onClose={() => setAssignRef(null)}
      >
        {assignRef ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              assignTrip(assignRef, Number(fd.get("who")));
              setAssignRef(null);
            }}
          >
            <Field label={t(T.couriers)}>
              <SelectInput name="who" defaultValue="0">
                {state.roster.map((c, i) => (
                  <option key={i} value={i}>
                    {c}
                  </option>
                ))}
              </SelectInput>
            </Field>
            <NoteBanner tone="soft">{t(FLEET_NAMES[0])}</NoteBanner>
            <KeyValuePair label="ID" value={<bdi dir="ltr">{assignRef}</bdi>} />
            <Button type="submit" variant="primary">
              {t(T.save)}
            </Button>
          </form>
        ) : null}
      </Modal>

      {/* Trip Detail Modal */}
      <Modal
        open={
          tripIdx !== null && selectedTrip !== null && tripSubModal === null
        }
        title={selectedTrip ? <bdi dir="ltr">{selectedTrip.ref}</bdi> : ""}
        closeLabel={t(T.back)}
        onClose={() => setTripIdx(null)}
      >
        {selectedTrip && tripIdx !== null ? (
          <>
            <KeyValuePair
              label={t(T.couriers)}
              value={state.roster[selectedTrip.courierIndex]}
            />
            <KeyValuePair
              label={t(T.status)}
              value={t(HANDOFF_STEPS[selectedTrip.step])}
            />
            <KeyValuePair label={t(T.address)} value={t(T.addressHerat)} />

            <a
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[10px] border border-[#d5dfda] bg-white px-[15px] py-2 text-[14px] font-[650] text-ink hover:bg-[#eff7f3]"
              href="https://www.google.com/maps/dir/?api=1&destination=34.3529,62.2040"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation size={18} />
              <span>{t("مسیر نمونه|نمونه لاره|Sample directions")}</span>
            </a>

            {selectedTrip.step < 6 ? (
              <>
                <Button
                  variant="primary"
                  onClick={() => {
                    if (selectedTrip.step === 5) {
                      if (selectedTrip.cash && !selectedTrip.collect) {
                        setTripSubModal("cash");
                      } else {
                        setTripSubModal("pod");
                      }
                    } else {
                      advanceTripStep(tripIdx);
                    }
                  }}
                >
                  <Truck size={18} />
                  <span>
                    {selectedTrip.step === 5
                      ? selectedTrip.cash && !selectedTrip.collect
                        ? t(T.cashCollection)
                        : t(T.pod)
                      : t(HANDOFF_STEPS[selectedTrip.step + 1])}
                  </span>
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setTripSubModal("incident")}
                >
                  <TriangleAlert size={18} />
                  <span>{t(T.reportDamage)}</span>
                </Button>
                <Button onClick={() => setTripSubModal("fail")}>
                  {t(T.failed)}
                </Button>
              </>
            ) : (
              <StatusTag tone="green">
                {t(HANDOFF_STEPS[selectedTrip.step])}
              </StatusTag>
            )}
          </>
        ) : null}
      </Modal>

      {/* Trip Sub-modals */}
      <Modal
        open={
          tripIdx !== null && selectedTrip !== null && tripSubModal !== null
        }
        title={
          tripSubModal === "cash"
            ? t(T.cashCollection)
            : tripSubModal === "pod"
            ? t(T.pod)
            : tripSubModal === "incident"
            ? t(T.reportDamage)
            : t(T.failed)
        }
        closeLabel={t(T.back)}
        onClose={() => setTripSubModal(null)}
      >
        {selectedTrip && tripIdx !== null && tripSubModal === "cash" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const matched = collectTripCash(
                tripIdx,
                Number(fd.get("amount")),
                String(fd.get("ref") || "")
              );
              setTripSubModal(null);
              if (!matched) {
                setTripIdx(null);
              }
            }}
          >
            <KeyValuePair
              label={t(T.total)}
              value={<bdi dir="ltr">{formatAFN(selectedTrip.due, lang)}</bdi>}
            />
            <KeyValuePair
              label="ID"
              value={state.roster[selectedTrip.courierIndex]}
            />
            <Field label="AFN">
              <TextInput
                name="amount"
                type="number"
                defaultValue={selectedTrip.due}
                min={0}
                max={999999}
                step={0.01}
                required
              />
            </Field>
            <Field label={t("نمبر رسید|رسید|Receipt")}>
              <TextInput name="ref" required />
            </Field>
            <Button type="submit" variant="primary">
              {t(T.confirm)}
            </Button>
          </form>
        ) : null}

        {selectedTrip && tripIdx !== null && tripSubModal === "pod" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              completeTripPod(tripIdx);
              setTripSubModal(null);
              setTripIdx(null);
            }}
          >
            <Field label="GPS">
              <TextInput name="gps" defaultValue="34.3529, 62.2040" required />
            </Field>
            <FileField
              label={t(
                "امضای گیرنده|د ترلاسه کوونکي لاسلیک|Recipient signature"
              )}
              name="signature"
            />
            {!selectedTrip.cash ? (
              <>
                <Field label="OTP · 123456">
                  <TextInput
                    name="code"
                    type="text"
                    inputMode="numeric"
                    pattern="123456"
                    required
                  />
                </Field>
                <FileField
                  label={t(T.photo)}
                  name="pic"
                  accept="image/*"
                  capture="environment"
                />
              </>
            ) : null}
            <Button type="submit" variant="primary">
              {t(T.confirm)}
            </Button>
          </form>
        ) : null}

        {selectedTrip && tripIdx !== null && tripSubModal === "incident" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              reportTripIncident(
                tripIdx,
                String(fd.get("item") || ""),
                Number(fd.get("how"))
              );
              setTripSubModal(null);
              setTripIdx(null);
            }}
          >
            <Field label={t(T.product)}>
              <TextInput name="item" required />
            </Field>
            <Field label={t(T.reason)}>
              <TextInput name="reason" required />
            </Field>
            <FileField label={t(T.photo)} />
            <Field label={t("جبران فوری|جبران|Remedy")}>
              <SelectInput name="how" defaultValue="0">
                <option value="0">{t(T.refund)}</option>
                <option value="1">{t(T.replace)}</option>
              </SelectInput>
            </Field>
            <KeyValuePair
              label={t("مسئول|مسؤول|Liability")}
              value={t(FLEET_NAMES[0])}
            />
            <Button type="submit" variant="primary">
              {t(T.submit)}
            </Button>
          </form>
        ) : null}

        {selectedTrip && tripIdx !== null && tripSubModal === "fail" ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              failTrip(tripIdx, String(fd.get("r") || ""));
              setTripSubModal(null);
              setTripIdx(null);
            }}
          >
            <Field label={t(T.reason)}>
              <TextInput name="r" required />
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
