"use client";

import React, { useEffect, useId, useRef } from "react";
import { NoteBanner } from "./StatusTag";

const INPUT_CLASS =
  "w-full min-h-[45px] px-3 py-[9px] border border-[#cdd9d4] bg-white rounded-[9px] font-[450] text-[14px] min-w-0";

export function Field({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] font-[650] min-w-0">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function TextInput(
  props: React.InputHTMLAttributes<HTMLInputElement>
) {
  const { className = "", ...rest } = props;
  return <input className={`${INPUT_CLASS} ${className}`} {...rest} />;
}

export function SelectInput(
  props: React.SelectHTMLAttributes<HTMLSelectElement>
) {
  const { className = "", children, ...rest } = props;
  return (
    <select className={`${INPUT_CLASS} ${className}`} {...rest}>
      {children}
    </select>
  );
}

export function CheckboxField({
  label,
  checked,
  defaultChecked,
  name,
  required,
  onChange,
}: {
  label: React.ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  name?: string;
  required?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-[40px] cursor-pointer items-center gap-2.5 text-[14px]">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        defaultChecked={defaultChecked}
        required={required}
        onChange={onChange ? (e) => onChange(e.target.checked) : undefined}
        className="h-[19px] w-[19px] shrink-0"
      />
      <span>{label}</span>
    </label>
  );
}

export function FileField({
  label,
  name = "file",
  accept = "image/*,.pdf",
  required = true,
  capture,
}: {
  label: React.ReactNode;
  name?: string;
  accept?: string;
  required?: boolean;
  capture?: "environment" | "user";
}) {
  return (
    <Field label={label}>
      <input
        name={name}
        type="file"
        accept={accept}
        required={required}
        capture={capture}
        className={`${INPUT_CLASS} text-[13px]`}
      />
    </Field>
  );
}

export function OtpField({
  label,
  demoHint,
  pattern = "123456",
  name = "otp",
}: {
  label: React.ReactNode;
  demoHint: React.ReactNode;
  pattern?: string;
  name?: string;
}) {
  const id = useId();
  return (
    <>
      <Field label={label}>
        <input
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          pattern={pattern}
          required
          autoComplete="off"
          maxLength={6}
          className={INPUT_CLASS}
        />
      </Field>
      <NoteBanner tone="soft">{demoHint}</NoteBanner>
    </>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div role="alert" className="font-[550] text-red text-[13px]">
      {message}
    </div>
  );
}

export function TabStrip({
  items,
  activeIndex,
  onSelect,
}: {
  items: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = activeRef.current;
    const parent = el?.parentElement;
    if (!el || !parent) return;
    parent.scrollLeft +=
      el.getBoundingClientRect().left -
      parent.getBoundingClientRect().left -
      (parent.clientWidth - el.offsetWidth) / 2;
  }, [activeIndex]);

  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-1.5 [scrollbar-width:thin]">
      {items.map((label, idx) => {
        const active = idx === activeIndex;
        return (
          <button
            key={idx}
            ref={active ? activeRef : undefined}
            type="button"
            aria-pressed={active}
            onClick={() => onSelect(idx)}
            className={`shrink-0 min-h-[42px] max-md:min-h-[44px] rounded-[10px] px-[11px] md:px-3.5 py-2 text-[13px] md:text-[14px] font-[650] transition-colors ${
              active
                ? "bg-mint text-green"
                : "bg-transparent text-muted hover:bg-[#eff7f3]"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
