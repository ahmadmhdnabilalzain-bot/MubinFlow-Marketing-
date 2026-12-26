// The client's month (LEDGER 4wm): every post of the package, as a
// calendar and a list, each with its picture, caption, hashtags,
// platform, date and time, and the two things the client may do. The
// 48-hour review clock of each post started when the month was shown.
import { Finishing } from "../../../../components/client/finishing";
import { kit } from "../../../../server/host";
import { orderWaits } from "../../../../server/talk-shut";
import { getLocale } from "next-intl/server";
import { Refusal } from "../../../../components/refusal";
import { MonthView } from "../../../../components/client/month-view";
import { idParam } from "../../../../lib/params";
import { monthOf } from "../../../../server/social-view";
import { requireClientPerson } from "../../../../server/seat";
import { Notice } from "../../../../components/client/notice";
import {
  approveMonthPiece, approveScript, commentMonthPiece, editScript,
  pickDirection,
} from "./actions";

export default async function Month({ params, searchParams }: {
  params: Promise<{ order: string }>;
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const order = idParam((await params).order);
  const q = await searchParams;
  const lang = (await getLocale()) === "ar" ? "ar" : "en";
  const m = await monthOf(seat, seat.client, order);
  if (!m.ok) return <Refusal code={m.code} message={m.message} />;
  const said = q["e"] || q["r"]
    ? { piece: q["piece"], node: <Notice q={q} /> } : undefined;
  const held = await orderWaits((await kit()).ports.store, seat.client,
    order);
  return <>{held ? <Finishing /> : null}
    <MonthView order={order} month={m.value} lang={lang}
    {...(said ? { said } : {})} at={new Date().toISOString()}
    approve={approveMonthPiece} comment={commentMonthPiece}
    approveScript={approveScript} editScript={editScript}
    pick={pickDirection} /></>;
}
