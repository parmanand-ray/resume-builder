// PDF se text nikaalna (browser me hi, pdf.js se) — server pe file upload nahi hoti.
import * as pdfjsLib from "pdfjs-dist";
import workerSrc from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;

export const extractTextFromPDF = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const pages = [];
  // Max 5 pages — resume isse lamba nahi hota
  for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // hasEOL wale items ke baad newline, taaki sections alag pehchaan me aayein
    pages.push(content.items.map((item) => item.str + (item.hasEOL ? "\n" : " ")).join(""));
  }
  const text = pages.join("\n").trim();
  if (text.length < 30) throw new Error("No text found in this PDF (it may be a scanned image)");
  return text;
};
