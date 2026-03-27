import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { DocumentService } from '@/server/services/document-service';
import { LocalStorageService } from '@/lib/storage/local-storage';

const metadataSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  category: z.string().min(2),
  versionLabel: z.string().min(1),
  originalLanguageCode: z.string().min(2),
});

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

export async function GET() {
  const docs = await prisma.document.findMany({ include: { currentVersion: true } });
  return NextResponse.json(docs);
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const parsed = metadataSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    versionLabel: formData.get('versionLabel'),
    originalLanguageCode: formData.get('originalLanguageCode'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const file = formData.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'File is required' }, { status: 400 });
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json({ error: 'Unsupported file type' }, { status: 400 });
  }

  const language = await prisma.language.findUnique({ where: { code: parsed.data.originalLanguageCode } });
  if (!language) {
    return NextResponse.json({ error: 'Unknown language' }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const documentService = new DocumentService(new LocalStorageService());

  const result = await documentService.uploadDocument({
    actorUserId: 'seed-admin',
    ...parsed.data,
    originalLangId: language.id,
    fileName: file.name,
    mimeType: file.type,
    fileBuffer: buffer,
    isMandatory: Boolean(formData.get('isMandatory')),
  });

  return NextResponse.json(result, { status: 201 });
}
