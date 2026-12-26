import type { BrowserQRCodeReader } from '@zxing/browser';
import type { PDFDocumentProxy } from 'pdfjs-dist';

const maxSide = 2048;

export class TicketFileError extends Error {}

export async function readTicketFile(file: File): Promise<string> {
  const pdf = file.type === 'application/pdf' || (!file.type && /\.pdf$/i.test(file.name));
  const image = ['image/png', 'image/jpeg', 'image/webp'].includes(file.type)
    || (!file.type && /\.(png|jpe?g|webp)$/i.test(file.name));
  if (!pdf && !image) {
    throw new TicketFileError('Hãy chọn vé PDF hoặc ảnh PNG, JPG, WebP.');
  }

  const { BrowserQRCodeReader } = await import('@zxing/browser');
  const reader = new BrowserQRCodeReader();
  const value = pdf ? await readPdf(file, reader) : await readImage(file, reader);
  if (!value) {
    throw new TicketFileError('Không tìm thấy mã QR. Hãy chọn vé PDF còn mã QR hoặc ảnh rõ nét, đủ bốn góc mã.');
  }
  return value;
}

function decode(canvas: HTMLCanvasElement, reader: BrowserQRCodeReader): string | null {
  // Change the scan lines when a fixed, pixel-aligned QR eludes the camera decoder.
  for (const degrees of [0, 3, -5]) {
    const frame = degrees === 0 ? canvas : tilt(canvas, degrees);
    try {
      return reader.decodeFromCanvas(frame).getText();
    } catch {
      continue;
    }
  }
  return null;
}

function tilt(source: HTMLCanvasElement, degrees: number): HTMLCanvasElement {
  const frame = document.createElement('canvas');
  frame.width = source.width;
  frame.height = source.height;
  const context = frame.getContext('2d')!;
  context.translate(frame.width / 2, frame.height / 2);
  context.rotate(degrees * Math.PI / 180);
  context.drawImage(source, -frame.width / 2, -frame.height / 2);
  return frame;
}

async function readImage(file: File, reader: BrowserQRCodeReader): Promise<string | null> {
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return decode(canvas, reader);
  } finally {
    image.close();
  }
}

async function readPdf(file: File, reader: BrowserQRCodeReader): Promise<string | null> {
  const { getDocument, PDFWorker } = await import('pdfjs-dist');
  const data = await file.arrayBuffer();
  const port = new Worker(new URL('./ticket-pdf.worker.js', import.meta.url), { type: 'module' });
  const worker = PDFWorker.create({ port });
  try {
    const task = getDocument({ data, worker, isEvalSupported: false, useWasm: false, maxImageSize: 4096 * 4096 });
    try {
      const failed = new Promise<never>((_, reject) => port.addEventListener('error', reject));
      return await Promise.race([task.promise.then(pdf => readPages(pdf, reader)), failed]);
    } finally {
      await task.destroy();
    }
  } finally {
    worker.destroy();
    port.terminate();
  }
}

async function readPages(pdf: PDFDocumentProxy, reader: BrowserQRCodeReader): Promise<string | null> {
  // TicketPdfRenderer moves the QR to page two when the event details are long.
  const oneTicket = 'Hãy chọn tệp PDF của một vé hoặc ảnh của một mã QR.';
  if (pdf.numPages > 2) throw new TicketFileError(oneTicket);
  let value: string | null = null;
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const { width, height } = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(2, maxSide / Math.max(width, height)) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    const code = decode(canvas, reader);
    if (code && value && value !== code) throw new TicketFileError(oneTicket);
    if (code) value = code;
  }
  return value;
}
