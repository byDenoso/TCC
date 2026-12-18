// O arquivo portátil resolve os mesmos caminhos contra sua cópia incorporada.
export function asset(path: string): string {
  return (globalThis as { cosmosMedia?: (path: string) => string }).cosmosMedia?.(path) ?? path;
}
