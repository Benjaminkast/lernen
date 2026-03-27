export interface StoragePort {
  save(params: {
    key: string;
    data: Buffer;
    contentType: string;
  }): Promise<{ key: string }>;

  delete(key: string): Promise<void>;

  getReadUrl(key: string): Promise<string>;
}
