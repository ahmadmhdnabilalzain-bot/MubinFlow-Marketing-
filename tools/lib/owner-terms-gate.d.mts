export function gateClientText(text: string, where: string): string;
export function clientTextFaults(text: string, where: string,
  theirs?: readonly string[], own?: boolean): {
  id: string; term: string; line: string }[];
