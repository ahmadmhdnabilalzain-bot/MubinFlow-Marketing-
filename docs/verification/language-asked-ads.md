# 5bf: the ads order flow by language answer

Real host, form, maker, preflight and preview; the writer and
reader answers are stored text, no paid call. Run:

    cd packages/host-prod && PROOF=1 npx vitest run \
      tests/wire-ads.test.ts -t 5bf --disableConsoleIntercept

```
{"languages":["english"],
  "shown":{"en":"Fresh bread, baked at dawn in Dubai","ar":""}}
{"languages":["modern-standard-arabic"],
  "shown":{"en":"","ar":"خبز طازج يُخبز كل فجر في دبي"}}
{"languages":["english","modern-standard-arabic"],
  "shown":{"en":"Fresh bread, baked at dawn in Dubai",
     "ar":"خبز طازج يُخبز كل فجر في دبي"}}
```
