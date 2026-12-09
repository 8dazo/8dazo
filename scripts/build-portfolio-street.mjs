import fs from "node:fs";
import path from "node:path";

const portfolioRoot = path.resolve("portfolio-src");
const streetSource = fs.readFileSync(
  path.join(portfolioRoot, "components/scene/street-svg.ts"),
  "utf8"
);
const sceneCss = fs.readFileSync(path.join(portfolioRoot, "app/scene.css"), "utf8");
const dataSource = fs.readFileSync(path.join(portfolioRoot, "lib/data.ts"), "utf8");

const svgMatch = streetSource.match(/export const streetSvg\s*=\s*`([\s\S]*?)`;?/);
if (!svgMatch) throw new Error("Could not extract streetSvg from portfolio source");

const projects = [];
const projectPattern = /index:\s*"([^"]+)"[\s\S]*?name:\s*"([^"]+)"[\s\S]*?tagline:\s*"([^"]+)"/g;
for (const match of dataSource.matchAll(projectPattern)) {
  projects.push({ index: match[1], name: match[2], tagline: match[3] });
}
if (!projects.length) throw new Error("Could not extract projects from portfolio data");

const esc = (value) =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const total = projects.length * 4;
const projectCss = projects
  .map((_, i) => {
    const start = (i / projects.length) * 100;
    const visibleEnd = ((i + 0.88) / projects.length) * 100;
    const end = ((i + 1) / projects.length) * 100;
    return `
.project-${i + 1}{animation:project-${i + 1} ${total}s infinite}
@keyframes project-${i + 1}{
  0%,${Math.max(0, start - 0.35).toFixed(2)}%{opacity:0;transform:translateY(8px)}
  ${start.toFixed(2)}%,${visibleEnd.toFixed(2)}%{opacity:1;transform:translateY(0)}
  ${end.toFixed(2)}%,100%{opacity:0;transform:translateY(-8px)}
}`;
  })
  .join("\n");

const projectMarkup = projects.map((project, i) => `
  <g class="readout project-${i + 1}" opacity="${i === 0 ? 1 : 0}">
    <text x="40" y="98" class="name">${esc(project.name)}</text>
    <text x="42" y="134" class="caption">${esc(project.tagline)}</text>
  </g>`).join("");

const street = svgMatch[1]
  .replace(/<svg[^>]*>/, '<svg x="0" y="160" width="1000" height="166" viewBox="0 0 1000 166" class="sv-street sv-street-view">')
  .replace(/<g class="walker"[^>]*>/, '<g class="walker" transform="translate(250 136) scale(1.85)">');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="326" viewBox="0 0 1000 326" role="img" aria-labelledby="title desc">
<title id="title">Devansh Mahant’s project walk</title>
<desc id="desc">A walker passes a moving cityscape beneath titles from my portfolio.</desc>
<style><![CDATA[
${sceneCss}
.sv-street{margin:0}
.sv-street > .far{animation:skyline 142.5s linear infinite}
.sv-street > .mid{animation:buildings 41.82s linear infinite}
.sv-street > .near{animation:pavement 17.22s linear infinite}
@keyframes skyline{to{transform:translateX(-5700px)}}
@keyframes buildings{to{transform:translateX(-4600px)}}
@keyframes pavement{to{transform:translateX(-3100px)}}
.name{fill:#25281e;font: bold 54px Georgia,serif}
.caption{fill:#555744;font:23px system-ui,sans-serif}
.label{fill:#73561a;font:600 15px monospace;letter-spacing:2px}
${projectCss}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
]]></style>
<rect width="1000" height="326" fill="#fffcf0"/>
<circle cx="921" cy="74" r="39" fill="#f3b44a"/>
<path d="M845 74h-21m156 0h20M921 16V2m0 129v16" stroke="#bb832a" stroke-width="2"/>
<text x="42" y="38" class="label">SELECTED WORK / DEVANSH MAHANT</text>
${projectMarkup}
${street}
</svg>`;
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/portfolio-street.svg", svg);
