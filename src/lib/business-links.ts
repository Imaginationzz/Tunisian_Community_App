export function businessLinks(details: Record<string, string>, location: string) {
  const link = details.link?.trim();
  const website = link && /^https?:\/\//i.test(link) && URL.canParse(link) ? new URL(link) : undefined;
  const address = details.address?.trim();
  const area = location.trim();
  const query = address && area && !address.toLowerCase().includes(area.toLowerCase())
    ? address + ", " + area : address;
  const maps = query ? "https://www.google.com/maps/search/?" + new URLSearchParams({ api: "1", query }) : undefined;
  return { website, maps };
}
