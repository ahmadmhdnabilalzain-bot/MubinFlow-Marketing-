# Office cloud fonts: policy, minimum builds, and what to embed

Verified: 2026-12-14 (Microsoft's "Cloud fonts in Office", last
updated 12 March 2025 on the page, "Benefits of embedding custom
fonts", and the two Microsoft Learn privacy-control pages read today;
no Office program was run here).

Use when: a client's staff will edit a Word, PowerPoint or Excel
template, a brand font is not on their machines, a template renders
with the wrong font, or a client asks "will it look the same on my
manager's laptop". Not for: the template build (see [office
templates](../j3/office-templates.md)); the direction traps (see [Arabic
in Office tools](arabic-in-office-tools.md)).

Map: the switch values from "The admin switch"; the rule from "The
policy"; the builds from "Minimum builds"; the Arabic fonts from "In
the list"; the decision from "Choose".

## The admin switch

Cloud fonts are listed as a connected experience that downloads online
content [S34407], so that is the setting an administrator changes
[S38302][S38303]. Exact values:
- Windows, cloud fonts: registry key
  `HKCU\Software\Policies\Microsoft\office\16.0\common\privacy`,
  value `DownloadContentDisabled`, type DWORD, 1 = enabled, 2 =
  disabled [S38302]. Group Policy name: "Allow the use of connected
  experiences in Office that download online content".
- Windows, all connected experiences: same key, `DisconnectedState`,
  DWORD, 1 = enabled, 2 = disabled; disabled also switches cloud fonts
  off [S38302].
- Mac, cloud fonts: preference domain `com.microsoft.office`, key
  `OfficeExperiencesDownloadingContentPreference`, type Boolean, TRUE =
  enabled, FALSE = disabled [S38303].
- Mac, all connected experiences: same domain, key
  `ConnectedOfficeExperiencesPreference`, Boolean; FALSE also switches
  cloud fonts off [S38303].
Rules:
1. To turn cloud fonts off on Windows write 2, not 1 [S38302]. Trap:
   Microsoft's sample .reg file on the same page writes
   `dword:00000001` for every value, while its table above defines 1
   as enabled. The table governs, because it states what each value
   means; the sample is an illustration [S38302].
2. If the value is not set, the experience is on [S38302][S38303]. A
   missing font on one machine therefore means one of: the value is
   set to disabled, the host is blocked, or the app is below the
   minimum build.
3. On Mac, a user signed in with a work or school account, and a user
   of Office LTSC Standard for Mac 2024, cannot turn the experience off
   in Preferences, Privacy; only the preference does. Other users can
   [S38303].
4. The user's own route on Windows is File, Account, Manage Settings,
   Optional connected experiences [S34405]. The Learn page governs for
   an administrator, the support page for a user; both are Microsoft's.

Worked case (invented): five laptops at a clinic show Calibri in place
of Dubai. Check order: app build against "Minimum builds"; `fs.microsoft.
com` reachable; then read `DownloadContentDisabled` on one laptop. It is
2, set by the IT contractor's script. Ask the client's IT to delete the
value or set 1; restart Word. If the IT policy must stay, embed the font.

## The policy

1. Cloud fonts are fonts Microsoft 365 hosts in the cloud. Once
   downloaded, a font is available in all Office apps, and a document
   that uses one renders the same in the listed apps without being
   embedded [S34405].
2. The device must be online. On Windows the user goes to File,
   Account, Manage Settings under Account Privacy, and turns on
   Optional connected experiences; clearing the box turns off cloud
   fonts and other online services [S34405]. Cloud fonts are a
   connected experience that downloads online content, so an
   administrator or a policy can switch it off [S34407].
3. Cloud fonts are available to Microsoft 365 subscribers [S34405]. The
   Applies-to list on the page also names 2019, 2021 and 2024
   versions; the page's note limits the feature to subscribers, so a
   perpetual licence is not promised the download [S34405]
   [judgment].
4. If a font will not download, the page's first check is that
   `https://fs.microsoft.com` is not blocked by the client's IT
   [S34405]. Ask the client's IT to allow that host.
5. The list includes extra fonts for document compatibility; they
   appear in the font menu only when a file that uses them is opened
   [S34405].
6. Only Microsoft's own list is cloud-served. A brand font that is not
   on it (a licensed Arabic face, a corporate typeface) is not
   downloaded by this feature; the client installs it, or it is
   embedded (below) [S34405][S34406].

## Minimum builds

Cloud font availability by app and platform [S34405]:
- Windows: Word, PowerPoint, Excel, Outlook, OneNote and Publisher,
  build 16.0.9203 or later. The Universal (Store) apps: the same
  build; Publisher is not available there.
- macOS: Word, PowerPoint, Outlook and OneNote, build 16.17 (180909)
  or later; Excel, build 16.39 or later; Publisher not available.
- Web: Word, PowerPoint, Excel and OneNote; Outlook and Publisher not
  available.
- Android: Word, PowerPoint and Excel, build 16.0.9203 or later;
  OneNote, build 16.0.10229 or later; Outlook and Publisher not
  available.
- iOS: Word, PowerPoint, Excel, build 2.13 or later; OneNote build
  16.12.302 or later; Outlook and Publisher not available.
Note the Outlook gap: a signature or mail body that names a cloud
font does not get it in Outlook on the web, iOS or Android, and a
recipient's client decides in any case. For mail, name a system
fallback stack (see [email signatures](email-signature-clients.md)).

## In the list

Fonts the page lists that matter for an Arabic or bilingual kit
[S34405], with the version on the page:
- Arabic faces: Dubai (Light, Regular, Medium, Bold and italics,
  1.1), Sakkal Majalla (6.85), Traditional Arabic (6.84), Simplified
  Arabic (6.97), Arabic Typesetting (6.84), Kigelia Arabic (2.31) and
  Aldhabi (6.85). Segoe UI (5.67) and Tahoma (7.04) are also listed;
  that they carry Arabic is [judgment], test the template paragraph.
- Latin and system: Aptos (2.01), Calibri (6.26), Arial, Times New Roman.
- Not in the list as read: Cairo, Tajawal, Noto Naskh Arabic, Noto
  Kufi Arabic and similar open-source Arabic families, and every
  commercial Arabic brand face [S34405]. Treat each as a font the
  client must install or you must embed.
The page's list is long (over 900 files); search it for the exact
family name before promising a font. Re-read the page when a job
depends on a new face; its date above is the latest seen.

## Embedding, when the font is not on the list

1. Word and PowerPoint (Windows): File, Options, Save, "Embed fonts in
   the file" under "Preserve fidelity when sharing" [S34406].
2. Choose to embed all characters, not "only the characters used":
   the subset limits editing with that font [S34406].
3. In Word, "Do not embed common system fonts" lowers file size and
   still lets others edit; in PowerPoint the choice is "Embed all
   characters (best for editing by other people)" [S34406].
4. Use OpenType (.otf) or TrueType (.ttf); avoid PostScript fonts
   (.pfb, .pfm) [S34406].
5. A font may forbid embedding: a TrueType font carries one of four
   embedding levels (Non-embeddable, Preview/Print, Editable,
   Installable), shown under Fonts in the Windows Control Panel
   [S34406]. Check the level before you promise embedding; a brand
   font whose licence forbids it must be installed by the client.
6. Embedding also helps the online conversion to PDF, which then uses
   the embedded font if it meets the embedding rules [S34406].
7. Mac: Word and PowerPoint for Microsoft 365 for Mac can embed; the
   embeddability level is read in the Font Book app [S34406].
8. The licence is the client's to confirm; never embed a font the
   licence does not allow (see the font notes in [office
   templates](../j3/office-templates.md)).

## Choose

- A client on Microsoft 365 with the connected switch on and no brand
  font: name a cloud font (Dubai for Arabic and Latin, Aptos or Calibri
  for Latin) and ship no embedded font. Our own default, IBM Plex Sans
  Arabic, is not on the list: embed it [judgment].
  Misfit: an offline or locked-down site, or an Outlook-only item.
- A brand font not on the list: install it on the client's machines
  and embed in the files that travel; name a cloud font as the
  fallback in the style. Misfit: a licence that forbids embedding.
- A client whose IT blocks connected experiences: choose a font that
  ships with Windows (Tahoma, Segoe UI, Arial, Times New Roman, or the
  Arabic faces on Windows) or embed. Misfit: relying on the download.
- A perpetual-licence Office: embed; do not rely on cloud fonts
  [judgment].

## Worked case (invented)

A property firm's Arabic and English letter template names a licensed
Arabic face and Calibri. On the sales team's laptops the body falls
back to another face and the ligatures break. Checks in order: is the
brand face installed; is it on the cloud list (it is not); can it be
embedded (the licence says Editable: yes); is `fs.microsoft.com`
reachable (it is). Fix: ask the client's IT to install it on the five laptops,
embed all characters, and name Dubai as the fallback in the style. Then
the client runs the test paragraph in its own tool.
