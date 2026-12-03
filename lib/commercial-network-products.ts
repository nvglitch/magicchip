import mcsrc26 from '@/content/products/items/mcsrc26.json';
import type { CommercialCatalogItem } from '@/lib/commercial-catalog';
import { firewallBrochureSpecs } from '@/lib/firewall-brochure-specs';

// Existing asset URLs and reviewed specifications are retained across the category move.
export const commercialNetworkProducts: CommercialCatalogItem[] = [
  {
    id: 'mcr10',
    name: 'MCR10',
    series: '10G',
    tagline: 'Dual-10GbE and dual-2.5GbE compact appliance',
    description: 'MCR10 combines two 10GbE interfaces with two Intel 2.5GbE ports, DDR5 memory, dual HDMI, and NVMe plus SATA storage for high-speed network edge deployments.',
    image: '/assets/products/firewall/high-speed-series/mcr10/images/main-square.png',
    galleryImages: [
      '/assets/products/firewall/high-speed-series/mcr10/images/view-1.png',
      '/assets/products/firewall/high-speed-series/mcr10/images/view-2.png',
    ],
    highlights: ['Intel Alder Lake-N', '2 x 10GbE + 2 x 2.5GbE', 'DDR5 up to 32GB', 'NVMe + SATA storage'],
    specs: firewallBrochureSpecs.mcr10,
    operatingRange: '0°C to 70°C',
  },
  {
    id: 'mcr20',
    name: 'MCR20',
    series: '10G',
    tagline: 'Configurable 10GbE RJ45 or SFP+ network appliance',
    description: 'MCR20 combines dual Intel 2.5GbE with a choice of dual 10GbE RJ45 or dual 10GbE SFP+ connectivity, DDR5 memory, and flexible local storage.',
    image: '/assets/products/firewall/high-speed-series/mcr20/images/main-square.png',
    galleryImages: [
      '/assets/products/firewall/high-speed-series/mcr20/images/view-1.png',
      '/assets/products/firewall/high-speed-series/mcr20/images/view-2.png',
      '/assets/products/firewall/high-speed-series/mcr20/images/view-3.png',
    ],
    highlights: ['Intel Alder Lake-N', '2 x 10GbE + 2 x 2.5GbE', 'DDR5 up to 48GB', 'RJ45 or SFP+ options'],
    specs: firewallBrochureSpecs.mcr20,
    operatingRange: '0°C to 70°C',
  },
  mcsrc26 as CommercialCatalogItem,
  {
    id: 'mcsrh15',
    name: 'MCSRH15',
    series: '10G',
    tagline: 'Atom C3000 appliance with four 10GbE SFP+ ports',
    description: 'MCSRH15 is a fanless network platform built around Intel Atom C3000 processors with four 10GbE SFP+ ports, four 2.5GbE interfaces, and expandable local storage.',
    image: '/assets/products/firewall/high-speed-series/mcsrh15/images/main-square.png',
    galleryImages: [
      '/assets/products/firewall/high-speed-series/mcsrh15/images/view-1.png',
      '/assets/products/firewall/high-speed-series/mcsrh15/images/view-2.png',
    ],
    highlights: ['Intel Atom C3000', '4 x 10GbE SFP+ + 4 x 2.5GbE', 'DDR4 up to 64GB', 'NVMe + SATA storage'],
    specs: firewallBrochureSpecs.mcsrh15,
    operatingRange: '0°C to 50°C',
  },
];
