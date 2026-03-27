import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

export type ParsedDocument = {
  text: string;
  pageCount?: number;
};

export interface DocumentParser {
  parse(fileBuffer: Buffer, mimeType: string): Promise<ParsedDocument>;
}

export class UnifiedDocumentParser implements DocumentParser {
  async parse(fileBuffer: Buffer, mimeType: string): Promise<ParsedDocument> {
    if (mimeType === 'application/pdf') {
      const result = await pdfParse(fileBuffer);
      return { text: result.text, pageCount: result.numpages };
    }

    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: fileBuffer });
      return { text: result.value };
    }

    if (mimeType === 'text/plain') {
      return { text: fileBuffer.toString('utf-8') };
    }

    throw new Error(`Unsupported mime type: ${mimeType}`);
  }
}
