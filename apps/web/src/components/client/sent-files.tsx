// The files a client sent, by name, inside their own bubble.
import { Paperclip } from "lucide-react";

export function SentFiles({ names = [] }: {
  names?: string[] | undefined }) {
  return <>{names.map((name, i) => <p key={i} data-testid="sent-file"
    className="flex min-w-0 items-center gap-2">
    <Paperclip size={16} aria-hidden className="shrink-0" />
    <bdi className="min-w-0 break-all">{name}</bdi></p>)}</>;
}
