# Worked example: a price line in an Arabic poster (Noor Optics)

An optician (fictional) sets an A2 poster: "نظارات طبية من ٢٩٩ د.إ"
with a phone line "04 555 0100" in the same sentence.

1. Sets in use: the supplied Arabic line uses Arabic-Indic digits
   (٠ to ٩, class AN) for the price; the phone number arrived in
   European digits (class EN). Both are weak number classes, so
   neither fixes its own side; the Arabic letters beside them do not
   decide where the number sits.
2. Which set and why: the shop's signage and Arabic ads use
   Arabic-Indic digits, so the price keeps them; the phone number
   stays in European digits because callers dial it on a keyboard
   [judgment]. Mixed sets in one asset are a choice recorded here,
   not an accident; if the client prefers one set, the whole poster
   moves to it.
3. Isolates: "٢٩٩ د.إ" is one isolate, so the currency sign cannot
   jump to the far end of the line; "04 555 0100" is one left-to-right
   isolate with a `tel:` link on the web version.
4. Check: the text layer is extracted and read in logical order;
   the price reads 299 then the currency, the phone reads 04 555 0100
   with no reversed groups.
5. Note to the Creative Director: "Weak number classes: price AN,
   phone EN. Price set as one isolate, phone as one left-to-right
   isolate. Arabic-Indic digits kept for the price (client style)."
