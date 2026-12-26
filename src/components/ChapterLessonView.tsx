import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, Copy } from 'lucide-react';
import type {
  ChapterLesson,
  FontScale,
  ReadingWidth,
  RoadmapChapter,
  RoadmapPart,
} from '../types/notes';
import { getShortPartTitle } from '../utils/roadmapNavigation';
import { tokenizeCode } from '../utils/codeHighlighter';
import { RichInlineText } from './RichInlineText';
import { VisualDiagram } from './VisualDiagram';

interface ChapterLessonViewProps {
  part: RoadmapPart;
  chapter: RoadmapChapter;
  lesson: ChapterLesson;
  lessonIndex: number;
  totalLessons: number;
  prevChapter: RoadmapChapter | null;
  nextChapter: RoadmapChapter | null;
  fontScale: FontScale;
  readingWidth: ReadingWidth;
  onBackToPart: () => void;
  onSelectLesson: (chapterId: string) => void;
}

const CALLOUT_LABELS: Record<'note' | 'gotcha' | 'modern' | 'tip', string> = {
  note: 'Note',
  gotcha: 'Common pitfall',
  modern: 'Modern practice',
  tip: 'Good practice',
};

function CodeBlock({
  title,
  language,
  code,
}: {
  title?: string;
  language: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <figure className="my-6 overflow-hidden border theme-code-block">
      <div
        className="px-4 py-2 border-b flex items-center justify-between gap-3"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex items-center gap-2 min-w-0 text-[12px]">
          <span className="font-mono-tabular font-medium text-[var(--accent)] shrink-0">
            {language}
          </span>
          {title && (
            <>
              <span className="text-[var(--text-muted)] opacity-50" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--text-secondary)] truncate">
                <RichInlineText text={title} />
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : 'Copy code'}
          className={`px-2.5 py-1 text-[11.5px] font-medium flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
            copied ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <pre className="p-4 overflow-x-auto text-[13px] leading-[1.68] font-mono-tabular text-[var(--text-primary)]">
        <code>
          {tokenizeCode(code, language).map((token, idx) =>
            token.type === 'plain' ? (
              token.value
            ) : (
              <span key={idx} className={`tok-${token.type}`}>
                {token.value}
              </span>
            )
          )}
        </code>
      </pre>
    </figure>
  );
}

function SelfCheckQaBlock({
  title,
  items,
}: {
  title?: string;
  items: Array<{ question: string; answer: string }>;
}) {
  const [openIndexes, setOpenIndexes] = useState<Record<number, boolean>>({});

  const toggle = (idx: number) => {
    setOpenIndexes((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <section
      className="my-6 border overflow-hidden divide-y theme-surface"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      {title && (
        <div
          className="px-4 py-2.5 text-[12px] font-semibold text-[var(--text-primary)] flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--bg-sidebar)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span>{title}</span>
          <span className="font-mono-tabular text-[11px] font-normal text-[var(--text-muted)]">
            {items.length} questions
          </span>
        </div>
      )}

      {items.map((item, idx) => {
        const isOpen = Boolean(openIndexes[idx]);
        return (
          <div key={idx} style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => toggle(idx)}
              aria-expanded={isOpen}
              className="w-full px-4 py-3.5 text-left flex items-start justify-between gap-3 hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer"
            >
              <span className="text-[14px] font-medium leading-snug text-[var(--text-primary)]">
                <span className="font-mono-tabular text-[12px] text-[var(--text-muted)] mr-2">
                  Q{idx + 1}.
                </span>
                <RichInlineText text={item.question} />
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5 transition-transform duration-150 ${
                  isOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                className="px-4 pb-4 pt-2 text-[13.75px] leading-[1.68] text-[var(--text-secondary)] border-t animate-answer-in"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span className="text-[11.5px] font-semibold text-[var(--accent)] block mb-1">
                  Answer
                </span>
                <RichInlineText text={item.answer} />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}

export function ChapterLessonView({
  part,
  chapter,
  lesson,
  lessonIndex,
  totalLessons,
  prevChapter,
  nextChapter,
  fontScale,
  readingWidth,
  onBackToPart,
  onSelectLesson,
}: ChapterLessonViewProps) {
  const measureClass =
    readingWidth === 'focused'
      ? 'max-w-[680px]'
      : readingWidth === 'wide'
        ? 'max-w-[940px]'
        : 'max-w-[820px]';

  const bodySize =
    fontScale === 'large'
      ? 'text-[16.5px]'
      : fontScale === 'small'
        ? 'text-[14px]'
        : 'text-[15.25px]';

  const h2Size =
    fontScale === 'large'
      ? 'text-[23px]'
      : fontScale === 'small'
        ? 'text-[19px]'
        : 'text-[21px]';

  return (
    <article className={`mx-auto w-full px-5 sm:px-10 lg:px-12 py-8 sm:py-12 animate-view-enter ${measureClass}`}>
      {/* Back to Chapter Index */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToPart}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12.5px] font-medium cursor-pointer theme-btn-secondary whitespace-nowrap"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{getShortPartTitle(part)}</span>
        </button>

        <span className="text-[12px] font-mono-tabular text-[var(--text-muted)] shrink-0">
          Lesson {lessonIndex + 1} / {totalLessons}
        </span>
      </div>

      {/* Editorial Lesson Header (flat on canvas with hairline bottom rule) */}
      <header
        id="lesson-top"
        className="scroll-mt-28 pb-7 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <p className="text-[12.5px] text-[var(--text-muted)] mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>Chapter {String(part.partNumber).padStart(2, '0')}</span>
          <span aria-hidden="true">·</span>
          <span>{chapter.level ?? 'Core'}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.javaVersions}</span>
          <span aria-hidden="true">·</span>
          <span>{lesson.readTime}</span>
        </p>

        <h1
          className="font-display text-[30px] sm:text-[38px] font-semibold leading-[1.15] text-[var(--text-primary)]"
          style={{ textWrap: 'balance' }}
        >
          {chapter.title}
        </h1>

        <p className={`mt-3 text-[var(--text-secondary)] leading-[1.6] ${bodySize}`}>
          {lesson.summary}
        </p>
      </header>

      {/* Structured Lesson Body */}
      <div className={`mt-8 space-y-5 leading-[1.82] text-[var(--text-secondary)] ${bodySize}`}>
        {lesson.blocks.map((block, index) => {
          switch (block.type) {
            case 'heading':
              return (
                <h2
                  key={block.id}
                  id={block.id}
                  className={`scroll-mt-28 pt-5 first:pt-0 font-display font-semibold text-[var(--text-primary)] leading-snug ${h2Size}`}
                >
                  <RichInlineText text={block.text} />
                </h2>
              );

            case 'subheading':
              return (
                <h3
                  key={index}
                  className="pt-2 font-display text-[16.5px] font-semibold text-[var(--text-primary)] leading-snug"
                >
                  <RichInlineText text={block.text} />
                </h3>
              );

            case 'paragraph':
              return (
                <p key={index}>
                  <RichInlineText text={block.text} />
                </p>
              );

            case 'list': {
              const ListTag = block.ordered ? 'ol' : 'ul';
              return (
                <ListTag
                  key={index}
                  className={`pl-5 space-y-2 ${
                    block.ordered ? 'list-decimal' : 'list-disc'
                  } marker:text-[var(--accent)]`}
                >
                  {block.items.map((item, i) => (
                    <li key={i} className="pl-1">
                      <RichInlineText text={item} />
                    </li>
                  ))}
                </ListTag>
              );
            }

            case 'code':
              return (
                <CodeBlock
                  key={index}
                  title={block.title}
                  language={block.language}
                  code={block.code}
                />
              );

            case 'diagram':
              return (
                <VisualDiagram
                  key={index}
                  variant={block.variant}
                  title={block.title}
                  caption={block.caption}
                />
              );

            case 'table':
              return (
                <div
                  key={index}
                  className="my-6 overflow-x-auto border theme-surface"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <table className="w-full text-left border-collapse text-[13.5px]">
                    <thead>
                      <tr
                        className="border-b"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          backgroundColor: 'var(--bg-sidebar)',
                        }}
                      >
                        {block.headers.map((header) => (
                          <th
                            key={header}
                            className="px-3 py-2.5 text-[12.5px] font-semibold text-[var(--text-primary)] leading-snug"
                          >
                            <RichInlineText text={header} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      {block.rows.map((row, rowIdx) => (
                        <tr key={rowIdx}>
                          {row.map((cell, cellIdx) => (
                            <td
                              key={cellIdx}
                              className={`px-3 py-2.5 align-top leading-snug text-[12.75px] ${
                                cellIdx === 0
                                  ? 'font-mono-tabular text-[12px] font-medium text-[var(--text-primary)]'
                                  : 'text-[var(--text-secondary)]'
                              }`}
                            >
                              <RichInlineText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );

            case 'callout':
              return (
                <aside
                  key={index}
                  className="my-6 p-4 sm:p-5 border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-card)',
                  }}
                >
                  <div className="text-[12.5px] font-semibold text-[var(--accent)] mb-1">
                    {CALLOUT_LABELS[block.variant]} · <RichInlineText text={block.title} />
                  </div>
                  <p className="text-[14px] leading-[1.65] text-[var(--text-secondary)]">
                    <RichInlineText text={block.body} />
                  </p>
                </aside>
              );

            case 'qa':
              return (
                <SelfCheckQaBlock
                  key={index}
                  title={block.title}
                  items={block.items}
                />
              );

            default:
              return null;
          }
        })}
      </div>

      {/* Previous / Next Lesson Navigation */}
      <nav
        aria-label="Lesson pagination"
        className="mt-12 pt-7 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {prevChapter ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevChapter.id)}
            className="group p-4 border text-left flex flex-col gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Previous · Lesson {prevChapter.number}</span>
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {prevChapter.title}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToPart}
            className="group p-4 border text-left flex flex-col gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Back to index</span>
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {getShortPartTitle(part)}
            </span>
          </button>
        )}

        {nextChapter ? (
          <button
            type="button"
            onClick={() => onSelectLesson(nextChapter.id)}
            className="group p-4 border text-right flex flex-col items-end gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <span>Next · Lesson {nextChapter.number}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              {nextChapter.title}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToPart}
            className="group p-4 border text-right flex flex-col items-end gap-1.5 cursor-pointer theme-surface theme-card-interactive"
          >
            <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--text-muted)]">
              <span>Finished chapter</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
            <span className="font-display text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition-colors">
              All lessons in Chapter {String(part.partNumber).padStart(2, '0')}
            </span>
          </button>
        )}
      </nav>
    </article>
  );
}
