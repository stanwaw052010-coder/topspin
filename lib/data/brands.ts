export interface Brand {
  id: string;
  name: string;
  country: string;
  since: number;
}

export const brands: Brand[] = [
  { id: 'wilson', name: 'Wilson', country: 'USA', since: 1914 },
  { id: 'babolat', name: 'Babolat', country: 'France', since: 1875 },
  { id: 'head', name: 'Head', country: 'Austria', since: 1950 },
  { id: 'yonex', name: 'Yonex', country: 'Japan', since: 1946 },
  { id: 'tecnifibre', name: 'Tecnifibre', country: 'France', since: 1979 },
  { id: 'prince', name: 'Prince', country: 'USA', since: 1970 },
  { id: 'luxilon', name: 'Luxilon', country: 'Belgium', since: 1950 },
  { id: 'solinco', name: 'Solinco', country: 'USA', since: 2008 },
  { id: 'signum', name: 'Signum Pro', country: 'Germany', since: 1998 },
  { id: 'asics', name: 'Asics', country: 'Japan', since: 1949 },
  { id: 'adidas', name: 'Adidas', country: 'Germany', since: 1949 },
  { id: 'nike', name: 'Nike', country: 'USA', since: 1964 },
  { id: 'bullpadel', name: 'Bullpadel', country: 'Spain', since: 1995 },
  { id: 'nox', name: 'Nox', country: 'Spain', since: 2009 },
  { id: 'topspin', name: 'TOPSPIN', country: 'Ukraine', since: 2019 },
];

export const brandMap = Object.fromEntries(brands.map((b) => [b.id, b])) as Record<string, Brand>;
