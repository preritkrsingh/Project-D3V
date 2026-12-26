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
          className="font-mono-tabular text-[0.86em] px-[0.35em] py-[0.08em] rounded-[4px] break-words"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-code) 72%, transparent)',
            color: 'var(--code-inline)',
            fontWeight: 450,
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
