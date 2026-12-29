"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpen,
  ChevronDown,
  CircleUserRound,
  Globe,
  Menu,
  ShieldCheck,
} from "lucide-react";
import { useAdmin } from "@/lib/store/admin-store";
import { formatNum } from "@/lib/i18n/format";
import { LOCALE_META } from "@/lib/i18n/types";
import { T } from "@/lib/i18n/translations";
import { Button } from "../ui/Button";
import { TitleLines } from "../ui/Panel";
import { StatusTag } from "../ui/StatusTag";
import type { AdminActor } from "@/types/next-auth";
import { BrandLogo } from "./BrandLogo";
import { GlobalModals } from "./GlobalModals";
import {
  getRouteKeyFromPath,
  MOBILE_NAV_KEYS,
  NAV_ITEMS,
} from "./nav-config";

export interface SessionUserInfo {
  id: string;
  name?: string | null;
  email?: string | null;
  role: string;
  actor: AdminActor;
}

export function getUserDisplay(sessionUser?: SessionUserInfo | null) {
  const name = sessionUser?.name?.trim() || "";
  const email = sessionUser?.email?.trim() || "";
  const role = sessionUser?.role?.trim() || "";
  const displayName = name || email || role;
  const subParts = [
    email && email !== displayName ? email : "",
    role,
  ].filter(Boolean);
  const displaySub = subParts.join(" · ");
  const words = displayName.split(/\s+/).filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : displayName.slice(0, 2).toUpperCase() || "U";
  return { displayName, displaySub, initials, email, role };
}

export function AdminShell({
  children,
  sessionUser,
}: {
  children: React.ReactNode;
  sessionUser?: SessionUserInfo | null;
}) {
  const pathname = usePathname();
  const { lang, t, state, setGlobalModal } = useAdmin();

  const routeKey = getRouteKeyFromPath(pathname);

  const badgeCounts: Record<string, number> = {
    sellers: 0,
    approvals: state.approvals.filter((x) => !x.done).length,
    compliance: state.checks.filter((x) => x.flag).length,
  };

  const mobileNavItems = MOBILE_NAV_KEYS.map(
    (k) => NAV_ITEMS.find((n) => n.key === k)!
  );

  const { displayName, displaySub, initials } = getUserDisplay(sessionUser);

  return (
    <div className="hm-app-root">
      <a
        href="#main"
        className="hm-skip fixed -top-24 start-3 z-[99] rounded-lg bg-white px-3 py-2 font-semibold shadow focus:top-2"
      >
        {t(T.skipToContent)}
      </a>

      <div className="hm-workspace md:grid md:grid-cols-[205px_minmax(0,1fr)] xl:grid-cols-[235px_minmax(0,1fr)] items-start">
        {/* Desktop & Tablet Sidebar */}
        <aside className="hm-sidebar hidden md:flex sticky top-0 h-[100dvh] flex-col bg-sidebar-admin px-2.5 xl:px-[15px] pt-[23px] pb-3.5 text-[#edfff8]">
          <BrandLogo dark />

          <nav
            aria-label="Admin navigation"
            className="flex flex-1 flex-col gap-[3px] overflow-y-auto py-3 [scrollbar-color:#ffffff30_transparent] [scrollbar-width:thin]"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = routeKey === item.key;
              const count = badgeCounts[item.key] || 0;

              return (
                <React.Fragment key={item.key}>
                  {item.group ? (
                    <small className="mx-3 mt-[13px] mb-1 text-[12px] text-[#a7bacb]">
                      {t(item.group)}
                    </small>
                  ) : null}
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex min-h-[39px] items-center gap-3 rounded-[10px] px-[13px] py-[7px] text-start text-[13.5px] leading-[1.55] transition-colors ${
                      isActive
                        ? "bg-sidebar-active font-[700] text-white"
                        : "font-[500] text-[#dfece7] hover:bg-white/[0.08]"
                    }`}
                  >
                    <Icon size={19} className="shrink-0" />
                    <span className="min-w-0 flex-1">{t(item.label)}</span>
                    {count > 0 ? (
                      <span
                        className={`inline-grid min-w-[24px] place-items-center rounded-[7px] px-[5px] py-[1px] text-[12px] font-[650] leading-[1.6] ${
                          isActive
                            ? "bg-[#ffcb6e] text-[#45310e]"
                            : "bg-white/10 text-[#fff4d8]"
                        }`}
                      >
                        {formatNum(count, lang)}
                      </span>
                    ) : null}
                  </Link>
                </React.Fragment>
              );
            })}
          </nav>

          <div className="flex items-center justify-between border-t border-white/10 pt-2.5">
            <Button
              variant="clear"
              className="text-white hover:enabled:bg-white/10"
              onClick={() => setGlobalModal({ type: "account" })}
            >
              <CircleUserRound size={19} />
              <span>{t(T.account)}</span>
            </Button>
            <StatusTag tone="green" icon={<ShieldCheck size={14} />}>
              MFA
            </StatusTag>
          </div>
        </aside>

        {/* Main Column */}
        <div className="min-w-0">
          <header className="hm-opsbar sticky top-0 z-20 md:static flex min-h-16 md:min-h-[79px] items-center justify-between gap-1 md:gap-3 border-b border-line bg-white px-[13px] py-2 md:px-[20px] xl:px-[var(--pad)] md:py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="inline-grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-mint text-green">
                <ShieldCheck size={19} />
              </span>
              <TitleLines
                title={t(T.platformManagement)}
                sub={t(T.locationTag)}
              />
            </div>

            <div className="flex items-center gap-1 md:gap-3">
              <Button
                variant="clear"
                className="hidden md:inline-flex"
                onClick={() => setGlobalModal({ type: "language" })}
              >
                <Globe size={18} />
                <span>{LOCALE_META[lang].shortLabel}</span>
              </Button>

              <Button
                variant="icon"
                aria-label={t(T.notifications)}
                title={t(T.notifications)}
                onClick={() => setGlobalModal({ type: "alerts" })}
              >
                <Bell size={19} />
                {state.alerts.length > 0 ? (
                  <span
                    aria-hidden="true"
                    className="absolute end-[10px] top-[9px] h-[7px] w-[7px] rounded-full border-2 border-white bg-[#df573a]"
                  />
                ) : null}
              </Button>

              <button
                type="button"
                onClick={() => setGlobalModal({ type: "account" })}
                className="flex items-center gap-2.5 md:gap-3 md:border-s md:border-line md:ps-5 text-start text-[14px] hover:opacity-85"
              >
                <span className="relative grid h-9 w-9 md:h-[42px] md:w-[42px] shrink-0 place-items-center rounded-full bg-[#ffedd2] font-[750] text-[#854c10]">
                  {initials}
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 end-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green"
                  />
                </span>
                <div className="hidden sm:block min-w-0">
                  <TitleLines
                    title={displayName}
                    sub={displaySub || t(T.active)}
                  />
                </div>
                <StatusTag tone="green">{t(T.active)}</StatusTag>
                <ChevronDown size={15} className="hidden md:inline-block" />
              </button>
            </div>
          </header>

          <main
            id="main"
            tabIndex={-1}
            className="mx-auto max-w-[1580px] px-[15px] pt-[18px] pb-[100px] md:p-[22px] md:pb-8 xl:px-[var(--pad)] xl:py-7"
          >
            {children}

            <footer className="no-print pt-[30px] text-center text-[12px] text-[#68776f]">
              <div>
                {t(T.brandName)} · Asia/Kabul
              </div>
              <Button
                variant="link"
                onClick={() => setGlobalModal({ type: "guide", routeKey })}
              >
                <BookOpen size={15} />
                <span>{t(T.pageGuide)} · SRS 1.5</span>
              </Button>
            </footer>
          </main>
        </div>
      </div>

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile primary navigation"
        className="hm-bottom-nav md:hidden fixed inset-x-0 bottom-0 z-10 flex gap-0.5 border-t border-line bg-white px-1.5 pt-[5px] pb-[max(5px,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_#14352c0a]"
      >
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = routeKey === item.key;
          return (
            <Link
              key={item.key}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[11px] sm:text-[12px] ${
                isActive
                  ? "font-[750] text-green before:absolute before:-top-[6px] before:h-[3px] before:w-8 before:rounded-[2px] before:bg-green"
                  : "font-[550] text-[#64776f]"
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.4 : 1.85} />
              <span className="truncate max-w-full px-0.5">{t(item.label)}</span>
            </Link>
          );
        })}

        <Link
          href="/more"
          aria-current={routeKey === "more" ? "page" : undefined}
          className={`relative flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 text-[11px] sm:text-[12px] ${
            routeKey === "more"
              ? "font-[750] text-green before:absolute before:-top-[6px] before:h-[3px] before:w-8 before:rounded-[2px] before:bg-green"
              : "font-[550] text-[#64776f]"
          }`}
        >
          <Menu size={22} strokeWidth={routeKey === "more" ? 2.4 : 1.85} />
          <span className="truncate max-w-full px-0.5">{t(T.more)}</span>
        </Link>
      </nav>

      <GlobalModals sessionUser={sessionUser} />
    </div>
  );
}
