export interface OrcaBridge {
  plugin: {
    request(method: string, input?: { code?: string; view?: string }): Promise<unknown>;
    on(event: string, listener: (payload: unknown) => void): { dispose(): void };
  };
  on(event: string, listener: (payload: unknown) => void): { dispose(): void };
  shell: { openExternal(url: string): Promise<void> };
}

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export function mount(window: unknown, document: unknown, orca: OrcaBridge, storage: ThemeStorage): () => void;
