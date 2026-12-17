# Planted faults, w-floor-a (2026-12-17)

Each rule is enforced by an existing checker. A fault is planted,
the failure recorded, the fault removed, the pass recorded.

## 1. Line length (check-lines)
```
skills/web-developer/library/floor/hardware.md:195 exceeds 80 characters
```
after removal:
```
line length ok (max 80)
```

## 2. Cited source missing from sources.md (validate-pack citations)
```
FAIL citations: skills/web-developer/library/floor/hardware.md:178 cites 
S46142, which is not in sources.md
FAIL citations: skills/web-developer/library/floor/hardware.md:180 cites 
S46142, which is not in sources.md
FAIL citations: skills/web-developer/library/floor/hardware.md:182 cites 
S46142, which is not in sources.md
FAIL citations: skills/web-developer/library/floor/hardware.md:191 cites 
S46142, which is not in sources.md
```
after removal:
```
PASS sources
PASS citations
  sources: 1082 (P 842, S 54, X 186)
```

## 3. Source never cited (validate-pack citations)
```
FAIL router: skills/web-developer/library/floor/hardware.md file is not linked 
from SKILL.md or its library index
FAIL router: skills/web-developer/library/floor/software-2.md file is not 
linked from SKILL.md or its library index
FAIL router: skills/web-developer/library/floor/software-3.md file is not 
linked from SKILL.md or its library index
FAIL router: skills/web-developer/library/floor/software.md file is not linked 
from SKILL.md or its library index
FAIL citations: skills/web-developer/sources.md:9362 S46999 is never cited in 
the pack
```
after removal:
```
PASS citations
```
