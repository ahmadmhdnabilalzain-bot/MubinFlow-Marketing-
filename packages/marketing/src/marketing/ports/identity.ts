// Identity: who is signed in, for which client, with which role. An
// agent is never a signer: a role is a client owner, a client member
// or the operator, and nothing else.
import type { MarketingRole, MarketingSigner } from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Identity refused. */
export type MarketingIdentityCode =
  | "not-signed-in" // the session is unknown or has ended
  | "not-this-client" // the signer has no part in this client
  | "wrong-role" // the signer's role is not one asked for
  | "agent-not-signer"; // an agent id was offered as a signer

type R<T extends object> =
  Promise<MarketingAnswer<T, MarketingIdentityCode>>;

/** A session's signer and the client they act for (null: operator). */
export type MarketingSession = {
  signer: MarketingSigner;
  client: string | null;
};

/** Who is signed in. */
export interface MarketingIdentity {
  /** The signer of a session; "unreadable" where the sessions cannot
   * be read, so that nobody knows. */
  current(session: string): Promise<MarketingAnswer<MarketingSession,
    MarketingIdentityCode | "unreadable">>;
  /** The signer of a session, if they may act for this client and
   * hold one of these roles. The operator may act for any client. */
  require(
    session: string, client: string, roles: readonly MarketingRole[],
  ): R<{ signer: MarketingSigner }>;
}
