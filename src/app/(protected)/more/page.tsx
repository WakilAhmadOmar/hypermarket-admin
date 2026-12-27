"use client";

import React from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  CircleUserRound,
  Globe,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { LOCALE_META } from "@/lib/i18n/types";
import { T } from "@/lib/i18n/translations";
import { NAV_ITEMS } from "@/components/layout/nav-config";
import { Button } from "@/components/ui/Button";
import { ListItemRow, PageHeader, Panel } from "@/components/ui/Panel";

export default function MorePage() {
  const { lang, t, setGlobalModal } = useAdmin();
  const Chevron = lang === 2 ? ChevronRight : ChevronLeft;

  return (
    <div>
      <PageHeader title={t(T.more)} />

      <Panel>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <ListItemRow
              key={item.key}
              left={
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2.5 text-[14px] font-[650] py-1"
                >
                  <Icon size={19} />
                  <span>{t(item.label)}</span>
                </Link>
              }
              right={
                <Link href={item.href} aria-label={t(item.label)}>
                  <Chevron size={18} className="text-muted" />
                </Link>
              }
            />
          );
        })}

        <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-line">
          <Button
            variant="clear"
            onClick={() => setGlobalModal({ type: "account" })}
          >
            <CircleUserRound size={19} />
            <span>{t(T.account)}</span>
          </Button>
          <Button
            variant="clear"
            onClick={() => setGlobalModal({ type: "language" })}
          >
            <Globe size={19} />
            <span>{LOCALE_META[lang].shortLabel}</span>
          </Button>
        </div>
      </Panel>
    </div>
  );
}
