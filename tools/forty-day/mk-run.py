# build zz-run-social.mjs from the head's own social-run.mjs
import re
s=open('tools/lib/social-run.mjs').read()
a=s.index("      store: {")
b=s.index("releaseRunLease", a)
b=s.index("} } } };", b)
import os
here=os.path.dirname(os.path.abspath(__file__))
lease=open(os.path.join(here,'lease.js')).read().rstrip('\n')
s=s[:a]+lease+s[b:]
assert "  return { records, ws," in s
s=s.replace("  return { records, ws,","  return { records, ws, talks,",1)
open('tools/lib/zz-run-social.mjs','w').write(s)
