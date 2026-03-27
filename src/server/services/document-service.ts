import crypto from 'node:crypto';
import { prisma } from '@/lib/db/prisma';
import { StoragePort } from '@/lib/storage/storage-port';

export class DocumentService {
  constructor(private readonly storage: StoragePort) {}

  async uploadDocument(input: {
    actorUserId: string;
    title: string;
    description: string;
    category: string;
    originalLangId: string;
    versionLabel: string;
    fileName: string;
    mimeType: string;
    fileBuffer: Buffer;
    isMandatory?: boolean;
  }) {
    const checksum = crypto.createHash('sha256').update(input.fileBuffer).digest('hex');

    return prisma.$transaction(async (tx) => {
      const doc = await tx.document.create({
        data: {
          title: input.title,
          description: input.description,
          category: input.category,
          originalLangId: input.originalLangId,
          createdById: input.actorUserId,
          isMandatory: Boolean(input.isMandatory),
        },
      });

      const storageKey = `documents/${doc.id}/${input.versionLabel}/${input.fileName}`;
      await this.storage.save({ key: storageKey, data: input.fileBuffer, contentType: input.mimeType });

      const version = await tx.documentVersion.create({
        data: {
          documentId: doc.id,
          versionLabel: input.versionLabel,
          fileName: input.fileName,
          mimeType: input.mimeType,
          storageKey,
          checksum,
          uploadedById: input.actorUserId,
        },
      });

      await tx.document.update({ where: { id: doc.id }, data: { currentVersionId: version.id } });

      await tx.auditLog.create({
        data: {
          actorUserId: input.actorUserId,
          action: 'DOCUMENT_CREATED',
          entityType: 'Document',
          entityId: doc.id,
          afterState: { currentVersionId: version.id, versionLabel: version.versionLabel },
        },
      });

      return { documentId: doc.id, versionId: version.id };
    });
  }
}
