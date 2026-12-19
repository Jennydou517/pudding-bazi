import { ai } from "./ai";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  base: "./",
  resolve: { extensions: [".tsx", ".ts", ".mjs", ".js", ".mts", ".jsx", ".json"] },
  plugins: [
    ai,
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false,
      manifest: {
        lang: "zh-CN",
        name: "布丁占星馆",
        short_name: "布丁占星馆",
        start_url: "./",
        display: "standalone",
        theme_color: "#fcf8ef",
        background_color: "#fcf8ef",
        icons: [192, 512].map((n) => ({
          src: n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
    }),
  ],
});
