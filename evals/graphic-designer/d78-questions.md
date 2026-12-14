# Questions: graphic-designer (D78 vendor reads)

Answers and files follow each question. Limits read 2026-12-14.

### Q1
A 728 x 90 banner weighs 130 KB at first load. Within the IAB
guide, does it pass, and what else limits it?

Expected answer: No. The group allows 100 kB initial load [S19708];
the file may also exceed the network's own cap, and the lower rule
applies. At most ten file requests. File: `playbooks/banners.md`

### Q2
A client wants a 15-second looping banner with a flash effect on the
logo twice per second. Which rules apply?

Expected answer: Flashing must stay at three per second or fewer
[S19703]; content that starts alone and runs past 5 seconds needs a
way to stop [S19704]; the pack also stops on the end card at 15
seconds [judgment]. File: `frameworks/accessibility.md`

### Q3
Expert: why is a 300 x 250 banner counted at 300,000 pixels in the
IAB table, not 75,000?

Expected answer: The table counts at 2x density, so width x height x
4; that puts it in the 300-500k group, 150 kB [S19708]. File:
`library/d78/vendor-reads.md`

### Q4
A Firefly image is exported, then the metadata is stripped to save a
few bytes. What is wrong?

Expected answer: Adobe's guidelines forbid removing, altering or
disabling Content Credentials [S19714]; they are applied when 100% of
pixels are generated [S19713]; Meta may then not detect the AI origin
through C2PA [S19709]. File: `playbooks/ai-images.md`

### Q5
Selection: an ad image made in a third-party tool is run on Meta and
on YouTube. How is each disclosed?

Expected answer: Meta labels it automatically if C2PA data is
detected, or the advertiser self-discloses in listed regions [S19709];
YouTube needs the AI use setting only for realistic altered or
synthetic content [S19711]. Check the page again at upload. File:
`playbooks/ai-images.md`

### Q6
Expert: the Google Ads AI label setting is switched on. Is the ad
compliant?

Expected answer: The page says using the setting does not guarantee
compliance with any regulation [S19710]; the pack never claims
compliance; send the question to `compliance`. File:
`library/d78/vendor-reads.md`

### Q7
A cookie bar sits at the bottom of a page and a button is 20 x 20 CSS
px. Which two WCAG 2.2 points fail and which figure applies?

Expected answer: Focus must not be hidden (2.4.11) and the target is
below 24 x 24 CSS px [S19707] unless spaced. File:
`frameworks/wcag-22-design.md`

### Q8
Selection: caption text on a photo has 3.8:1 contrast at 16 px
regular. Fix by what rule?

Expected answer: Text needs 4.5:1; large means 18 pt or 14 pt bold
[S19702]. Add a scrim or change colour. File: `frameworks/colour.md`

### Q9
Expert: which TikTok line in the pack is unverified, and why?

Expected answer: The label behaviour comes from a 2024 newsroom
post [S19712]; the current settings page was not read. File:
`library/d78/vendor-reads.md`

### Q10
Selection: a video thumbnail will carry the promise "VAT in 10
minutes". What does YouTube say to check after publishing?

Expected answer: Use the largest thumbnail possible, an accurate
title, and check CTR on Home and Suggested in the first 24 hours,
for videos above average impressions [S19715]. File:
`frameworks/covers-thumbnails.md`
