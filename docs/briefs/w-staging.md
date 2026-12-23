ROLE: WORKER

Lean rules: `docs/briefs/attachments/lean-rules.md`; read it first.
Standards: docs/standards/judge-standards.md.

# W-STAGING: a private staging copy on Render, free size

The owner approved (LEDGER 4ww) a private staging deploy on the
existing Render account, at the free size, with no domain and nothing
public. Goal: prove the real server image builds and starts on Render
before launch, and list every deploy fault.

Facts:
- Render is reachable from this session at api.render.com (the
  network proxy adds the credential; never print or ask for one).
- The project already exists: `mubinflow-marketing`
  (prj-dck2gdt6e07s73ekps5g), workspace tea-dbt39oek1f9s73ann1g0.
  Create services inside it only. Never touch, change, suspend or
  delete any other service in the workspace.
- The image: packages/host-prod/deploy/Dockerfile; settings:
  packages/host-prod/deploy/example.env; guide:
  docs/plan/deploy-runbook.md.
- The repository is public; deploy from branch
  claude/magical-wright-yhgtbn.

Do:
1. Create one web service of type Docker on the free plan in that
   project, named `mubinflow-marketing-staging`, region Frankfurt,
   auto-deploy off. If the free plan refuses Docker or the size, stop
   and report; do not pick a paid plan.
2. Database: a free Render PostgreSQL in the same project
   (`mubinflow-marketing-staging-db`) if the free plan allows one;
   else the app's own embedded store if it has one. Report which.
3. Environment: only the values the app needs to start, with stubs
   or paused switches for every paid model, publisher and payment
   (nothing may call a paid service or post anything). No real keys.
   Sign-in (Supabase) left unset if the app starts without it.
4. Deploy, read the build and runtime logs through the API, fix what
   is ours (Dockerfile, start command, settings) on your branch, and
   deploy again until the health check passes or a limit outside the
   code stops it (memory, build time). Note the memory used.
5. Report: service ids, the onrender.com address (private: it is not
   linked anywhere), build time, image size, memory at start, each
   fault found and its fix, and what the paid size must have.

Never: a custom domain, a paid plan, a real key, any change outside
the mubinflow-marketing project.
Checks: node tools/check-lines.mjs; the tests of any file you change.
Time limit: 2 hours. Branch: claude/w-staging. Push there only; no
pull request. Report to the lead via send_message to
session_01MHFn2qZfGw49HcEZ9PSRiG.
