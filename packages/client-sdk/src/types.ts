// The shapes of every answer, taken from the client API's schemas.
// Type-only imports: nothing of the server is bundled into an app.
import type { z } from "zod";
import type {
  Accounts, Devices, Done, Home, Me, Messages, Notes, OrderDetail,
  Orders, Questions, Reports, CodeSent, Tokens,
} from "@payroll/marketing-client-api";

export type { Accounts, Devices, Home, Me, Messages, Notes,
  OrderDetail, Orders, Questions, Reports, Tokens };
export type Order = Orders["orders"][number];
export type Ok = z.infer<typeof Done>;
export type CodeAnswer = z.infer<typeof CodeSent>;
export type Language = "en" | "ar";
/** What a finished sign-in tells the app (never the secrets). */
export type SignedIn = { device: string; accessExpiresAt: number };
export type AuthEvent = "signed-in" | "signed-out";
