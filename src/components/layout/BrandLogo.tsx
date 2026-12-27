"use client";

import React from "react";
import Link from "next/link";
import { useAdmin } from "@/lib/store/admin-store";
import { T } from "@/lib/i18n/translations";

export function BrandLogo({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  const { t } = useAdmin();

  return (
    <Link
      href="/"
      aria-label="Afghan Hyperme"
      className={`inline-flex shrink-0 items-center gap-2 text-start font-[850] leading-[1.25] tracking-[-0.04em] transition-opacity hover:opacity-85 ${
        dark
          ? "w-full border-b border-white/10 px-1.5 pt-0.5 pb-6 text-[17px] xl:text-[19px] text-white"
          : compact
          ? "text-[18px] text-pine"
          : "text-[21px] text-pine"
      }`}
    >
      <svg
        width={compact ? 39 : 48}
        height={compact ? 38 : 46}
        viewBox="0 0 56 52"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M25 14Q23 3 10 5Q11 18 25 14M29 12Q30 0 44 2Q43 15 29 12"
          fill="#82bf4b"
        />
        <path d="M22 14Q30 5 38 14L51 19 43 31H13L5 19Z" fill="#ffb332" />
        <path
          d="M3 19H53L49 39Q47 47 39 48H17Q9 47 7 39Z"
          fill="#0b8866"
        />
        <path
          d="M2 19H54"
          stroke="#16a47b"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M17 31Q27 46 39 30"
          stroke="#fff"
          strokeWidth="3.6"
          strokeLinecap="round"
          fill="none"
        />
        <circle cx="18" cy="27" r="2" fill="#fff" />
        <path
          d="M34 27q3-4 6 0"
          fill="none"
          stroke="#fff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
      <span>
        {t(T.brandName)}
        <small
          className={`mt-[3px] block font-[750] ${
            dark
              ? "text-[12px] font-[450] tracking-normal text-[#c6d7e9]"
              : "text-[9px] md:text-[10px] tracking-[0.105em] ltr:tracking-normal text-[#657b71]"
          }`}
        >
          {t(T.adminConsole)}
        </small>
      </span>
    </Link>
  );
}
