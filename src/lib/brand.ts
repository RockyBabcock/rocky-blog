// One outline for the site and installed icons. The R leg sweeps below the B baseline.
export const rbOutline =
  'M1 3H10C16 3 19 6 19 11C19 15 16.8 17.7 13.2 18.6L22 30H16L7 15H10C12.8 15 14.5 13.6 14.5 11.1C14.5 8.5 12.8 7.2 10 7.2H5.6V26H1Z' +
  'M21 3H30C35 3 38 5.4 38 9.2C38 11.5 36.9 13.1 34.8 14.1C37.4 14.9 39 16.8 39 19.6C39 23.8 35.7 26 30.6 26H21ZM25.5 7V12.4H29.9C32.2 12.4 33.4 11.5 33.4 9.7C33.4 8 32.2 7 29.9 7ZM25.5 16.2V22H30.4C33 22 34.3 21.1 34.3 19.1C34.3 17.2 33 16.2 30.4 16.2Z';

// A single engraving for the colophon and chapter navigation.
export const ridgeline = {
  outline:
    'M1 75h45l21-5 23-11 11 4 22-10 17 9 18-4 19 7 19-14 9 2 14-10 10 1 15-17 9-4 14-17 8 8 6 14 6 5 10 17 20 12 16-7 8 3 19-16 14 9 9-1 13 9 13-7 26 9 10-1 24 11 19-1 22 5h29',
  shadows:
    'm188 65 21-6 13-10 10-1 16-18 6-3 13-21-1 17 9 14 3 11 10 10-2 4 17 7m-36-63 6 14 1 6 6 8m-24-4-6 16-15 10-8 12m35-44-4 21-10 19m-61 1-26-4-26 9-26-5-16 7m200-5 18-3 18 2 21-8 10-17-3 16 7 9 25-5 22 8 11-3 25 5',
  foothills:
    'm122 73 26-4 34 5 21-4 14 3 24-6 12 3 12-10 13 10 12 1 13 4 42-7 22 4 25-4 21 6M225 80h75m-91-3h32m58 0h50M60 79h46m329 0h31',
};

// The same daylight phases identify each section in the heading and closing index.
export const journalSignatures: Record<string, [string, string, string]> = {
  FEATURED: ['Selected', 'Works', 'M1 11H23M5 11a7 7 0 0 1 14 0M8 14h8'],
  WRITING: ['Writing', 'Index', 'M2 12h20M6 12a6 6 0 1 1 12 0M2 8H4m16 0h2M4 2l2 2m14-2-2 2M9 15h6'],
  SERIES: [
    'Weekly',
    'Edition',
    'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 0v2m0 12v2M2 8h3m14 0h3M5 1l2 2m10 10 2 2M5 15l2-2M17 3l2-2',
  ],
  EXPLORE: ['Subject', 'Index', 'M1 9h22M5 9a7 7 0 0 1 14 0M5 12h14M9 15h6'],
  ARCHIVE: ['Writing', 'Archive', 'M14 1a7 7 0 1 0 5 10A7 7 0 0 1 14 1ZM18 5h5m-2.5-2.5v5'],
};
