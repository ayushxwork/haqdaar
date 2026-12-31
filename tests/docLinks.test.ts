import { describe, it, expect } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

// Our documents link to each other, to headings and to files in the code. If a
// heading is renamed or a file is moved, this names the document and the link.
// Web addresses are left out, because tests must not use the network.
const SKIPPED_FOLDERS = ["node_modules", "out", ".next", ".git"];

const documentsIn = (folder: string): string[] =>
  readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(folder, entry.name);
    if (entry.isDirectory()) return SKIPPED_FOLDERS.includes(entry.name) ? [] : documentsIn(file);
    return entry.name.endsWith(".md") ? [file] : [];
  });

// Code blocks are examples: a "# comment" there is no heading, and a link is no link.
const withoutCode = (text: string) =>
  text.replaceAll("\r\n", "\n").replace(/^[ \t]*(`{3,}|~{3,})[^]*?^[ \t]*\1[`~]*[ \t]*$/gm, "");

// The names GitHub gives to the headings. A repeated heading gets "-1", "-2" and so on.
function headingNames(text: string) {
  const names = new Set<string>();
  for (const [, heading] of withoutCode(text).matchAll(/^ {0,3}#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/gm)) {
    const name = heading
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
      .replaceAll(" ", "-");
    let unique = name;
    for (let n = 1; names.has(unique); n++) unique = `${name}-${n}`;
    names.add(unique);
  }
  return names;
}

// Matching only "](target)" also finds a link around a picture, and one whose text runs over two lines.
const linksIn = (text: string) =>
  [...withoutCode(text).replace(/`[^`\n]*`/g, "").matchAll(/\]\(<?([^)\s>]+)>?(?:\s+["'][^)]*)?\)/g)]
    .map(([, target]) => target)
    .filter((target) => !/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target));

function brokenLinks(document: string, text: string) {
  return linksIn(text).flatMap((link) => {
    const [target, heading] = link.split("#").map(decodeURIComponent);
    // GitHub reads a link that starts with "/" from the top of the repository.
    const file = target ? path.join(target.startsWith("/") ? "." : path.dirname(document), target) : document;
    if (target && !existsSync(file)) return [`${document}: ${link} (no such file)`];
    if (!heading || !file.endsWith(".md")) return [];
    const names = headingNames(target ? readFileSync(file, "utf8") : text);
    return names.has(heading) ? [] : [`${document}: ${link} (no such heading)`];
  });
}

describe("links in the documents", () => {
  const documents = documentsIn(".").map((file) => ({ file, text: readFileSync(file, "utf8") }));

  it("lead to a file, a folder or a heading that exists", () => {
    // Without this, a mistake in the search would find no links and pass.
    expect(documents.flatMap(({ text }) => linksIn(text)).length).toBeGreaterThan(50);
    expect(documents.flatMap(({ file, text }) => brokenLinks(file, text))).toEqual([]);
  });

  it("are reported with the document when the file or the heading is missing", () => {
    const text = [
      "# Start here",
      "[right](#start-here), [`right`](../README.md) and [right](../lib/rules/)",
      "[wrong](#start-there), [wrong](gone.md) and [wrong](../CONTRIBUTING.md#no-such-heading)",
      "```bash",
      "# not a heading",
      "[an example](not-a-link.md)",
      "```",
      "[wrong](#not-a-heading), `[an example](not-a-link.md)` and [the web](https://example.com/gone.md)",
    ].join("\r\n");
    expect(brokenLinks("docs/made-up.md", text)).toEqual([
      "docs/made-up.md: #start-there (no such heading)",
      "docs/made-up.md: gone.md (no such file)",
      "docs/made-up.md: ../CONTRIBUTING.md#no-such-heading (no such heading)",
      "docs/made-up.md: #not-a-heading (no such heading)",
    ]);
  });

  it("use the names that GitHub gives to headings", () => {
    const text = "## Rules & `code`, in हिन्दी\n## [Linked](x.md) heading!\n## Twice\n## Twice\n";
    expect([...headingNames(text)]).toEqual(["rules--code-in-हिन्दी", "linked-heading", "twice", "twice-1"]);
  });
});
