import { collectDrafts } from "./collect.ts";

const drafts = await collectDrafts();
console.log(`Wrote ${drafts.length} draft candidate(s) to drafts/`);
for (const d of drafts) {
  console.log(`- ${d.id} [${d.status}] ${d.organizationGuess}`);
}
