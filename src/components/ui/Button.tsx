"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type {
  ButtonHTMLAttributes,
  MouseEventHandler,
  ReactNode,
} from "react";

const variants = {
  primary:
    "bg-[var(--brand-lime-deep)] text-white hover:bg-[#1b7d02]",
  secondary:
    "border border-white/20 bg-black/35 text-white backdrop-blur hover:border-[var(--brand-lime-deep)] hover:text-white",
  ghost: "bg-white/5 text-white hover:bg-white/10",
} as const;

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  href?: string;
  children: ReactNode;
};

const MotionLink = motion.create(Link);

export function Button({
  variant = "primary",
  href,
  className = "",
  children,
  type = "button",
  disabled,
  onClick,
}: ButtonProps) {
  const reduceMotion = useReducedMotion();
  const classes = `btn-shine inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold tracking-wide transition-colors ${variants[variant]} ${className}`;
  const hover = reduceMotion ? undefined : { scale: 1.03, y: -1 };
  const tap = reduceMotion ? undefined : { scale: 0.98 };
  const content = (
    <>
      <span>{children}</span>
      {variant === "primary" ? <ArrowUpRight className="h-4 w-4" /> : null}
    </>
  );

  if (href) {
    const external = href.startsWith("http");
    if (external) {
      return (
        <motion.a
          href={href}
          className={classes}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
          whileHover={hover}
          whileTap={tap}
        >
          {content}
        </motion.a>
      );
    }

    return (
      <MotionLink
        href={href}
        className={classes}
        onClick={onClick as MouseEventHandler<HTMLAnchorElement> | undefined}
        whileHover={hover}
        whileTap={tap}
      >
        {content}
      </MotionLink>
    );
  }

  return (
    <motion.button
      type={type}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      whileHover={hover}
      whileTap={tap}
    >
      {content}
    </motion.button>
  );
}
