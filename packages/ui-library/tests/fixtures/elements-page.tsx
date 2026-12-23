// The elements the round-two checks drive.
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { MarketingDropdownMenu, MarketingProvider } from "../../src";
import { ElOtp, ElPhone } from "../../src/elements/forms/inputs";
import { ElDock, ElRail } from "../../src/elements/layout/nav";

const items = [{ id: "one", label: "One" }, { id: "two", label: "Two" }];
const views: Record<string, ReactElement> = {
  phone: <ElPhone label="Phone" name="phone" />,
  otp: <ElOtp label="Code" name="code" length={4}
    cellLabel={(i, n) => `${i} of ${n}`} />,
  dock: <ElDock label="d" items={items} defaultId="one" />,
  rail: <ElRail label="r" items={items} defaultId="one" />,
  menu: <><MarketingDropdownMenu label="Menu"
    items={[{ label: "A", href: "#a" }]} /><button>after</button></>,
};
createRoot(document.getElementById("app")!).render(<MarketingProvider
  lang="ar">{views[location.hash.slice(1)]}</MarketingProvider>);
