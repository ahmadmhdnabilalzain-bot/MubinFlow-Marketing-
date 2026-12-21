# Audio: voiceovers and music for the social package

Written 2026-12-20 (worker w-audio). Rules in force: LEDGER 4ul, 4um
(voice male or female, any language, any Arabic dialect the client names;
music none, no lyrics, calm, other), 4ui (no cap on Claude calls; other
vendors are the owner's decision), 4tr and 4ts (nothing here is judged
"good" by us). Samples and run log: `docs/verification/audio/`.

## 1. For the owner (one page)

**What I found.** The audio route we already have works. Through the fal
account already connected I made 38 ten-second voice lines in 7 Arabic
dialects (Emirati, Egyptian, Saudi, Lebanese, Syrian, Kuwaiti, Moroccan)
plus English, male and female, and 3 music clips. No new service, no key
in any file. I cannot hear dialect quality; a native ear must (section 3).

**What I recommend (provisional until a native ear has listened).**

1. Voice, Arabic dialects: ElevenLabs Eleven v3, with one pinned voice
   per dialect and gender from its Voice Library (248 Arabic voices, tagged
   by accent); I found a voice for 12 of the 14 dialect and gender slots.
2. Second candidate for every order: xAI speech (codes ar-AE, ar-EG,
   ar-SA). It matched our script best (0.96) and costs a seventh as
   much, but covers only those three dialects.
3. A dialect with no good voice (Omani, Sudanese, Iraqi and so on): a
   Modern Standard voice reading a script written in that dialect, shown
   to the client first. Never claim a dialect not confirmed by ear.
4. Music: generated instrumental tracks from ElevenLabs Music, made
   for the wish the client gave, with a licence record kept per piece.
   Library music (Artlist or Soundstripe, client-work tier) only for a
   client who wants human-made music. No chart or trending songs, ever.
5. The wish is a field, not a sentence: music none / no lyrics / calm /
   upbeat / other, voice male or female, language, dialect. A check fails
   any piece whose audio breaks it (U4).

**Cost per month per client, every reel voiced.** Package 1 (16 pieces
a month) has 8 videos, about 8 a month; package 2 (30 pieces) has 16,
about 16; stories reuse the reel's audio (4uk, 4wn). Package 1: voice
about USD 1.1, music about USD 1.8, total about USD 3 (AED 11). Package
2: voice about USD 2.2, music about USD 3.7, total about USD 6 (AED 21).
About 0.2 to 0.3 per cent of the AED 5,000 and 8,000 prices; five takes
a reel instead of three stays under USD 8. Working in section 6.

**Decisions that are yours (money or public effect).**

- D1, spend: keep paying per use through fal (no new vendor), or open an
  ElevenLabs plan in our name (Creator, USD 22 a month list; its
  275,000 characters cover about 15 package 2 clients' voice). I
  recommend the plan once the first client pays: the commercial licence
  is then ours and written down. Not bought; waiting for you.
- D2, spend: a library music subscription (client-work tier). Price not
  confirmed; ask for an agency quote. Wait until a client asks for
  human-made music.
- D3, spend: Azure Speech as the dialect-by-locale fallback (16 Arabic
  locales, one male and one female voice each). About USD 16 per million
  characters: cents a client. Needs a key from you. Optional.
- D4, public effect: whether "AI voice" is disclosed to listeners (see the
  compliance pack); not settled here.
- D5, your ear: listen to the files named in section 3 and tell me which
  voice you accept for each dialect. This fixes the voice table.

**Not claimed.** No dialect is "authentic" until a native speaker says so.
Licence reading is from public pages, not legal advice.

## 2. Voice: providers on paper

Facts read 2026-12-20 unless marked. "Via fal" means usable today with
the credential already set up. Source numbers are in section 8.

**ElevenLabs Eleven v3 (via fal; also direct).** Dialect comes from the
voice, not a setting: v4 keeps the accent of the voice's own training
audio [S1]. The Library holds 248 Arabic voices, accents tagged by the
uploader (Egyptian, Saudi, Gulf, Kuwaiti, Levantine, Syrian, Moroccan,
Jordanian, Palestinian) [S2]. fal accepts a Library voice id (12 of 12
tried worked). Cloning: only with the speaker's consent; a professional
clone only of your own voice [repo: terms-and-rights]. Licence: Library
professional voices may be used commercially, but the owner can stop
sharing: with no notice period access ends at once, up to 2 years
otherwise [S3][S4]. Price: USD 0.10 per 1,000 characters on fal [S5];
USD 0.08 direct list [repo: pricing-and-quotas]. Free plan: no
commercial use.

**xAI speech (via fal).** Codes ar-EG, ar-SA, ar-AE; 28 built-in voices;
no clone input [S6]. USD 0.015 per 1,000 characters [S5]. Voice genders
are not stated; I took eve as female and leo as male: confirm by ear.
Terms through fal: not read.

**MiniMax Speech 2.8 HD (via fal).** Arabic by `language_boost`; only two
system Arabic voices (Arabic_CalmWoman, Arabic_FriendlyGuy), so every
dialect is the same two people reading a different script [S7]. USD 0.10
per 1,000 characters [S5]. Clone rules and licence: not read.

**Azure AI Speech (no credential here).** 16 Arabic locales with named
voices, one female and one male each: ar-AE (Fatima, Hamdan), ar-EG,
ar-SA, ar-KW (Noura, Fahed), ar-LB, ar-SY, ar-MA and nine more; HD only for
ar-EG female and ar-SA male [S8]. The only route with a named voice for
every dialect the owner listed. About USD 16 per million characters, 0.5
million free a month (secondary) [S9]. Custom voices are gated; commercial
terms not read. Not heard.

**Google Cloud (no credential here).** One Arabic code, ar-XA: 30 Chirp 3
HD voices and 8 older, male and female [S10]. No dialect choice. About USD
30 per million characters for HD (secondary) [S11]. Not heard.

**OpenAI speech (no credential here).** Voices are "optimised for
English"; Arabic is read from the text, with no dialect field [S12]. Not
tested.

**Arabic-first vendors (paper only; claims are the vendors').** FasihTTS:
16 dialects, 24 voices, commercial rights on paid plans; its comparison
page is self-published [S13]. Munsit (Abu Dhabi): Emirati, Najdi, Hijazi,
Kuwaiti voices [S14]. Any sign-up is the owner's decision.

**On paper.** Coverage: Azure best, ElevenLabs next, xAI three dialects,
Google and OpenAI none. Authenticity: unknown for all.

## 3. Voice: what I ran and what it shows

One line per dialect (about 120 characters, a shop offer), one male and one
female voice per provider that has them: 38 files, 8 to 12 seconds, 1.9 MB.
Method: `docs/verification/audio/README.md`.

Script match, Scribe transcript against the script (1.00 is exact),
male/female:

```
dialect   | ElevenLabs | xAI       | MiniMax
emirati   | 0.95/ -    | 1.00/0.89 | 0.89/1.00
egyptian  | 0.88/0.93  | 0.93/0.93 | 0.78/0.78
saudi     | 0.95/1.00  | 1.00/1.00 | 1.00/0.95
lebanese  | 0.85/0.80  | -         | 0.85/0.85
syrian    | 0.77/0.77  | -         | 0.86/0.79
kuwaiti   | 0.85/ -    | -         | 0.95/1.00
moroccan  | 0.76/0.60  | -         | 0.84/0.82
english   | 1.00/1.00  | 1.00/1.00 | 1.00/1.00
```

What this shows, and no more:

- All 38 calls returned audio of the right length, first time.
- Moroccan is the weak case (0.60 to 0.84): the words came out wrong more
  often. Syrian and Lebanese on ElevenLabs sit at 0.77 to 0.85.
- The measure checks words, not accent. Scribe writes dialect in
  standard spelling, so a low score may be the check, not the voice.
- Not judged: accent, dialect markers, naturalness, gender fit, how a
  price or brand is read. I wrote the lines, not a native speaker.

**Needs the owner's ear (in this order).** Emirati: emirati-m-
elevenlabs, emirati-m-xai, emirati-f-xai, emirati-m-minimax, emirati-f-
minimax. Then kuwaiti-*, saudi-*, egyptian-*, lebanese-*, syrian-*,
moroccan-*, and the three music-* clips. Gaps, not failures: no Emirati
or Kuwaiti female ElevenLabs voice was found; xAI has no Lebanese,
Syrian, Kuwaiti or Moroccan code.

## 4. Music: licensed sources for business posts

Public pages read 2026-12-20; not legal advice; read the primary terms
before any contract.

**Platform libraries (the in-app picker).** Meta's licensed library is for
personal use and its guidelines bar commercial use without a licence;
business accounts can lose songs. Its Sound Collection is royalty free and
cleared for commercial use, ads included [S15][S16]. TikTok steers
business accounts to its Commercial Music Library; trending sounds are
not licensed for business [S17][S18]. Our flow mixes audio into the file
we publish, so the picker is not part of it: a fallback only (whether each
publishing interface can choose a library sound is unchecked).

**Library music (human-made).**

- Artlist: two licences; the Social licence does not cover client work,
  the Pro licence does; one channel per platform on Social [S19].
- Soundstripe: a Pro tier lets you license on behalf of clients; paid
  social reach differs by tier (Business: local audience) [S20].
- Epidemic Sound: creator plan from USD 5.99 a month, personal channels
  (secondary); the agency tier was not priced [S21]. Artlist and
  Soundstripe prices: not confirmed. Proof: a per-track or per-project
  certificate, stored with the piece.

**Generated music.**

- ElevenLabs Music: commercial rights on every paid plan, online and
  offline except film, TV, radio and games below Enterprise; no
  attribution from Starter; no artist, title or lyric in a prompt; the
  tier at creation governs the file; we must clear output before
  publishing [S1]. USD 0.15 a minute list. `force_instrumental`
  guarantees no vocals; C2PA signing optional.
- Suno: Free is non-commercial (Suno owns the song); Pro (USD 10 a month,
  8 yearly) and Premier give rights to songs made while subscribed;
  download pool 20 a month on Pro (secondary) [S22]. No public API
  verified, so it cannot be automated: not recommended.
- Lyria 3 returned a fixed 30 second clip; MiniMax Music did not finish
  in two minutes. Their commercial terms were not read: hold.

**Clips made:** calm and upbeat (ElevenLabs), calm (Lyria 3). Instrumental
was set by request, not heard; U4 checks it by machine.

**Filtering by the client's wish.**

- None: no music stem; voice, ambient sound and captions only.
- No lyrics: instrumental flag on, plus a speech check on the finished
  track (any words found rejects it).
- Calm: slow, no drums, piano or pads; upbeat: mid tempo, light
  percussion. The prompt template is a table row.
- Religious or other: ask what the client accepts (none, voice only,
  sound effects only) and record it. We do not rule on what is
  permitted; the client's words decide.

**Proof of licence per piece.** One record per published reel: piece id,
source (generator or library), model or track id, plan or licence tier
and date at creation, the prompt, a hash of the audio file, platforms
covered, the certificate or terms link, the C2PA mark if signed. A piece
without a record does not publish.

## 5. Rubric for judging dialect (for the native listener)

Score each Arabic file 0 to 2; no file passes with a 0.

1. Words: script match 0.90 or more is 2, 0.75 to 0.89 is 1, else 0
   (machine, section 3).
2. Dialect markers (native ear). Egyptian: hard g for ج, glottal stop for
   ق, "أوي". Levantine: glottal ق, "كتير", "رح", "عم". Gulf: "وايد" or
   "مرّة", "شلون", "الحين". Moroccan: "بزاف", "ديال", dropped vowels.
   Prompts for the listener, not a standard.
3. Naturalness: stress, breath, no robotic rhythm, no English accent.
4. Fit and reading: gender, age and tone suit a business reel; a price, a
   phone number, a brand and an English word are read right.

Pass: no zero and item 2 at 1 or more from a native speaker of that
dialect. Without such a speaker the voice is "unconfirmed" and the client
is told. The agent never marks Arabic delivery approved itself.

## 6. Costs worked and build units

**Working.** A month holds the videos of the package: package 1, 8;
package 2, 16 (default 8 and 8). A script is about 450 characters (30
seconds), three takes: 1,350 a reel, so 10.8 and 21.6 thousand a month.
At USD 0.10 per 1,000: USD 1.1 and 2.2 (xAI rate: 0.2 and 0.4). Music: 30
seconds at USD 0.15 a minute is 0.075, three candidates a reel is 0.23,
so USD 1.8 and 3.7 (ElevenLabs direct price; fal's music price not
read). AED at 3.6725 to the dollar. Spend in this run: about USD 1.2,
from price tables (fal returns no cost); logged, no cap, nothing unusual.

**Build units** (lead starts each; file sets apart; spend only where marked).

- U1 Voice router: language, dialect, gender, tone in; ordered candidate
  voices from a table out; audition renders; a fal audio adapter with
  price rows and a cost log per call. `packages/media-gen`.
- U2 Voice table and Arabic page: 14 dialect and gender slots, ids,
  "native confirmed" flag, fallback; fix the Gulf page. `skills/
  elevenlabs`. Needs D5.
- U3 Voice check: script match threshold per dialect, length, loudness.
  `tools`, `evals`.
- U4 Music maker and wish filter: wish to prompt and flags; none path;
  speech check for "no lyrics". `packages/media-gen`.
- U5 Licence record and publish gate, mapped in `org/ledger-map/`.
- U6 Briefing questions: voice, music, any dialect, the no-voice branch.
  `skills/client-onboarding`.
- U7 Listening sheet for the 38 files; answers recorded.
- U8 Live run (4kg): one real order with voice, music and a record; D1
  decides fal or a direct plan. U9 (optional, D3): Azure adapter and key.

## 7. Open risks

- A Library voice can vanish (no notice period: at once). Pin the id per
  client, keep a second voice per dialect, check on each order.
- Terms for voices reached through fal were not read; D1 removes that.
- Scribe cannot judge accent, and no native listener is available to
  the agents: the rubric needs one.

## 8. Sources (read 2026-12-20 unless noted)

- S1 Repo: skills/elevenlabs (arabic-and-gulf, terms-and-rights,
  pricing-and-quotas, music-api), verified 2026-12-10 to 14.
- S2 https://json2video.com/ai-voices/elevenlabs/languages/arabic/
- S3 https://elevenlabs.io/docs/eleven-creative/voices/voice-library
- S4 https://elevenlabs.io/vla (Voice Library Addendum, 6 March 2026)
- S5 https://fal.ai/pricing
- S6, S7 fal model pages for xai/tts/v1 and fal-ai/minimax/speech-2.8-hd;
  schemas read from fal's OpenAPI.
- S8 learn.microsoft.com/azure/ai-services/speech-service/language-support
- S9 https://www.aguidetocloud.com/ai-mapper/azure-ai-speech/ (secondary)
- S10 docs.cloud.google.com/text-to-speech/docs/list-voices-and-types
- S11 offlinetts.com/blog/tts-pricing-comparison-2026/ (secondary)
- S12 https://developers.openai.com/api/docs/guides/text-to-speech
- S13 https://www.fasihtts.com/en/compare/arabic-dialect-tts-tools
- S14 https://taliiq.com/blog/arabic-voice-ai-speech-providers-by-dialect
- S15 https://www.facebook.com/legal/music_guidelines
- S16 https://www.sirency.com/blog/instagram-music-business-account
  (secondary; cites help.instagram.com/402084904469945)
- S17 tiktok.com/discover/tiktok-commercial-music-library-for-use-with-promotion
- S18 https://audiodrome.net/for-creators/tiktok-commercial-sounds/ (secondary)
- S19 https://artlist.io/help-center/privacy-terms/artlist-license/
- S20 https://www.soundstripe.com/library/pricing
- S21 finance.yahoo.com/news/best-royalty-free-music-2025-090000575.html
  (secondary)
- S22 https://magichour.ai/blog/suno-pricing and
  melodycraft.app/pl/tutorials/suno-pricing (secondary; Suno's own page
  not read)
- Fal endpoints and settings used: `docs/verification/audio/README.md`.
