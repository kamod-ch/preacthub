# Monthly publication checklist

PreactPress can generate a global Atom feed for site pages. It is not configured here. The curated RSS feed uses only the approved subset of issues.json. No approved mailing provider, signup, addresses or unsubscribe workflow exist. Offer RSS only until a provider and its confirmed opt-in and unsubscribe flows have been tested.

1. Assign a new numeric string ID once. Set published to null. Write a preview, one to three evidence-backed items with existing public paths, and a limit. Check the date and results in the test record.
2. Run `node --import tsx scripts/notes.ts` for a local Markdown mail draft. Proofread the subject, preview and body. Test all links publicly, especially the checker. Keep unpublished content outside content/.
3. Obtain editorial approval separately. Only then set published to the actual UTC publication date in YYYY-MM-DD. Retain every previous date and ID.
4. Build, validate /notes/rss.xml, inspect /notes/ and check an RSS reader. Confirm that no drafts appear in output or search. Correct errors in place. An opening does not establish a subscription.
