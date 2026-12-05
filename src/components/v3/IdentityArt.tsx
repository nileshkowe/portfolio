import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import "./IdentityArt.css";

type SharedIdentityProps = {
  className?: string;
};

type IdentityMarkProps = SharedIdentityProps & {
  size?: number;
  label?: string;
};

type IdentityRibbonProps = SharedIdentityProps & {
  /** Normalized 0–1 progress across the identity chapter. */
  progress?: number;
};

export function IdentityMark({ className = "", size = 40, label }: IdentityMarkProps) {
  return (
    <svg
      className={`v3-identity-mark ${className}`.trim()}
      viewBox="0 0 48 48"
      width={size}
      height={size}
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {label ? <title>{label}</title> : null}
      <path
        d="M8 39V9L24 39V9M30 9v30m0-15L41 9M30 24l11 15"
        stroke="currentColor"
        strokeWidth="2.7"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export function IdentityLockup({ className = "" }: SharedIdentityProps) {
  return (
    <Link
      className={`v3-identity-lockup ${className}`.trim()}
      href="/"
      aria-label="Nilesh Kowe — In Progress"
    >
      <IdentityMark className="v3-identity-lockup__mark" size={38} />
      <span className="v3-identity-lockup__type">
        <span className="v3-identity-lockup__name">Nilesh Kowe</span>
        <span className="v3-identity-lockup__state">In progress <i aria-hidden="true">/</i> 2026</span>
      </span>
    </Link>
  );
}

export function IdentityRibbon({ progress = 1, className = "" }: IdentityRibbonProps) {
  const normalizedProgress = Number.isFinite(progress)
    ? Math.min(1, Math.max(0, progress))
    : 1;
  const rotation = -10 + normalizedProgress * 20;
  const scale = 0.9 + normalizedProgress * 0.1;
  const rise = 3 - normalizedProgress * 6;
  const style = {
    opacity: 0.22 + normalizedProgress * 0.78,
    transform: `translate3d(0, ${rise}%, 0) rotate(${rotation}deg) scale(${scale})`,
  } satisfies CSSProperties;

  return (
    <div
      className={`v3-identity-ribbon ${className}`.trim()}
      style={style}
      role="presentation"
      aria-hidden="true"
    >
      <Image
        className="v3-identity-ribbon__image"
        src="/v3/brand/folded-ribbon.svg"
        alt=""
        width={1000}
        height={800}
        sizes="(max-width: 700px) 126vw, 90vw"
        draggable={false}
      />
    </div>
  );
}

export function IdentityWordmark({ className = "" }: SharedIdentityProps) {
  return (
    <Image
      className={`v3-identity-wordmark ${className}`.trim()}
      src="/v3/brand/wordmark.svg"
      alt="Nilesh Kowe — In Progress"
      width={360}
      height={72}
      draggable={false}
    />
  );
}
