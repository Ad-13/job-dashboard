/**
 * Drive's markdown export bolds a lone punctuation mark when only the colon after a label
 * is bold in the doc ("Frontend**:**  React"). CommonMark cannot open emphasis there
 * (the `**` follows a letter and precedes punctuation), so the asterisks would show as text.
 */
export const normalizeDriveMarkdown = (markdown: string) =>
  markdown.replace(/\*\*([:;,.])\*\*/g, '$1');
