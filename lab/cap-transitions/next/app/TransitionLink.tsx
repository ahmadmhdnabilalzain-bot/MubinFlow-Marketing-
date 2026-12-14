'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, MouseEvent } from 'react';
import { routeForPath } from '../../shared/routes.js';
import { cover } from '../lib/curtain';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A Link that plays the exit before the router swaps the page. */
export default function TransitionLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    props.onClick?.(e);
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;
    if (e.defaultPrevented || modified || reduce()) return;
    e.preventDefault();
    const href = String(props.href);
    await cover(routeForPath(href).palette[0]);
    router.push(href);
  }
  return <Link {...props} onClick={onClick} />;
}
