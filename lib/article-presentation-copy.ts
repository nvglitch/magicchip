import type { Language } from '@/lib/i18n/config';
export const articlePresentationCopy = {
  en: { contents: 'In this article', disk: 'SSD storage', systemRam: 'System RAM', vram: 'GPU VRAM', sharedLpddr: 'Shared LPDDR estimate' },
  de: { contents: 'In diesem Artikel', disk: 'SSD-Speicher', systemRam: 'System-RAM', vram: 'GPU-Speicher (VRAM)', sharedLpddr: 'Gemeinsamer LPDDR (Richtwert)' },
  fr: { contents: 'Dans cet article', disk: 'Stockage SSD', systemRam: 'RAM système', vram: 'Mémoire graphique (VRAM)', sharedLpddr: 'LPDDR partagée (estimation)' },
  it: { contents: 'In questo articolo', disk: 'Spazio su SSD', systemRam: 'RAM di sistema', vram: 'Memoria GPU (VRAM)', sharedLpddr: 'LPDDR condivisa (stima)' },
  es: { contents: 'En este artículo', disk: 'Espacio en SSD', systemRam: 'RAM del sistema', vram: 'Memoria gráfica (VRAM)', sharedLpddr: 'LPDDR compartida (estimación)' },
} satisfies Record<Language, object>;
