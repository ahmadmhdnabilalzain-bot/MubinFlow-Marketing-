import type { LucideIcon } from "lucide-react";
import { EmptyState } from "../app";

/** Nothing here yet, said warmly, with what happens next. */
export function Empty({ Icon, title, lead, children, testId, compact }: {
  Icon: LucideIcon; title: string; lead?: string; testId?: string;
  compact?: boolean; children?: React.ReactNode }) {
  return <div data-testid={testId ?? "empty"}>
    <EmptyState icon={<Icon size={compact ? 18 : 22} strokeWidth={1.75} />}
      title={title} {...(lead ? { body: lead } : {})}
      {...(compact ? { className: "!py-6" } : {})}
      action={children} />
  </div>;
}
