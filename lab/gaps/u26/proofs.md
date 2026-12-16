# U26 proofs: planted faults (todo lines are the blocked rows)

## 4kl: AI back in the English FAQ
    not ok 1 - 4kl: copy has no AI, in either language

## 4ih: HR product added
    not ok 1 - 4kl: copy has no AI, in either language
    not ok 2 - 4kl: footer links lead to built pages
    not ok 5 - 4ih/4ir: the eight products, live flags, no HR product
    not ok 6 - 4is: a coming-soon card is name and mark only
    not ok 9 - 4io: no VAT line and no price on the page

## 4is: a link on a coming-soon card
    not ok 6 - 4is: a coming-soon card is name and mark only
    not ok 7 - 4il/4is: Marketing leads to its home, others to contact

## 4is: a coming-soon card gets a link in the wall
    not ok 6 - 4is: a coming-soon card is name and mark only

## 4il: Marketing sent to contact
    not ok 7 - 4il/4is: Marketing leads to its home, others to contact

## 4ii: licence line removed from footer
    not ok 8 - 4ii: footer carries the licence line, both languages

## 4io: VAT line in footer
    not ok 9 - 4io: no VAT line and no price on the page

## 4kl: footer links to unbuilt contact page
    not ok 2 - 4kl: footer links lead to built pages

## all faults removed
    (no failures)

# Round 2: header, tour, rest widened; dist crawl test

## fault: link to unbuilt page in site-v2/src/render/rest.js
    not ok 3 - 4kl: after the build, every internal link has a built file

## fault: link to unbuilt page in site-v2/src/render/header.js
    not ok 3 - 4kl: after the build, every internal link has a built file

## fault: link to unbuilt page in site-v2/src/render/tour.js
    not ok 3 - 4kl: after the build, every internal link has a built file

## faults removed
    # pass 8
    # fail 0
    # todo 1
