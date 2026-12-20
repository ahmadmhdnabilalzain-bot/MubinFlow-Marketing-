// The table of the client API: one line for each endpoint. The route
// file, the contract tests and the OpenAPI file are all read from it.
import type { z } from "zod";
import * as h from "./handlers";
import {
  Accounts, AnswerBody, CodeBody, CodeSent, Devices, Done, Home, Me,
  Marked, MessageBody, Messages, Notes, OrderDetail, Orders, Questions,
  RefreshBody, Reports, ReplyBody, TokenBody, Tokens,
} from "./schemas";

export type Route = {
  id: string; method: "GET" | "POST" | "DELETE"; path: string;
  summary: string; auth: "none" | "seat";
  body?: z.ZodType; response: z.ZodType; statuses: number[];
  query?: string[];
  /** Absent for the sign-in routes: the web app holds those. */
  run?: h.RunFor;
};

const R = [200, 401, 403] as const;
const seat = (r: Omit<Route, "auth" | "statuses"> &
  { statuses?: number[] }): Route => ({ auth: "seat",
  statuses: [...R], ...r });

export const ROUTES: Route[] = [
  seat({ id: "me", method: "GET", path: "/me", summary: "Who I am",
    response: Me, run: h.me }),
  seat({ id: "home", method: "GET", path: "/home",
    summary: "The home screen's numbers", response: Home, run: h.home }),
  seat({ id: "orders", method: "GET", path: "/orders",
    summary: "My orders and where each stands", response: Orders,
    run: h.orders }),
  seat({ id: "order", method: "GET", path: "/orders/{id}",
    summary: "One order with its timeline", response: OrderDetail,
    statuses: [200, 401, 403, 404], run: h.orderDetail }),
  seat({ id: "questions", method: "GET", path: "/questions",
    summary: "The questions only I can answer", response: Questions,
    run: h.questions }),
  seat({ id: "answer", method: "POST", path: "/questions/answers",
    summary: "Keep my answers", body: AnswerBody, response: Done,
    statuses: [200, 400, 401, 403], run: h.answer }),
  seat({ id: "reports", method: "GET", path: "/reports",
    summary: "My figures against my targets", response: Reports,
    query: ["span"], run: h.reports }),
  seat({ id: "accounts", method: "GET", path: "/accounts",
    summary: "My connected accounts", response: Accounts,
    run: h.accounts }),
  seat({ id: "messages", method: "GET", path: "/messages",
    summary: "My message thread: chats, deliveries, reminders, notices",
    response: Messages, run: h.messages }),
  seat({ id: "say", method: "POST", path: "/messages",
    summary: "Reply in a chat that takes a reply", body: ReplyBody,
    response: Done, statuses: [200, 400, 401, 403, 409],
    run: h.reply }),
  seat({ id: "read", method: "POST", path: "/messages/read",
    summary: "Mark my notices and messages read", response: Marked,
    run: h.read }),
  seat({ id: "confirm", method: "POST", path: "/brief/confirm",
    summary: "Confirm the brief with the confirming word",
    body: MessageBody, response: Done,
    statuses: [200, 400, 401, 403, 409], run: h.say("confirm") }),
  seat({ id: "notes", method: "GET", path: "/notes",
    summary: "My notes and where I work", response: Notes,
    run: h.notes }),
  { id: "code", method: "POST", path: "/auth/code", auth: "none",
    summary: "Ask for a one-time code by e-mail", body: CodeBody,
    response: CodeSent, statuses: [200, 400, 429, 503] },
  { id: "token", method: "POST", path: "/auth/token", auth: "none",
    summary: "Swap the e-mailed code for tokens", body: TokenBody,
    response: Tokens, statuses: [200, 400, 401, 403, 429, 503] },
  { id: "refresh", method: "POST", path: "/auth/refresh", auth: "none",
    summary: "Swap a refresh token for new tokens", body: RefreshBody,
    response: Tokens, statuses: [200, 400, 401, 429] },
  { id: "revoke", method: "POST", path: "/auth/revoke", auth: "none",
    summary: "End a device's sign-in", body: RefreshBody,
    response: Done, statuses: [200, 400, 429] },
  seat({ id: "devices", method: "GET", path: "/auth/devices",
    summary: "The devices signed in for me", response: Devices }),
  seat({ id: "device-end", method: "DELETE",
    path: "/auth/devices/{id}", summary: "Sign a device out",
    response: Done, statuses: [200, 401, 403, 404] }),
];
