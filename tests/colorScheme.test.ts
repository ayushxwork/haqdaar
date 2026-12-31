import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";

const css = readFileSync("app/globals.css", "utf8");

describe("color-scheme follows the theme", () => {
  it("is light in the first :root", () => {
    const block = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));
    expect(block).toMatch(/--bg: var\(--paper\);\s*\n\s*color-scheme: light;/);
  });

  it("is dark in both dark blocks, below --bg", () => {
    expect(css).toMatch(/:root:not\(\[data-theme="light"\]\) \{\s*--bg: #14121d;\s*\n\s*color-scheme: dark;/);
    expect(css).toMatch(/:root\[data-theme="dark"\] \{\s*--bg: #14121d;\s*\n\s*color-scheme: dark;/);
  });

  it("is light in the print block", () => {
    const print = css.slice(css.indexOf("@media print {"));
    expect(print).toMatch(/--bg: #ffffff;\s*\n\s*color-scheme: light;/);
  });
});
