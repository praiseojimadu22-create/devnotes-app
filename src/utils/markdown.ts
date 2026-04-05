/**
 * Extract the title from markdown content.
 * Prefers the first `# Heading`, falls back to first non-empty line.
 */
export function extractTitle(content: string): string {
  if (!content.trim()) return 'Untitled';

  // Try first # heading
  const headingMatch = content.match(/^#{1,3}\s+(.+)$/m);
  if (headingMatch) return headingMatch[1].trim();

  // Fall back to first non-empty line, stripped of markdown
  const firstLine = content
    .split('\n')
    .map(l => l.trim())
    .find(l => l.length > 0) ?? '';

  return stripMarkdown(firstLine).slice(0, 80) || 'Untitled';
}

/**
 * Produce a plain-text preview of markdown content.
 * Strips headings, bold, italic, code, links, images, blockquotes, lists.
 */
export function extractPreview(content: string, maxLen = 120): string {
  const stripped = stripMarkdown(content);
  if (stripped.length <= maxLen) return stripped;
  return stripped.slice(0, maxLen).trimEnd() + '…';
}

/**
 * Count words in markdown content (strips markup first).
 */
export function wordCount(content: string): number {
  const plain = stripMarkdown(content).trim();
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

/**
 * Strip common markdown syntax, returning plain text.
 */
export function stripMarkdown(text: string): string {
  return text
    // Remove images
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    // Remove links, keep label
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    // Remove headings markers
    .replace(/^#{1,6}\s+/gm, '')
    // Remove bold/italic (**, __, *, _)
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    // Remove inline code
    .replace(/`([^`]+)`/g, '$1')
    // Remove code blocks
    .replace(/```[\s\S]*?```/g, '')
    // Remove blockquote markers
    .replace(/^>\s?/gm, '')
    // Remove horizontal rules
    .replace(/^[-*_]{3,}$/gm, '')
    // Remove list markers
    .replace(/^[\s]*[-*+]\s+/gm, '')
    .replace(/^[\s]*\d+\.\s+/gm, '')
    // Collapse whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
