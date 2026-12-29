export function stripMarkdownInlineCode(value) {
  return String(value).trim().replace(/^`+/, "").replace(/`+$/, "");
}

export function normalizePackageName(name) {
  return stripMarkdownInlineCode(name).toLowerCase();
}
