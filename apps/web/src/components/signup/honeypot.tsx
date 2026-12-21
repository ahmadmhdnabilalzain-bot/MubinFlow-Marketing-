import { TRAP } from "../../lib/spam-trap";

/** A field kept out of sight and out of the tab order: people leave it
 * empty, a program that fills every field does not. */
export function Honeypot() {
  return <div aria-hidden="true" data-testid="honeypot" style={{
    position: "absolute", left: "-10000px", top: "auto", width: 1,
    height: 1, overflow: "hidden" }}>
    <label>Leave this field empty
      <input type="text" name={TRAP} tabIndex={-1} autoComplete="off"
        defaultValue="" /></label>
  </div>;
}
