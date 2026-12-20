import Link from "next/link";
import type { ComponentProps, ComponentPropsWithRef } from "react";
import styles from "@/styles/ui.module.scss";

type ButtonAppearance = {
  variant?: "primary" | "secondary";
  className?: string;
};

function buttonClassName(variant: ButtonAppearance["variant"], className?: string) {
  const base = variant === "secondary" ? styles.quietButton : styles.primary;
  return className ? `${base} ${className}` : base;
}

export function Button({
  variant,
  className,
  type = "button",
  ...props
}: ComponentPropsWithRef<"button"> & ButtonAppearance) {
  return <button {...props} type={type} className={buttonClassName(variant, className)} />;
}

export function ButtonLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & ButtonAppearance) {
  return <Link {...props} className={buttonClassName(variant, className)} />;
}
