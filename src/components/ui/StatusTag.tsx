import React from "react";
import { Info, SearchX } from "lucide-react";

export type Tone = "green" | "red" | "amber" | "blue" | "purple" | "gray" | "soft";

export const TONE_CLASSES: Record<Tone, string> = {
  green: "bg-mint text-green",
  soft: "bg-mint text-green",
  red: "bg-[#fcece6] text-[#ae3826]",
  amber: "bg-[#fff1d7] text-[#874809]",
  blue: "bg-[#e8f1ff] text-[#2e5992]",
  purple: "bg-[#eee9fc] text-[#664495]",
  gray: "bg-[#eff3f1] text-[#51655c]",
};

export function StatusTag({
  tone = "green",
  icon,
  children,
}: {
  tone?: Tone;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-[5px] rounded-[8px] px-[9px] max-sm:px-[7px] py-1 text-[12px] font-[650] leading-[1.6] ${TONE_CLASSES[tone]}`}
    >
      {icon}
      {children}
    </span>
  );
}

export function NoteBanner({
  tone = "soft",
  icon,
  children,
  className = "",
}: {
  tone?: Tone;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-[12px] px-[15px] py-[13px] text-[13px] md:text-[14px] ${TONE_CLASSES[tone]} ${className}`}
    >
      <span className="mt-0.5 shrink-0">{icon ?? <Info size={18} />}</span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function KeyValuePair({
  label,
  value,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-1 py-[7px] text-[13px] md:text-[14px]">
      <span className="text-muted">{label}</span>
      <b className="text-end font-[750]">{value}</b>
    </div>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <div className="py-[46px] px-2 text-center text-muted">
      <SearchX size={28} className="mx-auto mb-3.5" />
      <p className="text-[14px]">{message}</p>
    </div>
  );
}
