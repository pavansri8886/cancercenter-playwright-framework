import { readFile } from 'node:fs/promises';
import { PDFParse } from 'pdf-parse';

export async function readPdf(path: string) {
    const pdf = new PDFParse({ data: await readFile(path) });
    try {
        const { text } = await pdf.getText();
        return text.replace(/\s+/g, ' ');
    } finally {
        await pdf.destroy();
    }
}
