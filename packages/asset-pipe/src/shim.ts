// three's GLTFExporter reads blobs with FileReader, which Node lacks.
// This is the smallest stand-in that covers what the exporter calls.
type Handler = ((ev: unknown) => void) | null;

class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onloadend: Handler = null;
  onload: Handler = null;
  onerror: Handler = null;

  private run(work: () => Promise<ArrayBuffer | string>): void {
    work().then((r) => {
      this.result = r;
      this.onload?.({});
      this.onloadend?.({});
    }, (e) => this.onerror?.(e));
  }

  readAsArrayBuffer(blob: Blob): void {
    this.run(() => blob.arrayBuffer());
  }

  readAsDataURL(blob: Blob): void {
    this.run(async () => {
      const b64 = Buffer.from(await blob.arrayBuffer()).toString("base64");
      return `data:${blob.type || "application/octet-stream"};base64,${b64}`;
    });
  }
}

export function installShim(): void {
  const g = globalThis as Record<string, unknown>;
  if (!g["FileReader"]) g["FileReader"] = NodeFileReader;
}
