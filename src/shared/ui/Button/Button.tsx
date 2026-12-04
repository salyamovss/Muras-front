import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { cx } from '@/shared/lib/cx'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'ghost' | 'light' | 'link'
type Size = 'md' | 'sm'

interface CommonProps {
  variant?: Variant
  size?: Size
  icon?: ReactNode
  className?: string
  children?: ReactNode
}

function classes({ variant = 'primary', size = 'md', className }: CommonProps) {
  return cx(styles.button, styles[variant], size === 'sm' && styles.small, className)
}

export function Button({
  variant,
  size,
  icon,
  className,
  children,
  type = 'button',
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={classes({ variant, size, className })} {...rest}>
      {icon}
      {children}
    </button>
  )
}

export function ButtonLink({
  variant,
  size,
  icon,
  className,
  children,
  ...rest
}: CommonProps & LinkProps) {
  return (
    <Link className={classes({ variant, size, className })} {...rest}>
      {icon}
      {children}
    </Link>
  )
}

export function ButtonAnchor({
  variant,
  size,
  icon,
  className,
  children,
  ...rest
}: CommonProps & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={classes({ variant, size, className })} {...rest}>
      {icon}
      {children}
    </a>
  )
}
