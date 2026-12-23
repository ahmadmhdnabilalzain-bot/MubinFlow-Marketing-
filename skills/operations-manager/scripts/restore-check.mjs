// Checks a backup log against recovery targets: freshness (RPO), restore
// test age, and measured restore time (RTO). See library/g12/.
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const HOUR = 3600000;
const DAY = 24 * HOUR;

export function restoreCheck({ now, backups, drills, rpoHours, rtoMinutes,
  maxDrillAgeDays = 90 }) {
  const findings = [];
  const t = Date.parse(now);
  const good = backups.filter((b) => b.ok).map((b) => Date.parse(b.at));
  if (good.length === 0) {
    findings.push('no successful backup on record');
  } else {
    const age = (t - Math.max(...good)) / HOUR;
    if (age > rpoHours) {
      findings.push(`newest good backup is ${age.toFixed(1)} h old, `
        + `target ${rpoHours} h`);
    }
  }
  const passed = drills.filter((d) => d.ok);
  if (passed.length === 0) {
    findings.push('no passing restore test on record');
  } else {
    const last = passed.reduce((a, b) =>
      (Date.parse(a.at) > Date.parse(b.at) ? a : b));
    const days = (t - Date.parse(last.at)) / DAY;
    if (days > maxDrillAgeDays) {
      findings.push(`last passing restore test ${Math.floor(days)} days `
        + `ago, limit ${maxDrillAgeDays}`);
    }
    if (last.minutes > rtoMinutes) {
      findings.push(`restore took ${last.minutes} min, target `
        + `${rtoMinutes} min`);
    }
  }
  return { ok: findings.length === 0, findings };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const r = restoreCheck(JSON.parse(fs.readFileSync(process.argv[2], 'utf8')));
  console.log(r.ok ? 'OK' : `FIX: ${r.findings.join('; ')}`);
}
