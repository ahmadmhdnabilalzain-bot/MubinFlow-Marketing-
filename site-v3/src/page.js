// Inner pages: the styles, and the contact form when the page has one.
import "./base.css";
import "./layout.css";
import "./chapters.css";
import "./doc.css";

if (document.querySelector("form.contact")) {
  import("./contact.js").then((m) => m.wireContact());
}

// Keep the chosen sector when the language is switched.
const sw = document.querySelector(".lang");
if (sw && location.search) sw.href += location.search;
