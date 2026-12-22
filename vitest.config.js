import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { loader: "jsx", include: /frontend\/.*\.jsx?$/, exclude: [] },
  test: {
    environment: "jsdom",
    include: ["frontend/**/*.test.{js,jsx}"],
    setupFiles: ["frontend/test_setup.js"],
  },
});
