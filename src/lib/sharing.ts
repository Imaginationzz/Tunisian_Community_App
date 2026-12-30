export function shareUrl(network: "WhatsApp" | "Facebook", page: string, title: string) {
  const { origin, pathname } = new URL(page);
  const url = origin + pathname;
  return network === "WhatsApp"
    ? "https://wa.me/?" + new URLSearchParams({ text: title + "\n" + url })
    : "https://www.facebook.com/sharer/sharer.php?" + new URLSearchParams({ u: url });
}
