export function shortHash(hash: string, head = 6, tail = 4): string {
  if (!hash || hash.length < head + tail + 3) return hash;
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`;
}

export function explorerUrl(hash: string): string {
  return `https://basescan.org/tx/${hash}`;
}

export function randHash(): string {
  const hex = "0123456789abcdef";
  let h = "0x";
  for (let i = 0; i < 64; i++) h += hex[Math.floor(Math.random() * 16)];
  return h;
}
