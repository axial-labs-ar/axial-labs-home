import type { ReactNode } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "ghost";

type BaseProps = {
  variant?: Variant;
  children: ReactNode;
  className?: string;
  disabled?: boolean;
};

type AsLink = BaseProps & { href: string; type?: never };
type AsButton = BaseProps & { href?: never; type?: "button" | "submit" | "reset" };

type Props = AsLink | AsButton;

/** Label rolls up on hover: the visible copy exits, an aria-hidden twin enters from below. */
function Label({ children }: { children: ReactNode }) {
  return (
    <span className={styles.label}>
      <span className={styles.labelFace}>{children}</span>
      <span className={styles.labelTwin} aria-hidden="true">
        {children}
      </span>
    </span>
  );
}

export function Button({ variant = "primary", children, className, disabled, ...rest }: Props) {
  const cls = [styles.btn, variant === "primary" ? styles.primary : styles.ghost, className ?? ""]
    .filter(Boolean)
    .join(" ");

  if ("href" in rest && rest.href !== undefined) {
    return (
      <a
        href={rest.href}
        className={cls}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
      >
        <Label>{children}</Label>
      </a>
    );
  }

  return (
    <button type={(rest as AsButton).type ?? "button"} className={cls} disabled={disabled}>
      <Label>{children}</Label>
    </button>
  );
}
