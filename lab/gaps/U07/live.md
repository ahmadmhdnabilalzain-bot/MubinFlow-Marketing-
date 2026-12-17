# U07 live scenario, 2026-12-16

Real app (next dev, MARKETING_BASE_PATH empty) asked for /sign-up.
The page answered 500 because of a fault already on the base branch
(packages/signup/src/index.ts cannot import ./money); the error page
still carries the messages the server loaded. English, from the server:
```
services\":{\"website\":\"Website Design \u0026 Build\",\"logo\":\"Logo \u0026 Brand Identity\",\"profile\":\"Company Profile \u0026 Business Kit\"}
signup\":{\"brand\":\"MubinFlow - Marketing
shell\":{\"brand\":\"MubinFlow - Marketing
```
Arabic locale was not reachable (no language switch found for the 500 page); read from the shipped file instead:
```
{"services":{"website":"تصميم وبناء المواقع","logo":"الشعار والهوية البصرية","profile":"ملف الشركة وأدوات الأعمال"},"signup":"مبين فلو - التسويق","shell":"مبين فلو - التسويق"}
```
Generator run (npm run gen) carried nameAr and approvers into the contract:
```
235:    nameAr: "الشعار والهوية البصرية",
236:    approvers: ["account-manager", "creative-director", "managing-director"],
293:    nameAr: "تصميم وبناء المواقع",
294:    approvers: ["account-manager", "creative-director", "managing-director"],
342:    nameAr: "ملف الشركة وأدوات الأعمال",
343:    approvers: ["account-manager", "creative-director", "managing-director"],
```
