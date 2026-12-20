// The table of the client API: one line for each endpoint. The route
// file, the contract tests and the OpenAPI file are all read from it.
import type { z } from "zod";
import * as h from "./handlers";
import {
  Accounts, AnswerBody, Brief, CodeBody, CodeSent, Concepts, Devices, Done,
  Home, Me, MessageBody, Messages, MoreBody, Notes, Notifications,
  OrderDetail, Orders, PickBody, PushBody, PushKey, PushSaved, Questions,
  RefreshBody, Reports, TokenBody, Tokens,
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
    summary: "My chat with the agency", response: Messages,
    run: h.messages }),
  seat({ id: "say", method: "POST", path: "/messages",
    summary: "Send a message", body: MessageBody, response: Done,
    statuses: [200, 400, 401, 403, 409], run: h.say("reply") }),
  seat({ id: "confirm", method: "POST", path: "/brief/confirm",
    summary: "Confirm the brief with the confirming word",
    body: MessageBody, response: Done,
    statuses: [200, 400, 401, 403, 409], run: h.say("confirm") }),
  seat({ id: "concepts", method: "GET", path: "/orders/{id}/concepts",
    summary: "The concept previews of an order and my pick",
    response: Concepts, statuses: [200, 401, 403, 404],
    run: h.concepts }),
  seat({ id: "pick", method: "POST", path: "/orders/{id}/concepts/pick",
    summary: "Pick one concept (the client's own choice)",
    body: PickBody, response: Done,
    statuses: [200, 400, 401, 403, 404, 409], run: h.pickConcept }),
  seat({ id: "concepts-more", method: "POST",
    path: "/orders/{id}/concepts/more",
    summary: "None of these: ask for one more set of five (once)",
    body: MoreBody, response: Done,
    statuses: [200, 400, 401, 403, 404, 409], run: h.moreConcepts }),
  seat({ id: "brief", method: "GET", path: "/brief",
    summary: "My confirmed brief, read back", response: Brief,
    run: h.brief }),
  seat({ id: "brief-approve", method: "POST", path: "/brief/approve",
    summary: "Approve the brief (one click)", response: Done,
    statuses: [200, 401, 403, 409], run: h.approveBrief }),
  seat({ id: "notes", method: "GET", path: "/notes",
    summary: "My notes and where I work", response: Notes,
    run: h.notes }),
  seat({ id: "push-key", method: "GET", path: "/devices/push/key",
    summary: "The key a browser subscribes with", response: PushKey,
    statuses: [200, 401, 403, 503], run: h.pushKey }),
  seat({ id: "push-save", method: "POST", path: "/devices/push",
    summary: "Say yes to notifications on this device",
    body: PushBody, response: PushSaved,
    statuses: [200, 400, 401, 403], run: h.pushSave }),
  seat({ id: "push-remove", method: "DELETE", path: "/devices/push/{id}",
    summary: "Stop notifications on a device", response: Done,
    statuses: [200, 401, 403, 404], run: h.pushRemove }),
  seat({ id: "notifications", method: "GET", path: "/notifications",
    summary: "What I have been told, newest first",
    response: Notifications, run: h.notifications }),
  seat({ id: "notifications-read", method: "POST",
    path: "/notifications/read", summary: "Mark everything as read",
    response: Done, run: h.notificationsRead }),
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
