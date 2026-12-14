// EXAMPLE ONLY, not wired in. Replaces the mock with a real model while
// keeping the client unchanged: the wire format is the AI SDK UI
// message stream, which src/adapter.js already reads.
//
// The client sends UIMessage-shaped parts (untested against a live
// provider in this lab).
// Keys live only in server env (ANTHROPIC_API_KEY or your provider's
// variable). Nothing here, and nothing in src/, ever holds a key.
//
//   npm i ai @ai-sdk/anthropic zod        (server side only)
import { streamText, tool, convertToModelMessages } from 'ai';
import { anthropic } from '@ai-sdk/anthropic';
import { z } from 'zod';

export async function POST(req) {
  const { messages } = await req.json();
  const result = streamText({
    model: anthropic(process.env.PLANNER_MODEL), // name from env too
    system: 'Ask three questions, then call showPlan. Reply in the '
      + 'language of the user. Never promise results.',
    messages: convertToModelMessages(messages),
    tools: {
      // A tool call becomes a typed part the client renders as a card.
      showPlan: tool({
        description: 'Show the plan card',
        inputSchema: z.object({ title: z.string(),
          channels: z.array(z.object({ id: z.string(), pct: z.number() })) }),
      }),
    },
  });
  return result.toUIMessageStreamResponse();
}
// Client change: map part.type 'tool-showPlan' to planCard() in
// src/view.js, next to the existing 'data-plan' mapping.
