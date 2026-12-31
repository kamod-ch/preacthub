# PreactHub Daily Discovery

This GitHub Actions workflow creates one public issue per Vienna date. The target is 15 distinct candidates. A short list is preferable to duplicate or weak suggestions. Only the designated reviewer can publish. Do not paste credentials into issues.

## Enable in kamod-ch/preacthub

1. Review the six added files in a feature branch. In a clean checkout with Node 24 and the project's pnpm, run `pnpm install --frozen-lockfile --ignore-scripts` and `node --test scripts/review/checks.mjs`. The importer test writes to a temporary directory only.
2. Ensure Issues and Actions are enabled. The workflow uses the built-in token for issues and a separate history branch named `automation/preacthub-review-state`. Restrict who can push to the repository. The bot needs to create and advance that branch. Protect main and keep the existing CI workflow enabled. Require its “Lint, test and build” job. Squash merging must be enabled. A separate mandatory PR review still applies. Do not bypass branch protections.
3. For publication, choose **one** of the following methods in Settings → Secrets and variables → Actions. Daily search, rejection and deferral work without a publication credential.
   - Recommended for long-term use. Install a dedicated GitHub App on this repository only. Set Contents and Pull requests to read/write and Actions to read. Store its client ID as variable `PREACTHUB_REVIEW_CLIENT_ID` and its PEM private key as secret `PREACTHUB_REVIEW_PRIVATE_KEY`.
   - Alternatively, use an expiring fine-grained token restricted to this repository with Contents and Pull requests read/write, Actions read and default metadata access. Store only as Actions secret `PREACTHUB_REVIEW_TOKEN` and leave the client ID variable unset. No changes to workflows or admin permissions are needed for the publisher. Never reuse FTP credentials.
4. Merge the setup PR when ready. The existing main deployment may run for the setup commit. Run Actions → PreactHub daily library review → Run workflow on main for the first issue. Subsequent runs are scheduled for 07:00 Europe/Vienna. Scheduling is best effort. Check your GitHub notification settings for issue activity. All suggestions, comments and decisions are public.
5. First try a single /later on a candidate you want to revisit. Verify that the bot lists remaining numbers. Approve only when ready to publish. There is no extra confirmation click in the normal path.

## Daily decisions

As watzak (GitHub ID 8505970), post a new comment. Use a single comment per batch, for example

```
/approve 1 3 6
/reject 2 4
/later 5
```

Numbers refer only to that issue. Choose numbers that actually exist. Unmentioned items stay pending. A later comment may decide the remaining items. Duplicate, conflicting, non-pending and unknown numbers invalidate the whole new batch. Edits do not trigger actions. Do not edit the original issue. Rejected packages remain excluded, deferrals become eligible after 30 days, and open items stay on the original issue. The issue closes once all decisions have been processed. There is no link to a separate ChatGPT schedule.

## Data and publishing

- Daily npm searches use fresh releases and rotating offsets. Up to 100 package manifests are inspected. A Preact dependency, peer dependency or explicit Preact export, a recent stable release, a usable description and an active matching GitHub project are required. Package names, slugs and repository URLs are checked against existing entries and decisions. This conservatively skips additional packages from a known monorepo.
- The transparent priority score weights Preact evidence (42–50), published types (10), recency (10–20), README length (10) and stars (3–10). Minimum 75. It is a discovery heuristic. Categories are suggestions. Neither runtime compatibility nor code quality has been tested. No proposed package is installed or executed. The generated example only inspects the module exports. Metadata is frozen at review time.
- State lives on a dedicated branch, never on main. Do not delete or edit it. The bot checks the stored issue number, body digest, fresh comment, reviewer ID and current state. Writes are serialized. A commit to the state branch via the built-in token does not trigger the main deployment.
- Each approval batch uses the existing importer first in dry-run mode, then in write mode. It updates the route graph and runs catalog validation, checks and build. Only the selected new profiles and content/index.md are sent to the PR. The publisher waits for the existing CI workflow and specifically its quality job. It rechecks the PR head and base, requests a squash merge for the exact head SHA, then verifies the push workflow and deploy job before listing the expected URLs. Check the live pages if hosting delays are possible.
- Unverified, unknown SSR and no quality badges are intentional. Only add stronger claims after an independent check. This version uses rules and templates, with no paid AI service.

## Recovery

- If a comment fails before decisions are recorded, fix the problem and post a new comment with pending numbers only. If decisions are recorded, use Actions → the original run → Re-run failed jobs. A saved job uses its original comment ID, branch and PR. Do not edit the comment. For a changed PR, moved base, closed PR, manual review or persistent CI failure inspect the specific PR manually. Merging is intentionally blocked on conflicting changes. Never disable checks as a workaround.
- A production failure after merge is distinct from an import failure. Inspect the existing CI deploy job, retry that CI run if appropriate, then re-run the review job to confirm its outcome. A deployment is never claimed on a skipped job. Concurrent deployments may supersede a CI run. Confirm current main manually if that happens.
- To pause, disable the daily review workflow in Actions. That stops both discovery and commands. To undo a published batch, revert the specific catalog PR through normal review, leaving the audit history intact.
