# Private information in footage and screen recordings

Verified: 2026-12-14

Read before filming, screen-recording, editing or publishing any
footage that shows a screen, a workplace, a vehicle, a home or a
document. It says what must come out, how to prove it is out, and who
confirms. Consent for people on camera is in
[people consent in media](people-consent-in-media.md). Where the
footage goes after editing is in
[media access and retention](media-access-and-retention.md).

## 1. Why this is a legal question, not a taste question

- Personal data is anything relating to an identifiable person,
  including voice, image, electronic identifiers and location
  [S21] Art 1. A name on a screen, a face in a reflection or a phone
  number read aloud is personal data the moment it is published.
- Health, biometric and similar data is sensitive [S21] Art 1. A clinic
  screen recording that shows a patient's name beside a treatment is
  health data. Stop and use the healthcare file.
- Taking photos of third parties, or publishing scenes of private or
  family life, can be an offence under the cybercrime law [S83] Art 44.
  A bystander in a window is a third party.
- The client's own customers did not agree to appear in the client's
  advert by buying from the client. Consent for one purpose does not
  stretch to another [S21] Art 5(2).
- Confidential business information (price lists, supplier terms,
  unreleased products, admin URLs, tokens) is not protected by the
  personal data law at all. It is protected by the client's own
  confidentiality duties, which is why it is on the list below.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## 2. What must be removed (the inventory)

Treat each line as a thing to look for. The list is the check.

People and customers
- Customer names, phone numbers, emails, addresses, order numbers,
  delivery notes, booking references, Emirates ID, passport, licence,
  card numbers and the last four digits of a card.
- Anything a patient, pupil or tenant typed or said, and anything a
  clinic or school system shows about them.
- Staff names on rotas, chat windows, email previews, name badges and
  lanyards; salary, leave and performance screens.

Business and system
- Supplier names with prices, contract terms, margins, unreleased
  product, campaign or pricing files.
- Admin URLs, internal addresses, account ids, API keys, tokens,
  passwords, recovery codes, QR codes that log in.
- Notifications that slide in: email, WhatsApp, calendar, banking,
  system updates. They are the usual leak. [judgment]
- Browser tabs, bookmarks, history suggestions, autofill dropdowns,
  saved-password prompts and the profile photo and email in the corner.
- File names, folder paths and window titles that name a client or a
  project; the desktop and the recent-files list.

Place and objects
- Vehicle number plates; house, villa and flat numbers; street signs
  that locate a private home; keys; access cards; door codes.
- Documents on desks and walls, whiteboards, sticky notes, printed
  rotas, monitors in the background, reflections in glass and spectacles.
- Security cameras, control panels and layouts that show how a site is
  protected.

Sound
- Names, numbers and addresses spoken or read aloud; a phone call
  heard in the background; an audible notification that names a sender.

Metadata
- GPS and device data in image or video files, camera serial numbers,
  usernames in file paths, comments and tags, and chapter or subtitle
  files that carry the full transcript.

## 3. Prevent first: the cheapest redaction is no capture

1. Record on a demo account with invented data, never on the live one.
   Done when the account holds no real customer record.
2. Use a clean browser profile with no bookmarks, no extensions, no
   autofill, no signed-in accounts other than the demo one.
3. Switch on do-not-disturb and close mail, chat and calendar before
   the first take. Done when no notification can appear.
4. Clear the desktop and set a neutral background; use a fixed window
   size so cuts do not reveal what sat outside the crop.
5. On a physical shoot, sweep the frame for section 2 before rolling and
   again after any move; close the set to people not needed.
6. Brief the presenter: say no real names or numbers aloud.
7. Where a real system screen is the point, ask the client's data owner
   (named at intake) to approve a staged copy of the screen.

A client with no demo account gets a staged one built from invented
records in the fixture style (Tharwa Advisory: "Client A Trading LLC",
invoice 0001). Never use a real record "just for the recording".

## 4. Check on frames: the procedure

A pass that looks at a thumbnail is not a check. Done when every step
below is recorded in the frame-check record in section 7.

1. **Step through the master at full resolution**, at one-second steps
   and at every cut, every UI change and every pop-up. Pause on each
   screen change; a leak often lasts four frames. [judgment]
2. **Zoom into every region** with text, at 200 per cent. Small type
   unreadable at phone size is readable in a full-size master or a screenshot
   of the video.
3. **Check every version, not only the master.** A crop that hides a
   name in 9:16 leaves it in the 16:9 cut; a punch-in used on one
   version may be absent from another. Re-check each export and each
   cover or thumbnail frame.
4. **Search the audio.** Read the full transcript, including the
   auto-generated captions, for names, numbers and addresses. Auto
   captions and chapters are separate files that can still carry the
   words you cut.
5. **Inspect the file**, not only the picture: strip location and
   device metadata on export, then read what remains.
6. **Look for what the editor moved.** A redaction applied as a top
   layer can be dropped when a version is rebuilt. Burn it in (section
   5) and re-open the exported file, not the project.
7. **Check what was published or sent for review.** A review link, a
   preview GIF or a poster frame is a publication.

## 4b. Metadata strip, run 2026-12-14

Run here with FFmpeg 6.1.1 on a test clip carrying a title, a GPS
location and a comment naming a camera operator. Before the strip,
`ffprobe -show_entries format_tags` printed the title, `comment`,
`location` and an `encoder` tag. After
`ffmpeg -i in.mp4 -map 0 -map_metadata -1 -c copy -fflags +bitexact
-flags:v +bitexact out.mp4` the title, comment, location and encoder
were gone; only container tags remained (brand, handler name,
language), which hold no personal data. Done when `ffprobe` on the
final export shows no title, comment, location or encoder.
Traps: `-c copy` keeps the picture exactly, so a burned-in name stays;
metadata in a separate sidecar or caption file needs its own check;
photographs need their own tool for EXIF, which was not run here.

## Choosing the redaction method

- Opaque fill or crop: fits any frame holding a name, plate, ID or
  number; the default, because it cannot be reversed.
- Replace with a dummy value (demo account): fits screen recordings of a
  product, redone on invented data; the cheapest and cleanest.
- Blur or mosaic: fits a bystander's face at the edge of a street shot
  only when strong enough that no feature or text survives; never for
  text, plates or documents, where a blur can be sharpened.
- Capture again on demo data, or ask the client for a new photo, where
  redaction would hide the point of the shot.

## 5. How to redact so it holds

- Cover with an opaque shape or replace the content. A solid fill in
  the file cannot be reversed. A light blur or a coarse mosaic can be
  guessed or partly reversed, especially on short strings, digits and
  faces [judgment]. If you use blur, make it strong enough that no
  letter shape survives and check at full size.
- Cover the whole string and its context (the number and the label that
  tells a reader what it is).
- Track moving items for the whole shot, including the frames before
  and after it enters. Done when stepping frame by frame shows no
  slip.
- Replace rather than hide where the screen must still read: swap in
  invented data so the demo reads as real without being real.
- Apply on the lowest layer that holds the content, and export flat.
  Never send an editable project to anyone outside the client's own
  users: it holds the unredacted media.
- Audio: cut and replace the words; do not "beep" over a number the
  transcript still holds.

## 6. Who confirms

- The maker records the frame check and the exact versions checked.
- A second agent named as reviewer in the item's hand-off repeats steps
  1, 3 and 4 on frames the maker did not choose. Done when the reviewer
  records agree, change or object.
- The client's data owner confirms in writing when any real customer,
  patient or employee record was on screen at capture, even if removed:
  the footage is then personal data held by the agency and the owner
  decides whether it is kept (see
  [media access and retention](media-access-and-retention.md)).
- The client releases (release level, LEDGER 4a). Anything public waits
  for the client's release.
- When a check finds a leak in published media: take down only on the
  client's instruction, record the time and send it to the managing
  director now. Do not edit the published item to hide the trace.

## 7. The frame-check record

```
Item / version / export file:
Source: demo account | live system | physical set
Inventory items looked for (section 2): all | list exceptions
Master checked at one-second steps and every cut: yes | no
Versions and covers checked: list
Transcript and captions read: yes | no
Metadata stripped and read: yes | no
Redaction method: opaque fill | replaced | blur (strength)
Maker / reviewer / data owner confirmation: who, when, proof ref
Leaks found and fixed: what, where (timecode)
```

## 8. Failure modes

- Notification slides in at 00:41: caught only by stepping through. The
  fix is do-not-disturb at capture, not luck in editing.
- The 9:16 crop hides a plate and the 16:9 shows it: check every export.
- Blurred phone number still readable at 200 per cent: replace it.
- The review link shows the unredacted cut: treat review links as
  publications and share only the checked export.
- A client says "it is only our own customers' names": still personal
  data; ask the data owner for written approval or replace them.

## 9. Worked example (fictional)

Daleel Home Care wants a 30-second screen recording of Mariam's job
spreadsheet to show how a booking is handled. The recording shows 14
real customers, villa numbers, phone numbers and a technician's day
rate.
1. Do not publish it. Rebuild the sheet with invented rows (villa
   numbers 1 to 14, numbers like 050 000 0001) and a rate of AED 0.
2. Record again on the demo sheet with notifications off.
3. Step through at one-second steps; read the transcript; check the
   16:9 master and the 9:16 cut and the cover.
4. The reviewer repeats steps 1, 3 and 4. Khalid, as data owner, signs
   that the original recording is deleted or held under access limits.
5. Daleel releases it (release level, LEDGER 4a).

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
