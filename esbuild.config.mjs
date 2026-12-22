// Builds frontend/eventcube.jsx into app/assets/builds/application.js.
// Usage: node esbuild.config.mjs [--watch]. Minifies when NODE_ENV=production.
import * as esbuild from "esbuild";

const production = process.env.NODE_ENV === "production" || process.env.RAILS_ENV === "production";

const options = {
  entryPoints: ["frontend/eventcube.jsx"],
  bundle: true,
  format: "esm",
  outfile: "app/assets/builds/application.js",
  publicPath: "/assets",
  loader: { ".js": "jsx" },
  sourcemap: !production,
  minify: production,
  define: { "process.env.NODE_ENV": JSON.stringify(production ? "production" : "development") },
  logLevel: "info",
};

if (process.argv.includes("--watch")) {
  const context = await esbuild.context(options);
  await context.watch();
} else {
  await esbuild.build(options);
}
