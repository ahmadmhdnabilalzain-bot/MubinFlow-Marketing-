// Next calls this for every error a request ends in, on the server.
import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logRequestError } = await import("./server/request-error");
  logRequestError(err, request, context);
};
