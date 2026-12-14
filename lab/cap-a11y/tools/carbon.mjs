// Sustainable Web Design Model v4 (sustainablewebdesign.org), per view.
// kWh/GB: data centre 0.055+0.012, network 0.059+0.013, device
// 0.080+0.081 (operational + embodied). Grid 494 gCO2e/kWh (global
// average, replaceable). Visitor mix is a stated assumption.
export const SWD = { dc: 0.067, net: 0.072, dev: 0.161, grid: 494,
  newRatio: 0.75, returnRatio: 0.25, cacheRatio: 0.02 };

export function carbon(bytes) {
  const gb = bytes / 1e9;
  const kwh = gb * (SWD.dc + SWD.net + SWD.dev);
  const mix = SWD.newRatio + SWD.returnRatio * (1 - SWD.cacheRatio);
  const mg = kwh * SWD.grid * mix * 1000; // milligrams CO2e per view
  return { mgCO2e: Number(mg.toFixed(2)) };
}
