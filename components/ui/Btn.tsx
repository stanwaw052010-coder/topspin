import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'dark' | 'court' | 'outline' | 'ghost-light' | 'white' | 'clay';
interface Common {
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  icon?: IconName;
  iconLeft?: IconName;
  block?: boolean;
  className?: string;
  children: ReactNode;
}

function inner(children: ReactNode, icon?: IconName, iconLeft?: IconName) {
  const label = typeof children === 'string' ? children : undefined;
  return (
    <>
      {iconLeft && <Icon name={iconLeft} size={20} className="btn-icon" />}
      {label ? (
        <span className="roll" data-label={label}>
          <span>{label}</span>
        </span>
      ) : (
        children
      )}
      {icon && <Icon name={icon} size={20} className={`btn-icon ${icon === 'arrowUpRight' ? 'up' : ''}`} />}
    </>
  );
}

const cls = ({ variant = 'dark', size = 'md', block, className }: Common) =>
  ['btn', `btn-${variant}`, size === 'lg' ? 'btn-lg' : size === 'sm' ? 'btn-sm' : '', block ? 'btn-block' : '', className ?? ''].filter(Boolean).join(' ');

export function BtnLink({ href, external, ...p }: Common & { href: string; external?: boolean } & Omit<ComponentProps<'a'>, 'href' | 'children'>) {
  const { variant, size, icon, iconLeft, block, className, children, ...rest } = p;
  const c = cls({ variant, size, block, className, children });
  if (external || /^(https?:|mailto:|tel:)/.test(href))
    return (
      <a href={href} className={c} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noopener noreferrer' : undefined} {...rest}>
        {inner(children, icon, iconLeft)}
      </a>
    );
  return (
    <Link href={href} className={c} {...(rest as object)}>
      {inner(children, icon, iconLeft)}
    </Link>
  );
}

export function Btn(p: Common & Omit<ComponentProps<'button'>, 'children'>) {
  const { variant, size, icon, iconLeft, block, className, children, type = 'button', ...rest } = p;
  return (
    <button type={type} className={cls({ variant, size, block, className, children })} {...rest}>
      {inner(children, icon, iconLeft)}
    </button>
  );
}
