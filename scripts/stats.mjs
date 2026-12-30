// Draws assets/stats.svg: a Blueprint-style card of the last year's GitHub activity, with a weekly bar chart.
// In GitHub Actions it reads the GraphQL API with the workflow's token (exact numbers, private contributions
// included when "Private contributions" is switched on in the profile settings). Run locally without a token,
// it reads the public contributions page instead, which gives the total and the weekly shape only.
// Run: node scripts/stats.mjs [username]
import fs from "node:fs";

const USER = process.argv[2] || "Ayarnaz";
const TOKEN = process.env.GITHUB_TOKEN;
const BG = "#0F3B91", LINE = "#9FC0FF", INK = "#EAF1FF", SOFT = "#CFE0FF", HI = "#FFD24A";
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif", MONO = "SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace";
const fmt = (n) => (n == null ? "—" : Number(n).toLocaleString("en-US"));

async function fromApi() {
  const query = `query($login:String!){user(login:$login){createdAt
    contributionsCollection{totalCommitContributions totalPullRequestContributions totalPullRequestReviewContributions
      totalIssueContributions restrictedContributionsCount totalRepositoriesWithContributedCommits
      contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}`;
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST", headers: { Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json", "User-Agent": "profile-stats" },
    body: JSON.stringify({ query, variables: { login: USER } }),
  });
  const j = await r.json();
  if (!j.data?.user) throw new Error("GraphQL: " + JSON.stringify(j.errors || j).slice(0, 300));
  const u = j.data.user, c = u.contributionsCollection;
  return {
    total: c.contributionCalendar.totalContributions,
    weeks: c.contributionCalendar.weeks.map((w) => w.contributionDays.reduce((a, d) => a + d.contributionCount, 0)),
    commits: c.totalCommitContributions, prs: c.totalPullRequestContributions, reviews: c.totalPullRequestReviewContributions,
    private: c.restrictedContributionsCount, repos: c.totalRepositoriesWithContributedCommits,
    since: new Date(u.createdAt).getFullYear(),
  };
}

async function fromPage() {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { "User-Agent": "profile-stats" } })).text();
  const total = +(html.match(/([\d,]+)\s+contributions?\s+in the last year/) || [, "0"])[1].replace(/,/g, "");
  const days = [...html.matchAll(/data-date="(\d{4}-\d\d-\d\d)"[^>]*data-level="(\d)"/g)].map((m) => [m[1], +m[2]]).sort((a, b) => a[0].localeCompare(b[0]));
  const weeks = [];
  days.forEach(([, lv], i) => { weeks[Math.floor(i / 7)] = (weeks[Math.floor(i / 7)] || 0) + lv; });
  return { total, weeks, commits: null, prs: null, reviews: null, private: null, repos: null, since: 2024 };
}

const d = TOKEN ? await fromApi() : await fromPage();

const W = 1200, H = 330;
const chart = (() => {
  const x0 = 470, x1 = W - 56, y0 = 268, h = 150, wk = d.weeks.slice(-52), max = Math.max(1, ...wk), bw = (x1 - x0) / wk.length;
  const peak = wk.indexOf(max);
  const bars = wk.map((v, i) => {
    const bh = v ? Math.max(3, (v / max) * h) : 1.5;
    return `<rect x="${(x0 + i * bw + 1.5).toFixed(1)}" y="${(y0 - bh).toFixed(1)}" width="${(bw - 3).toFixed(1)}" height="${bh.toFixed(1)}" fill="${i === peak ? HI : v ? INK : LINE}" fill-opacity="${v ? (i === peak ? 1 : 0.35 + 0.6 * (v / max)) : 0.35}" style="animation-delay:${(0.4 + i * 0.015).toFixed(3)}s" class="bar"/>`;
  }).join("");
  return `<path d="M${x0} ${y0 + 0.5}H${x1}" stroke="${LINE}"/>${[0.5, 1].map((t) => `<path d="M${x0} ${(y0 - h * t).toFixed(1)}H${x1}" stroke="${LINE}" stroke-opacity=".25" stroke-dasharray="4 5"/>`).join("")}
  <text class="m" x="${x0}" y="${y0 + 26}" font-size="11" fill="${SOFT}">52 WEEKS AGO</text><text class="m" x="${x1}" y="${y0 + 26}" text-anchor="end" font-size="11" fill="${SOFT}">THIS WEEK</text>
  <text class="m" x="${x1}" y="${y0 - h - 12}" text-anchor="end" font-size="11" fill="${HI}">PEAK WEEK HIGHLIGHTED</text>${bars}`;
})();
const rows = [["COMMITS", d.commits], ["PULL REQUESTS", d.prs], ["CODE REVIEWS", d.reviews], ["PRIVATE", d.private], ["REPOS COMMITTED TO", d.repos]].filter(([, v]) => v != null);
const rowSvg = rows.map(([k, v], i) => `<g class="f" style="animation-delay:${(0.5 + i * 0.1).toFixed(2)}s"><text class="m" x="56" y="${196 + i * 22}" font-size="12" fill="${SOFT}">${k}</text><text class="m" x="400" y="${196 + i * 22}" text-anchor="end" font-size="13" fill="${INK}" font-weight="600">${fmt(v)}</text><path d="M56 ${202 + i * 22}H400" stroke="${LINE}" stroke-opacity=".2"/></g>`).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${fmt(d.total)} GitHub contributions in the last year">
<style>.m{font-family:${MONO};letter-spacing:.08em}.f{opacity:0;animation:f .5s ease-out forwards}
.bar{transform-box:fill-box;transform-origin:bottom;transform:scaleY(0);animation:g .6s cubic-bezier(.3,1.2,.5,1) forwards}
.draw{stroke-dasharray:1;stroke-dashoffset:1;animation:dr 1.2s cubic-bezier(.6,0,.3,1) forwards}
@keyframes f{to{opacity:1}}@keyframes g{to{transform:scaleY(1)}}@keyframes dr{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.f,.bar,.draw{animation:none;opacity:1;transform:none;stroke-dashoffset:0}}</style>
<defs><pattern id="a" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="${LINE}" stroke-opacity=".09"/></pattern>
<pattern id="b" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="${LINE}" stroke-opacity=".2"/></pattern></defs>
<rect width="${W}" height="${H}" rx="12" fill="${BG}"/><rect width="${W}" height="${H}" rx="12" fill="url(#a)"/><rect width="${W}" height="${H}" rx="12" fill="url(#b)"/>
<rect class="draw" pathLength="1" x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="${LINE}" stroke-width="1.5"/>
<g><rect x="${W - 16 - 330}" y="16" width="330" height="30" fill="${BG}" stroke="${LINE}" stroke-width="1.5"/><text class="m" x="${W - 30}" y="36" text-anchor="end" font-size="12" fill="${SOFT}">FIG. 2 · ACTIVITY, LAST 12 MONTHS</text></g>
<text class="m" x="56" y="66" font-size="12" fill="${SOFT}">CONTRIBUTIONS · LAST 12 MONTHS</text>
<text class="f" x="52" y="148" font-family="${SANS}" font-weight="700" font-size="78" fill="${INK}">${fmt(d.total)}</text>
<rect class="f" x="56" y="160" width="64" height="5" fill="${HI}" style="animation-delay:.3s"/>
${rowSvg}${rows.length ? "" : `<text class="m" x="56" y="200" font-size="12" fill="${SOFT}">ON GITHUB SINCE ${d.since}</text>`}
${chart}</svg>\n`;
fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/stats.svg", svg);
console.log(`wrote assets/stats.svg (${TOKEN ? "API" : "public page"}): ${d.total} contributions, ${d.weeks.length} weeks`);
