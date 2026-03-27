import { promises as fs } from 'node:fs';
import path from 'node:path';
import { StoragePort } from '@/lib/storage/storage-port';

export class LocalStorageService implements StoragePort {
  constructor(private readonly baseDir: string = path.join(process.cwd(), '.storage')) {}

  async save(params: { key: string; data: Buffer; contentType: string }): Promise<{ key: string }> {
    const target = path.join(this.baseDir, params.key);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, params.data);
    return { key: params.key };
  }

  async delete(key: string): Promise<void> {
    const target = path.join(this.baseDir, key);
    await fs.rm(target, { force: true });
  }

  async getReadUrl(key: string): Promise<string> {
    return `/api/files/${encodeURIComponent(key)}`;
  }
}
