import { CLIENT_WORDS_MAX } from "@payroll/marketing-client-api/limits";

// The longest video script a client may send back (LEDGER 4xa). A
// script holds a length line and, for each shot, its scene, voice line
// and on-screen text, so it is far longer than a comment on a post.
// Over the limit it is refused in words, never cut short.
export const SCRIPT_TEXT_MAX = CLIENT_WORDS_MAX;
