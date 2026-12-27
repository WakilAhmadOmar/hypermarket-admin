"use client";

import React, { useEffect, useId, useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";
import { Button } from "./Button";

export function Modal({
  open,
  title,
  closeLabel = "Back",
  onClose,
  children,
}: {
  open: boolean;
  title: React.ReactNode;
  closeLabel?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  // Close when Next.js <Activity> hides the subtree
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="hm-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutsideDialog(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutsideDialog(e)) {
          onClose();
        }
        pressedOutsideRef.current = false;
      }}
    >
      {open ? (
        <div className="px-[17px] pb-[26px] sm:px-6 sm:pb-6">
          <div className="sticky top-0 z-[2] mb-3 flex items-center justify-between gap-2.5 border-b border-line bg-white py-3.5">
            <h2 id={titleId} className="flex-1">
              {title}
            </h2>
            <Button
              variant="icon"
              aria-label={closeLabel}
              title={closeLabel}
              onClick={onClose}
            >
              <X size={19} />
            </Button>
          </div>
          <div className="flex flex-col gap-3 sm:gap-4">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-24 start-1/2 z-[99] w-max max-w-[90%] rounded-[14px] bg-[#102e26] px-5 py-[11px] text-white shadow-[0_5px_25px_#14332725] transition-opacity duration-200 pointer-events-none ltr:-translate-x-1/2 rtl:translate-x-1/2 ${
        message ? "opacity-100" : "opacity-0"
      }`}
    >
      {message}
    </div>
  );
}
