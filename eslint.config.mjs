import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The 3D track comes from the design kit and is used as it is.
    "src/lib/track.js",
  ]),
  {
    rules: {
      // Every link is a plain <a> on purpose: each page loads fresh, so the rail and the ride start clean.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
]);

export default eslintConfig;
