import { devtools } from "@tanstack/devtools-vite";
import { defineConfig } from "vite";

import { tanstackStart } from "@tanstack/react-start/plugin/vite";

import tailwindcss from "@tailwindcss/vite";
import viteReact from "@vitejs/plugin-react";

const config = defineConfig({
  resolve: {
    alias: [
      { find: /^#\//, replacement: new URL("./src/", import.meta.url).pathname },
      { find: /^@\//, replacement: new URL("./src/", import.meta.url).pathname },
    ],
  },
  plugins: [devtools(), tailwindcss(), tanstackStart(), viteReact()],
});

export default config;
