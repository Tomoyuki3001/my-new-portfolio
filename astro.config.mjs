import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  site: "https://tomoyuki-fujii.vercel.app",
  vite: {
    plugins: [tailwindcss()],
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: "Radio Canada",
      cssVariable: "--font-radio-canada",
      weights: ["300 700"],
      styles: ["normal"],
      subsets: ["latin"],
    },
    {
      provider: fontProviders.google(),
      name: "Playfair Display",
      cssVariable: "--font-playfair-display",
      weights: ["400 900"],
      styles: ["normal"],
      subsets: ["latin"],
    },
  ],
});
