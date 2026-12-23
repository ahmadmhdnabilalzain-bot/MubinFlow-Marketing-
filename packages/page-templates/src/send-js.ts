// What a form on a template page does when it is pressed. One source,
// used by the HTML page and by the React and Vite exports. It posts to
// the form's own address in the shape the receiver reads
// (site-forms `createFormHandler`), and says "sent" only after the
// server has answered yes. On anything else the typed words stay.
// A preview form sends nothing and says so.

const WORDS = {
  en: { sending: "Sending…", sent: "Sent. Thank you, we have it.",
    failed: "Not sent. Your words are still here. Please try again.",
    preview: "This is a preview: nothing is sent." },
  ar: { sending: "جارٍ الإرسال…", sent: "تم الإرسال. شكرًا لك.",
    failed: "لم يتم الإرسال. ما كتبته ما زال هنا. حاول مرة أخرى.",
    preview: "هذه معاينة فقط: لا يُرسَل أي شيء." },
};

export const MARKETING_SEND_JS = `function wireForms(r) {
  var W = ${JSON.stringify(WORDS)};
  var w = W[r.getAttribute("lang")] || W.en;
  var off = [];
  // a card number is never sent: 13 to 19 digits with a good check digit
  var luhn = function (d) {
    return d.split("").reverse().reduce(function (sum, c, i) {
      return sum + (i % 2 ? (c < 5 ? c * 2 : c * 2 - 9) : Number(c));
    }, 0) % 10 === 0;
  };
  var hasCard = function (data) {
    var found = false;
    data.forEach(function (v) {
      var t = String(v).replace(/[\\u0660-\\u0669\\u06f0-\\u06f9]/g,
        function (c) { return c.charCodeAt(0) % 16; });
      (t.match(/(?<![\\d+])[2-6](?:[ .-]?\\d){12,18}(?!\\d)/g) || [])
        .forEach(function (m) {
          if (luhn(m.replace(/\\D/g, ""))) found = true;
        });
    });
    return found;
  };
  var newId = function () {
    return window.crypto && crypto.randomUUID ? crypto.randomUUID()
      : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  };
  var wire = function (f) {
    var opened = Date.now(), ticked = 0, busy = false, id = "";
    var note = f.querySelector(".mf-notice");
    if (!note) {
      note = f.appendChild(document.createElement("p"));
      note.className = "mf-notice";
      note.setAttribute("role", "status");
    }
    var say = function (text, state) {
      note.hidden = false;
      note.textContent = text;
      f.setAttribute("data-state", state);
    };
    var set = function (name, value) {
      var i = f.elements.namedItem(name);
      if (i) i.value = value;
    };
    var lock = function (on) {
      f.querySelectorAll("input,textarea").forEach(function (i) {
        i.readOnly = on;
      });
      var b = f.querySelector("[type=submit]");
      if (b) b.disabled = on;
    };
    var tick = function (e) {
      if (e.target.name === "consent") {
        ticked = e.target.checked ? Date.now() : 0;
      }
    };
    var done = function (ok) {
      busy = false;
      lock(false);
      if (!ok) return say(w.failed, "failed");
      f.reset();
      ticked = 0;
      opened = Date.now();
      say(w.sent, "sent");
    };
    var send = function (e) {
      e.preventDefault();
      if (f.hasAttribute("data-mt-preview")) {
        return say(w.preview, "preview");
      }
      if (busy) return;
      if (hasCard(new FormData(f))) {
        return say(f.getAttribute("data-card") || w.failed, "failed");
      }
      busy = true;
      // an unanswered try keeps its id, so the receiver acts once;
      // an answered one takes a fresh id
      id = id || newId();
      set("submissionId", id);
      // a page left open counts as opened under a day ago
      var oldest = Date.now() - 82800000;
      set("openedAt", Math.max(opened, oldest));
      set("consentAt", Math.max(ticked || Date.now(), oldest));
      var body = new URLSearchParams(new FormData(f));
      lock(true);
      say(w.sending, "sending");
      var stop = window.AbortSignal && AbortSignal.timeout
        ? AbortSignal.timeout(20000) : undefined;
      fetch(f.getAttribute("action"),
        { method: "POST", body: body, signal: stop })
        .then(function (res) {
          return res.json().then(function (a) {
            id = "";
            return res.ok && !!a && a.ok === true;
          });
        })
        .catch(function () { return false; })
        .then(done);
    };
    f.addEventListener("change", tick);
    f.addEventListener("submit", send);
    off.push(function () {
      f.removeEventListener("change", tick);
      f.removeEventListener("submit", send);
    });
  };
  r.querySelectorAll(
    "form[data-form],form[data-mt-send],form[data-mt-preview]"
  ).forEach(wire);
  return function () { off.forEach(function (f) { f(); }); };
}`;
