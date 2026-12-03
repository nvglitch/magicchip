import type { Language } from '@/lib/i18n/config';

export const tenGigabitPcCopy = {
  en: {
    title: '10GbE PC',
    description: 'Compact PCs for high-speed networking and local storage. Compare Ethernet speeds, RJ45 or SFP+ ports, and expansion options by model.',
    keywords: ['10g pc', 'network pc', 'local storage'],
  },
  de: {
    title: '10-GbE-PCs',
    description: 'Kompakte PCs für schnelle Netzwerke und lokalen Speicher. Ethernet-Datenraten, RJ45- oder SFP+-Anschlüsse und Erweiterungen variieren je nach Modell.',
    keywords: ['Netzwerk-PC', 'lokaler Speicher'],
  },
  fr: {
    title: 'PC 10 GbE',
    description: 'PC compacts pour les réseaux haut débit et le stockage local. Comparez les débits Ethernet, les ports RJ45 ou SFP+ et les options d’extension selon le modèle.',
    keywords: ['PC réseau', 'stockage local'],
  },
  it: {
    title: 'PC 10 GbE',
    description: 'PC compatti per reti ad alta velocità e archiviazione locale. Confronta le velocità Ethernet, le porte RJ45 o SFP+ e le opzioni di espansione dei singoli modelli.',
    keywords: ['PC di rete', 'archiviazione locale'],
  },
  es: {
    title: 'PC de 10 GbE',
    description: 'PC compactos para redes de alta velocidad y almacenamiento local. Compara las velocidades Ethernet, los puertos RJ45 o SFP+ y las opciones de expansión de cada modelo.',
    keywords: ['PC de red', 'almacenamiento local'],
  },
} satisfies Record<Language, { title: string; description: string; keywords: string[] }>;
