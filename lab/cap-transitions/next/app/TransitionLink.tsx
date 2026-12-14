'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, MouseEvent } from 'react';
import { leave } from '../../shared/motion.js';
import { announceIntent } from '../lib/route-intent';

/** A Link that plays the exit before the router swaps the page. */
export default function TransitionLink(props: ComponentProps<typeof Link>) {
  const router = useRouter();
  async function onClick(e: MouseEvent<HTMLAnchorElement>) {
    props.onClick?.(e);
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;
    if (e.defaultPrevented || modified) return;
    e.preventDefault();
    const href = String(props.href);
    announceIntent(href);                 // camera starts flying now
    await leave(document.getElementById('main') ?? document);
    router.push(href);                    // then the swap
  }
  return <Link {...props} onClick={onClick} />;
}
