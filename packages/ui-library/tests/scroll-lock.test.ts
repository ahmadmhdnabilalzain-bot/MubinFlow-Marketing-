// Stacked dialogs share one page lock: it holds until the last lets go,
// then the page gets its own value back, whatever order they close in.
import { describe, expect, it } from "vitest";
import { lockScroll } from "../src/components/scroll-lock";

const page = () => ({ style: { overflow: "auto" } });

describe("lockScroll", () => {
  it("unlocks after A then B close in the order they opened", () => {
    const root = page();
    const a = lockScroll(root), b = lockScroll(root);
    a();
    expect(root.style.overflow).toBe("hidden");
    b();
    expect(root.style.overflow).toBe("auto");
  });
  it("stays locked while the first is open after the second closes", () => {
    const root = page();
    const a = lockScroll(root), b = lockScroll(root);
    b();
    expect(root.style.overflow).toBe("hidden");
    a();
    expect(root.style.overflow).toBe("auto");
  });
  it("ignores a release called twice", () => {
    const root = page();
    const a = lockScroll(root), b = lockScroll(root);
    a(); a();
    expect(root.style.overflow).toBe("hidden");
    b();
    expect(root.style.overflow).toBe("auto");
  });
});
