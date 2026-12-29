import { writeFileSync } from "node:fs";
import issues from "../docs/marketing/newsletter/issues.json";
import { email, publishedIssues } from "../src/lib/notes-node";
publishedIssues(issues);
for (const issue of issues) {
  if (issue.published === null)
    writeFileSync("docs/marketing/newsletter/" + issue.id + ".md", email(issue));
}
