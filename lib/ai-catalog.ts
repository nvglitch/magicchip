import { aiBrochureProducts } from '@/lib/brochure-products';
import type { ProductConfiguration } from '@/lib/product-specifications';
import type { CatalogProductCopy, CatalogProductFeature, CatalogProductTranslations } from '@/lib/catalog-product-copy';
import mcaipc4 from '@/content/products/items/mcaipc4.json';

type AiFeature = {
  icon: 'Cpu' | 'Network' | 'HardDrive' | 'Layers';
  title: string;
  description: string;
};

type AiCatalogItem = CatalogProductCopy & {
  id: string;
  name: string;
  image: string;
  galleryImages: string[];
  features: CatalogProductFeature[];
  sourceBrochure: string;
  sourceSha256: string;
  skus?: ProductConfiguration[];
  translations?: CatalogProductTranslations;
};

const mcaipc2Features: AiFeature[] = [
  { icon: 'Cpu', title: 'Three Mainboard Series', description: 'Choose AXB35-02, AXB35-03, or AEB35-04. Processor, graphics, NPU, memory, and operating-system support depend on the selected series.' },
  { icon: 'Network', title: 'Series-Specific Connectivity', description: 'AXB35-02 provides one 2.5GbE RJ45 port. AXB35-03 and AEB35-04 provide two 10GbE RJ45 ports, with different optional high-speed expansion interfaces.' },
  { icon: 'Layers', title: 'Chassis and Power Options', description: 'Match the selected mainboard to a compatible chassis, with an internal 300/350 W Flex PSU or a 240 W external adapter. Fingerprint, lighting, and cooling options vary by enclosure.' },
];

const aiModels = aiBrochureProducts.map((item) => {
  const flagship = item.id === 'mcai2';
  const features: AiFeature[] = flagship ? mcaipc2Features : [
    { icon: 'Cpu', title: 'Configurable Computing Platform', description: `${item.highlights[0]}. Processor and graphics configuration follows the selected model and order specification.` },
    { icon: 'Network', title: 'Dual 2.5GbE and Display I/O', description: 'Two 2.5GbE RJ45 ports, HDMI 2.1, DisplayPort 2.1, and USB4 display output connect network, desktop, and display workloads.' },
    { icon: 'HardDrive', title: 'Storage and Expansion', description: `Two M.2 2280 PCIe 4.0 SSD slots and ${item.id === 'mcaipc3a' ? 'MCIO' : 'OCuLink'} expansion support compatible storage and external devices.` },
  ];
  return {
    ...item,
    tagline: flagship ? 'Three mainboard series with configurable memory, networking, and chassis' : item.tagline,
    description: flagship
      ? 'MCAIPC2 is a configurable AI computer family spanning AXB35-02, AXB35-03, and AEB35-04 mainboards. Choose series-specific AMD processor platforms, LPDDR5 memory, 2.5GbE or dual 10GbE networking, and expansion through USB4, optional Flex I/O, or MCIO. Compatible desktop and tower enclosures offer internal or external power options; the configuration guide below shows which combinations are supported.'
      : item.description,
    highlights: flagship ? ['AXB35-02 / AXB35-03 / AEB35-04', 'Up to 128GB, series-dependent', '2.5GbE or dual 10GbE', 'Compatible chassis and power options'] : item.highlights,
    specs: flagship ? item.specs.map((spec) => spec.label === 'Dimensions' ? { ...spec, value: 'Chassis-dependent; see the chassis compatibility guide below for dimensions and power options.' } : spec) : item.specs,
    features,
  };
});

export const mcaipc2Series = [
  {
    id: 'AXB35-02', platform: 'AMD FP11 Strix Halo · Ryzen AI Max 300',
    graphics: 'AMD integrated graphics', memory: 'LPDDR5 8000 MT/s, up to 128GB',
    network: '1 x RJ45 2.5GbE', storage: '2 x M.2 2280 PCIe 4.0 x4; SD 4.0',
    display: 'HDMI 2.1, DisplayPort 1.4, and 2 x USB4',
    expansion: 'M.2 2230 PCIe/USB wireless module', system: 'Windows 11',
  },
  {
    id: 'AXB35-03', platform: 'AMD FP11 Strix / Gorgon Halo · Ryzen AI Max 300 / 400',
    graphics: 'Radeon 8000S series', memory: 'LPDDR5 8000 MT/s, up to 128GB',
    network: '2 x RJ45 10GbE', storage: '2 x M.2 2280; optional M.2 2242/2280 for Flex I/O; SD 4.0',
    display: 'HDMI 2.1, DisplayPort 1.4, and 2 x USB4',
    expansion: 'Optional M.2 Flex I/O for OCuLink or dual 80Gbps USB4 data', system: 'Windows 11',
  },
  {
    id: 'AEB35-04', platform: 'AMD FP10 Medusa Point · Zen 6',
    graphics: 'Next-generation RDNA GPU, up to 50 TOPS; XDNA 3 NPU, up to 100 TOPS',
    memory: 'LPDDR5 9600 MT/s, 64GB or 96GB', network: '2 x RJ45 10GbE',
    storage: '2 x M.2 2280 PCIe 4.0 x4; SD 4.0',
    display: 'HDMI 2.1, DisplayPort 2.0, and 2 x USB4',
    expansion: '1 x MCIO, PCIe 4.0 x8', system: 'Windows 11 or Linux',
  },
] as const;

export type Mcaipc2SeriesId = (typeof mcaipc2Series)[number]['id'];

export const mcaipc2Chassis: {
  id: string; series: Mcaipc2SeriesId[]; dimensions: string; details: string; image: string;
}[] = [
  { id: 'H02', series: ['AXB35-02', 'AXB35-03', 'AEB35-04'], dimensions: '248.5 x 188.4 x 97.5 mm', details: 'Internal 300/350 W PSU; audio jack', image: 'h02' },
  { id: 'H01', series: ['AXB35-02', 'AXB35-03'], dimensions: '248.5 x 188.4 x 97.5 mm', details: 'Internal 300/350 W PSU; MOC fingerprint; audio jack', image: 'h01' },
  { id: 'H03', series: ['AXB35-02', 'AXB35-03'], dimensions: '248.5 x 188.4 x 97.5 mm', details: 'Internal 300/350 W PSU; ambient LED; audio jack', image: 'h03' },
  { id: 'H04-BQ', series: ['AXB35-02', 'AXB35-03'], dimensions: '203 x 192 x 70 mm', details: '240 W external adapter; optional fingerprint; audio jack', image: 'h04-bq' },
  { id: 'H05', series: ['AXB35-02', 'AXB35-03'], dimensions: '200 x 197.8 x 70 mm', details: '240 W external adapter; optional fingerprint; audio jack', image: 'h05' },
  { id: 'H06', series: ['AXB35-02', 'AXB35-03'], dimensions: '248.5 x 188.4 x 97.5 mm', details: 'Internal 300/350 W PSU; MOC fingerprint; audio jack', image: 'h06' },
  { id: 'H07', series: ['AXB35-02', 'AXB35-03'], dimensions: '248.5 x 188.4 x 97.5 mm', details: 'Internal 300/350 W PSU; ambient LED; optional fingerprint', image: 'h07' },
  { id: 'H11', series: ['AXB35-02', 'AXB35-03'], dimensions: '206 x 186.5 x 126 mm', details: 'Liquid-cooled; optional 3.5-inch touch TFT; 240 W adapter', image: 'h11' },
  { id: 'H13', series: ['AXB35-02', 'AXB35-03'], dimensions: '188 x 190 x 69 mm', details: '240 W external adapter; optional fingerprint; speakers vary', image: 'h13' },
  { id: 'H09', series: ['AXB35-02', 'AEB35-04'], dimensions: '200 x 197.8 x 70 mm', details: '240 W external adapter; optional fingerprint; audio jack', image: 'h09' },
  { id: 'H04-BQ-B', series: ['AXB35-02'], dimensions: '203 x 192 x 70 mm', details: '240 W external adapter; MOC fingerprint; audio jack', image: 'h04-bq-b' },
  { id: 'H04-BQ-C', series: ['AXB35-02'], dimensions: '203 x 192 x 70 mm', details: '240 W external adapter; MOC fingerprint; audio jack', image: 'h04-bq-c' },
  { id: 'H08', series: ['AXB35-02'], dimensions: '187 x 196.5 x 55.6 mm', details: '240 W external adapter; optional fingerprint; audio jack', image: 'h08' },
  { id: 'H10', series: ['AXB35-02'], dimensions: '200 x 197.8 x 70 mm', details: '240 W external adapter; optional fingerprint; audio jack', image: 'h10' },
].map((chassis) => ({ ...chassis, series: chassis.series as Mcaipc2SeriesId[], image: `/assets/products/ai/brochure/mcaipc2/chassis/${chassis.image}.webp` }));

// Keep the original model facts and images intact; the family page selects them.
export const mcaipc3Models = aiModels.filter(item => item.id.startsWith('mcaipc3'));
const mcaipc3Labels = [
  'Type A · AMD · LPDDR5 · MCIO',
  'Type B · AMD · DDR5 · OCuLink',
  'Type C · Intel Core Ultra · DDR5',
  'Type D · Intel Core Ultra · LPDDR5',
];
export const mcaipc3Configurations: ProductConfiguration[] = mcaipc3Models.map((item, index) => ({
  key: `type-${item.name.slice(-1).toLowerCase()}`,
  label: mcaipc3Labels[index],
  legacyNames: [item.name],
  image: item.image,
  specs: item.specs,
  galleryCards: item.galleryCards,
}));
export const aiProductAliases: Record<string, string> = Object.fromEntries(mcaipc3Models.map((item, index) => [
  item.id, `/products/ai-mini-pc/mcaipc3#sku-${mcaipc3Configurations[index].key}`,
]));

export const mcaipc2Configurations = mcaipc2Series.flatMap(series => mcaipc2Chassis
  .filter(chassis => chassis.series.includes(series.id))
  .map(chassis => {
    const firstSeries = series.id === 'AXB35-02';
    const medusa = series.id === 'AEB35-04';
    const internalPower = chassis.details.startsWith('Internal');
    return {
      key: `${series.id.toLowerCase()}-${chassis.id.toLowerCase()}`,
      label: `${series.id} · ${chassis.id}`,
      legacyNames: [] as string[],
      seriesId: series.id,
      chassisId: chassis.id,
      image: chassis.image,
      galleryCards: chassis.id === 'H04-BQ' ? aiModels.find(item => item.id === 'mcai2')!.galleryCards : [],
      specs: [
        { label: 'Model', value: 'MCAIPC2' },
        { label: 'Mainboard series', value: series.id },
        { label: 'CPU', value: series.platform },
        { label: 'Graphics / NPU', value: series.graphics },
        { label: 'Memory', value: series.memory },
        { label: 'Storage', value: series.storage },
        { label: 'Network', value: series.network },
        { label: 'USB', value: `Front: 2 x USB 3.2 Gen 2 Type-A and 1 x USB4; rear: ${firstSeries ? '1 x USB 3.2 Gen 2, 2 x USB 2.0 and 1 x USB4' : '1 x USB 3.2, 1 x USB 2.0 and 1 x USB4'}` },
        { label: 'Audio', value: medusa ? '1 x combo jack' : 'Front and rear combo jacks' },
        { label: 'Display', value: series.display },
        { label: 'Expansion', value: series.expansion },
        { label: 'Wi-Fi / Bluetooth', value: `M.2 2230 PCIe/USB module; ${firstSeries ? '2.4/5 GHz' : '2.4/5/6 GHz'}; Bluetooth 5.0 or later` },
        { label: 'Power', value: internalPower ? 'Internal 300/350 W Flex PSU' : '20 V / 12 A, 240 W external adapter' },
        { label: 'OS', value: series.system },
        { label: 'Chassis', value: chassis.id },
        { label: 'Dimensions', value: chassis.dimensions },
        { label: 'Chassis options', value: chassis.details.split('; ').filter(detail => !/PSU|adapter/i.test(detail)).join('; ') },
      ],
    };
  }));
export const defaultMcaipc2Configuration = mcaipc2Configurations.find(item => item.seriesId === 'AXB35-02' && item.chassisId === 'H04-BQ')!;

const mcaipc3SharedSpecs = mcaipc3Models[0].specs.filter(spec => spec.label !== 'Model' && mcaipc3Models.every(item => item.specs.some(other => other.label === spec.label && other.value === spec.value)));
export const mcaipc3 = {
  ...mcaipc3Models[0],
  id: 'mcaipc3', name: 'MCAIPC3',
  sourceBrochures: mcaipc3Models.map(item => item.sourceBrochure),
  tagline: 'Compact AI PC with four AMD and Intel configurations',
  description: 'Choose MCAIPC3A, B, C or D by processor platform, memory and expansion. All four configurations have dual 2.5GbE LAN and two PCIe 4.0 M.2 SSD slots in a 132 x 132 x 50.5 mm enclosure. CPU, graphics, onboard LPDDR5 or DDR5 SO-DIMM memory, front and rear I/O, and MCIO or OCuLink follow the selected configuration.',
  highlights: ['Four AMD / Intel configurations', 'Up to 64GB, configuration-dependent', 'Dual 2.5GbE LAN', 'Dual M.2 PCIe 4.0 SSD'],
  specs: [{ label: 'Model', value: 'MCAIPC3' }, ...mcaipc3SharedSpecs],
  galleryImages: [], galleryCards: [],
  skus: mcaipc3Configurations,
  features: [
    { icon: 'Cpu', title: 'AMD and Intel Platform Options', description: 'Select A or B for AMD Ryzen / Ryzen AI options, or C or D for Intel Core Ultra. Processor and graphics options follow the selected SKU.' },
    { icon: 'Network', title: 'Dual 2.5GbE and Display I/O', description: 'Dual 2.5GbE LAN, HDMI 2.1, DisplayPort 2.1 and USB4 display output connect desktop, network and display workloads.' },
    { icon: 'HardDrive', title: 'Memory and Expansion Choices', description: 'A and D use onboard LPDDR5; B and C use DDR5 SO-DIMM slots. A provides MCIO, while B, C and D provide OCuLink. All four support two PCIe 4.0 M.2 SSDs.' },
  ] as AiFeature[],
};
export const aiCatalog: AiCatalogItem[] = [
  mcaipc3,
  ...aiModels.filter(item => !item.id.startsWith('mcaipc3')).map(item => ({
    ...item,
    galleryCards: item.id === 'mcai2' ? [] : item.galleryCards,
    galleryImages: item.id === 'mcai2' ? [] : item.galleryImages,
    skus: item.id === 'mcai2' ? mcaipc2Configurations : undefined,
  })),
  mcaipc4 as AiCatalogItem,
];
export const mcaipc2 = aiCatalog.find(item => item.id === 'mcai2')!;
