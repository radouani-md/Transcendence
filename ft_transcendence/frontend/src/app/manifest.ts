import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "FanZone",
        short_name: "FanZone",
        start_url: "/home",
        display: "standalone",
        background_color: "#FFFFFF",
        theme_color: "#0055FF",

        icons: [
            {
                src: "/icons/icon-192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512.png",
                sizes: "512x512",
                type: "image/png",
            },
        ],
        screenshots: [
            {
                src: "/screenshots/desktop.png",
                sizes: "1280x720",
                type: "image/png",
                form_factor: "wide",
                label: "FanZone desktop home page",
            },
            {
                src: "/screenshots/mobile.png",
                sizes: "390x844",
                type: "image/png",
                form_factor: "narrow",
                label: "FanZone mobile home page",
            },
        ],
    };
}