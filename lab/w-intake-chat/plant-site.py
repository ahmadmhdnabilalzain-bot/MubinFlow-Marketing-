# Plants faults in the survey's logo detection (site-look), runs its test.
import subprocess, shutil
P = "packages/site-look/src/cheap.ts"
FAULTS = [
 ("the header image with logo in its class is not found", "header img, nav img", "header imgx, nav imgx"),
 ("the site icon is not found", "link[rel~=icon],link[rel=apple-touch-icon]", "link[rel~=iconx]"),
 ("the brand link with an svg is not found", "header a[href], nav a[href]", "header ax[href]"),
 ("a Next.js image address is not unwrapped", "u.pathname === \"/_next/image\"", "false"),
 ("a CSS background logo is not found", "if (u) hint(url(u), \"header-background\");", ""),
 ("a page with no hint is given the page's own address as a hint",
  "if (!v || v.trim() === \"\") return \"\";", ""),
]
def run():
    r = subprocess.run("cd packages/site-look && npx vitest run tests/read.test.ts 2>&1", shell=True, capture_output=True, text=True).stdout
    return [l.strip() for l in r.splitlines() if l.strip().startswith("\u00d7")]
for name, old, new in FAULTS:
    s = open(P).read()
    if old not in s: print("SKIP", name); continue
    shutil.copy(P, P + ".orig"); open(P, "w").write(s.replace(old, new, 1))
    try: f = run()
    finally: shutil.move(P + ".orig", P)
    print(f"FAULT: {name}\n  tests failed: {len(f)}")
    for l in f: print("   ", l)
print("RESTORED: failing tests =", len(run()))
