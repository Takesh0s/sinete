import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Variant = "primary" | "secondary" | "ghost";
type Size = "md" | "sm";

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconLeft?: IconName;
  block?: boolean;
  children: ReactNode;
  className?: string;
}

function classes({ variant = "primary", size = "md", block, className }: Common): string {
  return ["btn", `btn--${variant}`, `btn--${size}`, block ? "btn--block" : "", className ?? ""]
    .join(" ")
    .trim();
}

function Content({ icon, iconLeft, children, size }: Common) {
  const px = size === "sm" ? 16 : 18;
  return (
    <>
      {iconLeft && <Icon name={iconLeft} size={px} />}
      <span>{children}</span>
      {icon && <Icon name={icon} size={px} />}
    </>
  );
}

export function Button({
  variant,
  size,
  icon,
  iconLeft,
  block,
  className,
  children,
  type = "button",
  ...rest
}: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  const common = { variant, size, icon, iconLeft, block, className, children };
  return (
    <button type={type} className={classes(common)} {...rest}>
      <Content {...common} />
    </button>
  );
}

export function ButtonLink(props: Common & { href: string; prefetch?: boolean }) {
  return (
    <Link href={props.href} className={classes(props)} prefetch={props.prefetch}>
      <Content {...props} />
    </Link>
  );
}
