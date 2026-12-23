// The browser sandbox of a scene: every request goes through here.
// A request is served only from the scene folder, the kit and the kit
// fonts; anything else is refused and listed. No download, no
// dialog, no new window, no service worker, no socket.
import fs from 'node:fs';
import path from 'node:path';
import type { BrowserContext, Page, Route } from 'playwright-core';
import { kitFiles, kitFont } from './kit-build';
import type { BlockedRequest } from './types';

export const ORIGIN = 'http://scene.local';
const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.glb': 'model/gltf-binary', '.gltf': 'model/gltf+json',
  '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4',
  '.webm': 'video/webm', '.txt': 'text/plain', '.wasm': 'application/wasm',
};

export class Guard {
  readonly blocked: BlockedRequest[] = [];
  private root: string;
  constructor(folder: string) {
    this.root = fs.realpathSync(folder);
  }

  private block(url: string, reason: string): void {
    if (!this.blocked.some((b) => b.url === url)) {
      this.blocked.push({ url, reason });
    }
  }

  /** The file for a path inside the scene folder, or null. */
  private local(rel: string): string | null {
    const p = path.resolve(this.root, `.${rel}`);
    if (p !== this.root && !p.startsWith(this.root + path.sep)) return null;
    try {
      const real = fs.realpathSync(p);
      if (!real.startsWith(this.root + path.sep)) return null;
      return fs.statSync(real).isFile() ? real : null;
    } catch { return null; }
  }

  private async serveKit(route: Route, name: string): Promise<boolean> {
    const files = await kitFiles();
    const js = { contentType: 'text/javascript' };
    if (name === 'studio-kit.js') {
      await route.fulfill({ ...js, body: files.kit });
    } else if (name === 'three.js' && files.three !== null) {
      await route.fulfill({ ...js, body: files.three });
    } else if (name.startsWith('fonts/')) {
      const f = kitFont(name.slice(6));
      if (!f) return false;
      await route.fulfill({ contentType: TYPES[path.extname(name)]
        ?? 'application/octet-stream', body: f });
    } else return false;
    return true;
  }

  async handle(route: Route): Promise<void> {
    const raw = route.request().url();
    if (/^(data|blob|about):/.test(raw)) return void route.continue();
    let u: URL;
    try { u = new URL(raw); } catch {
      this.block(raw, 'not a valid address');
      return void route.abort('blockedbyclient');
    }
    if (u.origin !== ORIGIN) {
      this.block(raw, 'outside the scene folder and the kit');
      return void route.abort('blockedbyclient');
    }
    let rel: string;
    try { rel = decodeURIComponent(u.pathname); } catch {
      this.block(raw, 'not a valid address');
      return void route.abort('blockedbyclient');
    }
    if (rel.startsWith('/__kit/')) {
      if (await this.serveKit(route, rel.slice(7))) return;
      this.block(raw, 'not a file of the kit');
      return void route.abort('blockedbyclient');
    }
    const file = this.local(rel);
    if (!file) {
      this.block(raw, 'not a file inside the scene folder');
      return void route.abort('blockedbyclient');
    }
    await route.fulfill({ body: fs.readFileSync(file),
      contentType: TYPES[path.extname(file).toLowerCase()]
        ?? 'application/octet-stream' });
  }

  async install(ctx: BrowserContext): Promise<void> {
    // Peer connections do not pass the route below, so there are none.
    await ctx.addInitScript(() => {
      for (const k of ['RTCPeerConnection', 'webkitRTCPeerConnection']) {
        Object.defineProperty(window, k, { value: undefined });
      }
    });
    await ctx.route('**/*', (r) => this.handle(r));
  }

  /** Refuses sockets, dialogs and pop-ups on one page. */
  async lock(page: Page): Promise<void> {
    await page.routeWebSocket(/.*/, (ws) => {
      this.block(ws.url(), 'sockets are not allowed');
      void ws.close();
    });
    page.on('dialog', (d) => {
      this.block(`dialog: ${d.type()}`, 'dialogs are not allowed');
      void d.dismiss();
    });
    page.on('popup', (p) => {
      this.block(p.url() || 'new window', 'new windows are not allowed');
      void p.close();
    });
    page.on('download', (d) => {
      this.block(d.url(), 'downloads are not allowed');
      void d.cancel();
    });
  }
}
