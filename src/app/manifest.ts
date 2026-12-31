import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "أوتوا حومتنا — Hometna Ottawa",
    short_name: "أوتوا حومتنا",
    description:
      "Tunisian community app in Ottawa for free giveaways, looking-for requests, events, and newcomer guides.",
    id: "/",
    start_url: "/",
    scope: "/",
    icons: [
      { src: "/icon-192.png?v=2", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png?v=2", sizes: "512x512", type: "image/png" },
      { src: "/maskable.png?v=2", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#10507f",
    lang: "ar",
    dir: "rtl",
  };
}
