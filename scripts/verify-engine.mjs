import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const eventsFile = fs.readFileSync(path.join(root, 'src/data/events.ts'), 'utf8');
const stageCounts = {};
for (const match of eventsFile.matchAll(/stageId:\s*'([^']+)'/g)) {
  stageCounts[match[1]] = (stageCounts[match[1]] || 0) + 1;
}
const totalEvents = Object.values(stageCounts).reduce((a, b) => a + b, 0);

console.log('=== SURVIVE THE FUTURE — Static Integrity Audit ===');
console.log('Events per stage:', stageCounts);
console.log('Total curated events:', totalEvents);

if (totalEvents < 36) {
  console.error(`FAIL: Expected >= 36 events, found ${totalEvents}`);
  process.exit(1);
}

const requiredStages = ['childhood', 'teenage', 'higher_ed', 'early_career', 'midlife', 'later_life'];
for (const s of requiredStages) {
  if (!stageCounts[s] || stageCounts[s] < 5) {
    console.error(`FAIL: Stage ${s} has insufficient events (${stageCounts[s] || 0})`);
    process.exit(1);
  }
}

const distHtml = path.join(root, 'dist/index.html');
if (!fs.existsSync(distHtml)) {
  console.error('FAIL: dist/index.html not found. Run npm run build first.');
  process.exit(1);
}

const serverFile = path.join(root, 'server/index.js');
if (!fs.existsSync(serverFile)) {
  console.error('FAIL: server/index.js missing.');
  process.exit(1);
}

console.log('PASS: All 6 stages verified, >=36 curated events, dist build & AI server present.');
