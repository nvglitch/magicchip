import type { ProductSpecification } from './product-specifications';

export const portKinds = ['COM', 'LAN', 'USB'] as const;
export type PortKind = (typeof portKinds)[number];
type PortCount = { count: number; specs: ProductSpecification[] };
export type ProductPortCounts = Partial<Record<PortKind, PortCount>>;

// USB4 and USB 3.2 are standards, while 4 USB is a count.
const queryPortCount = /(?<![\p{L}\p{N}.+\-–−])(\d+)\s*(?:[x×*]\s*)?(COM|LAN|USB(?!\s+[234]\.\d))(?![\p{L}\p{N}+-]|\.\d)/giu;

export function portCountTerms(query: string) {
  return [...query.matchAll(queryPortCount)].map(match => ({
    port: match[2].toUpperCase() as PortKind,
    count: Number(match[1]),
  }));
}

export function removePortCountTerms(query: string, port?: PortKind) {
  return query.replace(queryPortCount, (term, _count, kind: string) => !port || kind.toUpperCase() === port ? ' ' : term);
}

const portLabels = {
  COM: /^(?:serial(?: ports(?: usb)?)?|com)$/i,
  LAN: /^(?:network|lan|ethernet)$/i,
  USB: /^usb$/i,
};
const connectors = {
  COM: /\b(?:com\d*|serial|db[- ]?9|rs[- ]?(?:232|422|485))\b/i,
  LAN: /\b(?:rj[- ]?45|sfp|(?:\d+(?:\.\d+)?\s*)?[gm]be|ethernet|gigabit|lan|i\d{3}[a-z]*|x\d{3}|rtl\d{4}[a-z]*|network adapters)\b/i,
  USB: /\b(?:usb(?:[- ](?:type[- ]?)?[ac])?|type[- ]?c)\s*\(?(?:usb\s*)?[23](?:\.\d+)?\b/i,
};
const quantity = /(?<![\p{L}\p{N}.])(\d+)\s*[x×*]\s*/gu;
const internal = /\b(?:internal|inside|onboard|vertical|headers?|pin[- ]?head(?:ers?)?|array[- ]?pins?|built-in pins?)\b/i;
const optional = /\b(?:optional(?:ly)?|expandable|up to|additional|reserved)\b/i;
const panelLabel = /^(?:(?:front|rear|back|side|external) I\/O|(?:network|usb and control) panel I\/O)\b/i;

// The standard brochures' panel photos and port descriptions clarify these summary rows.
// Use these external connector details for search evidence as well as the count.
const reviewedPortSpecs: Record<string, Partial<Record<PortKind, string>>> = {
  mc12: { USB: '3 × USB 3.2 + 2 × USB 2.0 + 1 × USB Type-C 3.2' },
  'mc12n-1u6l': { USB: '2 × USB 3.0 on the front panel' },
  mc30s: { USB: 'Rear panel: 2 × USB 3.0 + 2 × USB 2.0' },
  mc30w: { USB: 'Rear panel: 2 × USB 3.0 + 4 × USB 2.0' },
  mcipcbp1: { COM: '2 × DB9 RS-232 on the chassis; four more via expansion I/O' },
  mcn5: { USB: '3 × USB 3.2 Type-A and 2 × USB 3.2 Type-C (10 Gbps)' },
  'mcnuc-3': { USB: '8 × USB 2.0/3.0 Type-A + 1 × USB Type-C 3.0' },
  mcsr6n3: { USB: 'Front panel: 2 × USB 3.2 + 2 × USB 2.0' },
  mcsrh30x: { USB: 'Front panel: 2 × USB 2.0; rear panel: 2 × USB 3.0 + 2 × USB 2.0' },
};

function countConnectors(clause: string, port: PortKind) {
  const groups = [...clause.matchAll(quantity)];
  return groups.reduce((total, match, index) => {
    const prefix = index === 0 ? clause.slice(0, match.index) : '';
    const end = match.index! + match[0].length;
    let connector = clause.slice(end, groups[index + 1]?.index).trim();
    if (!connectors[port].test(connector) || optional.test(prefix)) return total;
    if (port === 'COM') {
      if (/\b(?:rst|reset|buttons?)\b/i.test(connector)) return total;
      connector = connector.replace(/\s*\/\s*rs[- ]?485 via .*$/i, '');
    }
    if (internal.test(prefix + ' ' + connector) || (port === 'LAN' && /\b(?:console|ipmi)\b/i.test(connector))) return total;
    return total + Number(match[1]);
  }, 0);
}

function countConfiguration(value: string, port: PortKind): number | undefined {
  // Some serial rows print a total, then break it down by connector or protocol.
  const serialTotal = port === 'COM' && value.match(/^\s*(\d+)\s*(?:[x×*]\s*)?(?:(?:com|serial) ports?\b|rs[- ]?232\s*:)/i);
  if (serialTotal) return Number(serialTotal[1]);
  const clauses = value.replace(/\([^()]*(?:\boption(?:al)?\b|\bhardware modification\b)[^()]*\)/gi, '')
    .split(/[,;]|\.\s+|\s+\+\s+|\band\s+(?=\d+\s*[x×*])/i);
  let total = 0;
  for (const clause of clauses) {
    // The LAN row can list copper and SFP+ alternatives for the same positions.
    const alternatives = port === 'LAN' ? clause.split(/\s*\/\s*(?=\d+\s*[x×*])/i) : [clause];
    const counts = alternatives.map(part => countConnectors(part, port));
    if (counts.some(count => count !== counts[0])) return;
    total += counts[0];
  }
  return total;
}

function readPortCount(spec: ProductSpecification, port: PortKind) {
  const platforms = spec.value.split(/;\s*(?=(?:core [^:;]+|\d[^:;]*\bgen)\s*:)/i);
  const counts = platforms.map(value => countConfiguration(value, port));
  const first = counts[0];
  return first && counts.every(count => count === first) ? first : undefined;
}

export function getProductPortCounts(specs: readonly ProductSpecification[], modelSlug?: string): ProductPortCounts {
  const ports: ProductPortCounts = {};
  const reviewed = modelSlug ? reviewedPortSpecs[modelSlug] : undefined;
  for (const port of portKinds) {
    const reviewedValue = reviewed?.[port];
    const summary = reviewedValue
      ? { label: port, value: reviewedValue }
      : specs.find(spec => portLabels[port].test(spec.label));
    if (summary) {
      const count = readPortCount(summary, port);
      if (count !== undefined) ports[port] = { count, specs: [summary] };
      continue;
    }

    const platforms = port === 'USB' ? specs.filter(spec => /^platform\s*-/i.test(spec.label)) : [];
    if (platforms.length) {
      const count = readPortCount(platforms[0], port);
      if (count !== undefined && platforms.every(spec => readPortCount(spec, port) === count)) {
        ports[port] = { count, specs: platforms.slice(0, 1) };
      }
      continue;
    }

    const breakdown = specs.filter(spec => panelLabel.test(spec.label) || (port === 'COM' && /^other$/i.test(spec.label)))
      .map(spec => ({ spec, count: readPortCount(spec, port) || 0 }))
      .filter(part => part.count > 0);
    if (breakdown.length) {
      ports[port] = { count: breakdown.reduce((sum, part) => sum + part.count, 0), specs: breakdown.map(part => part.spec) };
    }
  }
  return ports;
}
