"use client";

import React, { useState } from "react";
import { Download, X } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { downloadCsv } from "@/lib/utils/csv";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { PageHeader, Panel } from "@/components/ui/Panel";
import { ResponsiveTable } from "@/components/ui/ResponsiveTable";
import { KeyValuePair, NoteBanner } from "@/components/ui/StatusTag";
import { TextInput } from "@/components/ui/FormControls";

export default function AuditPage() {
  const { t, state, recordAudit } = useAdmin();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [eventIdx, setEventIdx] = useState<number | null>(null);

  const filtered = state.reports
    .map((item, i) => ({ ...item, i }))
    .filter((item) => {
      if (!filter) return true;
      return `${item.s} ${item.at} ${item.actor}`
        .toLowerCase()
        .includes(filter.toLowerCase());
    });

  const selectedEvent =
    eventIdx !== null ? state.reports[eventIdx] : null;

  const handleExport = () => {
    const headers = ["UTC", t(T.user), t(T.detail)];
    const rows = filtered.map((x) => [
      x.at.slice(0, 19).replace("T", " "),
      x.actor,
      x.s,
    ]);
    downloadCsv("Hyperme-audit.csv", headers, rows);
    recordAudit("CSV · audit");
  };

  return (
    <div>
      <PageHeader
        title={t(T.audit)}
        action={
          <Button onClick={handleExport}>
            <Download size={18} />
            <span>{t(T.exportCsv)}</span>
          </Button>
        }
      />

      <Panel>
        <form
          className="mb-4 flex flex-wrap items-center gap-2.5"
          onSubmit={(e) => {
            e.preventDefault();
            setFilter(query.trim());
          }}
        >
          <TextInput
            name="q"
            className="flex-1 min-w-[200px]"
            aria-label={t(
              "کاربر، عمل یا تاریخ|کارن یا نېټه|Operator, action or date"
            )}
            placeholder={t(
              "کاربر، عمل یا تاریخ|کارن یا نېټه|Operator, action or date"
            )}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <Button type="submit" variant="primary">
            {t(T.search)}
          </Button>
          {filter ? (
            <Button
              variant="icon"
              aria-label={t(T.back)}
              title={t(T.back)}
              onClick={() => {
                setQuery("");
                setFilter("");
              }}
            >
              <X size={19} />
            </Button>
          ) : null}
        </form>

        <ResponsiveTable
          caption={t(T.audit)}
          headers={["UTC", t(T.user), t(T.detail), ""]}
          emptyMessage={t(T.noResults)}
          rows={filtered.map((x) => [
            <bdi key="at" dir="ltr">
              {x.at.slice(0, 19).replace("T", " ")}
            </bdi>,
            x.actor,
            x.s,
            <Button
              key="view"
              variant="link"
              onClick={() => setEventIdx(x.i)}
            >
              {t(T.view)}
            </Button>,
          ])}
        />
      </Panel>

      <Modal
        open={eventIdx !== null && selectedEvent !== null}
        title={t(T.audit)}
        closeLabel={t(T.back)}
        onClose={() => setEventIdx(null)}
      >
        {selectedEvent && eventIdx !== null ? (
          <>
            <KeyValuePair
              label="UTC"
              value={<bdi dir="ltr">{selectedEvent.at}</bdi>}
            />
            <KeyValuePair label={t(T.user)} value={selectedEvent.actor} />
            <KeyValuePair
              label="Correlation ID"
              value={`EV-${state.reports.length - eventIdx + 130}`}
            />
            <KeyValuePair label="Scope" value="Platform · Herat" />
            <KeyValuePair label="Client" value="192.0.2.6 · Demo" />
            <NoteBanner tone="gray">{selectedEvent.s}</NoteBanner>
          </>
        ) : null}
      </Modal>
    </div>
  );
}
