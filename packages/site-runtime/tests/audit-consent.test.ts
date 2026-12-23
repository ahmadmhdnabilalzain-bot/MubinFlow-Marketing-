import { describe, expect, it } from "vitest";
import { createStore, syncConsentMode } from "../src/consent/store";
import { decide } from "../src/consent/state";
import { checkSchema, obj, validateValue } from "../src/web-blocks";

const doc = () => ({ cookie: "", location: { protocol: "https:" },
  dispatchEvent: () => true }) as unknown as Document;

describe("consent mode", () => {
  it("queues each command the way Google tags read it", () => {
    const win = {} as Window & { dataLayer?: unknown[] };
    const store = createStore(doc());
    syncConsentMode(store, win);
    store.set(decide({ marketing: true }));
    for (const e of win.dataLayer!) {
      expect(Object.prototype.toString.call(e)).toBe("[object Arguments]");
    }
    const last = [...(win.dataLayer!.at(-1) as ArrayLike<unknown>
      & Iterable<unknown>)];
    expect(last.slice(0, 2)).toEqual(["consent", "update"]);
  });
});

describe("block props", () => {
  it("refuses a name the schema does not list", () => {
    const s = obj({});
    expect(checkSchema(s)).toEqual([]);
    for (const k of ["constructor", "toString", "hasOwnProperty"]) {
      expect(validateValue(s, { [k]: 1 })).not.toEqual([]);
    }
  });
});
