// The controls the round-two checks drive.
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MICRO_CSS, Modal, Selector, Stepper, Tooltip } from "../../src";

const style = document.createElement("style");
style.textContent = MICRO_CSS;
document.head.append(style);
const w = window as unknown as { log: string[] };
w.log = [];

function Ask() {
  const [open, setOpen] = useState(true);
  return (<Modal title="Delete?" open={open}
    onConfirm={() => w.log.push("confirmed")}
    onClose={() => { w.log.push("closed"); setOpen(false); }} />);
}
const views = {
  stepper: <Stepper lang="ar" label="Guests" defaultValue={0} />,
  selector: <Selector label="Size" options={[{ value: "a", label: "A" },
    { value: "b", label: "B" }]} />,
  tooltip: <Tooltip trigger="ID" tip="Why" />,
  modal: <Ask />,
};
const only = location.hash.slice(1) as keyof typeof views;
createRoot(document.getElementById("app")!).render(views[only]);
