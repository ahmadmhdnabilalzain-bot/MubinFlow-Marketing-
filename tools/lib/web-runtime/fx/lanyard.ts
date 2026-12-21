// lanyard: a badge on a rope the visitor can grab and throw. The
// mount's first three lines are the name, the role and the company;
// they stay in the page for a screen reader. Reduced motion, a data
// saver or low memory keep one posed badge.
import { mountLanyard } from '@rt/fx/lanyard';
import type { Adapter } from '../core';
import { linesOf, readOnly } from './util';

export const lanyard: Adapter = async (host, p, env) => {
  const [name = '', role = '', org = ''] = linesOf(host);
  if (!name) throw new Error('lanyard: the mount needs the badge words');
  const saved = host.innerHTML;
  const show = readOnly(host);
  const want: { text: { name: string; role: string; org: string };
    links?: number; length?: number } = { text: { name, role, org } };
  if (p.links) want.links = p.links;
  if (p.length) want.length = p.length;
  const m = await mountLanyard(host, want, env);
  return { dispose() {
    m.destroy();
    show();
    host.innerHTML = saved;
  } };
};
