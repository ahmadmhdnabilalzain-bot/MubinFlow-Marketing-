import { createRoot } from "react-dom/client";
import { MarketingProvider } from "../../context";
import { CSS_INDEX_VIEWS } from "./css";
import { SAMPLE_ITEMS } from "./sample";
import { IndexViews } from "./view";

const q = new URLSearchParams(location.search);
const lang = q.get("lang") === "ar" ? "ar" : "en";
const style = document.createElement("style");
style.textContent = CSS_INDEX_VIEWS + "body{margin:0;padding:24px}";
document.head.append(style);
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
createRoot(document.getElementById("root")!).render(
  <MarketingProvider lang={lang}>
    <IndexViews items={SAMPLE_ITEMS[lang]} />
  </MarketingProvider>);
