import js from "@eslint/js";
import globals from "globals";
export default [
  { ignores: [".audit/**", "public/**"] },
  js.configs.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: { "no-empty": ["error", { allowEmptyCatch: true }] },
  },
];
