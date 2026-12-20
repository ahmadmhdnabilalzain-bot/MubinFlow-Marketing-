// The shapes of every answer and body, from api-types.gen.ts (made
// from docs/api/client-v1.json). No server code is imported.
import type { Bodies, Responses } from "./api-types.gen";

export type { Bodies, Responses };
export type Me = Responses["me"];
export type Home = Responses["home"];
export type Orders = Responses["orders"];
export type Order = Orders["orders"][number];
export type OrderDetail = Responses["order"];
export type Questions = Responses["questions"];
export type Reports = Responses["reports"];
export type Accounts = Responses["accounts"];
export type Thread = Responses["messages"];
export type ThreadEntry = Thread["entries"][number];
export type Marked = Responses["read"];
export type Concepts = Responses["concepts"];
export type ConceptsChat = Responses["concepts-chat"];
export type ConceptsSaid = Responses["concepts-say"];
export type SupportForm = Responses["support-form"];
export type SupportSent = Responses["support"];
export type SupportBody = Bodies["support"];
export type Brief = Responses["brief"];
export type Notes = Responses["notes"];
export type PushKey = Responses["push-key"];
export type PushSaved = Responses["push-save"];
export type PushBody = Bodies["push-save"];
export type Inbox = Responses["notifications"];
export type Devices = Responses["devices"];
export type Tokens = Responses["token"];
export type Ok = Responses["revoke"];
export type CodeAnswer = Responses["code"];
export type ReplyBody = Bodies["say"];
export type PickBody = Bodies["pick"];
export type Language = "en" | "ar";
/** What a finished sign-in tells the app (never the secrets). */
export type SignedIn = { device: string; accessExpiresAt: number };
export type AuthEvent = "signed-in" | "signed-out";
