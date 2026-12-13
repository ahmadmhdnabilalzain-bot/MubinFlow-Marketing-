import type { A11yCheck, Session, Step, Stop } from "./a11y-types";
import { readStop } from "./a11y-focus";
import { TABBABLE } from "./a11y-inpage";
import { stopChecks } from "./a11y-sweep";

const FIELDS = ["textbox", "combobox", "searchbox", "spinbutton"];
const SPACE = ["checkbox", "radio", "switch", "menuitemcheckbox"];

const same = (a: string, b: string): boolean => {
  const x = a.trim().toLowerCase(), y = b.trim().toLowerCase();
  return x === y || x.includes(y);
};

/** Tab on from where focus is until a control with this name has it. */
export async function seek(s: Session, name: string, field: boolean):
  Promise<{ stop: Stop | null; presses: number; seen: string[] }> {
  const n = (await s.page.evaluate(TABBABLE) as unknown[]).length;
  const seen: string[] = [];
  for (let i = 1; i <= n + 3; i++) {
    await s.page.keyboard.press("Tab");
    const st = await readStop(s.page, s.cdp, true);
    if (!st) continue;
    seen.push(st.name.trim() || st.element);
    if (same(st.name, name) && (!field || FIELDS.includes(st.role)))
      return { stop: st, presses: i, seen };
  }
  return { stop: null, presses: n + 3, seen };
}

const fail = (id: string, el: string, note: string, page: string):
  A11yCheck => ({ id, ok: false, element: el, note, page });

async function reach(s: Session, i: number, name: string, field: boolean):
  Promise<{ stop: Stop | null; checks: A11yCheck[] }> {
  const id = `step-${i}`, page = s.page.url();
  const r = await seek(s, name, field);
  if (!r.stop) return { stop: null, checks: [fail(id, `"${name}"`,
    `not reached by Tab in ${r.presses} presses; saw ${
      r.seen.slice(0, 5).join(" | ")}`, page)] };
  return { stop: r.stop, checks: [{ id, ok: true, element: r.stop.element,
    page, note: `reached in ${r.presses} Tab presses as ${r.stop.role}` },
  ...stopChecks(r.stop, page).map((c) => ({ ...c,
    id: `${id}-${c.id}` }))] };
}

async function settle(s: Session): Promise<void> {
  await s.page.waitForLoadState("domcontentloaded").catch(() => 0);
  await s.page.waitForTimeout(150);
}

/** Do one step; the checks say whether it could be done by keyboard. */
export async function doStep(s: Session, st: Step, i: number):
  Promise<A11yCheck[]> {
  const id = `step-${i}`, page = s.page.url();
  if ("go" in st) {
    await s.page.goto(new URL(st.go, s.base).href);
    return [{ id, ok: true, element: "(page)", page: s.page.url(),
      note: `went to ${st.go}` }];
  }
  if ("press" in st) {
    await s.page.keyboard.press(st.press); await settle(s);
    return [{ id, ok: true, element: "(keyboard)", page,
      note: `pressed ${st.press}` }];
  }
  if ("expect" in st) return [await expectText(s, st.expect, id)];
  const field = "fill" in st;
  const r = await reach(s, i, field ? st.fill : st.activate, field);
  if (!r.stop) return r.checks;
  if ("fill" in st) await s.page.keyboard.type(st.value);
  else await s.page.keyboard.press(st.key
    ?? (SPACE.includes(r.stop.role) ? "Space" : "Enter"));
  await settle(s);
  return r.checks;
}

async function expectText(s: Session, text: string, id: string):
  Promise<A11yCheck> {
  const page = s.page.url();
  const js = `document.body.innerText.includes(${JSON.stringify(text)})`;
  const ok = await s.page.waitForFunction(js, null, { timeout: 3000 })
    .then(() => true, () => false);
  return { id, ok, element: "(page)", page,
    note: ok ? `text found: ${text}` : `text not found: ${text}` };
}
