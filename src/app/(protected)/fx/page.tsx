"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { FX_CACHE_RATES } from "@/lib/data/seed";
import { formatAFN } from "@/lib/i18n/format";
import { T } from "@/lib/i18n/translations";
import { Button } from "@/components/ui/Button";
import {
  PageHeader,
  Panel,
  TwoColumnGrid,
} from "@/components/ui/Panel";
import {
  EmptyState,
  KeyValuePair,
  NoteBanner,
} from "@/components/ui/StatusTag";

export default function FxPage() {
  const { lang, t, state, toggleFxFallback } = useAdmin();
  const raw =
    state.fxFallback && FX_CACHE_RATES.length > 0
      ? Math.min(...FX_CACHE_RATES)
      : 0;

  return (
    <div>
      <PageHeader
        title={t(T.fx)}
        action={
          <Button onClick={toggleFxFallback}>
            <RefreshCw size={18} />
            <span>
              {t("آزمایش قطع منبع|سرچینه وازمویئ|Simulate outage")}
            </span>
          </Button>
        }
      />

      <TwoColumnGrid>
        <Panel title="AFN / USD">
          <KeyValuePair
            label={t("منبع|سرچینه|Source")}
            value={state.fxFallback ? "LOWEST_CACHED_FALLBACK" : "—"}
          />
          <KeyValuePair label={t(T.time)} value="—" />
          <KeyValuePair label={t("خام|خام|Raw")} value={raw} />
          <KeyValuePair
            label={t("گرد شده|ګرد|Floor")}
            value={Math.floor(raw)}
          />
          <KeyValuePair
            label={t(T.commission)}
            value={<bdi dir="ltr">{formatAFN(0, lang)}</bdi>}
          />
          <KeyValuePair
            label={t("نرخ مؤثر|اغېزمن نرخ|Effective")}
            value={<bdi dir="ltr">{formatAFN(0, lang)}</bdi>}
          />
        </Panel>

        <Panel title={t(T.history)}>
          {FX_CACHE_RATES.length > 0 ? (
            FX_CACHE_RATES.map((rate, i) => (
              <KeyValuePair
                key={i}
                label={`#${i + 1}`}
                value={<bdi dir="ltr">{formatAFN(rate, lang)}</bdi>}
              />
            ))
          ) : (
            <EmptyState message={t(T.noResults)} />
          )}
          <div className="mt-2">
            <NoteBanner tone="blue">
              {t(
                "در قطعی، کمترین نرخ معتبر ذخیره‌شده استفاده می‌شود.|کم نرخ کارېږي.|Fallback uses the lowest validated cached rate."
              )}
            </NoteBanner>
          </div>
        </Panel>
      </TwoColumnGrid>
    </div>
  );
}
