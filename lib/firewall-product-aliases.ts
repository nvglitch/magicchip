// Confirmed renamed / merged SR models. MCSR613U stays available while N4 is deferred.
export const firewallProductAliases: Record<string, string> = {
  mcr10: '/products/commercial-mini-pc/mcr10',
  mcr20: '/products/commercial-mini-pc/mcr20',
  mcsrc26: '/products/commercial-mini-pc/mcsrc26',
  mcsrh15: '/products/commercial-mini-pc/mcsrh15',
  mcsrg31f: '/products/firewall-mini-pc/mcsrg2',
  'mc30s-ddr4': '/products/firewall-mini-pc/mc30s#sku-ddr4',
  'mc30s-n100': '/products/firewall-mini-pc/mc30s#sku-ddr5',
  'mc30w-n100': '/products/firewall-mini-pc/mc30w',
  'mcsr6n12u': '/products/firewall-mini-pc/mcsr6n1',
  'mcsr6n13u': '/products/firewall-mini-pc/mcsr6n2',
  mgsrn100: '/products/firewall-mini-pc/mcsrn100',
  'mgsrn100-v1': '/products/firewall-mini-pc/mcsrn100',
};

export const firewallLegacyNames: Record<string, string[]> = {
  mcsrg2: ['MCSRG31F'],
  mc30s: ['MC30S DDR4', 'MC30S N100'],
  mc30w: ['MC30W N100'],
  mcsr6n1: ['MCSR6N12U'],
  mcsr6n2: ['MCSR6N13U'],
  mcsrn100: ['MGSRN100', 'MGSRN100-V1'],
};
