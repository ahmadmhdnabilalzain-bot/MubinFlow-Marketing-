// Pages to a PDF with pdf-lib. Text is outlines, so no font file is
// needed to open it and Arabic keeps its joins on every viewer.
import { PDFDocument, PDFName } from "pdf-lib";
import { type Page, pageOps } from "./page";

export type Meta = { title: string; author: string; subject: string;
  date: string };

export async function writePdf(pages: Page[], m: Meta): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.setTitle(m.title);
  doc.setAuthor(m.author);
  doc.setSubject(m.subject);
  doc.setProducer("MubinFlow business kit");
  doc.setCreator("MubinFlow business kit");
  doc.setCreationDate(new Date(`${m.date}T00:00:00Z`));
  doc.setModificationDate(new Date(`${m.date}T00:00:00Z`));
  for (const p of pages) {
    const page = doc.addPage([p.w, p.h]);
    const stream = doc.context.stream(pageOps(p));
    page.node.set(PDFName.of("Contents"), doc.context.register(stream));
  }
  return Buffer.from(await doc.save());
}
