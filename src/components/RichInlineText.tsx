import type { ReactNode } from 'react';

interface RichInlineTextProps {
  text: string;
}

function renderItalicSegments(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*[^*\s][^*\n]*[^*\s]\*|\*[^*\s]\*)/g).map((seg, idx) => {
    if (seg.startsWith('*') && seg.endsWith('*') && seg.length >= 3) {
      return (
        <em key={`${keyPrefix}-em-${idx}`} className="italic">
          {seg.slice(1, -1)}
        </em>
      );
    }
    return seg;
  });
}

function renderCodeSegments(
  text: string,
  keyPrefix: string,
  parseItalic: boolean
): ReactNode[] {
  return text.split(/(`[^`]+`)/g).map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="font-mono-tabular text-[0.87em] px-1.5 py-0.5 border"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--code-inline)',
            borderRadius: 'calc(var(--radius-control) * 0.6)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return parseItalic ? renderItalicSegments(part, `${keyPrefix}-p-${idx}`) : part;
  });
}

/**
 * Safely renders inline **bold**, *italic*, and `code` spans as React nodes (no raw HTML injection).
 * Splits bold first, then inline code, then italic so asterisks inside `code` are never parsed as emphasis.
 */
export function RichInlineText({ text }: RichInlineTextProps) {
  const nodes: ReactNode[] = text.split(/(\*\*[^*]+\*\*)/g).map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {renderCodeSegments(token.slice(2, -2), `b-${idx}`, false)}
        </strong>
      );
    }
    return renderCodeSegments(token, `t-${idx}`, true);
  });

  return <>{nodes}</>;
}
