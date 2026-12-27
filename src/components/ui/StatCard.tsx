import React from "react";
import { TONE_CLASSES, type Tone } from "./StatusTag";

const SPARK_PATHS = [
  "M1 22L10 15L19 17L28 9L37 15L46 8L53 11L66 2L73 5",
  "M1 25L10 20L20 21L29 13L36 18L47 10L56 15L65 6L73 3",
  "M1 20L11 12L19 17L28 10L38 19L47 14L56 4L65 9L73 3",
  "M1 23L13 16L21 19L28 17L38 8L47 14L58 5L65 10L73 4",
];

const SPARK_TEXT_COLORS: Record<Tone, string> = {
  green: "text-green",
  soft: "text-green",
  red: "text-[#ae3826]",
  amber: "text-[#874809]",
  blue: "text-[#2e5992]",
  purple: "text-[#664495]",
  gray: "text-[#51655c]",
};

export function StatCard({
  icon,
  title,
  value,
  sub,
  tone = "green",
  sparkIndex = 0,
  onClick,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  value: React.ReactNode;
  sub: React.ReactNode;
  tone?: Tone;
  sparkIndex?: number;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hm-panel flex flex-col gap-[3px] md:gap-1 rounded-[17px] border border-line bg-white p-2.5 sm:p-[13px] lg:p-[15px] xl:p-[18px_20px] text-start shadow-[var(--shadow)] transition-shadow duration-200 hover:shadow-[0_6px_20px_#17372d13] min-w-0"
    >
      <div className="mb-1 md:mb-1.5 flex w-full items-center justify-between gap-2.5 flex-nowrap">
        <span
          className={`inline-grid h-8 w-8 md:h-10 md:w-10 shrink-0 place-items-center rounded-[10px] md:rounded-[12px] font-[750] ${TONE_CLASSES[tone]}`}
        >
          {icon}
        </span>
        <svg
          width="71"
          height="28"
          viewBox="0 0 74 28"
          aria-hidden="true"
          className={`w-[50px] md:w-[71px] opacity-75 ${SPARK_TEXT_COLORS[tone]}`}
        >
          <path
            d={SPARK_PATHS[sparkIndex % SPARK_PATHS.length]}
            stroke="currentColor"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="text-[13px] md:text-[14px] text-[#54665f]">{title}</span>
      <strong className="text-[20px] sm:text-[22px] xl:text-[clamp(20px,1.75vw,28px)] tracking-[-0.04em] leading-[1.25] font-[750]">
        {value}
      </strong>
      <small className="pt-0.5 text-[11.5px] md:text-[12px] font-[470] leading-[1.7] text-muted">
        {sub}
      </small>
    </button>
  );
}

export function WeeklyBarChart({
  items,
}: {
  items: { label: string; value: number; formatted: string }[];
}) {
  const max = Math.max(...items.map((x) => x.value), 1);

  return (
    <div
      dir="ltr"
      className="hm-chart-bg flex min-h-[216px] items-stretch justify-between gap-2 pt-2.5"
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const heightPx = Math.round((item.value / max) * 130);
        return (
          <div
            key={item.label}
            className="group flex flex-1 flex-col items-center justify-end gap-[5px]"
          >
            <b className="text-[11px] md:text-[13px] font-[750]">
              {item.formatted}
            </b>
            <span
              style={{ height: `${heightPx}px` }}
              className={`w-[68%] max-w-[56px] rounded-t-[8px] transition-colors ${
                isLast
                  ? "bg-[#08775a]"
                  : "bg-[#acd8c6] group-hover:bg-[#08775a]"
              }`}
            />
            <small className="flex h-7 items-end text-[12px] text-muted">
              {item.label}
            </small>
          </div>
        );
      })}
    </div>
  );
}
