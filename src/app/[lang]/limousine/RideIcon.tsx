const paths = {
  arrival: "M2 20h20M3 6l3 1 2 4 5 1-4-9 3 1 6 10 4 2-1 2-17-5Z",
  departure: "M2 21h20M2 12l3-1 4 2 5-2-7-7 3-1 9 6 3-1q3 2-2 4L6 17Z",
  route: "M8 5h9a4 4 0 0 1 0 8H7a3 3 0 0 0 0 6h9M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  terminal: "M2 20h20M4 20V9h16v11M2 9l10-6 10 6M8 13v3m4-3v7m4-7v3",
  sign: "M2 4h20v13H2ZM12 17v5M7 9h10M9 12h6",
  ticket: "M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4ZM15 6v2m0 3v2m0 3v2M6 12h5",
  time: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  info: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.2",
};

export function RideIcon({ name }: { name: keyof typeof paths }) {
  return <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={paths[name]} /></svg>;
}
