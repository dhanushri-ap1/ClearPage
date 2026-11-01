import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ClearPage",
    short_name: "ClearPage",
    description: "An accessible workspace for studying your class material.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f5f5f1",
    theme_color: "#222a3b",
    icons: [
      { src: "/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
