import fs from "node:fs";

const input = JSON.parse(fs.readFileSync(0, "utf8"));
const calendar = input.data.user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap(week => week.contributionDays)
  .filter(day => day.date <= new Date().toISOString().slice(0, 10));
if (days.length < 30 || days.some(day => !Number.isInteger(day.contributionCount))) {
  throw new Error("Incomplete contribution calendar");
}
const recent = days.slice(-30);
let streak = 0;
let longest = 0;
for (const day of days) {
  streak = day.contributionCount ? streak + 1 : 0;
  longest = Math.max(longest, streak);
}
const peak = Math.max(1, ...recent.map(day => day.contributionCount));
const sum = recent.reduce((total, day) => total + day.contributionCount, 0);
const bars = recent.map(({ date, contributionCount }, index) => {
  const height = Math.max(2, contributionCount / peak * 78);
  return `<rect x="${36 + index * 31}" y="${177 - height}" width="21" height="${height}" rx="3" fill="${contributionCount ? "#f3b44a" : "#727660"}"><title>${date} · ${contributionCount} contributions</title></rect>`;
}).join("\n");
fs.writeFileSync("assets/activity.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="220" viewBox="0 0 1000 220" role="img" aria-labelledby="title desc">
<title id="title">Contributions over the last 30 days</title>
<desc id="desc">${sum} contributions. Streak through ${recent.at(-1).date}: ${streak} days. Longest streak in the calendar: ${longest} days.</desc>
<rect width="1000" height="220" rx="12" fill="#292d23"/>
<g font-family="system-ui,sans-serif" fill="#fffcf0">
<text x="36" y="52" font-size="31" font-weight="650">${sum} contributions</text>
<text x="36" y="81" font-size="17">Last 30 days</text>
<text x="959" y="50" text-anchor="end" font-size="20">${streak}-day streak</text>
<text x="959" y="79" text-anchor="end" font-size="17">Calendar best · ${longest} days</text>
${bars}
<g font-size="15"><text x="36" y="202">${recent[0].date}</text><text x="959" y="202" text-anchor="end">${recent.at(-1).date}</text></g>
</g></svg>\n`);
