import React from "react";

export type ButtonVariant =
  | "default"
  | "primary"
  | "gold"
  | "soft"
  | "danger"
  | "clear"
  | "link"
  | "icon";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  full?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    "border border-[#d5dfda] bg-white text-ink hover:enabled:bg-[#eff7f3] hover:enabled:border-[#bdd4ca]",
  primary:
    "border border-transparent bg-green text-white hover:enabled:bg-pine",
  gold: "border-none bg-gold text-[#152f26] hover:enabled:bg-[#ffcf74]",
  soft: "border border-transparent bg-mint text-green hover:enabled:bg-[#d5efe2]",
  danger:
    "border border-[#ffd5cb] bg-[#fff5f1] text-red hover:enabled:bg-[#ffe8e2]",
  clear:
    "border border-transparent bg-transparent p-[7px] hover:enabled:bg-black/5",
  link: "border border-transparent bg-transparent text-green px-1.5 py-1 min-h-[36px] max-md:min-h-[40px] text-[13px] hover:enabled:underline",
  icon: "border border-transparent bg-transparent w-11 min-h-[44px] p-0 relative shrink-0 hover:enabled:bg-black/5",
};

export function Button({
  variant = "default",
  size = "md",
  full = false,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const sizeClass =
    variant === "icon" || variant === "link"
      ? ""
      : size === "sm"
      ? "min-h-[36px] max-md:min-h-[41px] text-[13px] px-3 py-1.5"
      : "min-h-[42px] max-md:min-h-[44px] text-[14px] max-sm:text-[13px] px-[15px] py-2";

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-[10px] font-[650] transition-[background,box-shadow,transform] duration-150 active:enabled:translate-y-px ${VARIANT_CLASSES[variant]} ${sizeClass} ${full ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
