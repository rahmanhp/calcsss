import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Calcsss — Online Calculator",
    short_name: "Calcsss",
    description: "Free online calculator, scientific calculator, unit converter, currency converter and date calculator.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    categories: ["utilities", "productivity", "education"],
    icons: [
      {
        src: "/logo/logo-icon-neutral-192px.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/logo/logo-icon-neutral-512px.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
