import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "أوتوا حومتنا — Hometna Ottawa",
    short_name: "أوتوا حومتنا",
    description:
      "Tunisian community app in Ottawa for free giveaways, looking-for requests, events, and newcomer guides.",
    start_url: "/ar",
    display: "standalone",
    background_color: "#faf7f2",
    theme_color: "#10507f",
    lang: "ar",
    dir: "rtl",
  };
}
