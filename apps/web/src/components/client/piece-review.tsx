// One post waiting for the client: its picture, its caption in both
// languages, and the two things they may do: approve it, or ask a
// revision round (two). Phone first; every word comes from the page, in the
// reader's language (the `social` group of org/client-arabic/).
import { Badge, Button, Card, Textarea } from "../app";
import type { PieceState } from "@payroll/marketing-worker-service";
import { WordGuard }
  from "./word-guard";

export type ReviewWords = Record<"title" | "captionEn" | "captionAr"
  | "approve" | "change" | "hint" | "send" | "standIn" | "waiting"
  | "approved" | "revising" | "held" | "noPicture", string>;

const TONE = { waiting: "mark", approved: "ok", revising: "info",
  held: "neutral" } as const;

export function PieceReview({ piece, order, words, picture, approve,
  comment }: { piece: PieceState; order: string; words: ReviewWords;
  picture: string; approve: (f: FormData) => Promise<void>;
  comment: (f: FormData) => Promise<void> }) {
  const waiting = piece.status === "waiting";
  const hidden = <>
    <input type="hidden" name="order" value={order} />
    <input type="hidden" name="piece" value={piece.id} /></>;
  return <Card className="grid gap-4" data-testid="piece-review">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="app-t-h3">{words.title}</h2>
      <Badge tone={TONE[piece.status]}>{words[piece.status]}</Badge>
    </div>
    <img src={picture} alt={words.noPicture} width={720} height={900}
      className="aspect-[4/5] w-full rounded-app-card object-cover" />
    {piece.standIn ? <p className="app-t-small">{words.standIn}</p> : null}
    <div className="grid gap-3">
      {piece.caption.en ? <div>
        <p className="app-t-label">{words.captionEn}</p>
        <p dir="ltr" lang="en" className="app-t-body whitespace-pre-line">
          {piece.caption.en}</p></div> : null}
      {piece.caption.ar ? <div>
        <p className="app-t-label">{words.captionAr}</p>
        <p dir="rtl" lang="ar" className="app-t-body whitespace-pre-line">
          {piece.caption.ar}</p></div> : null}
    </div>
    {waiting ? <div className="grid gap-4 border-t border-app-line pt-4">
      <form action={approve}>{hidden}
        <Button type="submit" block data-testid="approve-piece">
          {words.approve}</Button></form>
      <form action={comment} className="grid gap-2">{hidden}
        <label htmlFor="change" className="app-t-label">{words.change}
        </label>
        <WordGuard kind="other">
          <Textarea id="change" name="text" dir="auto"
            required placeholder={words.hint} />
        </WordGuard>
        <Button type="submit" variant="secondary" block
          data-testid="change-piece">{words.send}</Button></form>
    </div> : null}
  </Card>;
}
