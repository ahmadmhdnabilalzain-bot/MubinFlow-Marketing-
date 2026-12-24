"use client";
// The files of the intake chat, sent without leaving the page; the
// live talk above shows what stands.
import { uploadTalk } from "../../app/client/talk/actions";
import type { TalkWords } from "../../lib/talk-words";
import { Textarea } from "../app";
import { KeptForm } from "./kept-form";
import { WordGuard } from "./word-guard";

export function TalkFiles({ talk, words, labels }: { talk: string;
  words: TalkWords;
  labels: { files: string; say: string; upload: string } }) {
  return <KeptForm id={`files:${talk}`} words={words}
    button={labels.upload} send={uploadTalk} stay variant="secondary"
    className="mt-2 grid gap-2">
    <input type="hidden" name="talk" value={talk} />
    <input type="file" name="files" multiple required
      aria-label={labels.files}
      className="min-h-11 w-full min-w-0 text-sm" />
    <WordGuard kind="chat">
      <Textarea name="text" dir="auto" aria-label={labels.say} />
    </WordGuard>
  </KeptForm>;
}
