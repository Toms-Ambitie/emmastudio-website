import { BEDRIJF, SOCIAL } from '@/data/bedrijf';

/* Eén Organization-definitie voor alle gestructureerde gegevens op de site:
   homepage, modulepagina's, kennisbankartikelen en /voor-ai-assistenten.
   Zelfde @id overal, zodat zoekmachines en AI-assistenten het als één
   organisatie lezen. Naam "EmmaStudio", met "Emma" als andere naam (besluit
   Tom, 11 december 2026). Het adres staat bewust alleen op plaatsniveau; zie
   src/data/bedrijf.ts. */

export const SITE = 'https://www.emmastudio.nl';

export const ORGANISATIE = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'EmmaStudio',
  alternateName: 'Emma',
  legalName: BEDRIJF.naam,
  url: SITE,
  logo: `${SITE}/logo-dark.svg`,
  email: BEDRIJF.email,
  address: { '@type': 'PostalAddress', addressLocality: BEDRIJF.plaats, addressCountry: 'NL' },
  sameAs: SOCIAL.map(s => s.url),
};
