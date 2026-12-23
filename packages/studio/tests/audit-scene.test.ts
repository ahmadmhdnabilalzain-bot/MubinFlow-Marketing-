import dgram from 'node:dgram';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { pageHtml, stagedFont } from '../src/page';
import { Guard, ORIGIN } from '../src/scenes/guard';
import { openSession } from '../src/scenes/session';

const tmp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'aud-'));

describe('a scene request', () => {
  it('with a broken escape is refused', async () => {
    const guard = new Guard(tmp());
    let aborted = '';
    await guard.handle({ request: () => ({ url: () => `${ORIGIN}/%E0%A4%A` }),
      abort: async (why: string) => { aborted = why; } } as never);
    expect(aborted).toBe('blockedbyclient');
    expect(guard.blocked).toHaveLength(1);
  });

  it('never opens a connection of its own', async () => {
    let tcp = 0;
    let udp = 0;
    const server = net.createServer((s) => { tcp += 1; s.destroy(); });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const sock = dgram.createSocket('udp4');
    sock.on('message', () => { udp += 1; });
    await new Promise<void>((r) => sock.bind(0, '127.0.0.1', r));
    const port = (server.address() as net.AddressInfo).port;
    const stun = sock.address().port;
    const folder = tmp();
    fs.writeFileSync(path.join(folder, 'index.html'), `<!doctype html><head>
<link rel="preconnect" href="http://127.0.0.1:${port}"></head><body><script>
window.VIDEO={w:64,h:64,duration:1};window.seek=()=>{};
const pc=new RTCPeerConnection({iceServers:[
 {urls:'stun:127.0.0.1:${stun}'}]});
pc.createDataChannel('x');pc.createOffer().then((o)=>
 pc.setLocalDescription(o));
</script></body>`);
    const s = await openSession({ folder, scale: 1, workers: 1,
      limits: { seekMs: 5000 } as never });
    await new Promise((r) => setTimeout(r, 1500));
    await s.close();
    server.close();
    sock.close();
    expect({ tcp, udp }).toEqual({ tcp: 0, udp: 0 });
  }, 60_000);
});

describe('two fonts with one file name', () => {
  it('are staged apart', () => {
    const [a, b] = ['one/Brand.woff2', 'two/Brand.woff2'];
    expect(stagedFont(a as string)).not.toBe(stagedFont(b as string));
    const html = pageHtml({ composition: { canvas: { width: 8, height: 8 },
      fonts: [a, b].map((file, i) => ({ id: `f${i}`, lang: 'en',
        weight: 400, file, scale: 1 })) }, sources: {},
    derived: {} } as never, '');
    expect(html).toContain(`fonts/${stagedFont(a as string)}`);
    expect(html).toContain(`fonts/${stagedFont(b as string)}`);
  });
});
