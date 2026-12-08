// Renders components/privacy-page/privacy.{en,vi}.md into the static page privacy/index.html, so crawlers
// (Google OAuth verification, search engines) get the full policy without running JavaScript. No dependencies.
// Run with `make privacy`; CI runs it before every deploy and the pre-commit hook runs it too.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Inline markdown: code, links, bold-italic, bold, italic. Text is escaped first so only these tags appear.
function inline(text) {
  return esc(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${href}">${label}</a>`)
    .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

// Block markdown: headings, paragraphs and nested "-" / "1." lists (nesting by indentation).
// `idPrefix` keeps heading ids unique across the two languages; `shift` lowers heading levels (# becomes h2).
function render(md, idPrefix, shift) {
  const out = [];
  const stack = []; // open lists: { indent, tag }
  let para = [];
  const flushPara = () => { if (para.length) out.push(`<p>${inline(para.join(" "))}</p>`); para = []; };
  const closeTo = (indent) => { while (stack.length && stack[stack.length - 1].indent >= indent) out.push(`</li></${stack.pop().tag}>`); };
  let n = 0;
  for (const raw of md.split(/\r?\n/)) {
    const line = raw.replace(/\s+$/, "");
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    const li = line.match(/^(\s*)(-|\d+\.)\s+(.*)$/);
    if (h) {
      flushPara(); closeTo(0);
      const level = Math.min(6, h[1].length + shift);
      out.push(`<h${level} id="${idPrefix}-${++n}">${inline(h[2])}</h${level}>`);
    } else if (li) {
      flushPara();
      const indent = li[1].length, tag = li[2] === "-" ? "ul" : "ol";
      const top = stack[stack.length - 1];
      if (top && top.indent === indent) out.push("</li>");
      else if (!top || top.indent < indent) { out.push(`<${tag}>`); stack.push({ indent, tag }); }
      else { closeTo(indent + 1); out.push("</li>"); }
      out.push(`<li>${inline(li[3])}`);
    } else if (!line.trim()) {
      flushPara(); // a blank line ends a paragraph but keeps open lists (items are often separated by blanks)
    } else if (stack.length && /^\s+\S/.test(line)) {
      out.push(" " + inline(line.trim())); // continuation text inside a list item
    } else {
      closeTo(0); para.push(line.trim());
    }
  }
  flushPara(); closeTo(0);
  return out.join("\n");
}

const [en, vi] = await Promise.all(["en", "vi"].map((l) => readFile(join(ROOT, `components/privacy-page/privacy.${l}.md`), "utf8")));

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>Privacy Policy | Chính sách bảo mật | The Base</title>
    <meta name="description" content="How The Base collects, uses, shares and protects personal data, payment information and Google user data, and the rights of customers." />
    <link rel="canonical" href="https://thebase.vn/privacy" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 16px/1.6 system-ui, sans-serif; color: #212529; margin: 0; }
      main { max-width: 860px; margin: 0 auto; padding: 24px 16px 64px; }
      nav { display: flex; gap: 16px; flex-wrap: wrap; padding: 12px 0; border-bottom: 1px solid #dee2e6; }
      a { color: #0d6efd; }
      h1 { font-size: 2rem; } h2 { font-size: 1.5rem; margin-top: 2rem; } h3 { font-size: 1.25rem; margin-top: 1.5rem; }
      h4, h5 { font-size: 1.05rem; margin-top: 1.25rem; }
      section { margin-top: 32px; padding-top: 16px; }
      code { background: #f1f3f5; padding: 0 4px; border-radius: 3px; }
    </style>
  </head>
  <body>
    <main>
      <nav>
        <a href="/">The Base</a>
        <a href="#en">English</a>
        <a href="#vi">Tiếng Việt</a>
        <a href="#en-google">Google user data</a>
      </nav>
      <section id="en" lang="en">
${render(en, "en", 0).replace(/(<h2 id="en-)(\d+)(">C\. Google user data)/, '$1google$3').replace(/id="en-google"/, 'id="en-google"')}
      </section>
      <section id="vi" lang="vi">
${render(vi, "vi", 0)}
      </section>
    </main>
  </body>
</html>
`;
await writeFile(join(ROOT, "privacy/index.html"), html);
console.log("privacy: wrote privacy/index.html");
