module.exports = {
  root: true,
  env: {
    es2023: true,
    node: true,
    browser: true
  },
  parserOptions: {
    ecmaVersion: "latest",
    sourceType: "module"
  },
  ignorePatterns: ["dist", "coverage", "node_modules"],
  rules: {
    "no-console": "off"
  }
};