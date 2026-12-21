# W-WEB200 platform side: rows, part 3 of 3

Grades: present, partial, missing, n/a.
Summary and ranking: `web200-platform.md`.

## B7 Security (B116-B130)

- **B116** present. tools/secret-scan.test.mjs; secrets.ts reads the key from
  the environment.
- **B117** present. No raw HTML written in src (rg: 0).
- **B118** present. See 36.
- **B119** present. httpOnly cookies; rg localStorage|sessionStorage in src: 0.
- **B120** present. See 35.
- **B121** present. All five headers set: CSP proxy.ts, HSTS, XFO DENY, nosniff,
  Referrer-Policy (next.config.ts:26-30).
- **B122** present. See 34.
- **B123** present. See 40.
- **B124** present. tests/access.test.ts, owner-scope.test.ts,
  ads-form-own-order.test.ts.
- **B125** partial. No password; health answer holds no secret value
  (serve.ts:3-4); logs not scanned. Fix S.
- **B126** partial. Magic-byte sniff (lib/talent.ts:32), body limit 100 MB
  (next.config.ts:18); rename and storage path not re-read. Fix S.
- **B127** present. rel=noopener noreferrer on 4 target=_blank links.
- **B128** n/a. No CDN script.
- **B129** partial. Sign-in answers 'bad-email' and 'no-provider' separately
  (api-v1.ts:96-97); no password to leak. Fix S.
- **B130** n/a. No analytics or pixel.

## B8 Backend (B131-B145)

- **B131** present. /api/v1 with fail(status, code, text) envelope
  (api-v1.ts:68-97).
- **B132** present. See 146.
- **B133** missing. See 147. Fix M.
- **B134** partial. See 139. Fix M.
- **B135** present. See 138.
- **B136** present. db.transaction in store.ts:34 and limit-store.ts.
- **B137** present. See 144.
- **B138** present. See 143.
- **B139** present. See 142.
- **B140** partial. See 154; the 5-10 s value is not stated. Fix S.
- **B141** present. See 140.
- **B142** missing. See 151. Fix M.
- **B143** partial. /health reports each part as on, off or not connected
  (serve.ts:2-3); no explicit database ping found. Fix S.
- **B144** partial. Failures return a code and short text; stack not shown
  (production Next). Fix S.
- **B145** partial. Dates use toISOString (shared-kv.ts:45) and a Gulf date for
  limits; not audited everywhere. Fix S.

## B9 Testing and observability (B146-B155)

- **B146** present. See 188.
- **B147** present. See 189.
- **B148** present. See 190.
- **B149** missing. See 161. Fix M.
- **B150** missing. See 163. Fix M.
- **B151** missing. See 170. Fix M.
- **B152** missing. No funnel wrapper. Fix M.
- **B153** partial. See 193 and 194. Fix M.
- **B154** present. packages/host-prod/deploy/example.env.
- **B155** present. README.md, host-prod and host-pg READMEs;
  deploy/compose.yaml.
