const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const cache = new Map();
function load(filename) {
  const file = path.resolve(__dirname, '..', filename);
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  if (cache.has(file)) return cache.get(file);
  const exports = {};
  cache.set(file, exports);
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
  }).outputText;
  vm.runInNewContext(code, { exports, Intl, Map, Set, URL, require(name) {
    const resolved = name.startsWith('@/') ? name.slice(2) : path.resolve(path.dirname(file), name);
    return load(resolved.endsWith('.json') ? resolved : `${resolved}.ts`);
  } });
  return exports;
}
const { searchSite, siteSearchIndex } = load('lib/site-search.ts');
const { industrialCatalog, industrialFamilyModels, industrialProductAliases } = load('lib/industrial-catalog.ts');
const { aiCatalog, aiProductAliases, mcaipc2Configurations, mcaipc3Models } = load('lib/ai-catalog.ts');
const { groupProductNavigation } = load('lib/product-navigation.ts');
const { matchSearch } = load('lib/search-matching.ts');
const { scenarios, scenarioIds } = load('lib/scenarios.ts');
const { scenarioCopy } = load('lib/scenario-copy.ts');
const { editorialCopy } = load('lib/editorial-copy.ts');
for (const copy of Object.values(editorialCopy)) {
  assert(searchSite(copy.technical.title).some(item => item.href === '/tech-docs'));
  assert(searchSite(copy['case-study'].title).some(item => item.href === '/case-studies'));
}
assert(!siteSearchIndex.some(item => item.href.startsWith('/news')));

// Scenario recommendations must open current product pages (or an exact Type),
// with existing local images and complete text in every supported language.
assert.deepEqual(Array.from(scenarioIds).slice(0, 6), ['industrialAutomation', 'edgeAi', 'networkSecurity', 'digitalSignage', 'businessEducation', 'iotGateway']);
assert.equal(scenarios.length, 8);
assert.equal(new Set(scenarios.map(item => item.id)).size, scenarios.length);
for (const scenario of scenarios) {
  const href = `/scenarios#${scenario.id}`;
  assert(siteSearchIndex.some(entry => entry.type === 'scenario' && entry.href === href));
  for (const product of scenario.products) {
    assert(siteSearchIndex.some(entry => entry.type === 'product' && entry.href === product.href), `Missing canonical product/Type: ${product.href}`);
    assert(fs.existsSync(path.join(__dirname, '..', 'public', product.image)), `Missing scenario image: ${product.image}`);
  }
  for (const [language, copy] of Object.entries(scenarioCopy)) {
    const item = copy.items[scenario.id];
    assert(item.title && item.description && item.applications.length && item.selection.length, `${language}/${scenario.id} incomplete`);
    assert.equal(item.reasons.length, scenario.products.length);
    assert(item.reasons.every(Boolean));
    assert(searchSite(item.title).some(entry => entry.type === 'scenario' && entry.href === href), `Scenario not searchable: ${language}/${item.title}`);
  }
}
for (const [query, id] of [['HMI', 'panelPc'], ['IHM', 'panelPc'], ['operator terminal', 'panelPc'], ['local storage', 'nasStorage'], ['SPS-Kommunikation', 'industrialAutomation'], ['copias de seguridad', 'nasStorage']]) {
  assert(searchSite(query).some(entry => entry.type === 'scenario' && entry.href === `/scenarios#${id}`), `Scenario query failed: ${query}`);
}
assert.equal(scenarios.find(item => item.id === 'industrialAutomation').products[2].href, '/products/industrial-mini-pc/mcipc2#sku-type-b');
assert.equal(scenarios.find(item => item.id === 'industrialAutomation').products[2].name, 'MCIPC2B');
assert.equal(scenarios.find(item => item.id === 'industrialAutomation').products[2].image, load('lib/model-thumbnails.ts').modelThumbnails.mcipc2b.image);
assert.equal(scenarios.find(item => item.id === 'edgeAi').products[2].href, '/products/ai-mini-pc/mcaipc3');
console.log('Scenario checks passed: eight stable anchors, canonical recommendations, local images and five-language search.');
const fixture = (specs) => ({ title: 'Test PC', description: '', keywords: [], href: '/test', type: 'product', specs });
const power = value => fixture([{ label: 'Power', value }]);
assert(matchSearch(power('DC 9V~36V'), '9-36V'));
assert(matchSearch(power('DC 6-48V'), '9-36V'));
assert.equal(matchSearch(power('DC 12-36V'), '9-36V'), null);
assert.equal(matchSearch(power('DC 9-24V'), '9-36V'), null);
assert.equal(matchSearch(power('19V'), '9-36V'), null);
assert.equal(matchSearch(fixture([{ label: 'USB output', value: '9-36V' }]), '9-36V'), null);
assert.equal(matchSearch(power('100-240V AC'), 'wide voltage'), null);
assert.equal(matchSearch(fixture([{ label: 'CPU', value: 'AMD Ryzen' }, { label: 'Network', value: 'Intel i226' }]), 'Intel'), null);
assert(matchSearch(fixture([{ label: 'CPU', value: 'Intel Core i5' }]), 'I want an Intel processor'));
assert(matchSearch(fixture([{ label: 'CPU', value: 'AlderLake-N N100' }]), 'Intel'));
assert.equal(matchSearch(fixture([{ label: 'USB', value: '4 x USB 2.0' }]), 'USB4'), null);
assert(matchSearch(fixture([{ label: 'USB', value: 'USB 4.0' }]), 'USB 4.0'));
assert(matchSearch(fixture([{ label: 'Memory', value: 'DDR5-4800' }]), 'DDR5'));
assert.equal(matchSearch(fixture([{ label: 'Memory', value: 'DDR4' }]), 'DDR5'), null);
assert(matchSearch(fixture([{ label: 'Cooling', value: 'fanless' }]), 'fanles'));
assert(matchSearch(fixture([{ label: 'Dimensions', value: '159 × 80 × 13.5 mm' }]), '13.5mm'));
assert.equal(matchSearch(fixture([{ label: 'Dimensions', value: '159 × 80 × 13.5 mm' }]), '15mm'), null);
assert(matchSearch(power('65 W USB-C PD input'), '65W'));
assert(matchSearch(power('65W USB-C PD input'), '65 W'));
const products = siteSearchIndex.filter(e => e.type === 'product');
assert.equal(products.length, 167);
assert(products.every(e => e.specs?.length));
assert.equal(new Set(products.map(e => e.href)).size, products.length);
for (const query of ['MCDPC2', 'Core Ultra 96GB Thunderbolt 4', 'Dampfkammer', 'chambre à vapeur', 'camera di vapore', 'cámara de vapor']) {
  assert(searchSite(query).some(entry => entry.href === '/products/commercial-mini-pc/mcnuc-5'), `MCNUC-5 query failed: ${query}`);
}
const nuc6 = load('content/products/items/mcnuc-6.json');
const nuc6Path = '/products/commercial-mini-pc/mcnuc-6';
const nuc6Entry = searchSite('MCNUC-6')[0];
assert.equal(nuc6Entry?.href, nuc6Path);
assert.equal(nuc6Entry.portCounts.LAN.count, 2);
assert.equal(nuc6Entry.portCounts.USB.count, 6);
for (const query of ['RTX 4060 128GB DDR5', 'MCNUC-6 2LAN 6USB', 'MCNUC-6 Thunderbolt 4', 'MCNUC-6 12-19V', 'RTX 4060 128 Go DDR5']) {
  assert(searchSite(query).some(entry => entry.href === nuc6Path), query);
}
for (const query of ['MCNUC-6 7USB', 'MCNUC-6 4LAN', 'MCNUC-6 1COM', 'MCNUC-6 9-36V']) {
  assert(!searchSite(query).some(entry => entry.href === nuc6Path), query);
}
const nuc6Groups = groupProductNavigation(load('lib/commercial-catalog.ts').commercialCatalog.filter(item => item.series === 'DPC'));
const nuc6Index = nuc6Groups.findIndex(group => group.name === 'MCNUC-6');
assert.equal(nuc6Groups[nuc6Index - 1]?.name, 'MCNUC-5');
assert.equal(nuc6Groups[nuc6Index].models[0].id, nuc6.id);
assert.deepEqual(nuc6.specs, nuc6.specifications);
for (const [lang, copy] of Object.entries(nuc6.translations)) {
  assert.equal(copy.specs.length, nuc6.specs.length);
  assert.equal(copy.galleryCards.length, nuc6.galleryCards.length);
  assert.equal(copy.features.length, nuc6.features.length);
  assert.equal(load('lib/seo.ts').productSeo[nuc6.id].descriptionTranslations[lang], copy.tagline);
}
for (const image of [nuc6.image, ...nuc6.galleryImages]) assert(fs.existsSync(path.join(__dirname, '..', 'public', image)), image);
const { commercialProductAliases, commercialLegacyNames } = load('lib/commercial-product-aliases.ts');
for (const [id, legacyNames] of Object.entries(commercialLegacyNames)) {
  const href = `/products/commercial-mini-pc/${id}`;
  const current = siteSearchIndex.find(entry => entry.href === href);
  assert(current, `Missing renamed product: ${id}`);
  for (const oldName of legacyNames) {
    assert.equal(searchSite(oldName)[0]?.href, href, `Legacy name failed: ${oldName}`);
    assert.equal(commercialProductAliases[oldName.toLowerCase()], href);
    assert(!siteSearchIndex.some(entry => entry.href === `/products/commercial-mini-pc/${oldName.toLowerCase()}`));
  }
}
for (const entry of products) assert.equal(searchSite(entry.title)[0]?.href, entry.href);
// December brochure revisions and the user-confirmed model renames.
{
  const reviewed = [...industrialCatalog, ...load('lib/firewall-catalog.ts').firewallCatalog];
  for (const [query, id] of [
    ['MCIPCA1 N150', 'mcipca1'], ['MCIPCA2 J5005', 'mcipca2'], ['MCIPCA2 J4105', 'mcipca2'],
    ['MCIPCB11 DDR3L', 'mcipcb11'], ['MCSRG1 AMD 2.5GbE', 'mcsrg1'],
    ['MCSRG31F', 'mcsrg2'], ['MCIPCB16', 'mcipcb9'],
  ]) assert(searchSite(query).some(entry => entry.href.endsWith(`/${id}`)), query);
  for (const query of ['MCIPCB11 N100', 'MCIPCB11 DDR4', 'MCIPCA1 J6426']) assert.equal(searchSite(query).length, 0, query);
  assert(searchSite('MCIPCB9 DDR3L').some(entry => entry.href.endsWith('#sku-type-a')));
  assert(searchSite('MCIPCB9 J4125 DDR4').some(entry => entry.href.endsWith('#sku-type-b')));
  assert(!reviewed.some(item => ['mcipcb16', 'mcsrg31f'].includes(item.id)));
  for (const id of ['mcipca1', 'mcipca2', 'mcipcb11', 'mcipcb9', 'mcsrb1', 'mcsrg1', 'mcsrg2']) {
    const item = reviewed.find(item => item.id === id);
    assert(item);
    assert.equal(Object.keys(item.translations).length, 4);
    for (const copy of [item, ...Object.values(item.translations)]) {
      assert.equal(copy.specs.length, item.specs.length);
      assert.equal(copy.galleryCards.length, 2);
      assert(copy.description && copy.features.length === 3);
      assert.equal(new Set(copy.specs.map(spec => spec.label)).size, copy.specs.length);
    }
  }
  const family = reviewed.find(item => item.id === 'mcipcb9');
  for (const sku of family.skus) {
    for (const lang of ['de', 'fr', 'it', 'es']) assert.equal(sku.translations[lang].specs.length, sku.specs.length);
  }
}
const commercialNetworkModels = load('lib/commercial-catalog.ts').commercialCatalog.filter(item => item.series === '10G');
const firewallNetworkModels = load('lib/firewall-catalog.ts').firewallCatalog;
const mcsrb1 = firewallNetworkModels.find(item => item.id === 'mcsrb1');
assert.equal(mcsrb1.series, '4L');
assert.deepEqual(mcsrb1.specs, mcsrb1.specifications);
const mcsrb1Path = '/products/firewall-mini-pc/mcsrb1';
for (const query of ['MCSRB1 4LAN 2USB', 'MCSRB1 J4105', 'MCSRB1 J6412', 'MCSRB1 I225', 'MCSRB1 RJ45 console']) {
  assert(searchSite(query).some(entry => entry.href === mcsrb1Path), query);
}
for (const query of ['MCSRB1 5LAN', 'MCSRB1 3USB']) {
  assert(!searchSite(query).some(entry => entry.href === mcsrb1Path), query);
}
const tenGigabitIds = ['mcnas100', 'mcnas11', 'mcnas12', 'mcnas14a', 'mcnas14b', 'mcnash10', 'mcnash14', 'mcnash15', 'mcr10', 'mcr20', 'mcsrc26', 'mcsrh15'];
assert.equal(commercialNetworkModels.map(item => item.id).sort().join(','), tenGigabitIds.join(','));
assert(!firewallNetworkModels.some(item => tenGigabitIds.includes(item.id)));
assert.equal(firewallNetworkModels.find(item => item.id === 'mcnash9')?.series, '2L');
for (const id of tenGigabitIds) {
  assert.equal(searchSite(id)[0]?.href, `/products/commercial-mini-pc/${id}`);
}
assert.equal(searchSite('MCNASH9')[0]?.href, '/products/firewall-mini-pc/mcnash9');
assert(searchSite('MCNASH15 10GbE').some(entry => entry.href === '/products/commercial-mini-pc/mcnash15'));
assert(!searchSite('MCNASH9 SFP+').some(entry => entry.href === '/products/firewall-mini-pc/mcnash9'));
const mcsrc26 = commercialNetworkModels.find(item => item.id === 'mcsrc26');
assert.equal(mcsrc26.series, '10G');
assert.equal(mcsrc26.skus, undefined);
for (const query of ['MCSRC26', 'Intel DDR5 10GbE', 'Cisco', 'Glasfaser', 'brochage Cisco', 'pinout Cisco', 'consola RJ45']) {
  assert(searchSite(query).some(entry => entry.href === '/products/commercial-mini-pc/mcsrc26'), `MCSRC26 query failed: ${query}`);
}
assert.match(mcsrc26.specs.find(spec => spec.label === 'Network').value, /2 x Intel 82599ES 10GbE SFP\+; 6 x Intel i226-V/);
assert.match(mcsrc26.specs.find(spec => spec.label === 'Console').value, /separate from the Ethernet ports/);
assert.match(mcsrc26.specs.find(spec => spec.label === 'Display').value, /5 V \/ 3 A power output/);
assert.equal(mcsrc26.specs.find(spec => spec.label === 'Weight'), undefined);
for (const copy of [mcsrc26, ...Object.values(mcsrc26.translations)]) {
  assert.equal(copy.specs.length, mcsrc26.specs.length);
  assert.equal(new Set(copy.specs.map(spec => spec.label)).size, copy.specs.length);
  assert.equal(copy.galleryCards.length, 2);
  assert(copy.galleryCards.every(card => fs.existsSync(path.join(__dirname, '..', 'public', card.image))));
}
// The HDMI variant keeps its own platform facts; shared pictures do not imply shared specs.
const p1Hdmi = load('lib/firewall-catalog.ts').firewallCatalog.find(item => item.id === 'mcsrp1-hdmi');
assert.equal(p1Hdmi.series, '2L');
assert.equal(p1Hdmi.skus, undefined);
const p1Spec = label => p1Hdmi.specs.find(spec => spec.label === label)?.value;
assert.equal(p1Spec('CPU'), 'Intel Pentium N3710 / Intel Celeron N3160');
assert.match(p1Spec('Memory'), /DDR3L.*1600 MHz.*8 GB/);
assert.equal(p1Spec('Network'), '2 x Gigabit LAN, Realtek RTL8111 series');
assert.equal(p1Spec('Display'), '2 x HDMI ports, stacked');
assert.match(p1Spec('Storage'), /M\.2 2242 M-key, NVMe only; 2 x 12-pin FPC SATA/);
assert.match(p1Spec('Serial header'), /header.*RS232 or RS485.*jumper/);
assert.equal(p1Spec('Power'), '12 V DC input');
assert.equal(p1Spec('Dimensions'), undefined);
assert.match(p1Spec('Motherboard size'), /90 x 90\.04 mm motherboard/);
for (const query of ['MCSRP1-HDMI', 'N3710 DDR3L', 'FPC SATA', 'CMOS zurücksetzen', 'deux sorties HDMI', 'due uscite HDMI', 'dos salidas HDMI']) {
  assert(searchSite(query).some(entry => entry.href === '/products/firewall-mini-pc/mcsrp1-hdmi'), `MCSRP1-HDMI query failed: ${query}`);
}
for (const copy of [p1Hdmi, ...Object.values(p1Hdmi.translations)]) {
  assert.equal(copy.specs.length, 20);
  assert.equal(new Set(copy.specs.map(spec => spec.label)).size, copy.specs.length);
  assert(copy.galleryCards.every(card => card.description.includes('MCSRP2-HDMI') && fs.existsSync(path.join(__dirname, '..', 'public', card.image))));
}
const dualPortModels = groupProductNavigation(load('lib/firewall-catalog.ts').firewallCatalog.filter(item => item.series === '2L'));
assert.deepEqual(Array.from(dualPortModels.slice(0, 3), group => ({ name: group.name, ids: Array.from(group.models, item => item.id) })), [
  { name: 'MCNASH9', ids: ['mcnash9'] },
  { name: 'MCSRP1', ids: ['mcsrp1', 'mcsrp1-hdmi'] },
  { name: 'MCSRP2', ids: ['mcsrp2', 'mcsrp2-hdmi'] },
]);
// A revised family brochure must not retain the superseded 2.5GbE claim or mix R memory limits.
const mcmqr = load('lib/commercial-catalog.ts').commercialCatalog.find(item => item.id === 'mcmqr-series');
const mcmqrSpec = label => mcmqr.specs.find(spec => spec.label === label)?.value;
assert.equal(mcmqrSpec('Network'), '1 x 1000 Mbps (1GbE) RJ45 Ethernet');
assert.match(mcmqrSpec('Memory'), /R5 \/ R7:.*DDR4.*64 GB; R6:.*DDR5.*64 GB; R8:.*DDR5.*96 GB/);
assert.match(mcmqrSpec('CPU'), /5600U.*5700U.*5825U.*6600H.*6800H.*8745HS.*8945HS/);
assert.match(mcmqrSpec('Graphics'), /660M \(6600H\) or 680M \(6800H\)/);
assert.equal(mcmqrSpec('Material'), 'PC+ABS enclosure');
assert.equal(mcmqrSpec('Weight'), 'Approx. 800 g');
for (const copy of [mcmqr, ...Object.values(mcmqr.translations)]) {
  assert.equal(copy.specs.length, 21);
  assert.equal(new Set(copy.specs.map(spec => spec.label)).size, copy.specs.length);
  assert(!/2[.,]5\s*GbE/i.test(JSON.stringify(copy)), 'Superseded MCMQR network speed');
  assert(copy.galleryCards.every(card => fs.existsSync(path.join(__dirname, '..', 'public', card.image))));
}
for (const query of ['MCMQR5/R6/R7/R8', '6600H 1GbE', 'Gehäuse PC+ABS', 'boîtier PC+ABS', 'chassis PC+ABS', 'carcasa PC+ABS']) {
  assert(searchSite(query).some(entry => entry.href === '/products/commercial-mini-pc/mcmqr-series'), `MCMQR query failed: ${query}`);
}
// Updated MCN brochures keep SATA/NVMe, onboard RAM and wireless options specific to each model.
const mcnModels = load('lib/mcn-desktop-products.ts').mcnDesktopProducts;
const mcnSpec = (id, label) => mcnModels.find(item => item.id === id).specs.find(spec => spec.label === label)?.value;
for (const item of mcnModels) {
  assert.equal(item.skus, undefined);
  assert.equal(mcnSpec(item.id, 'Power'), '12 V DC; 5.5 x 2.1 mm jack');
  assert.equal(mcnSpec(item.id, 'TPM'), 'TPM 2.0 supported');
  assert.match(mcnSpec(item.id, 'Wireless'), /2 FPC antennas/);
  assert.equal(searchSite(item.name)[0].href, `/products/commercial-mini-pc/${item.id}`);
  assert(searchSite('TPM 2.0 FPC').some(entry => entry.href === `/products/commercial-mini-pc/${item.id}`));
  for (const copy of [item, ...Object.values(item.translations)]) {
    assert.equal(copy.specs.length, 22);
    assert.equal(new Set(copy.specs.map(spec => spec.label)).size, 22);
    assert.equal(copy.galleryCards.length, 2);
    assert(copy.galleryCards.every(card => fs.existsSync(path.join(__dirname, '..', 'public', card.image))));
  }
}
for (const id of ['mcn1', 'mcn2']) {
  assert.match(mcnSpec(id, 'Storage'), /M\.2 2280 SATA, 128 GB-2 TB; optional 7 mm 2\.5-inch/);
  assert.equal(mcnSpec(id, 'Video'), '2 x HDMI 2.0, up to 4K at 60 Hz');
  assert(!/NVMe/.test(JSON.stringify(mcnModels.find(item => item.id === id))));
}
assert.equal(mcnSpec('mcn2', 'Wireless'), 'Wi-Fi 5; Bluetooth 4.2; 2 FPC antennas');
assert.equal(mcnSpec('mcn5', 'Memory'), 'Onboard LPDDR5-4800, 8 / 12 / 16 GB options');
assert.match(mcnSpec('mcn5', 'Video'), /DisplayPort 1\.4 \(4K\/144 Hz\)/);
assert.match(mcnSpec('mcn5', 'USB'), /2 x USB Type-C \(10 Gbps\)/);
for (const id of ['mc15uh', 'mcar9', 'mcn6', 'mcn7a', 'mcn7p', 'mctar7']) {
  assert(!products.some(entry => entry.href.split('#')[0] === `/products/commercial-mini-pc/${id}`), `Retired product still indexed: ${id}`);
}
assert(!/USB4/.test(JSON.stringify(mcnModels)));
for (const query of ['onboard LPDDR5', 'Arbeitsspeicher LPDDR5', 'mémoire intégrée LPDDR5', 'memoria integrata LPDDR5', 'memoria en placa LPDDR5']) {
  assert(searchSite(query).some(entry => entry.href === '/products/commercial-mini-pc/mcn5'), `MCN5 query failed: ${query}`);
}
const b2 = groupProductNavigation(industrialCatalog.filter(item => item.series === 'B'))
  .find(group => group.name === 'MCIPCB2');
assert.deepEqual(Array.from(b2.models, item => item.id), ['mcipcb2', 'mcipcb2-j5005']);
assert.equal(industrialCatalog.find(item => item.id === 'mcipcb2').skus.length, 2);
assert.equal(industrialCatalog.find(item => item.id === 'mcipcb2-j5005').skus, undefined);
assert.equal(searchSite('MCIPCB2-J5005')[0]?.href, '/products/industrial-mini-pc/mcipcb2-j5005');
const titles = q => Array.from(searchSite(q), e => e.title).sort();
for (const q of ['9～36 V', '9V-36V', '9 to 36V', '９－３６Ｖ']) assert.deepEqual(titles(q), titles('9-36V'));
assert(searchSite('9-36V').length > 0);
for (const query of ['Intel Prozessor', 'processeur Intel', 'processore Intel', 'procesador Intel']) assert.deepEqual(titles(query), titles('Intel'));
for (const query of ['weiter Spannungsbereich', 'breiter Eingangsspannungsbereich', 'large plage de tension', "large plage de tension d’entrée", 'ampio intervallo di tensione', 'amplio rango de tensión']) assert.deepEqual(titles(query), titles('wide voltage'));
for (const query of ['lüfterlos', 'sans ventilateur', 'senza ventola', 'sin ventilador']) assert.deepEqual(titles(query), titles('fanless'));
for (const query of ['Arbeitsspeicher DDR5', 'mémoire DDR5', 'memoria DDR5']) assert.deepEqual(titles(query), titles('memory DDR5'));
for (const query of ['Ich suche einen Intel Prozessor mit 9 bis 36V', 'Je cherche un processeur Intel avec 9 à 36V', 'Cerco un processore Intel con 9 a 36V', 'Busco un procesador Intel con 9 a 36V']) assert.deepEqual(titles(query), titles('Intel 9-36V'));
assert.equal(searchSite('宽电压').length, 0);
assert.equal(searchSite('英特尔').length, 0);
const intel = titles('Intel'), voltage = titles('9-36V');
assert.deepEqual(titles('Intel 9-36V'), intel.filter(t => voltage.includes(t)));
assert(searchSite('Intel').every(e => e.matchedSpecs.some(s => /CPU|Processor|Mainboard series/.test(s))));
assert.equal(searchSite('').length, 0);
assert.equal(searchSite('999-1000V').length, 0);
assert.equal(searchSite('zzzzzznothing').length, 0);
for (const query of ['9-36V', 'wide voltage', 'Intel', 'Intel 9-36V', 'USB4', 'DDR5']) console.log(`${query}: ${searchSite(query).length} results`);
console.log(`Search regression checks passed: all ${products.length} product/SKU entries, voltage boundaries, CPU scope, spelling, units, compound queries, and exact model links.`);

assert.equal(searchSite('MCIPCE1')[0]?.href, '/products/industrial-mini-pc/mcipce1');
assert(searchSite('9-36V').some(item => item.title === 'MCIPCE1'));
for (const [query, key] of [['MCIPCE1 10 USB', '10-usb'], ['MCIPCE1 12 COM', '12-com']]) {
  assert.equal(searchSite(query)[0]?.href, `/products/industrial-mini-pc/mcipce1#sku-${key}`);
}
for (const [name, target] of Object.entries({
  MCIPCB1A: 'mcipcb1#sku-type-a', MCIPCB1B: 'mcipcb1#sku-type-b', MCIPCB1F: 'mcipcb1#sku-fan',
  'MCIPCB2-D3': 'mcipcb2#sku-type-a', 'MCIPCB2-D4': 'mcipcb2#sku-type-b',
  'MCIPCB6-DDR3L': 'mcipcb6#sku-type-b', 'MCIPCB6-DDR4': 'mcipcb6#sku-type-c',
  MCIPCB13A: 'mcipcb13#sku-type-a', MCIPCB13B: 'mcipcb13#sku-type-b',
  MCIPCB14F: 'mcipcb14#sku-fan',
  MCIPCB15A: 'mcipcb15#sku-type-a', MCIPCB15B: 'mcipcb15#sku-type-b', MCIPCB15C: 'mcipcb15#sku-type-c', MCIPCB15D: 'mcipcb15#sku-type-d', MCIPCB15E: 'mcipcb15#sku-fan',
  MCIPCB16A: 'mcipcb9#sku-type-a', MCIPCB16B: 'mcipcb9#sku-type-b',
  MCIPCB9A: 'mcipcb9#sku-type-a', MCIPCB9B: 'mcipcb9#sku-type-b',
})) assert.equal(searchSite(name)[0]?.href, `/products/industrial-mini-pc/${target}`);
assert(searchSite('12-19V').some(item => item.href === '/products/industrial-mini-pc/mcipcb15#sku-fan'));
assert(!searchSite('12-19V').some(item => item.href === '/products/industrial-mini-pc/mcipcb15#sku-type-a'));
assert(searchSite('DDR5').some(item => item.href === '/products/industrial-mini-pc/mcipcb13#sku-type-b'));
assert(searchSite('DDR4').some(item => item.href === '/products/industrial-mini-pc/mcipcb1#sku-type-a'));
assert(!searchSite('DDR4').some(item => item.href === '/products/industrial-mini-pc/mcipcb1#sku-type-b'));

// MCIPCB13 keeps its approved hero while the two rear panels and facts stay distinct.
const b13 = industrialCatalog.find(item => item.id === 'mcipcb13');
assert.equal(b13.image, '/assets/products/industrial/merged/mcipcb13/front.webp');
assert.equal(b13.galleryCards.length, 2);
for (const [index, sku] of Array.from(b13.skus).entries()) {
  assert.equal(b13.galleryCards[index].image, sku.image);
  assert.match(sku.image, new RegExp(`rear-${sku.key}\\.webp$`));
  assert(fs.existsSync(path.join(__dirname, '..', 'public', sku.image)));
  const result = searchSite(sku.legacyNames[0])[0];
  assert.equal(result.image, sku.image);
  assert.equal(result.specs.find(row => row.label === 'Serial').value, '2 × DB9 RS-232 COM');
  for (const language of ['de', 'fr', 'it', 'es']) {
    assert.equal(sku.translations[language].specs.length, result.specs.length);
    assert.equal(b13.translations[language].galleryCards[index].image, sku.image);
    assert.equal(sku.translations[language].specs[0].value, sku.legacyNames[0]);
  }
}
assert.match(searchSite('MCIPCB13A')[0].specs.find(row => row.label === 'Display').value, /VGA/);
assert.match(searchSite('MCIPCB13A')[0].specs.find(row => row.label === 'Expansion').value, /Mini PCIe/);
assert.equal(searchSite('MCIPCB13B')[0].specs.find(row => row.label === 'Display').value, '2 × HDMI + 1 × DisplayPort');
assert.match(searchSite('MCIPCB13B')[0].specs.find(row => row.label === 'Storage').value, /not supported on Core 3/);
assert.match(searchSite('MCIPCB13B')[0].specs.find(row => row.label === 'Expansion').value, /2232; confirm/);

// Every selected configuration exposes the full facts without duplicate labels.
const b15aSpecs = searchSite('MCIPCB15A')[0].specs;
assert.match(b15aSpecs.find(item => item.label === 'Network').value, /RTL8111H/);
assert.equal(b15aSpecs.find(item => item.label === 'Storage').value, '1 × SATA 3.0');
assert.equal(b15aSpecs.find(item => item.label === 'Dimensions').value, '148 × 126 × 56 mm');
assert.equal(searchSite('MCIPCB15E')[0].specs.find(item => item.label === 'Dimensions').value, '148 × 125 × 56 mm');
assert.match(searchSite('MCIPCB14F')[0].specs.find(item => item.label === 'Memory').value, /DDR5/);
for (const entry of products.filter(item => item.href.includes('#sku-'))) {
  assert.equal(new Set(entry.specs.map(item => item.label.toLowerCase())).size, entry.specs.length);
}

// AIPC family routes retain exact model facts and configuration-specific images.
assert.deepEqual(Array.from(aiCatalog, item => item.id).sort(), ['mcai2', 'mcaipc3', 'mcaipc4']);

const mcaipc4 = load('content/products/items/mcaipc4.json');
const mcaipc4Path = '/products/ai-mini-pc/mcaipc4';
assert.equal(searchSite('MCAIPC4')[0]?.href, mcaipc4Path);
for (const query of ['AMD 192GB LPDDR5X', 'MCAIPC4 2LAN 6USB', 'MCAIPC4 10GbE USB4', '192 Go de LPDDR5X']) {
  assert(searchSite(query).some(item => item.href === mcaipc4Path), query);
}
for (const query of ['MCAIPC4 8USB', 'MCAIPC4 4LAN', 'MCAIPC4 2COM']) {
  assert(!searchSite(query).some(item => item.href === mcaipc4Path), query);
}
assert.deepEqual(mcaipc4.specifications, mcaipc4.specs);
for (const language of ['de', 'fr', 'it', 'es']) {
  const copy = mcaipc4.translations[language];
  assert.equal(copy.specs.length, mcaipc4.specs.length);
  assert.equal(copy.highlights.length, mcaipc4.highlights.length);
  assert.equal(copy.galleryCards.length, mcaipc4.galleryCards.length);
  assert.equal(copy.features.length, mcaipc4.features.length);
  assert.equal(load('lib/seo.ts').productSeo.mcaipc4.descriptionTranslations[language], copy.tagline);
}
for (const image of [mcaipc4.image, ...mcaipc4.galleryImages]) {
  assert(fs.existsSync(path.join(__dirname, '..', 'public', image)), image);
}
for (const model of mcaipc3Models) {
  const result = searchSite(model.name)[0];
  assert.equal(result.href, aiProductAliases[model.id]);
  assert.equal(result.image, model.image);
  for (const spec of model.specs) assert.equal(result.specs.find(item => item.label === spec.label)?.value, spec.value);
}
assert(searchSite('Intel').some(item => item.title === 'MCAIPC3C'));
assert(searchSite('Intel').some(item => item.title === 'MCAIPC3D'));
assert(!searchSite('Intel').some(item => ['MCAIPC3A', 'MCAIPC3B'].includes(item.title)));
assert.match(searchSite('MCAIPC3A')[0].specs.find(item => item.label === 'Memory').value, /LPDDR5/);
assert.match(searchSite('MCAIPC3B')[0].specs.find(item => item.label === 'Memory').value, /SO-DIMM/);

// Every MCAIPC2 combination must be compatible and expose its own I/O, power and size.
assert.equal(mcaipc2Configurations.length, 25);
for (const [series, count] of Object.entries({ 'AXB35-02': 14, 'AXB35-03': 9, 'AEB35-04': 2 })) {
  assert.equal(mcaipc2Configurations.filter(item => item.seriesId === series).length, count);
}
assert.deepEqual(Array.from(mcaipc2Configurations.filter(item => item.seriesId === 'AEB35-04'), item => item.chassisId).sort(), ['H02', 'H09']);
for (const configuration of mcaipc2Configurations) {
  const result = searchSite(`MCAIPC2 — ${configuration.label}`)[0];
  assert.equal(result.href, `/products/ai-mini-pc/mcai2#sku-${configuration.key}`);
  assert.equal(result.image, configuration.image);
  assert.equal(result.specs.length, 17);
  assert.equal(result.specs.find(item => item.label === 'Mainboard series').value, configuration.seriesId);
  assert.equal(result.specs.find(item => item.label === 'Chassis').value, configuration.chassisId);
}
const selectedSpec = (key, label) => mcaipc2Configurations.find(item => item.key === key).specs.find(item => item.label === label).value;
assert.equal(selectedSpec('axb35-02-h04-bq', 'Network'), '1 x RJ45 2.5GbE');
assert.equal(selectedSpec('axb35-03-h04-bq', 'Network'), '2 x RJ45 10GbE');
assert.equal(selectedSpec('aeb35-04-h02', 'Power'), 'Internal 300/350 W Flex PSU');
assert.equal(selectedSpec('aeb35-04-h09', 'Power'), '20 V / 12 A, 240 W external adapter');
assert.equal(selectedSpec('aeb35-04-h09', 'Dimensions'), '200 x 197.8 x 70 mm');
console.log('AIPC checks passed: canonical series links, four exact MCAIPC3 configurations and 25 compatible MCAIPC2 combinations.');

// MCIPCD5 and MCIPC2 merge routes, never the original model facts or images.
for (const [familyId, memberIds] of Object.entries({ mcipcd5: ['mcipcd5', 'mcipcd5f'], mcipc2: ['mcipc2a', 'mcipc2b'] })) {
  const family = industrialCatalog.find(item => item.id === familyId);
  assert.equal(family.skus.length, 2);
  assert.equal(family.galleryCards.length, 0);
  const navigation = groupProductNavigation(industrialCatalog.filter(item => item.series === family.series));
  assert.deepEqual(Array.from(navigation.find(group => group.name === family.name).models, item => item.id), [familyId]);
  for (const modelId of memberIds) {
    const model = industrialFamilyModels.find(item => item.id === modelId);
    const sku = family.skus.find(item => item.legacyNames.includes(model.name));
    const result = searchSite(`${family.name} — ${sku.label}`)[0];
    assert.equal(result.href, `/products/industrial-mini-pc/${familyId}#sku-${sku.key}`);
    assert.equal(result.image, model.image);
    for (const spec of model.specs) assert.equal(result.specs.find(item => item.label === spec.label)?.value, spec.value);
    assert.equal(sku.galleryCards.length, 2);
    for (const language of ['de', 'fr', 'it', 'es']) {
      assert(sku.labelTranslations[language]);
      assert.equal(searchSite(`${family.name} — ${sku.labelTranslations[language]}`)[0]?.href, result.href);
    }
    for (const image of [sku.image, ...sku.galleryCards.map(card => card.image)]) assert(fs.existsSync(path.resolve(__dirname, '..', 'public', image.slice(1))));
    if (modelId !== familyId) {
      assert(!industrialCatalog.some(item => item.id === modelId));
      assert.equal(industrialProductAliases[modelId], result.href);
      assert.equal(searchSite(model.name)[0]?.href, result.href);
    }
  }
}
assert.equal(industrialProductAliases.mcipcd5, undefined);
assert.equal(searchSite('MCIPCD5')[0]?.href, '/products/industrial-mini-pc/mcipcd5');
const c2a = searchSite('MCIPC2A')[0], c2b = searchSite('MCIPC2B')[0];
assert.match(c2a.specs.find(spec => spec.label === 'Memory').value, /DDR3L.*8 GB/);
assert.match(c2b.specs.find(spec => spec.label === 'Memory').value, /DDR4.*16 GB/);
assert.equal(c2a.specs.find(spec => spec.label === 'Storage').value, 'mSATA');
assert.match(c2b.specs.find(spec => spec.label === 'Storage').value, /mSATA/);
assert.match(c2a.specs.find(spec => spec.label === 'Serial').value, /^6 x/);
assert.match(c2b.specs.find(spec => spec.label === 'Serial').value, /^6 x/);
assert.notEqual(c2a.specs.find(spec => spec.label === 'Dimensions').value, c2b.specs.find(spec => spec.label === 'Dimensions').value);
assert.notEqual(c2a.specs.find(spec => spec.label === 'Operating temperature').value, c2b.specs.find(spec => spec.label === 'Operating temperature').value);
assert(!searchSite('DDR4').some(item => item.href === c2a.href));
assert(!searchSite('DDR3L').some(item => item.href === c2b.href));
assert(!searchSite('fanless').some(item => item.href === '/products/industrial-mini-pc/mcipcd5#sku-fan'));
assert(searchSite('fanless').some(item => item.href === '/products/industrial-mini-pc/mcipcd5#sku-standard'));
console.log('Industrial family checks passed: two series pages, four exact configurations, distinct image sets and legacy route aliases.');

// October 29: preserve platform limits, the corrected Type A serial/storage facts, and optional hardware.
const octoberIndustrial = [...load('lib/october-industrial-products.ts').octoberIndustrialProducts,
  ...load('lib/merged-industrial-families.ts').mergedIndustrialFamilies];
const hardwareValue = (item, label) => item.specs.find(row => row.label === label)?.value;
const bp1 = octoberIndustrial.find(item => item.id === 'mcipcbp1');
assert.equal(bp1.series, 'B');
assert.match(hardwareValue(bp1, 'Serial'), /2 x DB9 \+ 4 via expansion I\/O/);
assert.match(hardwareValue(bp1, 'Network'), /2 x Intel I225-V.*optional.*4 LAN/);
assert.match(hardwareValue(bp1, 'Memory'), /J4125.*1 slot.*Core.*2 slots/);
assert.match(hardwareValue(bp1, 'Power'), /9-36 V DC.*4-pin/);
for (const id of ['mcipc8-hdmi', 'mcipc8']) {
  const model = octoberIndustrial.find(item => item.id === id);
  assert.match(hardwareValue(model, 'Memory'), /10th\/11th Gen: max\. 64 GB.*12th\/13th Gen.*DDR5/);
  assert.match(hardwareValue(model, 'Network'), /4th-10th.*Gigabit.*11th-13th.*2\.5GbE/);
  assert.match(hardwareValue(model, 'Storage'), /SATA \/ NVMe.*6th-10th.*only NVMe.*11th-13th/);
}
assert.equal(hardwareValue(octoberIndustrial.find(item => item.id === 'mcipc8-hdmi'), 'Display'), '2 x HDMI');
assert.equal(hardwareValue(octoberIndustrial.find(item => item.id === 'mcipc8'), 'Display'), '1 x HDMI + 1 x VGA');
const ipc8Hdmi = industrialCatalog.find(item => item.id === 'mcipc8-hdmi');
assert.equal(hardwareValue(ipc8Hdmi, 'Power'), '9-36 V DC; 4-pin aviation connector');
assert.equal(hardwareValue(industrialCatalog.find(item => item.id === 'mcipc8'), 'Power'), '9-36 V DC; 3-pin Phoenix terminal');
assert.equal(ipc8Hdmi.sourceSha256, '73b30b37f48bc16fa9b1e893b07adf35bb462f4013045a0536ac6ed8c0fea18f');
assert(ipc8Hdmi.sourceBrochures[0].endsWith('/MCIPC8-HDMI brochure.pdf'));
for (const copy of [ipc8Hdmi, ...Object.values(ipc8Hdmi.translations)]) {
  const power = copy.specs.find(row => row.value.startsWith('9-36 V'));
  assert(power);
  assert(/4-|4 (broches|poli|pines)/.test(power.value));
  assert(!power.value.includes('Phoenix'));
}
for (const query of ['MCIPC8-HDMI 4-pin aviation', 'MCIPC8-HDMI Rundsteckverbinder', 'MCIPC8-HDMI aviation 4 broches', 'MCIPC8-HDMI aviation 4 poli', 'MCIPC8-HDMI aviación 4 pines']) {
  assert.equal(searchSite(query)[0]?.href, '/products/industrial-mini-pc/mcipc8-hdmi');
}
const ipc8Family = groupProductNavigation(industrialCatalog.filter(item => item.series === 'C')).find(group => group.name === 'MCIPC8');
assert.deepEqual(Array.from(ipc8Family.models, item => item.id), ['mcipc8', 'mcipc8-hdmi']);
assert(!industrialCatalog.some(item => item.id === 'mcipc1' || item.name === 'MCIPC1'));
assert.equal(industrialProductAliases.mcipc1, '/products/industrial-mini-pc/mcipc8-hdmi');
assert.equal(industrialProductAliases['mcipc8-hdmi'], undefined);
assert.equal(ipc8Hdmi.skus, undefined);
for (const query of ['MCIPC1', 'mcipc1', 'MCIPC8-HDMI']) {
  const result = searchSite(query)[0];
  assert.equal(result.href, '/products/industrial-mini-pc/mcipc8-hdmi');
  assert.equal(result.title, 'MCIPC8-HDMI');
}
for (const copy of [ipc8Hdmi, ...Object.values(ipc8Hdmi.translations)]) {
  assert(copy.tagline.includes('MCIPC8-HDMI') && !copy.tagline.includes('MCIPC1'));
  assert.equal(copy.specs[0].value, 'MCIPC8-HDMI');
}
assert.equal(load('lib/model-thumbnails.ts').modelThumbnails['mcipc8-hdmi'].source, ipc8Hdmi.image);
assert.equal(load('lib/seo.ts').productSeo.mcipc1, undefined);
assert.equal(load('lib/seo.ts').productSeo['mcipc8-hdmi'].path, '/products/industrial-mini-pc/mcipc8-hdmi');
const d5 = octoberIndustrial.find(item => item.id === 'mcipcd5');
assert.match(hardwareValue(d5, 'TPM'), /optional/);
assert.match(hardwareValue(d5, 'Display'), /internal eDP header/);
assert.match(hardwareValue(d5, 'USB'), /header option/);
assert.match(hardwareValue(d5.skus[0], 'Fan'), /header.*optional/);
assert.match(hardwareValue(d5.skus[1], 'Fan'), /installed/);
for (const item of octoberIndustrial) {
  assert(industrialCatalog.some(product => product.id === item.id));
  for (const copy of [item, ...Object.values(item.translations)]) {
    assert.equal(new Set(copy.specs.map(row => row.label)).size, copy.specs.length);
  }
  for (const sku of item.skus || []) for (const copy of Object.values(sku.translations)) {
    assert.equal(copy.specs.length, sku.specs.length);
    assert.equal(new Set(copy.specs.map(row => row.label)).size, copy.specs.length);
  }
  for (const image of [item.image, ...(item.galleryCards || []).map(card => card.image),
    ...(item.skus || []).flatMap(sku => [sku.image, ...sku.galleryCards.map(card => card.image)])]) {
    assert(fs.existsSync(path.join(__dirname, '..', 'public', image)));
  }
}
for (const query of ['aviation 9-36V', 'Rundsteckverbinder 9-36V', 'aviation 9-36V', 'connettore aviation 9-36V', 'aviación 9-36V']) {
  assert(searchSite(query).some(item => item.href === '/products/industrial-mini-pc/mcipcbp1'), `BP1 multilingual query failed: ${query}`);
}
console.log('October 29 industrial checks passed: one new B model, four reviewed pages, exact Type facts and five-language copy.');

// October SR renames / merged configurations and separate NAS motherboard facts.
const { firewallCatalog } = load('lib/firewall-catalog.ts');
const { commercialCatalog } = load('lib/commercial-catalog.ts');
const { firewallProductAliases } = load('lib/firewall-product-aliases.ts');
const { octoberFirewallProducts } = load('lib/october-network-products.ts');
const { nasMotherboards } = load('lib/nas-motherboards.ts');
for (const model of [...octoberFirewallProducts, ...nasMotherboards]) {
  const entry = searchSite(model.name)[0];
  assert.equal(entry.href, `/products/${model.series === 'NAS-MB' ? 'commercial-mini-pc' : 'firewall-mini-pc'}/${model.id}`);
  for (const image of [model.image, ...model.galleryImages]) assert(fs.existsSync(path.join(__dirname, '..', 'public', image)));
  const cms = load(`content/products/items/${model.id}.json`);
  assert.equal(cms.sourceSha256, model.sourceSha256);
}
for (const [oldId, href] of Object.entries(firewallProductAliases)) {
  const oldName = oldId === 'mc30s-ddr4' ? 'MC30S DDR4' : oldId === 'mc30s-n100' ? 'MC30S N100' : oldId === 'mc30w-n100' ? 'MC30W N100' : oldId.toUpperCase();
  assert.equal(searchSite(oldName)[0]?.href, href);
  assert(!firewallCatalog.some(model => model.id === oldId));
}
const mc30sDdr4 = searchSite('MC30S DDR4')[0], mc30sDdr5 = searchSite('MC30S DDR5')[0];
assert.match(mc30sDdr4.specs.find(row => row.label === 'Memory').value, /DDR4/);
assert.match(mc30sDdr5.specs.find(row => row.label === 'Memory').value, /DDR5/);
assert(!searchSite('N100 DDR4').some(entry => entry.href.startsWith('/products/firewall-mini-pc/mc30s')));
assert.equal(commercialCatalog.filter(model => model.series === 'NAS-MB').length, 3);
assert(!firewallCatalog.some(model => model.id === 'mcsr6n4'));
assert(!commercialCatalog.some(model => model.id === 'nasj4125'));
assert(firewallCatalog.some(model => model.id === 'mcsr613u'));
for (const query of ['nas motherboard', 'nas mainboard', 'carte mère nas', 'scheda madre nas', 'placa base nas']) {
  for (const board of nasMotherboards) assert(searchSite(query).some(entry => entry.title === board.name), `${query}: missing ${board.name}`);
}
assert(!searchSite('mini itx').some(entry => entry.title === 'NASD2700'));
assert(searchSite('IPMI').some(entry => entry.title === 'NASD2700'));
assert.match(searchSite('NASN100')[0].specs.find(row => row.label === 'Internal I/O').value, /Shares with the second M.2/i);
assert.match(searchSite('NASN150')[0].specs.find(row => row.label === 'Storage').value, /not populated by default/);
assert.match(searchSite('NASN150')[0].specs.find(row => row.label === 'Base power consumption').value, /excluding hard drives/);
console.log('October checks passed: ten reviewed products, six legacy redirects, isolated DDR4/DDR5 SKUs, three NAS boards and two deferred models.');

// TPC X: preserve platform-dependent facts and optional power qualifiers.
for (const code of ['1004', '1201', '1501', '1506', '1701', '1901', '2105']) {
  const name = `MCTPC-${code}X`;
  const product = searchSite(name)[0];
  assert.equal(product.href, `/products/industrial-mini-pc/mctpc-${code}x`);
  for (const query of ['Intel', 'J1900', 'DDR4 32GB', '9-36V']) assert(searchSite(query).some(item => item.title === name));
  assert(!searchSite('DDR5').some(item => item.title === name));
  const value = label => product.specs.find(s => s.label === label).value;
  assert.match(value('Power'), /12 V standard.*optional 9-36 V/);
  assert.equal(value('Protection'), 'IP65-rated front panel only');
  const small = ['1004', '1201'].includes(code);
  assert(value('Platform - J1900').includes(small ? '1 x USB 3.0 + 3 x USB 2.0' : '1 x USB 3.0 + 5 x USB 2.0'));
  assert.equal(value('Platform - J1900').includes('1 x SATA'), !small);
}
