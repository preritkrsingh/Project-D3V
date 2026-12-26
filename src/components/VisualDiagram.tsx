import { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  RotateCcw,
} from 'lucide-react';
import type { DiagramVariant } from '../types/notes';

interface VisualDiagramProps {
  variant: DiagramVariant;
  title: string;
  caption?: string;
}

function DiagramCardFrame({
  title,
  caption,
  badge,
  children,
}: {
  title: string;
  caption?: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="my-6 border overflow-hidden theme-surface">
      <div
        className="px-4 py-2.5 border-b flex items-center justify-between gap-3"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-sidebar)',
        }}
      >
        <figcaption className="text-[12.5px] font-semibold text-[var(--text-primary)] truncate">
          {title}
        </figcaption>
        {badge && (
          <span className="font-mono-tabular text-[11px] text-[var(--text-muted)] shrink-0">
            {badge}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-5 overflow-x-auto">{children}</div>

      {caption && (
        <div
          className="px-4 py-2.5 border-t text-[12px] leading-relaxed text-[var(--text-muted)]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {caption}
        </div>
      )}
    </figure>
  );
}

/* 1. JVM Execution Pipeline */
const JVM_STAGES = [
  {
    id: 'loader',
    step: '01',
    name: 'Class Loader Subsystem',
    detail: 'Loads .class bytes lazily using Parent Delegation (Bootstrap → Platform → App).',
  },
  {
    id: 'verifier',
    step: '02',
    name: 'Bytecode Verifier',
    detail: 'Proves stack balance, type safety, and access rules before any opcode executes.',
  },
  {
    id: 'memory',
    step: '03',
    name: 'Runtime Data Areas',
    detail: 'Separates shared Heap (objects/arrays), Metaspace (class metadata), and per-thread Stacks.',
  },
  {
    id: 'engine',
    step: '04',
    name: 'Execution Engine',
    detail: 'Starts with the Interpreter, then compiles hot paths via C1 (fast) → C2 (optimizing) JIT.',
  },
  {
    id: 'gc',
    step: '05',
    name: 'Garbage Collector',
    detail: 'Automatically reclaims unreachable Heap objects (G1GC, ZGC, Parallel, or Serial).',
  },
];

function JvmPipelineDiagram() {
  const [activeStage, setActiveStage] = useState(0);
  const current = JVM_STAGES[activeStage];

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-2.5">
        {/* Source */}
        <div
          className="w-full max-w-md px-4 py-3 border text-center"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--code-type)' }}>
            Greeting.java
          </div>
          <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
            Human-readable Java source code
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)]">
          <ArrowDown className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>
            <strong className="font-mono-tabular" style={{ color: 'var(--code-keyword)' }}>javac</strong> · compile time (lex, parse, type-check, emit)
          </span>
        </div>

        {/* Bytecode */}
        <div
          className="w-full max-w-md px-4 py-3 border text-center"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--code-method)' }}>
            Greeting.class
          </div>
          <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
            Platform-neutral bytecode · magic header <span className="font-mono-tabular">0xCAFEBABE</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)]">
          <ArrowDown className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>
            <strong className="font-mono-tabular" style={{ color: 'var(--code-keyword)' }}>java</strong> · runtime process starts
          </span>
        </div>

        {/* JVM Container */}
        <div
          className="w-full border p-3.5 sm:p-4 space-y-3"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="font-display text-[13px] font-semibold text-[var(--text-primary)]">
              Java Virtual Machine (HotSpot)
            </span>
            <span className="text-[11px] text-[var(--text-muted)]">Click a stage</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            {JVM_STAGES.map((stage, idx) => {
              const selected = idx === activeStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(idx)}
                  aria-pressed={selected}
                  className={`p-2.5 border text-left cursor-pointer transition-all ${
                    selected ? 'theme-btn-primary' : 'theme-btn-secondary'
                  }`}
                >
                  <div
                    className={`font-mono-tabular text-[10.5px] ${
                      selected ? 'opacity-80' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {stage.step}
                  </div>
                  <div className="text-[11.5px] font-semibold leading-snug mt-0.5">
                    {stage.name}
                  </div>
                </button>
              );
            })}
          </div>

          <div
            key={current.id}
            className="px-3.5 py-2.5 border text-[12.5px] leading-relaxed text-[var(--text-secondary)] animate-answer-in"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <strong className="text-[var(--text-primary)]">{current.name}:</strong> {current.detail}
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11.5px] text-[var(--text-muted)]">
          <ArrowDown className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
          <span>JIT-compiled machine code</span>
        </div>

        {/* Native CPU */}
        <div
          className="w-full max-w-md px-4 py-3 border text-center"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--code-string)' }}>
            Native CPU instructions
          </div>
          <div className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
            x86-64 · ARM64 · RISC-V
          </div>
        </div>
      </div>
    </div>
  );
}

/* 2. Stack vs Heap (Primitives vs References) */
function StackVsHeapDiagram() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
      {/* Stack Frame */}
      <div
        className="border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div
          className="px-3.5 py-2 border-b text-[11.5px] font-semibold text-[var(--text-primary)] flex items-center justify-between"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-sidebar)' }}
        >
          <span>Stack Frame</span>
          <span className="font-normal text-[var(--text-muted)]">local variables</span>
        </div>
        <div className="divide-y font-mono-tabular text-[12px]" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span>
              <span style={{ color: 'var(--code-keyword)' }}>int</span> count
            </span>
            <span
              className="px-2 py-0.5 border font-semibold"
              style={{
                backgroundColor: 'var(--bg-code)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--code-number)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              42
            </span>
          </div>
          <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
            <span>
              <span style={{ color: 'var(--code-keyword)' }}>double</span> rate
            </span>
            <span
              className="px-2 py-0.5 border font-semibold"
              style={{
                backgroundColor: 'var(--bg-code)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--code-number)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              0.25
            </span>
          </div>
          <div
            className="px-3.5 py-2.5 flex items-center justify-between gap-2"
            style={{ backgroundColor: 'var(--accent-soft)' }}
          >
            <span>
              <span style={{ color: 'var(--code-type)' }}>String</span> name
            </span>
            <span
              className="px-2 py-0.5 border font-semibold"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              0x4A0
            </span>
          </div>
        </div>
      </div>

      {/* Reference arrow */}
      <div className="flex md:flex-col items-center justify-center gap-1 text-[11px] font-mono-tabular text-[var(--accent)]">
        <ArrowRight className="w-6 h-6 hidden md:block" aria-hidden="true" />
        <ArrowDown className="w-5 h-5 md:hidden" aria-hidden="true" />
        <span>ref 0x4A0</span>
      </div>

      {/* Heap Object */}
      <div className="space-y-3">
        <div
          className="border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div
            className="px-3.5 py-2 border-b text-[11.5px] font-semibold flex items-center justify-between"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--accent-soft)' }}
          >
            <span className="text-[var(--text-primary)]">Heap Memory</span>
            <span className="font-mono-tabular text-[var(--accent)]">@ 0x4A0</span>
          </div>
          <div className="p-3.5 space-y-2">
            <div className="text-[11px] font-mono-tabular text-[var(--text-muted)]">
              Object Header · String instance
            </div>
            <div
              className="px-3 py-2 border font-mono-tabular text-[13px] font-semibold text-center"
              style={{
                backgroundColor: 'var(--bg-code)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--code-string)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              &quot;Ada&quot;
            </div>
          </div>
        </div>
        <p className="text-[11.5px] text-[var(--text-muted)] leading-snug">
          Primitives store raw bits directly in the stack slot. References store an address pointing to the Heap.
        </p>
      </div>
    </div>
  );
}

/* 3. Two's Complement Wraparound */
function TwosComplementDiagram() {
  const [wrapped, setWrapped] = useState(false);

  const bits = wrapped ? '10000000' : '01111111';
  const dec = wrapped ? -128 : 127;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[12.5px] text-[var(--text-secondary)]">
          Signed 8-bit <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>byte</span> register:{' '}
          <strong className="font-mono-tabular text-[var(--text-primary)]">
            {wrapped ? '-128 (MIN_VALUE)' : '+127 (MAX_VALUE)'}
          </strong>
        </div>

        <button
          type="button"
          onClick={() => setWrapped((prev) => !prev)}
          className="px-3 py-1.5 text-[12px] font-medium cursor-pointer theme-btn-primary inline-flex items-center gap-1.5"
        >
          {wrapped ? (
            <>
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset to +127</span>
            </>
          ) : (
            <span>Add +1 (overflow)</span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-8 gap-1.5 sm:gap-2 max-w-lg">
        {bits.split('').map((bit, idx) => {
          const isSignBit = idx === 0;
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className="w-full h-11 sm:h-12 border flex items-center justify-center font-mono-tabular text-[15px] font-semibold transition-all duration-200"
                style={{
                  backgroundColor: isSignBit
                    ? wrapped
                      ? 'var(--accent-soft)'
                      : 'var(--bg-code)'
                    : 'var(--bg-input)',
                  borderColor: isSignBit ? 'var(--accent)' : 'var(--border-subtle)',
                  color: isSignBit ? 'var(--accent)' : 'var(--text-primary)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {bit}
              </div>
              <span className="font-mono-tabular text-[10px] text-[var(--text-muted)]">
                {isSignBit ? 'sign' : `2^${7 - idx}`}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className="px-3.5 py-2.5 border text-[12.5px] font-mono-tabular flex flex-wrap items-center gap-x-4 gap-y-1"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span style={{ color: 'var(--code-number)' }}>decimal = {dec}</span>
        <span className="text-[var(--text-muted)]">·</span>
        <span className="text-[var(--text-secondary)]">
          {wrapped
            ? 'Carry flipped sign bit 0 → 1: silently wrapped to -128!'
            : '0111_1111 + 0000_0001 overflows into 1000_0000'}
        </span>
      </div>
    </div>
  );
}

/* 4. UTF-16 Surrogate Pair */
function SurrogatePairDiagram() {
  return (
    <div className="space-y-4">
      <div
        className="p-3.5 border flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl leading-none" role="img" aria-label="Rocket emoji">
            🚀
          </span>
          <div>
            <div className="font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)]">
              U+1F680
            </div>
            <div className="text-[11.5px] text-[var(--text-muted)]">
              1 Unicode code point (above 0xFFFF)
            </div>
          </div>
        </div>
        <div className="font-mono-tabular text-[11.5px] text-[var(--text-secondary)]">
          0x1F680 − 0x10000 = <strong style={{ color: 'var(--code-number)' }}>0x0F680</strong> (20 bits)
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="text-[11px] font-medium text-[var(--text-muted)]">
            High 10 bits + 0xD800 → <span className="font-mono-tabular">s.charAt(0)</span>
          </div>
          <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
            0000111101 + 0xD800
          </div>
          <div className="font-mono-tabular text-[14px] font-semibold" style={{ color: 'var(--accent)' }}>
            &apos;\uD83D&apos; (high surrogate)
          </div>
        </div>

        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="text-[11px] font-medium text-[var(--text-muted)]">
            Low 10 bits + 0xDC00 → <span className="font-mono-tabular">s.charAt(1)</span>
          </div>
          <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
            1010000000 + 0xDC00
          </div>
          <div className="font-mono-tabular text-[14px] font-semibold" style={{ color: 'var(--accent)' }}>
            &apos;\uDE80&apos; (low surrogate)
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-[12px] font-mono-tabular">
        <div
          className="px-3 py-2 border"
          style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}
        >
          <span className="text-[var(--text-muted)]">&quot;🚀&quot;.length()</span> ={' '}
          <strong style={{ color: 'var(--code-number)' }}>2</strong> (UTF-16 units)
        </div>
        <div
          className="px-3 py-2 border"
          style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}
        >
          <span className="text-[var(--text-muted)]">codePointCount(0, 2)</span> ={' '}
          <strong style={{ color: 'var(--code-string)' }}>1</strong> (real char)
        </div>
      </div>
    </div>
  );
}

/* 5. Widening Conversion Ladder */
function WideningLadderDiagram() {
  const mainChain = [
    { name: 'byte', bits: '8-bit', loss: false },
    { name: 'short', bits: '16-bit', loss: false },
    { name: 'int', bits: '32-bit', loss: false },
    { name: 'long', bits: '64-bit', loss: false },
    { name: 'float*', bits: '32-bit IEEE', loss: true },
    { name: 'double*', bits: '64-bit IEEE', loss: true },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1">
        {mainChain.map((t, idx) => (
          <div key={t.name} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              className="px-3 py-2.5 border text-center min-w-[76px]"
              style={{
                backgroundColor: t.loss ? 'var(--accent-soft)' : 'var(--bg-input)',
                borderColor: t.loss ? 'var(--border-strong)' : 'var(--border-subtle)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--code-keyword)' }}>
                {t.name}
              </div>
              <div className="text-[10px] text-[var(--text-muted)] mt-0.5">{t.bits}</div>
            </div>
            {idx < mainChain.length - 1 && (
              <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <div
          className="inline-flex items-center gap-2 px-3 py-2 border"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>
            char
          </span>
          <span className="text-[var(--text-muted)]">(16-bit unsigned)</span>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>
            int
          </span>
          <span className="text-[var(--text-muted)]">(cannot widen from byte/short)</span>
        </div>

        <div
          className="inline-flex items-center gap-2 px-3 py-2 border border-dashed"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">boolean</span>
          <span className="text-[var(--text-muted)]">isolated (never convertible)</span>
        </div>
      </div>

      <p className="text-[11.5px] text-[var(--text-muted)] leading-snug">
        * <span className="font-mono-tabular">int → float</span> and <span className="font-mono-tabular">long → float/double</span> widen in range automatically, yet can silently round low-order precision bits.
      </p>
    </div>
  );
}

/* 6. Interactive for-loop Flowchart */
const FOR_STEPS = [
  { label: '1. init', expr: 'int i = 0', desc: 'Runs exactly once before the loop starts.' },
  { label: '2. cond', expr: 'i < 3', desc: 'Evaluated before every pass. When false, the loop exits.' },
  { label: '3. body', expr: '{ ... }', desc: 'Executes when cond is true. continue jumps straight to step 4.' },
  { label: '4. update', expr: 'i++', desc: 'Runs after the body finishes, then loops back to step 2.' },
];

function ForLoopFlowDiagram() {
  const [step, setStep] = useState(0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <code className="font-mono-tabular text-[12.5px] text-[var(--text-primary)]">
          <span className="tok-keyword">for</span> (<span className="tok-keyword">int</span> i = <span className="tok-number">0</span>; i &lt; <span className="tok-number">3</span>; i++) {'{ ... }'}
        </code>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % FOR_STEPS.length)}
          className="px-3 py-1.5 text-[12px] font-medium cursor-pointer theme-btn-secondary inline-flex items-center gap-1"
        >
          <span>Next step</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {FOR_STEPS.map((node, idx) => {
          const active = idx === step;
          return (
            <button
              key={node.label}
              type="button"
              onClick={() => setStep(idx)}
              aria-pressed={active}
              className={`p-3 border text-left cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              <div className={`text-[11px] font-medium ${active ? 'opacity-80' : 'text-[var(--text-muted)]'}`}>
                {node.label}
              </div>
              <div className="font-mono-tabular text-[13px] font-semibold mt-0.5">{node.expr}</div>
            </button>
          );
        })}
      </div>

      <div
        key={step}
        className="px-3.5 py-2.5 border text-[12.5px] text-[var(--text-secondary)] animate-answer-in flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          <strong className="text-[var(--text-primary)]">{FOR_STEPS[step].label}:</strong> {FOR_STEPS[step].desc}
        </span>
        <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
          Cycle: 1 → 2 → 3 → 4 → 2 → …
        </span>
      </div>
    </div>
  );
}

/* 7. Array Heap Layout (Directly replacing the user's pasted ASCII diagram!) */
const ARRAY_VALUES = [10, 20, 30, 40];

function ArrayHeapLayoutDiagram() {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-[210px_auto_1fr] items-center gap-4">
        {/* Stack Frame */}
        <div
          className="border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div
            className="px-3.5 py-2 border-b text-[11.5px] font-semibold text-[var(--text-primary)]"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-sidebar)' }}
          >
            Stack Frame
          </div>
          <div className="p-3.5 space-y-2">
            <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
              <span style={{ color: 'var(--code-keyword)' }}>int[]</span> nums
            </div>
            <div
              className="px-3 py-2 border font-mono-tabular text-[13px] font-semibold text-center"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent)',
                color: 'var(--accent)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              0x900
            </div>
          </div>
        </div>

        {/* Connector Arrow */}
        <div className="flex lg:flex-col items-center justify-center gap-1 text-[11px] font-mono-tabular text-[var(--accent)]">
          <svg
            viewBox="0 0 64 20"
            className="w-16 h-5 hidden lg:block"
            aria-hidden="true"
            fill="none"
          >
            <line
              x1="2"
              y1="10"
              x2="56"
              y2="10"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="4 3"
            />
            <path d="M50 4 L59 10 L50 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <ArrowDown className="w-5 h-5 lg:hidden" aria-hidden="true" />
          <span>points to</span>
        </div>

        {/* Heap Contiguous Array Object */}
        <div
          className="border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div
            className="px-3.5 py-2 border-b text-[11.5px] font-semibold flex items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--accent-soft)' }}
          >
            <span className="text-[var(--text-primary)]">Heap Memory · Contiguous int[]</span>
            <span className="font-mono-tabular text-[var(--accent)]">@ 0x900</span>
          </div>

          <div className="p-3.5 flex flex-wrap items-start gap-2">
            {/* Object Header */}
            <div className="flex flex-col items-center gap-1">
              <div
                className="h-11 px-2.5 border flex items-center justify-center font-mono-tabular text-[11.5px] text-[var(--text-muted)]"
                style={{
                  backgroundColor: 'var(--bg-sidebar)',
                  borderColor: 'var(--border-subtle)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                Header
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">metadata</span>
            </div>

            {/* length field */}
            <div className="flex flex-col items-center gap-1">
              <div
                className="h-11 px-3 border flex items-center justify-center font-mono-tabular text-[12px] font-semibold"
                style={{
                  backgroundColor: 'var(--bg-code)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--code-type)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                length=4
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">final</span>
            </div>

            {/* Contiguous cells */}
            <div className="flex items-start gap-1.5">
              {ARRAY_VALUES.map((val, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-pressed={isSelected}
                    className="flex flex-col items-center gap-1 cursor-pointer group"
                  >
                    <div
                      className={`w-12 h-11 border flex items-center justify-center font-mono-tabular text-[13.5px] font-semibold transition-all ${
                        isSelected ? 'theme-btn-primary' : 'theme-btn-secondary'
                      }`}
                    >
                      {val}
                    </div>
                    <span
                      className={`font-mono-tabular text-[10.5px] ${
                        isSelected ? 'font-semibold text-[var(--accent)]' : 'text-[var(--text-muted)]'
                      }`}
                    >
                      [{idx}]
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div
        className="px-3.5 py-2 border font-mono-tabular text-[12px] flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          <span style={{ color: 'var(--code-method)' }}>nums</span>
          <span className="text-[var(--text-muted)]">[</span>
          <span style={{ color: 'var(--code-number)' }}>{selectedIndex}</span>
          <span className="text-[var(--text-muted)]">]</span> =={' '}
          <strong style={{ color: 'var(--code-number)' }}>{ARRAY_VALUES[selectedIndex]}</strong>
        </span>
        <span className="text-[var(--text-muted)]">
          Byte offset = base + ({selectedIndex} × 4 bytes) = +{selectedIndex * 4}B
        </span>
      </div>
    </div>
  );
}

/* 8. JVM Call Stack Frames */
const STACK_FRAMES = [
  {
    fn: 'applyTax(price = 100.0)',
    local: 'rate = 0.18',
    status: 'Active · currently executing',
  },
  {
    fn: 'calculateTotal(qty = 2)',
    local: 'subtotal = 100.0',
    status: 'Paused · waiting for applyTax()',
  },
  {
    fn: 'main(args = 0x120)',
    local: 'bill = (waiting)',
    status: 'Entry frame · bottom of stack',
  },
];

function CallStackFramesDiagram() {
  return (
    <div className="space-y-2.5 max-w-xl">
      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--text-muted)] px-1">
        <span>Top of Stack (LIFO — pushed last, popped first)</span>
      </div>

      {STACK_FRAMES.map((frame, idx) => {
        const isTop = idx === 0;
        return (
          <div
            key={frame.fn}
            className="p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            style={{
              backgroundColor: isTop ? 'var(--accent-soft)' : 'var(--bg-input)',
              borderColor: isTop ? 'var(--accent)' : 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <div>
              <div className="font-mono-tabular text-[13px] font-semibold text-[var(--text-primary)]">
                {frame.fn}
              </div>
              <div className="font-mono-tabular text-[11.5px] text-[var(--text-muted)] mt-0.5">
                local: <span style={{ color: 'var(--code-number)' }}>{frame.local}</span>
              </div>
            </div>
            <span
              className={`text-[11px] font-medium shrink-0 ${
                isTop ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {frame.status}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* 9. Package Directory Tree */
function PackageTreeDiagram() {
  const tree = [
    { depth: 0, kind: 'folder', name: 'my-project/', note: '' },
    { depth: 1, kind: 'folder', name: 'src/com/example/billing/', note: 'source root' },
    { depth: 2, kind: 'file', name: 'Invoice.java', note: 'package com.example.billing;' },
    { depth: 2, kind: 'file', name: 'TaxHelper.java', note: 'package com.example.billing;' },
    { depth: 1, kind: 'folder', name: 'out/com/example/billing/', note: 'javac -d out' },
    { depth: 2, kind: 'file', name: 'Invoice.class', note: 'run: java -cp out com.example.billing.Invoice' },
    { depth: 2, kind: 'file', name: 'TaxHelper.class', note: 'generated bytecode' },
  ] as const;

  return (
    <div
      className="border divide-y overflow-hidden"
      style={{
        backgroundColor: 'var(--bg-input)',
        borderColor: 'var(--border-subtle)',
        borderRadius: 'var(--radius-control)',
      }}
    >
      {tree.map((row) => (
        <div
          key={row.name}
          className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[12.5px]"
          style={{
            paddingLeft: `${14 + row.depth * 22}px`,
            borderColor: 'var(--border-subtle)',
          }}
        >
          <span className="flex items-center gap-2 font-mono-tabular">
            {row.kind === 'folder' ? (
              row.depth === 0 ? (
                <FolderOpen className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              ) : (
                <Folder className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              )
            ) : (
              <FileCode2 className="w-4 h-4 text-[var(--text-muted)] shrink-0" aria-hidden="true" />
            )}
            <span
              className={
                row.kind === 'folder'
                  ? 'font-semibold text-[var(--text-primary)]'
                  : 'text-[var(--code-type)]'
              }
            >
              {row.name}
            </span>
          </span>
          {row.note && (
            <span className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
              {row.note}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/* 10. Object Aliasing & Reference Equality (Interactive) */
function ObjectAliasingDiagram() {
  const [balance, setBalance] = useState(1000);
  const [aDetached, setADetached] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
          <span style={{ color: 'var(--code-type)' }}>Account</span> a = <span style={{ color: 'var(--code-keyword)' }}>new</span> Account(<span style={{ color: 'var(--code-number)' }}>1000</span>);{' '}
          <span style={{ color: 'var(--code-type)' }}>Account</span> b = a;
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBalance((prev) => (prev === 1000 ? 1500 : 1000))}
            className="px-2.5 py-1 text-[11.5px] font-medium cursor-pointer theme-btn-primary"
          >
            {balance === 1000 ? 'b.deposit(500)' : 'Reset to 1000'}
          </button>
          <button
            type="button"
            onClick={() => setADetached((prev) => !prev)}
            className="px-2.5 py-1 text-[11.5px] font-medium cursor-pointer theme-btn-secondary"
          >
            {aDetached ? 'Restore a = b' : 'a = null'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div
          className="border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div
            className="px-3.5 py-2 border-b text-[11.5px] font-semibold text-[var(--text-primary)]"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-sidebar)' }}
          >
            Stack Frame (main)
          </div>
          <div className="divide-y font-mono-tabular text-[12px]" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span>
                <span style={{ color: 'var(--code-type)' }}>Account</span> a
              </span>
              <span
                className="px-2 py-0.5 border font-semibold"
                style={{
                  backgroundColor: aDetached ? 'var(--bg-code)' : 'var(--accent-soft)',
                  borderColor: aDetached ? 'var(--border-subtle)' : 'var(--accent)',
                  color: aDetached ? 'var(--text-muted)' : 'var(--accent)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {aDetached ? 'null' : '0x7F0'}
              </span>
            </div>
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <span>
                <span style={{ color: 'var(--code-type)' }}>Account</span> b
              </span>
              <span
                className="px-2 py-0.5 border font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent)',
                  color: 'var(--accent)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                0x7F0
              </span>
            </div>
          </div>
        </div>

        <div className="flex md:flex-col items-center justify-center gap-1 text-[11px] font-mono-tabular text-[var(--accent)]">
          <ArrowRight className="w-6 h-6 hidden md:block" aria-hidden="true" />
          <ArrowDown className="w-5 h-5 md:hidden" aria-hidden="true" />
          <span>{aDetached ? 'b keeps alive' : 'both alias'}</span>
        </div>

        <div
          className="border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div
            className="px-3.5 py-2 border-b text-[11.5px] font-semibold flex items-center justify-between gap-2"
            style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--accent-soft)' }}
          >
            <span className="text-[var(--text-primary)]">Heap · Account</span>
            <span className="font-mono-tabular text-[var(--accent)]">@ 0x7F0</span>
          </div>
          <div className="p-3.5 space-y-2 font-mono-tabular text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[var(--text-muted)]">balance</span>
              <strong style={{ color: 'var(--code-number)' }}>{balance}</strong>
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              Reachable refs: <strong className="text-[var(--text-primary)]">{aDetached ? '1 (b)' : '2 (a, b)'}</strong>
            </div>
          </div>
        </div>
      </div>

      <div
        className="px-3.5 py-2 border font-mono-tabular text-[12px] text-[var(--text-secondary)]"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        {aDetached
          ? `a == b is false · b.balance is ${balance} · NOT GC-eligible because b still references 0x7F0.`
          : `a == b is true · a.balance is ${balance} AND b.balance is ${balance} (one shared object on the Heap).`}
      </div>
    </div>
  );
}

/* 11. Class & Object Initialization Order Pipeline (Interactive) */
const INIT_STEPS = [
  {
    step: '01',
    phase: 'Parent static',
    kind: 'Once per class load',
    detail: 'Superclass static fields and static { } blocks execute top-to-bottom the first time the class is actively used.',
  },
  {
    step: '02',
    phase: 'Child static',
    kind: 'Once per class load',
    detail: 'Subclass static fields and static { } blocks run next — before any instance exists and before main() instantiates it.',
  },
  {
    step: '03',
    phase: 'Parent instance',
    kind: 'Every new Child()',
    detail: 'Heap memory is zero-initialized, then superclass instance field initializers and { } blocks run.',
  },
  {
    step: '04',
    phase: 'Parent ctor',
    kind: 'Every new Child()',
    detail: 'The superclass constructor body completes so inherited invariants are valid before subclass code touches them.',
  },
  {
    step: '05',
    phase: 'Child instance & ctor',
    kind: 'Every new Child()',
    detail: 'Subclass instance initializers and { } blocks execute, followed finally by the subclass constructor body.',
  },
];

function InitOrderPipelineDiagram() {
  const [step, setStep] = useState(0);
  const active = INIT_STEPS[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-[var(--text-secondary)]">
          Trace what runs on the very first <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>new</span> <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-type)' }}>Child()</span> call
        </span>
        <button
          type="button"
          onClick={() => setStep((s) => (s + 1) % INIT_STEPS.length)}
          className="px-2.5 py-1 text-[11.5px] font-medium cursor-pointer theme-btn-secondary inline-flex items-center gap-1"
        >
          <span>Next step</span>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
        {INIT_STEPS.map((item, idx) => {
          const isCurrent = idx === step;
          const isDone = idx < step;
          return (
            <button
              key={item.step}
              type="button"
              onClick={() => setStep(idx)}
              aria-pressed={isCurrent}
              className={`p-2.5 border text-left cursor-pointer transition-all ${
                isCurrent ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
              style={
                !isCurrent && isDone
                  ? { borderColor: 'var(--accent)', backgroundColor: 'var(--accent-soft)' }
                  : undefined
              }
            >
              <div
                className={`font-mono-tabular text-[10.5px] ${
                  isCurrent ? 'opacity-80' : 'text-[var(--text-muted)]'
                }`}
              >
                {item.step}
              </div>
              <div className="text-[11.5px] font-semibold leading-snug mt-0.5">{item.phase}</div>
            </button>
          );
        })}
      </div>

      <div
        key={active.step}
        className="px-3.5 py-2.5 border text-[12.5px] leading-relaxed text-[var(--text-secondary)] animate-answer-in flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          <strong className="text-[var(--text-primary)]">{active.phase}:</strong> {active.detail}
        </span>
        <span className="font-mono-tabular text-[11px] text-[var(--accent)] shrink-0">
          {active.kind}
        </span>
      </div>
    </div>
  );
}

/* 12. Access Modifiers Visibility Matrix */
const ACCESS_ROWS = [
  { mod: 'public', sameClass: true, samePkg: true, subOtherPkg: true, world: true, note: 'Published API contract' },
  { mod: 'protected', sameClass: true, samePkg: true, subOtherPkg: true, world: false, note: 'Package + subclass hooks' },
  { mod: '(default)', sameClass: true, samePkg: true, subOtherPkg: false, world: false, note: 'Package-private internal' },
  { mod: 'private', sameClass: true, samePkg: false, subOtherPkg: false, world: false, note: 'Class-internal invariant' },
];

function AccessModifiersMatrixDiagram() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12.5px] border-collapse">
          <thead>
            <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
              <th className="py-2 pr-3 font-semibold text-[var(--text-primary)]">Modifier</th>
              <th className="py-2 px-2 text-center font-semibold text-[var(--text-primary)]">Same class</th>
              <th className="py-2 px-2 text-center font-semibold text-[var(--text-primary)]">Same pkg</th>
              <th className="py-2 px-2 text-center font-semibold text-[var(--text-primary)]">Subclass*</th>
              <th className="py-2 px-2 text-center font-semibold text-[var(--text-primary)]">World</th>
            </tr>
          </thead>
          <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {ACCESS_ROWS.map((row, idx) => {
              const isSelected = idx === selected;
              return (
                <tr
                  key={row.mod}
                  onClick={() => setSelected(idx)}
                  className="cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                  }}
                >
                  <td className="py-2.5 pr-3 font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>
                    {row.mod}
                  </td>
                  {[row.sameClass, row.samePkg, row.subOtherPkg, row.world].map((allowed, colIdx) => (
                    <td key={colIdx} className="py-2.5 px-2 text-center font-mono-tabular text-[12px]">
                      <span
                        className="inline-flex items-center justify-center w-6 h-6 border"
                        style={{
                          backgroundColor: allowed ? 'var(--accent-soft)' : 'var(--bg-code)',
                          borderColor: allowed ? 'var(--accent)' : 'var(--border-subtle)',
                          color: allowed ? 'var(--accent)' : 'var(--text-muted)',
                          borderRadius: 'var(--radius-control)',
                        }}
                        aria-label={allowed ? 'Accessible' : 'Denied'}
                      >
                        {allowed ? '✓' : '—'}
                      </span>
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        className="px-3.5 py-2 border text-[12px] text-[var(--text-secondary)] flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          <strong className="font-mono-tabular text-[var(--text-primary)]">{ACCESS_ROWS[selected].mod}</strong>: {ACCESS_ROWS[selected].note}
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">*Subclass in a different package (via inheritance)</span>
      </div>
    </div>
  );
}

/* 13. Dynamic Method Dispatch (Interactive) */
const SHAPE_TARGETS = [
  { name: 'Circle', area: 'Math.PI * r * r', output: '78.54', addr: '0xA10' },
  { name: 'Rectangle', area: 'width * height', output: '24.00', addr: '0xB20' },
  { name: 'Triangle', area: '0.5 * base * height', output: '15.00', addr: '0xC30' },
];

function DynamicDispatchDiagram() {
  const [targetIdx, setTargetIdx] = useState(0);
  const current = SHAPE_TARGETS[targetIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Runtime object:</span>
        {SHAPE_TARGETS.map((t, idx) => {
          const active = idx === targetIdx;
          return (
            <button
              key={t.name}
              type="button"
              aria-pressed={active}
              onClick={() => setTargetIdx(idx)}
              className={`px-3 py-1 text-[12px] font-medium cursor-pointer font-mono-tabular ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              new {t.name}()
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        <div
          className="border p-3.5 space-y-1.5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] text-[var(--text-muted)]">Compile-time reference type (Stack)</div>
          <div className="font-mono-tabular text-[13.5px] font-semibold">
            <span style={{ color: 'var(--code-type)' }}>Shape</span> s = <span style={{ color: 'var(--accent)' }}>{current.addr}</span>;
          </div>
          <div className="font-mono-tabular text-[11.5px] text-[var(--text-secondary)]">
            s.<span style={{ color: 'var(--code-method)' }}>area()</span> — checked against Shape
          </div>
        </div>

        <div className="flex md:flex-col items-center justify-center gap-1 text-[11px] font-mono-tabular text-[var(--accent)]">
          <ArrowRight className="w-6 h-6 hidden md:block" aria-hidden="true" />
          <ArrowDown className="w-5 h-5 md:hidden" aria-hidden="true" />
          <span>vtable</span>
        </div>

        <div
          key={current.name}
          className="border p-3.5 space-y-1.5 animate-answer-in"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] text-[var(--text-muted)]">Runtime class on Heap @ {current.addr}</div>
          <div className="font-mono-tabular text-[13.5px] font-semibold" style={{ color: 'var(--code-type)' }}>
            {current.name}.area()
          </div>
          <div className="font-mono-tabular text-[11.5px] text-[var(--text-secondary)]">
            {current.area} → <strong style={{ color: 'var(--code-number)' }}>{current.output}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 14. JVM Runtime Data Areas (Interactive) */
const JVM_MEMORY_AREAS = [
  {
    id: 'heap',
    name: 'Heap Memory',
    scope: 'Shared by all threads',
    stores: 'All object instances (new ...), arrays, and the String Pool (since Java 7+).',
    error: 'OutOfMemoryError: Java heap space',
    note: 'Managed automatically by the Garbage Collector (G1, ZGC, Parallel). Divided conceptually into Young (Eden, S0/S1) and Old/Tenured generations.',
  },
  {
    id: 'metaspace',
    name: 'Metaspace',
    scope: 'Shared by all threads',
    stores: 'Loaded class metadata, bytecode methods, runtime constant pool, and static variable references (JDK 8+ native memory).',
    error: 'OutOfMemoryError: Metaspace',
    note: 'Replaced fixed-size PermGen in Java 8. Automatically grows up to native OS memory limits (or -XX:MaxMetaspaceSize).',
  },
  {
    id: 'stack',
    name: 'JVM Stack',
    scope: 'Private per thread',
    stores: 'One Stack Frame per active method call: local variables (primitives + references), operand stack, and frame data.',
    error: 'StackOverflowError',
    note: 'Fast LIFO allocation/destruction with zero GC overhead. Default ~1 MB per platform thread (virtual threads use tiny heap-managed continuations).',
  },
  {
    id: 'pc',
    name: 'PC Register',
    scope: 'Private per thread',
    stores: 'Address of the currently executing JVM bytecode instruction for this thread (undefined during native calls).',
    error: 'None (fixed 1 word)',
    note: 'Allows the CPU scheduler to pause a thread and resume at the exact same opcode after context switching.',
  },
  {
    id: 'native',
    name: 'Native Stack',
    scope: 'Private per thread',
    stores: 'Call frames for C/C++ native methods invoked via JNI or the Foreign Function & Memory (FFM) API.',
    error: 'StackOverflowError / OutOfMemoryError',
    note: 'Separate from the Java bytecode stack so native OS libraries follow platform ABI calling conventions.',
  },
];

function JvmMemoryAreasDiagram() {
  const [selectedId, setSelectedId] = useState('heap');
  const active = JVM_MEMORY_AREAS.find((a) => a.id === selectedId) ?? JVM_MEMORY_AREAS[0];
  const shared = JVM_MEMORY_AREAS.slice(0, 2);
  const perThread = JVM_MEMORY_AREAS.slice(2);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Shared Areas */}
        <div
          className="border p-3 space-y-2.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-[11.5px] font-semibold text-[var(--text-primary)]">
              Shared Across All Threads
            </span>
            <span className="font-mono-tabular text-[10.5px] text-[var(--accent)]">process-wide</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {shared.map((area) => {
              const isSelected = area.id === selectedId;
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(area.id)}
                  className={`p-3 border text-left cursor-pointer transition-all ${
                    isSelected ? 'theme-btn-primary' : 'theme-btn-secondary'
                  }`}
                >
                  <div className="font-mono-tabular text-[12.5px] font-semibold">{area.name}</div>
                  <div className={`text-[10.5px] mt-0.5 ${isSelected ? 'opacity-85' : 'text-[var(--text-muted)]'}`}>
                    {area.id === 'heap' ? 'Objects & arrays' : 'Class metadata'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Per-Thread Areas */}
        <div
          className="border p-3 space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-[11.5px] font-semibold text-[var(--text-primary)]">
              Private Per Thread
            </span>
            <span className="font-mono-tabular text-[10.5px] text-[var(--text-muted)]">thread-isolated</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {perThread.map((area) => {
              const isSelected = area.id === selectedId;
              return (
                <button
                  key={area.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(area.id)}
                  className={`p-2.5 border text-left cursor-pointer transition-all ${
                    isSelected ? 'theme-btn-primary' : 'theme-btn-secondary'
                  }`}
                >
                  <div className="font-mono-tabular text-[12px] font-semibold leading-tight">{area.name}</div>
                  <div className={`text-[10px] mt-0.5 ${isSelected ? 'opacity-85' : 'text-[var(--text-muted)]'}`}>
                    {area.id === 'stack' ? 'Frames & locals' : area.id === 'pc' ? 'Opcode ptr' : 'JNI / FFM'}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div
        key={active.id}
        className="p-3.5 border space-y-1.5 text-[12.5px] animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-display text-[13px] text-[var(--text-primary)]">
            {active.name} <span className="font-normal text-[11.5px] text-[var(--text-muted)]">{' '}· {active.scope}</span>
          </strong>
          <span className="font-mono-tabular text-[11px]" style={{ color: 'var(--code-keyword)' }}>
            Overflow error: {active.error}
          </span>
        </div>
        <p className="text-[var(--text-secondary)] leading-relaxed">
          <strong className="text-[var(--text-primary)]">Stores:</strong> {active.stores}
        </p>
        <p className="text-[12px] text-[var(--text-muted)] leading-relaxed">{active.note}</p>
      </div>
    </div>
  );
}

/* 15. Types of Inheritance in Java (Interactive UML SVG) */
type InheritanceMode = 'single' | 'multilevel' | 'hierarchical' | 'multiple' | 'hybrid' | 'diamond';

interface InheritanceSpec {
  id: InheritanceMode;
  label: string;
  support: string;
  isDisallowed?: boolean;
  summary: string;
  snippet: string;
  nodes: Array<{ x: number; y: number; w: number; h: number; title: string; kind: 'class' | 'interface' | 'conflict' }>;
  edges: Array<{ from: [number, number]; to: [number, number]; dashed?: boolean; conflict?: boolean }>;
  legendNote: string;
}

const INHERITANCE_SPECS: InheritanceSpec[] = [
  {
    id: 'single',
    label: 'Single',
    support: 'Supported · extends',
    summary: 'One subclass inherits directly from one superclass (A → B). Simple, linear, and the safest form of class reuse.',
    snippet: 'class Animal { }\nclass Dog extends Animal { }',
    nodes: [
      { x: 185, y: 18, w: 130, h: 42, title: 'Animal', kind: 'class' },
      { x: 185, y: 106, w: 130, h: 42, title: 'Dog', kind: 'class' },
    ],
    edges: [{ from: [250, 106], to: [250, 62] }],
    legendNote: 'Solid line with hollow triangle = class extends class',
  },
  {
    id: 'multilevel',
    label: 'Multilevel',
    support: 'Supported · extends chain',
    summary: 'A chain of inheritance where C extends B and B extends A. Constructors still chain from the top ancestor down to C.',
    snippet: 'class Animal { }\nclass Mammal extends Animal { }\nclass Dog extends Mammal { }',
    nodes: [
      { x: 185, y: 10, w: 130, h: 36, title: 'Animal', kind: 'class' },
      { x: 185, y: 68, w: 130, h: 36, title: 'Mammal', kind: 'class' },
      { x: 185, y: 126, w: 130, h: 36, title: 'Dog', kind: 'class' },
    ],
    edges: [
      { from: [250, 68], to: [250, 48] },
      { from: [250, 126], to: [250, 106] },
    ],
    legendNote: 'Keep chains shallow (2–3 levels max) to avoid fragile base classes',
  },
  {
    id: 'hierarchical',
    label: 'Hierarchical',
    support: 'Supported · 1 parent, N children',
    summary: 'Multiple sibling subclasses extend the same single superclass, sharing common state/behavior while specializing independently.',
    snippet: 'class Animal { }\nclass Dog extends Animal { }\nclass Cat extends Animal { }\nclass Bird extends Animal { }',
    nodes: [
      { x: 185, y: 16, w: 130, h: 40, title: 'Animal', kind: 'class' },
      { x: 35, y: 108, w: 118, h: 40, title: 'Dog', kind: 'class' },
      { x: 191, y: 108, w: 118, h: 40, title: 'Cat', kind: 'class' },
      { x: 347, y: 108, w: 118, h: 40, title: 'Bird', kind: 'class' },
    ],
    edges: [
      { from: [94, 108], to: [222, 58] },
      { from: [250, 108], to: [250, 58] },
      { from: [406, 108], to: [278, 58] },
    ],
    legendNote: 'Siblings share Animal contracts without knowing about each other',
  },
  {
    id: 'multiple',
    label: 'Multiple (Interfaces)',
    support: 'Supported via interfaces only',
    summary: 'A class cannot extend two classes, but it can implement ANY number of interfaces to combine independent capabilities cleanly.',
    snippet: 'interface Swimmer { void swim(); }\ninterface Runner { void run(); }\nclass Duck implements Swimmer, Runner { ... }',
    nodes: [
      { x: 80, y: 18, w: 144, h: 42, title: '«interface» Swimmer', kind: 'interface' },
      { x: 276, y: 18, w: 144, h: 42, title: '«interface» Runner', kind: 'interface' },
      { x: 185, y: 108, w: 130, h: 42, title: 'Duck', kind: 'class' },
    ],
    edges: [
      { from: [225, 108], to: [152, 62], dashed: true },
      { from: [275, 108], to: [348, 62], dashed: true },
    ],
    legendNote: 'Dashed line with hollow triangle = class implements interface',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    support: 'Supported (class + interfaces)',
    summary: 'Combines two or more patterns — here single class inheritance (Car extends Vehicle) plus multiple interface capabilities (Electric, Autonomous).',
    snippet: 'class Car extends Vehicle { }\nclass SelfDrivingEV extends Car\n    implements Electric, Autonomous { ... }',
    nodes: [
      { x: 32, y: 12, w: 122, h: 36, title: 'Vehicle', kind: 'class' },
      { x: 189, y: 12, w: 128, h: 36, title: '«int» Electric', kind: 'interface' },
      { x: 344, y: 12, w: 132, h: 36, title: '«int» Autonomous', kind: 'interface' },
      { x: 32, y: 74, w: 122, h: 36, title: 'Car', kind: 'class' },
      { x: 170, y: 124, w: 162, h: 40, title: 'SelfDrivingEV', kind: 'class' },
    ],
    edges: [
      { from: [93, 74], to: [93, 50] },
      { from: [170, 142], to: [93, 112] },
      { from: [251, 124], to: [253, 50], dashed: true },
      { from: [305, 124], to: [410, 50], dashed: true },
    ],
    legendNote: 'At most 1 solid extends arrow + any number of dashed implements arrows',
  },
  {
    id: 'diamond',
    label: 'Diamond Trap',
    support: 'Disallowed for classes',
    isDisallowed: true,
    summary: 'If Java allowed class D extends B, C where both extend A, the JVM would face ambiguous duplicate parent state, constructor order, and method resolution.',
    snippet: '// COMPILE ERROR — Java forbids multiple class inheritance!\nclass D extends B, C { }',
    nodes: [
      { x: 172, y: 8, w: 156, h: 34, title: 'class A (state x)', kind: 'class' },
      { x: 70, y: 66, w: 130, h: 34, title: 'class B', kind: 'class' },
      { x: 300, y: 66, w: 130, h: 34, title: 'class C', kind: 'class' },
      { x: 146, y: 128, w: 208, h: 38, title: '✕ class D (ambiguous!)', kind: 'conflict' },
    ],
    edges: [
      { from: [135, 66], to: [222, 44] },
      { from: [365, 66], to: [278, 44] },
      { from: [215, 128], to: [135, 102], conflict: true },
      { from: [285, 128], to: [365, 102], conflict: true },
    ],
    legendNote: 'Fix: use interfaces (conflicting default methods are resolved via B.super.fn())',
  },
];

function InheritanceTypesDiagram() {
  const [mode, setMode] = useState<InheritanceMode>('single');
  const spec = INHERITANCE_SPECS.find((s) => s.id === mode) ?? INHERITANCE_SPECS[0];

  return (
    <div className="space-y-4">
      {/* Mode selector */}
      <div className="flex flex-wrap gap-1.5">
        {INHERITANCE_SPECS.map((item) => {
          const active = item.id === mode;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(item.id)}
              className={`px-2.5 py-1.5 text-[11.5px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Interactive SVG UML Canvas */}
      <div
        key={spec.id}
        className="border p-3 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: spec.isDisallowed ? 'var(--border-strong)' : 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
          <span className="text-[12px] font-semibold text-[var(--text-primary)]">
            {spec.isDisallowed ? 'Diamond Problem (Disallowed)' : `${spec.label} Inheritance`}
          </span>
          <span
            className="font-mono-tabular text-[11px] font-medium"
            style={{ color: spec.isDisallowed ? 'var(--code-keyword)' : 'var(--accent)' }}
          >
            {spec.support}
          </span>
        </div>

        <svg
          viewBox="0 0 500 176"
          className="w-full h-auto max-h-[210px] mx-auto block"
          role="img"
          aria-label={`${spec.label} inheritance UML diagram`}
        >
          <defs>
            <marker
              id="uml-arrow-solid"
              viewBox="0 0 12 12"
              refX="10"
              refY="6"
              markerWidth="9"
              markerHeight="9"
              orient="auto-start-reverse"
            >
              <path d="M1 1 L10 6 L1 11 Z" fill="var(--bg-input)" stroke="var(--accent)" strokeWidth="1.5" />
            </marker>
            <marker
              id="uml-arrow-conflict"
              viewBox="0 0 12 12"
              refX="10"
              refY="6"
              markerWidth="9"
              markerHeight="9"
              orient="auto-start-reverse"
            >
              <path d="M1 1 L10 6 L1 11 Z" fill="var(--bg-input)" stroke="var(--code-keyword)" strokeWidth="1.5" />
            </marker>
          </defs>

          {/* Edges */}
          {spec.edges.map((edge, idx) => (
            <line
              key={idx}
              x1={edge.from[0]}
              y1={edge.from[1]}
              x2={edge.to[0]}
              y2={edge.to[1]}
              stroke={edge.conflict ? 'var(--code-keyword)' : 'var(--accent)'}
              strokeWidth="1.8"
              strokeDasharray={edge.dashed || edge.conflict ? '5 4' : undefined}
              markerEnd={edge.conflict ? 'url(#uml-arrow-conflict)' : 'url(#uml-arrow-solid)'}
            />
          ))}

          {/* Class / Interface Nodes */}
          {spec.nodes.map((node) => {
            const isInterface = node.kind === 'interface';
            const isConflict = node.kind === 'conflict';
            return (
              <g key={node.title}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  rx="8"
                  fill={isConflict ? 'var(--bg-code)' : isInterface ? 'var(--accent-soft)' : 'var(--bg-surface)'}
                  stroke={isConflict ? 'var(--code-keyword)' : isInterface ? 'var(--accent)' : 'var(--border-strong)'}
                  strokeWidth={isConflict ? '2' : '1.4'}
                  strokeDasharray={isInterface ? '4 2.5' : undefined}
                />
                <text
                  x={node.x + node.w / 2}
                  y={node.y + node.h / 2 + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  fill={isConflict ? 'var(--code-keyword)' : isInterface ? 'var(--accent)' : 'var(--text-primary)'}
                >
                  {node.title}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="pt-2 text-[11px] text-[var(--text-muted)] text-center">{spec.legendNote}</div>
      </div>

      {/* Summary + minimal syntax */}
      <div
        className="p-3.5 border space-y-2.5"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{spec.summary}</p>
        <pre className="font-mono-tabular text-[12px] leading-relaxed overflow-x-auto text-[var(--text-primary)] whitespace-pre">
          {spec.snippet}
        </pre>
      </div>
    </div>
  );
}

/* 16. Integer Autoboxing Cache Visualizer (Interactive) */
const CACHE_SAMPLES = [-129, -128, 0, 42, 127, 128, 1000];

function AutoboxingCacheDiagram() {
  const [value, setValue] = useState(42);
  const inCache = value >= -128 && value <= 127;
  const addrA = inCache ? `0xC${Math.abs(value + 128).toString(16).toUpperCase().padStart(2, '0')}` : '0x7A10';
  const addrB = inCache ? addrA : '0x7B40';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Pick int value:</span>
        {CACHE_SAMPLES.map((sample) => {
          const active = sample === value;
          return (
            <button
              key={sample}
              type="button"
              aria-pressed={active}
              onClick={() => setValue(sample)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {sample}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Stack refs */}
        <div
          className="border p-3.5 space-y-2"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">Autoboxed Stack References</div>
          <div className="flex items-center justify-between font-mono-tabular text-[12.5px]">
            <span>
              <span style={{ color: 'var(--code-type)' }}>Integer</span> a = {value};
            </span>
            <span className="font-semibold text-[var(--accent)]">{addrA}</span>
          </div>
          <div className="flex items-center justify-between font-mono-tabular text-[12.5px]">
            <span>
              <span style={{ color: 'var(--code-type)' }}>Integer</span> b = {value};
            </span>
            <span className="font-semibold" style={{ color: inCache ? 'var(--accent)' : 'var(--code-keyword)' }}>
              {addrB}
            </span>
          </div>
        </div>

        <div className="flex md:flex-col items-center justify-center gap-1 text-[11px] font-mono-tabular text-[var(--accent)]">
          <ArrowRight className="w-5 h-5 hidden md:block" aria-hidden="true" />
          <ArrowDown className="w-5 h-5 md:hidden" aria-hidden="true" />
          <span>{inCache ? 'cached' : 'new obj'}</span>
        </div>

        {/* Heap Cache vs Fresh Objects */}
        <div
          key={value}
          className="border p-3.5 space-y-2 animate-answer-in"
          style={{
            backgroundColor: inCache ? 'var(--accent-soft)' : 'var(--bg-code)',
            borderColor: inCache ? 'var(--accent)' : 'var(--border-strong)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-primary)]">
            {inCache ? 'IntegerCache [-128 .. 127]' : 'Outside Default Cache Range'}
          </div>
          {inCache ? (
            <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
              Single shared Heap instance <strong className="text-[var(--accent)]">@ {addrA}</strong> holds{' '}
              <strong style={{ color: 'var(--code-number)' }}>{value}</strong>.
            </div>
          ) : (
            <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
              Two separate Heap allocations (<strong style={{ color: 'var(--code-keyword)' }}>{addrA}</strong> and{' '}
              <strong style={{ color: 'var(--code-keyword)' }}>{addrB}</strong>) both wrap{' '}
              <strong style={{ color: 'var(--code-number)' }}>{value}</strong>.
            </div>
          )}
        </div>
      </div>

      <div
        className="px-3.5 py-2.5 border font-mono-tabular text-[12px] flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          a == b →{' '}
          <strong style={{ color: inCache ? 'var(--accent)' : 'var(--code-keyword)' }}>
            {String(inCache)}
          </strong>
        </span>
        <span>
          a.equals(b) → <strong style={{ color: 'var(--code-string)' }}>true</strong>
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">
          Always compare wrapper values with .equals()!
        </span>
      </div>
    </div>
  );
}

/* 17. Sealed Algebraic Data Type Hierarchy (Interactive) */
type SealedNodeId = 'payment' | 'card' | 'transfer' | 'cash';

const SEALED_NODES: Record<
  SealedNodeId,
  { title: string; modifier: string; rule: string; code: string; badge: string }
> = {
  payment: {
    title: 'sealed interface Payment',
    modifier: 'permits CardPayment, BankTransfer, CashPayment',
    badge: 'Closed root',
    rule: 'Only the types explicitly named in permits may implement Payment. Enables exhaustive switch expressions with no default branch.',
    code: 'public sealed interface Payment\n    permits CardPayment, BankTransfer, CashPayment {\n    long amountCents();\n}',
  },
  card: {
    title: 'record CardPayment',
    modifier: 'implicitly final',
    badge: 'Closed leaf',
    rule: 'Records are implicitly final — no class can ever extend CardPayment. Ideal for product types inside a sealed sum type.',
    code: 'public record CardPayment(long amountCents, String last4)\n    implements Payment { }',
  },
  transfer: {
    title: 'sealed class BankTransfer',
    modifier: 'permits WireTransfer, AchTransfer',
    badge: 'Restricted branch',
    rule: 'A permitted subtype can itself be sealed, keeping the entire sub-hierarchy closed so switch exhaustiveness stays compiler-checked.',
    code: 'public sealed class BankTransfer implements Payment\n    permits WireTransfer, AchTransfer { ... }',
  },
  cash: {
    title: 'non-sealed class CashPayment',
    modifier: 'non-sealed (re-opened)',
    badge: 'Open escape hatch',
    rule: 'Explicitly re-opens inheritance so unknown subclasses can extend CashPayment later. A switch over Payment still stays exhaustive because CashPayment matches all its subtypes.',
    code: 'public non-sealed class CashPayment implements Payment {\n    // Anyone can now extend CashPayment!\n}',
  },
};

function SealedAdtTreeDiagram() {
  const [selected, setSelected] = useState<SealedNodeId>('payment');
  const info = SEALED_NODES[selected];

  const cardStyle = (id: SealedNodeId) => ({
    backgroundColor: selected === id ? 'var(--accent-soft)' : 'var(--bg-input)',
    borderColor: selected === id ? 'var(--accent)' : 'var(--border-strong)',
    borderRadius: 'var(--radius-control)',
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setSelected('payment')}
          aria-pressed={selected === 'payment'}
          className="px-5 py-3 border text-center cursor-pointer transition-all min-w-[240px]"
          style={cardStyle('payment')}
        >
          <div className="font-mono-tabular text-[12.5px] font-semibold" style={{ color: 'var(--accent)' }}>
            sealed interface Payment
          </div>
          <div className="text-[10.5px] text-[var(--text-muted)] mt-0.5">
            permits exactly 3 subtypes
          </div>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
          {(
            [
              { id: 'card', label: 'final / record', name: 'CardPayment', sub: 'Closed leaf' },
              { id: 'transfer', label: 'sealed', name: 'BankTransfer', sub: 'Further restricted' },
              { id: 'cash', label: 'non-sealed', name: 'CashPayment', sub: 'Open for extension' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item.id)}
              aria-pressed={selected === item.id}
              className="p-3 border text-left cursor-pointer transition-all"
              style={cardStyle(item.id)}
            >
              <div className="font-mono-tabular text-[10.5px]" style={{ color: 'var(--code-keyword)' }}>
                {item.label}
              </div>
              <div className="font-mono-tabular text-[12.5px] font-semibold text-[var(--text-primary)] mt-0.5">
                {item.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{item.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div
        key={selected}
        className="p-3.5 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-mono-tabular text-[12.5px] text-[var(--text-primary)]">
            {info.title} <span className="font-normal text-[var(--text-muted)]">· {info.modifier}</span>
          </strong>
          <span className="font-mono-tabular text-[11px] font-medium" style={{ color: 'var(--accent)' }}>
            {info.badge}
          </span>
        </div>
        <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{info.rule}</p>
        <pre className="font-mono-tabular text-[11.5px] leading-relaxed text-[var(--text-primary)] overflow-x-auto whitespace-pre">
          {info.code}
        </pre>
      </div>
    </div>
  );
}

/* 18. Pattern Matching for switch Evaluator (Interactive) */
const SWITCH_INPUTS = [
  { id: 'null', label: 'null', matchedIdx: 0, result: '"Missing input"' },
  { id: 'empty', label: '""', matchedIdx: 1, result: '"Blank text"' },
  { id: 'hi', label: '"hello"', matchedIdx: 2, result: '"Text(len=5)"' },
  { id: 'pos', label: '42', matchedIdx: 3, result: '"Positive: 42"' },
  { id: 'neg', label: '-5', matchedIdx: 4, result: '"Non-positive: -5"' },
  { id: 'other', label: '3.14', matchedIdx: 5, result: '"Other: Double"' },
];

const SWITCH_ARMS = [
  'case null -> "Missing input"',
  'case String s when s.isBlank() -> "Blank text"',
  'case String s -> "Text(len=" + s.length() + ")"',
  'case Integer i when i > 0 -> "Positive: " + i',
  'case Integer i -> "Non-positive: " + i',
  'default -> "Other: " + obj.getClass().getSimpleName()',
];

function PatternSwitchFlowDiagram() {
  const [inputId, setInputId] = useState('hi');
  const current = SWITCH_INPUTS.find((i) => i.id === inputId) ?? SWITCH_INPUTS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Test value for Object obj:</span>
        {SWITCH_INPUTS.map((inp) => {
          const active = inp.id === inputId;
          return (
            <button
              key={inp.id}
              type="button"
              aria-pressed={active}
              onClick={() => setInputId(inp.id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {inp.label}
            </button>
          );
        })}
      </div>

      <div
        className="border divide-y overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {SWITCH_ARMS.map((arm, idx) => {
          const matched = idx === current.matchedIdx;
          const skipped = idx < current.matchedIdx;
          return (
            <div
              key={arm}
              className="px-3.5 py-2 flex items-center justify-between gap-3 font-mono-tabular text-[12px] transition-colors"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: matched ? 'var(--accent-soft)' : 'transparent',
                opacity: skipped ? 0.55 : matched ? 1 : 0.72,
              }}
            >
              <span
                className={matched ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}
              >
                {arm}
              </span>
              <span
                className="text-[10.5px] shrink-0"
                style={{ color: matched ? 'var(--accent)' : 'var(--text-muted)' }}
              >
                {matched ? '✓ matched' : skipped ? 'skipped' : 'not reached'}
              </span>
            </div>
          );
        })}
      </div>

      <div
        key={current.id}
        className="px-3.5 py-2 border font-mono-tabular text-[12px] flex flex-wrap items-center justify-between gap-2 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span>
          switch ({current.label}) yields{' '}
          <strong style={{ color: 'var(--code-string)' }}>{current.result}</strong>
        </span>
        <span className="text-[11px] text-[var(--text-muted)]">
          Guarded when arms must precede unguarded arms (dominance rule)
        </span>
      </div>
    </div>
  );
}

/* 19. String Constant Pool & Compact Strings (Interactive) */
type StringSampleId = 'literal' | 'newString' | 'interned' | 'latin1' | 'utf16';

const STRING_SAMPLES: Record<
  StringSampleId,
  {
    label: string;
    code: string;
    poolRef: boolean;
    heapExtra: boolean;
    badgePrefix: string;
    eqRef: string;
    coder: 'LATIN1 (0)' | 'UTF16 (1)';
    bytesPerChar: string;
    sampleChars: string;
    byteCount: string;
    note: string;
  }
> = {
  literal: {
    label: 'Literals ==',
    code: 'String a = "java";\nString b = "java";',
    poolRef: true,
    heapExtra: false,
    badgePrefix: 'a == b → ',
    eqRef: 'true (same pooled instance)',
    coder: 'LATIN1 (0)',
    bytesPerChar: '1 byte / char',
    sampleChars: '"java" (4 chars)',
    byteCount: '4 bytes in value[]',
    note: 'Both literals resolve via the String Constant Pool (lives on the Heap since Java 7) to the exact same String object.',
  },
  newString: {
    label: 'new String()',
    code: 'String a = "java";\nString b = new String("java");',
    poolRef: true,
    heapExtra: true,
    badgePrefix: 'a == b → ',
    eqRef: 'false (distinct Heap object)',
    coder: 'LATIN1 (0)',
    bytesPerChar: '1 byte / char',
    sampleChars: '"java" (4 chars)',
    byteCount: '4 bytes (×2 String headers!)',
    note: 'new String("java") always allocates a fresh wrapper object on the Heap outside the pool — almost never what you want.',
  },
  interned: {
    label: '.intern()',
    code: 'String a = "java";\nString b = new String("java").intern();',
    poolRef: true,
    heapExtra: false,
    badgePrefix: 'a == b → ',
    eqRef: 'true (canonical pooled ref)',
    coder: 'LATIN1 (0)',
    bytesPerChar: '1 byte / char',
    sampleChars: '"java" (4 chars)',
    byteCount: '4 bytes in shared value[]',
    note: 'intern() returns the existing pooled instance if present, or adds this String to the StringTable (dynamically resizable concurrent hash table since JDK 11; initial size via -XX:StringTableSize).',
  },
  latin1: {
    label: 'Compact LATIN1',
    code: 'String s = "café"; // U+00E9 <= 0xFF',
    poolRef: true,
    heapExtra: false,
    badgePrefix: 'Storage → ',
    eqRef: '1-byte fast path (ISO-8859-1)',
    coder: 'LATIN1 (0)',
    bytesPerChar: '1 byte / char',
    sampleChars: '"café" (4 chars)',
    byteCount: '4 bytes in byte[] value',
    note: 'Since Java 9 (JEP 254), Strings whose chars are all in U+0000..U+00FF (including é, ñ, ü) store 1 byte per char — halving Heap memory!',
  },
  utf16: {
    label: 'Compact UTF16',
    code: 'String s = "café€"; // U+20AC > 0xFF',
    poolRef: true,
    heapExtra: false,
    badgePrefix: 'Storage → ',
    eqRef: '2-byte fallback (UTF-16 units)',
    coder: 'UTF16 (1)',
    bytesPerChar: '2 bytes / char',
    sampleChars: '"café€" (5 chars)',
    byteCount: '10 bytes in byte[] value',
    note: 'A single character above U+00FF (like €, ₹, 中, or 🚀) forces the entire String’s byte[] to use 2 bytes per UTF-16 code unit.',
  },
};

function StringPoolCompactDiagram() {
  const [selected, setSelected] = useState<StringSampleId>('literal');
  const s = STRING_SAMPLES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Inspect scenario:</span>
        {(Object.keys(STRING_SAMPLES) as StringSampleId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {STRING_SAMPLES[id].label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          className="p-3.5 border space-y-2"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">Source code</div>
          <pre className="font-mono-tabular text-[12px] leading-relaxed text-[var(--text-primary)] overflow-x-auto whitespace-pre">
            {s.code}
          </pre>
          <div className="pt-1 flex flex-wrap gap-2 text-[11.5px] font-mono-tabular">
            <span
              className="px-2 py-0.5 border"
              style={{
                backgroundColor: s.heapExtra ? 'var(--bg-code)' : 'var(--accent-soft)',
                borderColor: s.heapExtra ? 'var(--border-strong)' : 'var(--accent)',
                color: s.heapExtra ? 'var(--code-keyword)' : 'var(--accent)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              {s.badgePrefix}{s.eqRef}
            </span>
          </div>
        </div>

        <div
          key={selected}
          className="p-3.5 border space-y-2 animate-answer-in"
          style={{
            backgroundColor: s.coder.startsWith('LATIN1') ? 'var(--accent-soft)' : 'var(--bg-code)',
            borderColor: s.coder.startsWith('LATIN1') ? 'var(--accent)' : 'var(--border-strong)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="flex items-center justify-between gap-2 text-[11.5px]">
            <span className="font-semibold text-[var(--text-primary)]">Heap String internals</span>
            <span className="font-mono-tabular font-semibold" style={{ color: 'var(--accent)' }}>
              coder = {s.coder}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11.5px] font-mono-tabular">
            <div
              className="px-2.5 py-1.5 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              <div className="text-[10px] text-[var(--text-muted)]">Pool vs Heap</div>
              <div className="text-[var(--text-primary)] font-semibold">
                {s.heapExtra ? 'Pool + new Heap obj' : 'Shared Pool entry'}
              </div>
            </div>
            <div
              className="px-2.5 py-1.5 border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              <div className="text-[10px] text-[var(--text-muted)]">{s.sampleChars}</div>
              <div className="font-semibold" style={{ color: 'var(--code-number)' }}>
                {s.byteCount}
              </div>
            </div>
          </div>
          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{s.note}</p>
        </div>
      </div>
    </div>
  );
}

/* 20. StringBuilder Capacity Growth Simulator (Interactive) */
function StringBuilderCapacityDiagram() {
  const [length, setLength] = useState(0);
  const [capacity, setCapacity] = useState(16);
  const [utf16, setUtf16] = useState(false);
  const [resizes, setResizes] = useState(0);
  const [lastEvent, setLastEvent] = useState('Initial empty StringBuilder(): capacity = 16 chars (16 bytes, LATIN1).');

  const appendChunk = (chunkLen: number, label: string, needsUtf16: boolean) => {
    const nextLen = length + chunkLen;
    let nextCap = capacity;
    let didResize = false;
    let didInflate = false;
    const nextUtf16 = utf16 || needsUtf16;

    if (nextUtf16 && !utf16) {
      didInflate = true;
    }

    if (nextLen > capacity) {
      const doubled = capacity * 2 + 2;
      nextCap = Math.max(doubled, nextLen);
      didResize = true;
      setResizes((r) => r + 1);
    }

    setLength(nextLen);
    setCapacity(nextCap);
    setUtf16(nextUtf16);

    const parts: string[] = [`Appended ${label} (+${chunkLen}).`];
    if (didResize) {
      parts.push(`Grew capacity ${capacity} → ${nextCap} via max(old * 2 + 2, minNeeded) and copied byte[].`);
    }
    if (didInflate) {
      parts.push('Coder inflated LATIN1 → UTF16 (backing byte[] doubled to 2 bytes/char!).');
    }
    if (!didResize && !didInflate) {
      parts.push('Fit in existing buffer — zero allocations.');
    }
    setLastEvent(parts.join(' '));
  };

  const reset = () => {
    setLength(0);
    setCapacity(16);
    setUtf16(false);
    setResizes(0);
    setLastEvent('Reset to new StringBuilder(): capacity = 16 chars (16 bytes, LATIN1).');
  };

  const fillPct = Math.min(100, Math.round((length / capacity) * 100));
  const backingBytes = capacity * (utf16 ? 2 : 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => appendChunk(5, '"hello"', false)}
          className="px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer theme-btn-secondary"
        >
          + &quot;hello&quot; (5)
        </button>
        <button
          type="button"
          onClick={() => appendChunk(8, '" Java 25"', false)}
          className="px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer theme-btn-secondary"
        >
          + &quot; Java 25&quot; (8)
        </button>
        <button
          type="button"
          onClick={() => appendChunk(1, '"€"', true)}
          className="px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer theme-btn-secondary"
        >
          + &quot;€&quot; (UTF-16!)
        </button>
        <button
          type="button"
          onClick={() => appendChunk(40, '40-char chunk', false)}
          className="px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer theme-btn-secondary"
        >
          + 40 chars
        </button>
        <button
          type="button"
          onClick={reset}
          className="px-2.5 py-1.5 text-[12px] font-medium cursor-pointer theme-btn-primary inline-flex items-center gap-1 ml-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 font-mono-tabular text-[12px]">
        {[
          { k: 'length()', v: String(length), c: 'var(--text-primary)' },
          { k: 'capacity()', v: `${capacity} chars`, c: 'var(--accent)' },
          { k: 'byte[].length', v: `${backingBytes} B`, c: 'var(--code-number)' },
          { k: 'Capacity resizes', v: String(resizes), c: 'var(--code-keyword)' },
        ].map((item) => (
          <div
            key={item.k}
            className="p-2.5 border"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <div className="text-[10.5px] text-[var(--text-muted)]">{item.k}</div>
            <div className="text-[14px] font-semibold mt-0.5" style={{ color: item.c }}>
              {item.v}
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-[11px] font-mono-tabular text-[var(--text-muted)]">
          <span>Buffer occupancy ({fillPct}%)</span>
          <span>coder = {utf16 ? 'UTF16 (2 bytes/unit)' : 'LATIN1 (1 byte/char)'}</span>
        </div>
        <div
          className="w-full h-4 border overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div
            className="h-full transition-all duration-200"
            style={{
              width: `${fillPct}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>
      </div>

      <div
        className="px-3.5 py-2.5 border text-[12.5px] text-[var(--text-secondary)]"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        {lastEvent}
      </div>
    </div>
  );
}

/* 21. Text Block Incidental Indentation Visualizer (Interactive) */
const TEXT_BLOCK_COLS = [
  {
    id: 'col8',
    label: 'Close at col 8',
    stripCount: 8,
    rawLines: [
      '        """',
      '        SELECT id, name',
      '        FROM users',
      '        WHERE active = true',
      '        """',
    ],
    output: 'SELECT id, name\nFROM users\nWHERE active = true\n',
    explain: 'Common prefix across non-blank lines AND closing """ is 8 spaces — all 8 stripped, leaving flush-left SQL with a trailing newline.',
  },
  {
    id: 'col4',
    label: 'Close at col 4',
    stripCount: 4,
    rawLines: [
      '        """',
      '        SELECT id, name',
      '        FROM users',
      '        WHERE active = true',
      '    """',
    ],
    output: '    SELECT id, name\n    FROM users\n    WHERE active = true\n',
    explain: 'Closing """ sits 4 spaces left of the SQL! Moving the closing delimiter left intentionally keeps 4 spaces of indentation on every line.',
  },
  {
    id: 'sameline',
    label: 'Inline close (no \\n)',
    stripCount: 8,
    rawLines: [
      '        """',
      '        SELECT id, name',
      '        FROM users',
      '        WHERE active = true"""',
    ],
    output: 'SELECT id, name\nFROM users\nWHERE active = true',
    explain: 'Putting """ on the last content line removes the trailing newline — it acts as part of that content line rather than a standalone indentation line.',
  },
];

function TextBlockIndentDiagram() {
  const [selected, setSelected] = useState<'col8' | 'col4' | 'sameline'>('col8');
  const current = TEXT_BLOCK_COLS.find((c) => c.id === selected) ?? TEXT_BLOCK_COLS[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Closing &quot;&quot;&quot; position:</span>
        {TEXT_BLOCK_COLS.map((opt) => {
          const active = opt.id === selected;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(opt.id as 'col8' | 'col4' | 'sameline')}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">
            Java source (dots = stripped {current.stripCount} spaces)
          </div>
          <pre className="font-mono-tabular text-[12px] leading-relaxed overflow-x-auto whitespace-pre text-[var(--text-primary)]">
            {current.rawLines.map((line, i) => {
              if (i === 0) return `${line}\n`;
              const stripped = line.slice(0, current.stripCount).replace(/ /g, '·');
              const rest = line.slice(current.stripCount);
              return (
                <span key={i}>
                  <span style={{ color: 'var(--code-comment)', opacity: 0.7 }}>{stripped}</span>
                  {rest}
                  {'\n'}
                </span>
              );
            })}
          </pre>
        </div>

        <div
          key={selected}
          className="p-3.5 border space-y-1.5 animate-answer-in"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-primary)]">
            Resulting String ({current.output.endsWith('\n') ? 'ends with \\n' : 'no trailing \\n'})
          </div>
          <pre
            className="p-2.5 border font-mono-tabular text-[12px] leading-relaxed overflow-x-auto whitespace-pre"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--code-string)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            {JSON.stringify(current.output)}
          </pre>
          <p className="text-[12px] leading-relaxed text-[var(--text-secondary)]">{current.explain}</p>
        </div>
      </div>
    </div>
  );
}

/* 22. Regex Catastrophic Backtracking Visualizer (Interactive) */
const REDOS_LENGTHS = [6, 10, 14, 18, 22, 28];

function RegexBacktrackingDiagram() {
  const [n, setN] = useState(14);
  const partitions = Math.pow(2, n - 1);
  const barPct = Math.min(100, Math.round((Math.log2(partitions) / 27) * 100));
  const severity =
    n >= 22 ? 'Thread hang / CPU spike' : n >= 18 ? 'Noticeable slowdown' : 'Still fast (hides bug!)';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">
          Input length <code className="font-mono-tabular">&quot;a&quot;.repeat(n) + &quot;!&quot;</code>:
        </span>
        {REDOS_LENGTHS.map((len) => {
          const active = len === n;
          return (
            <button
              key={len}
              type="button"
              aria-pressed={active}
              onClick={() => setN(len)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              n={len}
            </button>
          );
        })}
      </div>

      <div
        key={n}
        className="space-y-3 animate-answer-in"
      >
        <div
          className="p-3.5 border space-y-2"
          style={{
            backgroundColor: 'var(--bg-code)',
            borderColor: 'var(--border-strong)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono-tabular">
            <span>
              Vulnerable: <strong style={{ color: 'var(--code-keyword)' }}>^(a+)+b$</strong>
            </span>
            <strong style={{ color: 'var(--code-number)' }}>
              {partitions.toLocaleString()} partitions (2^{n - 1}, log-scale bar)
            </strong>
          </div>
          <div
            className="w-full h-3 border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <div
              className="h-full transition-all duration-200"
              style={{ width: `${barPct}%`, backgroundColor: 'var(--code-keyword)' }}
            />
          </div>
          <div className="text-[11.5px] text-[var(--text-muted)]">
            Every added <code className="font-mono-tabular">&apos;a&apos;</code> doubles the splits Java&apos;s backtracking NFA tries before discovering there is no <code className="font-mono-tabular">&apos;b&apos;</code> — <strong>{severity}</strong>.
          </div>
        </div>

        <div
          className="p-3.5 border space-y-2"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono-tabular">
            <span>
              Safe possessive / atomic: <strong style={{ color: 'var(--accent)' }}>^(a++)+b$</strong> or <strong style={{ color: 'var(--accent)' }}>^a+b$</strong>
            </span>
            <strong style={{ color: 'var(--code-string)' }}>1 pass (O(n) linear)</strong>
          </div>
          <div
            className="w-full h-3 border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-subtle)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            <div
              className="h-full"
              style={{ width: '4%', backgroundColor: 'var(--code-string)' }}
            />
          </div>
          <div className="text-[11.5px] text-[var(--text-secondary)]">
            Possessive quantifier <code className="font-mono-tabular">a++</code> (or atomic group <code className="font-mono-tabular">(?&gt;a+)</code>) refuses to give characters back once matched, failing immediately on <code className="font-mono-tabular">&apos;!&apos;</code>.
          </div>
        </div>
      </div>
    </div>
  );
}

/* 23. java.time Types & DST Decision Map (Interactive) */
type DateTimeNodeId =
  | 'Instant'
  | 'LocalDate'
  | 'LocalTime'
  | 'LocalDateTime'
  | 'OffsetDateTime'
  | 'ZonedDateTime'
  | 'Period'
  | 'Duration';

const DATETIME_NODES: Record<
  DateTimeNodeId,
  {
    stores: string;
    dstAware: string;
    example: string;
    useFor: string;
    avoid: string;
  }
> = {
  Instant: {
    stores: 'Epoch seconds + nanoseconds (UTC timeline)',
    dstAware: 'No (always UTC)',
    example: '2026-06-15T14:30:00Z',
    useFor: 'Event timestamps, audit logs, DB UTC instants, elapsed time between events.',
    avoid: 'Birthdays or recurring calendar rules ("every 1st of month").',
  },
  LocalDate: {
    stores: 'Year + Month + Day only',
    dstAware: 'No zone',
    example: '2026-06-15',
    useFor: 'Birthdays, holidays, invoice due dates, date-of-birth.',
    avoid: 'Exact moments across global users.',
  },
  LocalTime: {
    stores: 'Hour + Minute + Second + Nano only',
    dstAware: 'No zone',
    example: '09:30:00',
    useFor: 'Store opening hours, daily alarm time.',
    avoid: 'Durations spanning midnight or time zones.',
  },
  LocalDateTime: {
    stores: 'Date + Time (NO offset, NO zone!)',
    dstAware: 'No — ambiguous!',
    example: '2026-06-15T09:30:00',
    useFor: 'Local wall-clock displays when zone is stored separately.',
    avoid: 'Storing API/server timestamps (ambiguous during DST fallback!).',
  },
  OffsetDateTime: {
    stores: 'Date + Time + fixed UTC offset',
    dstAware: 'No (fixed offset)',
    example: '2026-06-15T11:30:00+02:00',
    useFor: 'ISO-8601 wire payloads, SQL TIMESTAMP WITH TIME ZONE, unambiguous logs.',
    avoid: 'Future recurring meetings (cannot adjust if DST rules change!).',
  },
  ZonedDateTime: {
    stores: 'Date + Time + Offset + ZoneId rules',
    dstAware: 'Yes (IANA tzdb)',
    example: '2026-06-15T11:30:00+02:00[Europe/Berlin]',
    useFor: 'Human scheduling, future calendar events, DST-aware arithmetic.',
    avoid: 'Blindly persisting as wire timestamps when OffsetDateTime/Instant suffices.',
  },
  Period: {
    stores: 'Years + Months + Days (calendar-based)',
    dstAware: 'Calendar day (23/24/25h on DST)',
    example: 'P1Y2M3D',
    useFor: 'Subscription renewals ("+1 month"), age calculations.',
    avoid: 'Sub-day spans or measuring exact seconds/nanos.',
  },
  Duration: {
    stores: 'Seconds + Nanoseconds (machine-based)',
    dstAware: 'Exact 24h = 86,400s',
    example: 'PT2H30M',
    useFor: 'HTTP timeouts, TTLs, elapsed latency values (from System.nanoTime(), not Instant.now()), and Instant deltas.',
    avoid: 'Adding "1 day" across DST transitions (use Period.ofDays(1)).',
  },
};

function DateTimeTypesMapDiagram() {
  const [selected, setSelected] = useState<DateTimeNodeId>('ZonedDateTime');
  const info = DATETIME_NODES[selected];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(DATETIME_NODES) as DateTimeNodeId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-2 border text-left font-mono-tabular text-[12px] font-semibold cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {id}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2.5 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-mono-tabular text-[14px]" style={{ color: 'var(--accent)' }}>
            java.time.{selected}
          </strong>
          <span
            className="font-mono-tabular text-[11px] px-2 py-0.5 border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--code-string)',
              borderRadius: 'var(--radius-control)',
            }}
          >
            {info.example}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
          <div>
            <span className="text-[var(--text-muted)] block text-[11px]">Stores</span>
            <span className="text-[var(--text-primary)] font-medium">{info.stores}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[11px]">DST-aware?</span>
            <span className="text-[var(--text-primary)] font-medium">{info.dstAware}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[11px]">Best for</span>
            <span className="text-[var(--text-secondary)]">{info.useFor}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[11px]">Avoid for</span>
            <span className="text-[var(--text-secondary)]">{info.avoid}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 24. Throwable & Exception Hierarchy Explorer (Interactive) */
type ExNodeId = 'throwable' | 'error' | 'checked' | 'runtime';

const EX_NODES: Record<
  ExNodeId,
  {
    title: string;
    rule: string;
    catchPolicy: string;
    examples: string;
    note: string;
  }
> = {
  throwable: {
    title: 'java.lang.Throwable (Checked)',
    rule: 'Root of all throwable types (implements Serializable). Throwable itself and direct subclasses outside Error/RuntimeException are CHECKED. Only Throwable subclasses can be thrown or caught.',
    catchPolicy: 'Almost never catch raw Throwable (swallows fatal JVM Errors like OutOfMemoryError).',
    examples: 'Throwable(String message, Throwable cause)',
    note: 'Constructors call fillInStackTrace() unless the 4-arg constructor sets writableStackTrace = false — capturing the call stack is the main allocation/CPU cost.',
  },
  error: {
    title: 'java.lang.Error (Unchecked)',
    rule: 'Serious JVM/system failures outside normal application control; compiler does not require catching or declaring.',
    catchPolicy: 'Do NOT catch in business code — let it fail fast and alert/restart (test harnesses intentionally catch AssertionError / AssertionFailedError).',
    examples: 'VirtualMachineError (OutOfMemoryError, StackOverflowError), LinkageError (NoClassDefFoundError, ExceptionInInitializerError), AssertionError',
    note: 'VirtualMachineError subclasses indicate the JVM itself is compromised or out of resources.',
  },
  checked: {
    title: 'Checked Exception (Throwable, Exception & subclasses excl. Error/RuntimeException)',
    rule: 'Compiler enforces Handle-or-Declare (catch or declare throws). Models recoverable external/boundary failures.',
    catchPolicy: 'Catch only where you can genuinely recover, retry, translate to a domain error, or return a fallback response.',
    examples: 'IOException, SQLException, InterruptedException, TimeoutException, ParseException',
    note: 'Traps: lambdas/streams cannot directly throw checked exceptions without wrapping or a helper; InterruptedException requires restoring Thread.currentThread().interrupt()!',
  },
  runtime: {
    title: 'java.lang.RuntimeException (Unchecked)',
    rule: 'Compiler does NOT require catch or throws. Models programming bugs, violated preconditions, or unrecoverable domain states.',
    catchPolicy: 'Fix the bug instead of swallowing NPE/IndexOutOfBounds; catch centrally at API boundaries (e.g., HTTP 400/500 handlers).',
    examples: 'NullPointerException, IllegalArgumentException, IllegalStateException, IndexOutOfBoundsException, ClassCastException, ArithmeticException',
    note: 'Modern Java frameworks (Spring, JPA) favor unchecked domain exceptions for clean composition with lambdas and streams. (Note: JUnit assertions throw AssertionFailedError, an Error subclass.)',
  },
};

function ExceptionHierarchyTreeDiagram() {
  const [selected, setSelected] = useState<ExNodeId>('checked');
  const info = EX_NODES[selected];

  const btnStyle = (id: ExNodeId) => ({
    backgroundColor: selected === id ? 'var(--accent-soft)' : 'var(--bg-input)',
    borderColor: selected === id ? 'var(--accent)' : 'var(--border-strong)',
    borderRadius: 'var(--radius-control)',
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setSelected('throwable')}
          aria-pressed={selected === 'throwable'}
          className="px-5 py-2.5 border text-center cursor-pointer transition-all min-w-[210px]"
          style={btnStyle('throwable')}
        >
          <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--accent)' }}>
            Throwable
          </div>
          <div className="text-[10.5px] text-[var(--text-muted)]">root (implements Serializable)</div>
        </button>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 w-full">
          {(
            [
              { id: 'error', label: 'Unchecked · JVM', name: 'Error', sub: 'Do not catch' },
              { id: 'checked', label: 'Checked · javac enforced', name: 'Exception*', sub: 'Handle or declare' },
              { id: 'runtime', label: 'Unchecked · bugs/domain', name: 'RuntimeException', sub: 'extends Exception' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelected(item.id)}
              aria-pressed={selected === item.id}
              className="p-3 border text-left cursor-pointer transition-all"
              style={btnStyle(item.id)}
            >
              <div className="font-mono-tabular text-[10.5px]" style={{ color: 'var(--code-keyword)' }}>
                {item.label}
              </div>
              <div className="font-mono-tabular text-[12.5px] font-semibold text-[var(--text-primary)] mt-0.5">
                {item.name}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{item.sub}</div>
            </button>
          ))}
        </div>
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[13px] font-semibold" style={{ color: 'var(--accent)' }}>
          {info.title}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Compiler rule</span>
            <span className="text-[var(--text-primary)]">{info.rule}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Catch policy</span>
            <span className="text-[var(--text-secondary)]">{info.catchPolicy}</span>
          </div>
        </div>
        <div className="text-[11.5px] font-mono-tabular pt-1" style={{ color: 'var(--code-type)' }}>
          Examples: {info.examples}
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{info.note}</p>
        <p className="text-[11px] text-[var(--text-muted)] pt-1">
          * Excluding RuntimeException and its subclasses (and note Throwable itself is also checked).
        </p>
      </div>
    </div>
  );
}

/* 25. try / catch / finally Execution Flow (Interactive) */
type TryScenarioId = 'normal' | 'caught' | 'uncaught' | 'returnOverride';

const TRY_SCENARIOS: Record<
  TryScenarioId,
  {
    label: string;
    outcome: string;
    steps: Array<{ phase: string; action: string; active: boolean }>;
    note: string;
  }
> = {
  normal: {
    label: 'Normal (return 42)',
    outcome: 'Returns try value (42)',
    steps: [
      { phase: 'try', action: 'Runs all statements; computes return 42', active: true },
      { phase: 'catch', action: 'Skipped (no exception thrown)', active: false },
      { phase: 'finally', action: 'Runs cleanup BEFORE method returns 42', active: true },
      { phase: 'after try', action: 'Not reached because try returned 42', active: false },
    ],
    note: 'A pending return value from try is saved on the stack while finally executes.',
  },
  caught: {
    label: 'Caught exception',
    outcome: 'Normal resume after catch/finally',
    steps: [
      { phase: 'try', action: 'Throws IOException; remaining try lines skipped', active: true },
      { phase: 'catch', action: 'First matching catch block executes (IOException)', active: true },
      { phase: 'finally', action: 'Runs cleanup even after catch handles (or rethrows!)', active: true },
      { phase: 'after try', action: 'Executes normally unless catch returned or rethrew', active: true },
    ],
    note: 'Only ONE catch clause executes per throw — put the most specific subclass first.',
  },
  uncaught: {
    label: 'Uncaught exception',
    outcome: 'Propagates up call stack',
    steps: [
      { phase: 'try', action: 'Throws IllegalStateException', active: true },
      { phase: 'catch', action: 'No matching catch block', active: false },
      { phase: 'finally', action: 'Still runs cleanup before frame unwinds!', active: true },
      { phase: 'after try', action: 'Never reached; exception unwinds to caller', active: false },
    ],
    note: 'If finally itself throws a NEW exception, the original IllegalStateException is LOST forever!',
  },
  returnOverride: {
    label: 'return in finally!',
    outcome: 'Returns 99 (swallows 42 AND exceptions!)',
    steps: [
      { phase: 'try', action: 'Throws RuntimeException (or computes return 42)', active: true },
      { phase: 'catch', action: 'Skipped (no matching catch)', active: false },
      { phase: 'finally', action: 'Executes "return 99;" — discards pending throw/return!', active: true },
      { phase: 'after try', action: 'Never reached; caller receives 99 silently!', active: false },
    ],
    note: 'Anti-pattern! Never put return, break, continue, or throw inside a finally block.',
  },
};

function TryCatchFinallyFlowDiagram() {
  const [selected, setSelected] = useState<TryScenarioId>('normal');
  const sc = TRY_SCENARIOS[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Trace scenario:</span>
        {(Object.keys(TRY_SCENARIOS) as TryScenarioId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {TRY_SCENARIOS[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="border divide-y overflow-hidden animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-input)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {sc.steps.map((step, i) => (
          <div
            key={step.phase}
            className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-[12px]"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: step.active ? 'var(--accent-soft)' : 'transparent',
              opacity: step.active ? 1 : 0.55,
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent)] shrink-0">
                {i + 1}. {step.phase}
              </span>
              <span className="text-[var(--text-primary)]">{step.action}</span>
            </div>
            <span className="font-mono-tabular text-[10.5px] shrink-0 text-[var(--text-muted)]">
              {step.active ? '✓ runs' : 'skipped'}
            </span>
          </div>
        ))}
      </div>

      <div
        className="px-3.5 py-2.5 border text-[12px] flex flex-wrap items-center justify-between gap-2"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        <span className="font-mono-tabular">
          Outcome: <strong style={{ color: 'var(--code-string)' }}>{sc.outcome}</strong>
        </span>
        <span className="text-[var(--text-secondary)]">{sc.note}</span>
      </div>
    </div>
  );
}

/* 26. try-with-resources Reverse Close & Suppressed Exceptions (Interactive) */
type TwrMode = 'clean' | 'bodyOnly' | 'bothClose' | 'r2CtorFails' | 'allThrow';

const TWR_MODES: Record<
  TwrMode,
  {
    label: string;
    primary: string;
    suppressed: string;
    events: string[];
  }
> = {
  clean: {
    label: 'No errors',
    primary: 'None (normal completion)',
    suppressed: '[] (empty)',
    events: [
      '1. Open r1 (Connection)',
      '2. Open r2 (PreparedStatement)',
      '3. Run try body',
      '4. Close r2 (reverse order!)',
      '5. Close r1',
    ],
  },
  bodyOnly: {
    label: 'Body throws',
    primary: 'SQLException("query failed")',
    suppressed: '[] (both closes succeeded)',
    events: [
      '1. Open r1 -> Open r2',
      '2. Body throws SQLException("query failed")',
      '3. Close r2 (OK)',
      '4. Close r1 (OK)',
      '5. Re-throw primary SQLException',
    ],
  },
  bothClose: {
    label: 'Both close() throw',
    primary: 'IOException("r2 close")',
    suppressed: '[IOException("r1 close")]',
    events: [
      '1. Open r1 -> Open r2',
      '2. Body finishes normally',
      '3. r2.close() throws (becomes PRIMARY!)',
      '4. r1.close() STILL runs & throws -> addSuppressed()',
      '5. Throw r2.close IOException with 1 suppressed',
    ],
  },
  r2CtorFails: {
    label: 'r2 ctor throws',
    primary: 'IOException("r2 init failed")',
    suppressed: '[IOException("r1 close")] (if r1.close throws)',
    events: [
      '1. Open r1 (OK)',
      '2. r2 constructor throws (r2 never opened!)',
      '3. try body is skipped; r2.close() is NOT called',
      '4. r1.close() STILL runs automatically',
      '5. Throw r2 init error (any r1 close error suppressed)',
    ],
  },
  allThrow: {
    label: 'Body + both close() throw',
    primary: 'BodyException("root cause")',
    suppressed: '[r2.close IOException, r1.close IOException]',
    events: [
      '1. Open r1 -> Open r2',
      '2. Body throws BodyException (PRIMARY!)',
      '3. r2.close() throws -> addSuppressed() #1',
      '4. r1.close() throws -> addSuppressed() #2',
      '5. Throw BodyException with getSuppressed().length == 2',
    ],
  },
};

function TwrSuppressedFlowDiagram() {
  const [mode, setMode] = useState<TwrMode>('allThrow');
  const m = TWR_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Failure mode:</span>
        {(Object.keys(TWR_MODES) as TwrMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {TWR_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div key={mode} className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-answer-in">
        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">
            try (var r1 = ...; var r2 = ...) lifecycle
          </div>
          {m.events.map((ev) => (
            <div key={ev} className="font-mono-tabular text-[12px] text-[var(--text-primary)]">
              {ev}
            </div>
          ))}
        </div>

        <div
          className="p-3.5 border space-y-2.5"
          style={{
            backgroundColor: mode === 'allThrow' ? 'var(--accent-soft)' : 'var(--bg-code)',
            borderColor: mode === 'allThrow' ? 'var(--accent)' : 'var(--border-strong)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div>
            <div className="text-[10.5px] text-[var(--text-muted)]">Primary thrown exception</div>
            <div className="font-mono-tabular text-[12.5px] font-semibold" style={{ color: 'var(--code-keyword)' }}>
              {m.primary}
            </div>
          </div>
          <div>
            <div className="text-[10.5px] text-[var(--text-muted)]">primary.getSuppressed()</div>
            <div className="font-mono-tabular text-[12px] font-semibold" style={{ color: 'var(--code-string)' }}>
              {m.suppressed}
            </div>
          </div>
          <p className="text-[11.5px] text-[var(--text-secondary)] leading-relaxed">
            Unlike manual finally cleanup (which overwrites the root cause!), try-with-resources preserves the primary exception (body, init, or first close) and attaches subsequent close failures as suppressed in reverse-close order.
          </p>
        </div>
      </div>
    </div>
  );
}

/* 27. Structured Logging & MDC Pipeline (Interactive) */
function LoggingMdcPipelineDiagram() {
  const [scrubPii, setScrubPii] = useState(true);
  const [cleared, setCleared] = useState(true);

  const safe = scrubPii && cleared;
  const jsonLine = JSON.stringify(
    {
      ts: '2026-12-26T02:20:01.142Z',
      level: 'ERROR',
      logger: 'com.acme.billing.ChargeService',
      traceId: cleared ? '4bf92f3577b34da6' : 'LEAKED_OLD_TRACE_99',
      requestId: cleared ? 'req-84c2' : 'LEAKED_REQ_12',
      userId: cleared ? 'u_1042' : 'LEAKED_USER_77',
      msg: 'Card charge declined',
      card: scrubPii ? '****-4242' : '4111-1111-1111-4242',
      token: scrubPii ? '[REDACTED]' : 'tok_live_secret_xyz',
      durationMs: 184,
    },
    null,
    2
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={scrubPii}
          onClick={() => setScrubPii((s) => !s)}
          className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
            scrubPii ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          PII scrubbing: {scrubPii ? 'ON' : 'OFF (unsafe!)'}
        </button>
        <button
          type="button"
          aria-pressed={cleared}
          onClick={() => setCleared((c) => !c)}
          className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
            cleared ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          MDC cleanup (putCloseable / remove): {cleared ? 'YES' : 'NO (leak!)'}
        </button>
        <span
          className="ml-auto font-mono-tabular text-[11px] font-semibold px-2 py-0.5 border"
          style={{
            backgroundColor: safe ? 'var(--accent-soft)' : 'var(--bg-code)',
            borderColor: safe ? 'var(--accent)' : 'var(--code-keyword)',
            color: safe ? 'var(--accent)' : 'var(--code-keyword)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          {safe ? 'SAFE' : 'WARNING: UNSAFE LOG'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-3 items-start">
        <div className="space-y-2">
          {[
            { step: '1. App code', val: 'SLF4J 2.x (log.atError().addKeyValue(...).log(...))' },
            { step: '2. MDC context', val: cleared ? 'Save prev -> try -> restore/remove key' : 'Forgot cleanup on pooled worker thread!' },
            { step: '3. Backend', val: 'Logback / Log4j2 JSON encoder' },
            { step: '4. Sink', val: 'stdout -> Loki / ELK / OpenTelemetry' },
          ].map((node) => (
            <div
              key={node.step}
              className="px-3 py-2 border text-[12px]"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
                borderRadius: 'var(--radius-control)',
              }}
            >
              <span className="font-mono-tabular text-[11px] font-semibold text-[var(--accent)] block">
                {node.step}
              </span>
              <span className="text-[var(--text-primary)]">{node.val}</span>
            </div>
          ))}
        </div>

        <pre
          className="p-3.5 border font-mono-tabular text-[11.5px] leading-relaxed overflow-x-auto"
          style={{
            backgroundColor: scrubPii && cleared ? 'var(--accent-soft)' : 'var(--bg-code)',
            borderColor: scrubPii && cleared ? 'var(--accent)' : 'var(--border-strong)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          {jsonLine}
        </pre>
      </div>
    </div>
  );
}

/* 28. Generics Variance & Subtyping Matrix (Interactive) */
type VarianceId = 'array' | 'invariant' | 'extends' | 'super' | 'unbounded';

const VARIANCE_MODES: Record<
  VarianceId,
  {
    label: string;
    example: string;
    subtyping: string;
    canRead: string;
    canWrite: string;
    safety: string;
  }
> = {
  array: {
    label: 'T[] (Covariant)',
    example: 'Number[] n = new Integer[3];',
    subtyping: 'Integer[] IS-A Number[] (covariant)',
    canRead: 'Number (runtime-checked)',
    canWrite: 'Integer succeeds; Double (any non-Integer) throws ArrayStoreException!',
    safety: 'Runtime check only (legacy Java 1.0 compromise)',
  },
  invariant: {
    label: 'List<T> (Invariant)',
    example: 'List<Number> n = new ArrayList<Integer>(); // COMPILE ERROR',
    subtyping: 'List<Integer> is NOT a List<Number>',
    canRead: 'T',
    canWrite: 'T (and subtypes of T)',
    safety: 'Full compile-time type safety (read + write)',
  },
  extends: {
    label: 'List<? extends T>',
    example: 'List<? extends Number> src = List.of(1, 2, 3);',
    subtyping: 'List<Integer> IS-A List<? extends Number> (covariant)',
    canRead: 'Number (guaranteed upper bound)',
    canWrite: 'ONLY literal null! (cannot add Integer or Double)',
    safety: 'Producer-safe (read-only view)',
  },
  super: {
    label: 'List<? super T>',
    example: 'List<? super Integer> dst = new ArrayList<Number>();',
    subtyping: 'List<Number> IS-A List<? super Integer> (contravariant)',
    canRead: 'ONLY Object (exact supertype unknown)',
    canWrite: 'Integer (or for non-final T, T and its subtypes) + null',
    safety: 'Consumer-safe (write-friendly sink)',
  },
  unbounded: {
    label: 'List<?>',
    example: 'void printSize(List<?> list)',
    subtyping: 'List<Anything> IS-A List<?>',
    canRead: 'ONLY Object',
    canWrite: 'ONLY literal null! (cannot add Object)',
    safety: 'Structure-only operations (size, clear, isEmpty)',
  },
};

function GenericsVarianceMatrixDiagram() {
  const [selected, setSelected] = useState<VarianceId>('extends');
  const v = VARIANCE_MODES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Variance mode:</span>
        {(Object.keys(VARIANCE_MODES) as VarianceId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {VARIANCE_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2.5 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <pre
          className="px-3 py-2 border font-mono-tabular text-[12px] overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--accent)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          {v.example}
        </pre>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px]">
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Subtyping rule</span>
            <span className="text-[var(--text-primary)] font-medium">{v.subtyping}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Safety guarantee</span>
            <span className="text-[var(--text-secondary)]">{v.safety}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Safe to READ as</span>
            <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-string)' }}>
              {v.canRead}
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Safe to WRITE</span>
            <span className="font-mono-tabular font-semibold" style={{ color: 'var(--code-keyword)' }}>
              {v.canWrite}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 29. PECS Signature Decision Flow (Interactive) */
type PecsId = 'producer' | 'consumer' | 'both' | 'neither';

const PECS_MODES: Record<
  PecsId,
  {
    label: string;
    wildcard: string;
    role: string;
    example: string;
    why: string;
  }
> = {
  producer: {
    label: 'Read items OUT (Producer)',
    wildcard: 'List<? extends T>',
    role: 'Producer Extends',
    example: 'double sum(List<? extends Number> nums)',
    why: 'Callers can pass List<Integer>, List<Double>, or List<Number> — you only read Number values out.',
  },
  consumer: {
    label: 'Write items IN (Consumer)',
    wildcard: 'List<? super T>',
    role: 'Consumer Super',
    example: 'void addAllInts(List<? super Integer> dst)',
    why: 'Callers can pass List<Integer>, List<Number>, or List<Object> — every one can safely accept an Integer.',
  },
  both: {
    label: 'Read AND write exact T',
    wildcard: 'List<T>',
    role: 'Invariant (Exact type)',
    example: '<T> void replaceAll(List<T> list, T oldVal, T newVal)',
    why: 'When a parameter both produces and consumes values, do NOT use a wildcard — use an exact type parameter T.',
  },
  neither: {
    label: 'Only Object / structural ops',
    wildcard: 'List<?>',
    role: 'Unbounded wildcard',
    example: 'int countNonNull(Collection<?> c)',
    why: 'No dependency on element type at all (size, isEmpty, clear, contains). Note: avoid returning wildcards from public APIs!',
  },
};

function PecsFlowDiagram() {
  const [selected, setSelected] = useState<PecsId>('producer');
  const p = PECS_MODES[selected];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(PECS_MODES) as PecsId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`p-2.5 border text-left text-[11.5px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {PECS_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: 'var(--accent-soft)',
          borderColor: 'var(--accent)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong className="font-mono-tabular text-[14px]" style={{ color: 'var(--accent)' }}>
            {p.wildcard}
          </strong>
          <span className="font-mono-tabular text-[11px] font-semibold text-[var(--text-primary)]">
            {p.role}
          </span>
        </div>
        <pre
          className="px-3 py-2 border font-mono-tabular text-[12px] overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          {p.example}
        </pre>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{p.why}</p>
      </div>
    </div>
  );
}

/* 30. Type Erasure & Bridge Methods Explorer (Interactive) */
type ErasureId = 'unbounded' | 'bounded' | 'bridge';

const ERASURE_MODES: Record<
  ErasureId,
  {
    label: string;
    source: string;
    erased: string;
    note: string;
  }
> = {
  unbounded: {
    label: 'Unbounded <T>',
    source: 'class Box<T> {\n  T value;\n  T get() { return value; }\n}\nString s = box.get();',
    erased: 'class Box {\n  Object value;\n  Object get() { return value; }\n}\nString s = (String) box.get(); // synthetic cast!',
    note: 'Unbounded type parameters erase to Object; javac inserts a synthetic checkcast bytecode instruction at caller read sites.',
  },
  bounded: {
    label: 'Bounded <T extends Number>',
    source: 'class Metric<T extends Number> {\n  T reading;\n  T get() { return reading; }\n}',
    erased: 'class Metric {\n  Number reading;\n  Number get() { return reading; }\n}',
    note: 'Bounded type parameters erase to their FIRST (leftmost) bound — e.g. <T extends Number & Comparable<T>> erases to Number.',
  },
  bridge: {
    label: 'Bridge method',
    source: 'class IntBox extends Box<Integer> {\n  @Override Integer get() { return 42; }\n}',
    erased: 'class IntBox extends Box {\n  Integer get() { return 42; }\n  // Compiler-generated synthetic bridge (valid in JVM bytecode):\n  Object get() { return this.get(); }\n}',
    note: 'Without the synthetic bridge method, IntBox.get() wouldn’t match erased Box.get() returning Object. Note: differing only by return type is valid in JVM bytecode, not Java source — and parameter bridges (like compareTo(Object)) insert the (T) cast!',
  },
};

function TypeErasurePipelineDiagram() {
  const [selected, setSelected] = useState<ErasureId>('bridge');
  const e = ERASURE_MODES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Inspect erasure:</span>
        {(Object.keys(ERASURE_MODES) as ErasureId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {ERASURE_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div key={selected} className="grid grid-cols-1 md:grid-cols-2 gap-3 animate-answer-in">
        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--bg-input)',
            borderColor: 'var(--border-subtle)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">Compile-time Java source</div>
          <pre className="font-mono-tabular text-[11.5px] leading-relaxed overflow-x-auto whitespace-pre text-[var(--text-primary)]">
            {e.source}
          </pre>
        </div>

        <div
          className="p-3.5 border space-y-1.5"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-card)',
          }}
        >
          <div className="text-[11px] font-semibold text-[var(--text-primary)]">After erasure (bytecode view)</div>
          <pre className="font-mono-tabular text-[11.5px] leading-relaxed overflow-x-auto whitespace-pre text-[var(--text-primary)]">
            {e.erased}
          </pre>
        </div>
      </div>

      <div
        className="px-3.5 py-2.5 border text-[12px] text-[var(--text-secondary)]"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-control)',
        }}
      >
        {e.note}
      </div>
    </div>
  );
}

/* 31. Heap Pollution & @SafeVarargs Trace (Interactive) */
function HeapPollutionFlowDiagram() {
  const [checked, setChecked] = useState(false);

  const steps = checked
    ? [
        '1. List<String> raw = Collections.checkedList(new ArrayList<>(), String.class);',
        '2. Pass raw to unsafe legacy method holding List (raw type)',
        '3. Legacy code calls list.add(42) -> checkedList checks String.class.isInstance(42)!',
        '4. Fails IMMEDIATELY with ClassCastException right at the polluting write site!',
      ]
    : [
        '1. void bad(List<String>... lists) compiles to bad(List[] lists)',
        '2. Object[] arr = lists; // LEGAL because arrays are covariant!',
        '3. arr[0] = List.of(42); // Stores List<Integer> inside List<String>[] (POLLUTION!)',
        '4. String s = lists[0].get(0); // Delayed ClassCastException with NO visible cast!',
      ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={!checked}
          onClick={() => setChecked(false)}
          className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
            !checked ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Unchecked varargs pollution
        </button>
        <button
          type="button"
          aria-pressed={checked}
          onClick={() => setChecked(true)}
          className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
            checked ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Fail-fast with Collections.checkedList
        </button>
      </div>

      <div
        key={String(checked)}
        className="border divide-y overflow-hidden animate-answer-in"
        style={{
          backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: checked ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {steps.map((s) => (
          <div
            key={s}
            className="px-3.5 py-2.5 font-mono-tabular text-[12px] text-[var(--text-primary)]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 32. Collections vs Map Hierarchy Explorer (Interactive) */
type ColNodeId = 'list' | 'set' | 'queue' | 'sequenced' | 'map';

const COL_NODES: Record<
  ColNodeId,
  {
    title: string;
    parent: string;
    impls: string;
    traits: string;
    pick: string;
  }
> = {
  list: {
    title: 'List<E>',
    parent: 'extends SequencedCollection<E> (Java 21+) → Collection<E> → Iterable<E>',
    impls: 'ArrayList, LinkedList, CopyOnWriteArrayList, List.of()',
    traits: 'Ordered by index, duplicates allowed, nulls allowed (except List.of() / List.copyOf()).',
    pick: 'Default to ArrayList. Use CopyOnWriteArrayList only for tiny read-heavy listener lists.',
  },
  set: {
    title: 'Set<E> / NavigableSet<E>',
    parent: 'extends Collection<E> (LinkedHashSet implements SequencedSet; SortedSet extends it in Java 21+)',
    impls: 'HashSet, LinkedHashSet, TreeSet, EnumSet, Set.of()',
    traits: 'No duplicates (by equals/hashCode or Comparator == 0). TreeSet rejects null (natural order).',
    pick: 'Default to HashSet; LinkedHashSet for insertion order; EnumSet for enums; TreeSet for sorted ranges.',
  },
  queue: {
    title: 'Queue<E> / Deque<E>',
    parent: 'extends Collection<E> (Deque extends SequencedCollection in Java 21+)',
    impls: 'ArrayDeque, PriorityQueue, ArrayBlockingQueue, LinkedBlockingQueue',
    traits: 'FIFO/LIFO/priority processing. ArrayDeque forbids null (uses null as poll/peek sentinel!).',
    pick: 'Use ArrayDeque for BOTH stacks and queues (replaces legacy Stack & LinkedList).',
  },
  sequenced: {
    title: 'SequencedCollection / SequencedSet / SequencedMap (Java 21+)',
    parent: 'JEP 431 — unified first/last & reversed() views',
    impls: 'List, Deque, LinkedHashSet, TreeSet, LinkedHashMap, TreeMap',
    traits: 'SequencedCollection/Set: getFirst/getLast/addFirst/addLast/removeFirst/removeLast/reversed(). SequencedMap: firstEntry/lastEntry/putFirst/putLast/pollFirstEntry/pollLastEntry/reversed().',
    pick: 'Replaces clunky list.get(list.size() - 1) and manual reverse iterators.',
  },
  map: {
    title: 'Map<K, V> (separate root!)',
    parent: 'Does NOT extend Collection or Iterable!',
    impls: 'HashMap, LinkedHashMap, TreeMap, EnumMap, ConcurrentHashMap, WeakHashMap, IdentityHashMap',
    traits: 'Key → Value pairs; unique keys. Iterate via entrySet(), keySet(), or values().',
    pick: 'Default to HashMap; LinkedHashMap for order/LRU; EnumMap for enum keys; ConcurrentHashMap for concurrency.',
  },
};

function CollectionsHierarchyMapDiagram() {
  const [selected, setSelected] = useState<ColNodeId>('list');
  const n = COL_NODES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(COL_NODES) as ColNodeId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {id === 'list' ? 'List' : id === 'set' ? 'Set' : id === 'queue' ? 'Queue/Deque' : id === 'sequenced' ? 'Sequenced (21+)' : 'Map'}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: 'var(--bg-code)',
          borderColor: 'var(--border-subtle)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[13.5px] font-semibold" style={{ color: 'var(--accent)' }}>
          {n.title}
        </div>
        <div className="text-[11.5px] font-mono-tabular text-[var(--text-muted)]">{n.parent}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[12px] pt-1">
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Key implementations</span>
            <span className="font-mono-tabular text-[var(--text-primary)]">{n.impls}</span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block text-[10.5px]">Semantics</span>
            <span className="text-[var(--text-secondary)]">{n.traits}</span>
          </div>
        </div>
        <div
          className="px-3 py-2 border text-[12px] text-[var(--text-primary)]"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent)',
            borderRadius: 'var(--radius-control)',
          }}
        >
          <strong>Default choice:</strong> {n.pick}
        </div>
      </div>
    </div>
  );
}

/* 33. ArrayList vs LinkedList Memory & Locality (Interactive) */
function ArrayListVsLinkedListDiagram() {
  const [impl, setImpl] = useState<'array' | 'linked'>('array');
  const isArr = impl === 'array';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isArr}
          onClick={() => setImpl('array')}
          className={`px-3 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
            isArr ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          ArrayList (contiguous Object[])
        </button>
        <button
          type="button"
          aria-pressed={!isArr}
          onClick={() => setImpl('linked')}
          className={`px-3 py-1.5 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
            !isArr ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          LinkedList (doubly-linked Nodes)
        </button>
      </div>

      <div
        key={impl}
        className="p-4 border space-y-3 animate-answer-in"
        style={{
          backgroundColor: isArr ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: isArr ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {isArr ? (
          <div className="flex flex-wrap gap-1.5 font-mono-tabular text-[12px]">
            {['[0] refA', '[1] refB', '[2] refC', '[3] refD', '[4] null', '[5] null'].map((slot) => (
              <div
                key={slot}
                className="px-2.5 py-2 border font-semibold"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: slot.includes('null') ? 'var(--text-muted)' : 'var(--text-primary)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {slot}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[11.5px]">
            {['Node(A) [24B]', 'Node(B) [24B]', 'Node(C) [24B]', 'Node(D) [24B]'].map((node, i) => (
              <div key={node} className="flex items-center gap-1.5">
                <div
                  className="px-2.5 py-2 border"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    borderRadius: 'var(--radius-control)',
                  }}
                >
                  <div className="font-semibold text-[var(--text-primary)]">{node}</div>
                  <div className="text-[10px] text-[var(--text-muted)]">prev | item | next</div>
                </div>
                {i < 3 && <span className="text-[var(--accent)]">⇄</span>}
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11.5px] font-mono-tabular">
          <div className="p-2 border" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}>
            <div className="text-[10px] text-[var(--text-muted)]">get(i)</div>
            <div className="font-semibold" style={{ color: isArr ? 'var(--code-string)' : 'var(--code-keyword)' }}>{isArr ? 'O(1)' : 'O(n)'}</div>
          </div>
          <div className="p-2 border" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}>
            <div className="text-[10px] text-[var(--text-muted)]">Overhead / elem</div>
            <div className="font-semibold text-[var(--text-primary)]">{isArr ? '4 B (CompressedOops)' : '24 B total (12B+3×4B)'}</div>
          </div>
          <div className="p-2 border" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}>
            <div className="text-[10px] text-[var(--text-muted)]">CPU cache locality</div>
            <div className="font-semibold" style={{ color: isArr ? 'var(--code-string)' : 'var(--code-keyword)' }}>{isArr ? 'Excellent (prefetch)' : 'Poor (pointer chase)'}</div>
          </div>
          <div className="p-2 border" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}>
            <div className="text-[10px] text-[var(--text-muted)]">add(0, x)</div>
            <div className="font-semibold text-[var(--text-primary)]">{isArr ? 'O(n) arraycopy' : 'O(1) relink'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* 34. HashMap Bucket & Treeification (Interactive) */
type BucketMode = 'list' | 'resizeNotTree' | 'tree' | 'untree';

const BUCKET_MODES: Record<BucketMode, { label: string; struct: string; lookup: string; detail: string; badge: string }> = {
  list: {
    label: 'Normal bin (< 8 nodes)',
    struct: 'Singly-linked Node<K, V> chain (e.g., 1–7 entries)',
    lookup: 'O(1) average (short chain)',
    badge: 'Linked List',
    detail: 'Most buckets hold 0 or 1 nodes under a good hashCode(). Linked list overhead is smaller than a tree node for tiny bins.',
  },
  resizeNotTree: {
    label: '8 nodes, table < 64',
    struct: 'DOES NOT treeify yet — doubles table capacity instead!',
    lookup: 'Spread across more buckets',
    badge: 'MIN_TREEIFY_CAPACITY = 64',
    detail: 'If table.length < 64 when a bin hits 8 nodes, HashMap calls resize() first instead of building a Red-Black Tree.',
  },
  tree: {
    label: '≥ 8 nodes, table ≥ 64',
    struct: 'Red-Black Tree (TreeNode<K, V>)',
    lookup: 'O(log n) worst case',
    badge: 'TREEIFY_THRESHOLD = 8',
    detail: 'Protects against hash-collision DoS attacks! Nodes are ordered by hash, then Comparable (if K implements it), else System.identityHashCode tie-breaker.',
  },
  untree: {
    label: 'Shrinks to ≤ 6 nodes',
    struct: 'Converts back to singly-linked Node chain',
    lookup: 'O(1) average',
    badge: 'UNTREEIFY_THRESHOLD = 6',
    detail: 'Hysteresis gap (8 vs 6) prevents thrashing back and forth between tree and list on repeated insert/remove at the boundary.',
  },
};

function HashMapBucketTreeDiagram() {
  const [mode, setMode] = useState<BucketMode>('tree');
  const b = BUCKET_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(BUCKET_MODES) as BucketMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {BUCKET_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: mode === 'tree' ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: mode === 'tree' ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono-tabular text-[12.5px] font-semibold text-[var(--text-primary)]">{b.struct}</span>
          <span className="font-mono-tabular text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>{b.badge}</span>
        </div>
        <div className="text-[12px] font-mono-tabular" style={{ color: 'var(--code-string)' }}>
          Lookup complexity: {b.lookup}
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{b.detail}</p>
      </div>
    </div>
  );
}

/* 35. ArrayDeque Circular Buffer (Interactive) */
function ArrayDequeCircularDiagram() {
  const CAP = 8;
  const [buf, setBuf] = useState<(string | null)[]>(['A', 'B', null, null, null, null, null, null]);
  const [head, setHead] = useState(0);
  const [tail, setTail] = useState(2);
  const [seq, setSeq] = useState(0);
  const isFull = ((tail + 1) & (CAP - 1)) === head;

  const nextLabel = () => String.fromCharCode(67 + (seq % 20));
  const addLast = () => {
    const nb = [...buf];
    const nt = (tail + 1) & (CAP - 1);
    if (nt === head) return;
    nb[tail] = nextLabel();
    setBuf(nb);
    setTail(nt);
    setSeq((s) => s + 1);
  };
  const addFirst = () => {
    const nb = [...buf];
    const nh = (head - 1) & (CAP - 1);
    if (nh === tail) return;
    nb[nh] = nextLabel();
    setBuf(nb);
    setHead(nh);
    setSeq((s) => s + 1);
  };
  const pollFirst = () => {
    if (head === tail) return;
    const nb = [...buf];
    nb[head] = null;
    setBuf(nb);
    setHead((head + 1) & (CAP - 1));
  };
  const reset = () => {
    setBuf(['A', 'B', null, null, null, null, null, null]);
    setHead(0);
    setTail(2);
    setSeq(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={addFirst} className="px-2.5 py-1.5 text-[12px] font-mono-tabular theme-btn-secondary cursor-pointer">
          addFirst()
        </button>
        <button type="button" onClick={addLast} className="px-2.5 py-1.5 text-[12px] font-mono-tabular theme-btn-secondary cursor-pointer">
          addLast()
        </button>
        <button type="button" onClick={pollFirst} className="px-2.5 py-1.5 text-[12px] font-mono-tabular theme-btn-secondary cursor-pointer">
          pollFirst()
        </button>
        <button type="button" onClick={reset} className="px-2.5 py-1.5 text-[12px] font-medium theme-btn-primary cursor-pointer ml-auto inline-flex items-center gap-1">
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 font-mono-tabular text-[12px]">
        {buf.map((val, idx) => {
          const isH = idx === head;
          const isT = idx === tail;
          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className="w-full h-11 border flex items-center justify-center font-semibold"
                style={{
                  backgroundColor: val ? 'var(--accent-soft)' : 'var(--bg-input)',
                  borderColor: isH || isT ? 'var(--accent)' : 'var(--border-subtle)',
                  color: val ? 'var(--text-primary)' : 'var(--text-muted)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {val ?? '·'}
              </div>
              <span className="text-[10px] text-[var(--text-muted)]">
                [{idx}]{isH ? ' H' : ''}{isT ? ' T' : ''}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className="px-3.5 py-2 border font-mono-tabular text-[11.5px] text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}
      >
        <span>head (H) = <strong>{head}</strong></span>
        <span>tail (T) = <strong>{tail}</strong></span>
        <span>wrap (pow-of-2, Java 6–8): <code>(idx ± 1) &amp; (cap - 1)</code> · Java 9+ uses inc/dec</span>
        {isFull && <span style={{ color: 'var(--code-keyword)' }}><strong>Full (7/8) — would resize!</strong></span>}
      </div>
    </div>
  );
}

/* 36. Stream Pipeline Laziness & Loop Fusion (Interactive) */
function StreamPipelineFusionDiagram() {
  const [mode, setMode] = useState<'vertical' | 'horizontal'>('vertical');
  const isVert = mode === 'vertical';

  const verticalEvents = [
    '1. "a" → filter(len >= 2) → DROPPED (map never runs!)',
    '2. "bb" → filter(len >= 2) → PASS → map(toUpperCase) → "BB" → findFirst() MATCH!',
    '3. Pipeline SHORT-CIRCUITS — "ccc" and "dd" are NEVER touched!',
  ];
  const horizontalEvents = [
    '1. Pass 1 (eager): filter ALL 4 items → ["bb", "ccc", "dd"] (temp list allocated)',
    '2. Pass 2 (eager): map ALL 3 items → ["BB", "CCC", "DD"] (another temp list)',
    '3. Pass 3: take index 0 → "BB" (wasted work on "ccc" and "dd"!)',
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono-tabular text-[11.5px] text-[var(--text-muted)] w-full">
          Stream.of(&quot;a&quot;, &quot;bb&quot;, &quot;ccc&quot;, &quot;dd&quot;).filter(s -&gt; s.length() &gt;= 2).map(String::toUpperCase).findFirst()
        </span>
        <button
          type="button"
          aria-pressed={isVert}
          onClick={() => setMode('vertical')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            isVert ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Stream lazy loop fusion (actual)
        </button>
        <button
          type="button"
          aria-pressed={!isVert}
          onClick={() => setMode('horizontal')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            !isVert ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Naive eager passes (common misconception)
        </button>
      </div>

      <div
        key={mode}
        className="border divide-y overflow-hidden animate-answer-in"
        style={{
          backgroundColor: isVert ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: isVert ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {(isVert ? verticalEvents : horizontalEvents).map((line) => (
          <div
            key={line}
            className="px-3.5 py-2.5 font-mono-tabular text-[12px] text-[var(--text-primary)]"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 37. Collectors Decision Map (Interactive) */
type CollectorId = 'toList' | 'toMap' | 'groupingBy' | 'partitioningBy' | 'joining' | 'teeing';

const COLLECTOR_MODES: Record<
  CollectorId,
  { label: string; returnType: string; code: string; gotcha: string }
> = {
  toList: {
    label: 'toList()',
    returnType: 'List<T>',
    code: 'stream.toList() // Java 16+ (unmodifiable, allows null!)',
    gotcha: 'Collectors.toList() makes no mutability guarantee; Collectors.toUnmodifiableList() (Java 10+) rejects nulls; Stream.toList() (Java 16+) is unmodifiable AND allows nulls.',
  },
  toMap: {
    label: 'toMap()',
    returnType: 'Map<K, V>',
    code: 'Collectors.toMap(User::id, User::name, (a, b) -> b, LinkedHashMap::new)',
    gotcha: '2-arg toMap throws IllegalStateException on duplicate keys AND NullPointerException on null values!',
  },
  groupingBy: {
    label: 'groupingBy()',
    returnType: 'Map<K, List<T>> (or downstream)',
    code: 'Collectors.groupingBy(User::dept, Collectors.counting())',
    gotcha: 'Rejects null keys (throws NPE). Pair with mapping(), filtering() (Java 9+), flatMapping() (Java 9+), or counting().',
  },
  partitioningBy: {
    label: 'partitioningBy()',
    returnType: 'Map<Boolean, List<T>>',
    code: 'Collectors.partitioningBy(User::active)',
    gotcha: 'Always contains BOTH true and false keys (even when one bucket is empty!).',
  },
  joining: {
    label: 'joining()',
    returnType: 'String',
    code: 'Collectors.joining(", ", "[", "]")',
    gotcha: 'Only accepts CharSequence streams — map objects with Object::toString first.',
  },
  teeing: {
    label: 'teeing() (12+)',
    returnType: 'R (merged)',
    code: 'Collectors.teeing(Collectors.summingInt(x -> x), Collectors.counting(), (s, c) -> c == 0 ? 0.0 : (double) s / c)',
    gotcha: 'Feeds every element into TWO downstream collectors in a SINGLE stream pass, then merges both results!',
  },
};

function CollectorsDecisionMapDiagram() {
  const [selected, setSelected] = useState<CollectorId>('toMap');
  const c = COLLECTOR_MODES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(COLLECTOR_MODES) as CollectorId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {COLLECTOR_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          Returns: <strong>{c.returnType}</strong>
        </div>
        <pre
          className="px-3 py-2 border font-mono-tabular text-[12px] overflow-x-auto"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}
        >
          {c.code}
        </pre>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{c.gotcha}</p>
      </div>
    </div>
  );
}

/* 38. Stream Gatherers Windows & Scan Visualizer (Java 24+, Interactive) */
type GathererMode = 'fixed' | 'sliding' | 'scan';

const GATHERER_MODES: Record<GathererMode, { label: string; op: string; output: string[]; note: string }> = {
  fixed: {
    label: 'windowFixed(3)',
    op: 'Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowFixed(3))',
    output: ['[1, 2, 3]', '[4, 5]'],
    note: 'Non-overlapping batches (final batch may be smaller than 3; windowFixed(2) yields [1,2], [3,4], [5]). Also see Gatherers.fold() & mapConcurrent().',
  },
  sliding: {
    label: 'windowSliding(3)',
    op: 'Stream.of(1, 2, 3, 4, 5).gather(Gatherers.windowSliding(3))',
    output: ['[1, 2, 3]', '[2, 3, 4]', '[3, 4, 5]'],
    note: 'Overlapping rolling windows advancing by 1 element. Ideal for moving averages or trend detection!',
  },
  scan: {
    label: 'scan() prefix sum',
    op: 'Stream.of(1, 2, 3, 4, 5).gather(Gatherers.scan(() -> 0, Integer::sum))',
    output: ['1', '3', '6', '10', '15'],
    note: 'Emits every intermediate running result (unlike terminal reduce(), which emits only the final 15).',
  },
};

function GathererWindowsDiagram() {
  const [mode, setMode] = useState<GathererMode>('sliding');
  const g = GATHERER_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] text-[var(--text-muted)] mr-1">Input: [1, 2, 3, 4, 5]</span>
        {(Object.keys(GATHERER_MODES) as GathererMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {GATHERER_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div key={mode} className="p-4 border space-y-2.5 animate-answer-in" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', borderRadius: 'var(--radius-card)' }}>
        <pre className="px-3 py-2 border font-mono-tabular text-[11.5px] overflow-x-auto" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}>
          {g.op}
        </pre>
        <div className="flex flex-wrap gap-2 font-mono-tabular text-[12.5px]">
          {g.output.map((chunk) => (
            <span key={chunk} className="px-2.5 py-1 border font-semibold" style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: 'var(--accent)', borderRadius: 'var(--radius-control)' }}>
              {chunk}
            </span>
          ))}
        </div>
        <p className="text-[12px] text-[var(--text-secondary)]">{g.note}</p>
      </div>
    </div>
  );
}

/* 39. Byte vs Character Stream Bridge (Interactive) */
type IoBridgeMode = 'utf8-safe' | 'raw-byte-bug';

function IoStreamBridgeDiagram() {
  const [mode, setMode] = useState<IoBridgeMode>('utf8-safe');
  const isSafe = mode === 'utf8-safe';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isSafe}
          onClick={() => setMode('utf8-safe')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            isSafe ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          InputStreamReader (UTF-8)
        </button>
        <button
          type="button"
          aria-pressed={!isSafe}
          onClick={() => setMode('raw-byte-bug')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            !isSafe ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Naive (char) byte cast (bug!)
        </button>
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2.5 animate-answer-in"
        style={{
          backgroundColor: isSafe ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: isSafe ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[12px] text-[var(--text-secondary)]">
          Source bytes for <strong>&quot;é&quot;</strong> (U+00E9): <code>[0xC3, 0xA9]</code> (2 UTF-8 bytes)
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono-tabular text-[12px]">
          <span
            className="px-2.5 py-1 border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}
          >
            FileInputStream (raw bytes)
          </span>
          <span style={{ color: 'var(--accent)' }}>→</span>
          <span
            className="px-2.5 py-1 border font-semibold"
            style={{ backgroundColor: 'var(--bg-input)', borderColor: 'var(--border-strong)', color: isSafe ? 'var(--accent)' : 'var(--code-keyword)', borderRadius: 'var(--radius-control)' }}
          >
            {isSafe ? 'InputStreamReader(in, UTF_8) → BufferedReader' : '(char) b → treats each byte as Latin-1!'}
          </span>
          <span style={{ color: 'var(--accent)' }}>→</span>
          <span
            className="px-2.5 py-1 border font-semibold"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: isSafe ? 'var(--accent)' : 'var(--code-keyword)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}
          >
            {isSafe ? 'Output: "é" (1 char)' : 'Output: "Ã©" (mojibake!)'}
          </span>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          {isSafe
            ? 'Always wrap byte streams with an explicit Charset (StandardCharsets.UTF_8) via InputStreamReader / OutputStreamWriter or BufferedReader — and buffer for syscall efficiency.'
            : 'Casting raw bytes to char breaks every non-ASCII character (accented letters, CJK, emoji) because UTF-8 uses 1–4 bytes per code point.'}
        </p>
      </div>
    </div>
  );
}

/* 40. NIO ByteBuffer State Machine (Interactive) */
interface BufferState {
  id: string;
  label: string;
  pos: number;
  lim: number;
  cap: number;
  cells: string[];
  note: string;
}

const BUFFER_STATES: BufferState[] = [
  {
    id: 'allocate',
    label: 'allocate(6)',
    pos: 0,
    lim: 6,
    cap: 6,
    cells: ['_', '_', '_', '_', '_', '_'],
    note: 'Write mode: position=0, limit=capacity=6. Ready to accept up to 6 bytes.',
  },
  {
    id: 'put',
    label: 'put("ABC")',
    pos: 3,
    lim: 6,
    cap: 6,
    cells: ['A', 'B', 'C', '_', '_', '_'],
    note: '3 bytes written; position advances to 3. Remaining writable space: 6 - 3 = 3.',
  },
  {
    id: 'flip',
    label: 'flip()',
    pos: 0,
    lim: 3,
    cap: 6,
    cells: ['A', 'B', 'C', '·', '·', '·'],
    note: 'Switches to READ mode: limit = old position (3), position = 0. Now reads only A, B, C!',
  },
  {
    id: 'get',
    label: 'get() × 2',
    pos: 2,
    lim: 3,
    cap: 6,
    cells: ['a', 'b', 'C', '·', '·', '·'],
    note: 'Read "A" and "B". One unread byte ("C") remains between position (2) and limit (3).',
  },
  {
    id: 'rewind',
    label: 'rewind()',
    pos: 0,
    lim: 3,
    cap: 6,
    cells: ['A', 'B', 'C', '·', '·', '·'],
    note: 'Resets position=0 while keeping limit=3 — re-reads the exact same window A, B, C.',
  },
  {
    id: 'compact',
    label: 'compact()',
    pos: 1,
    lim: 6,
    cap: 6,
    cells: ['C', 'b', 'C', '_', '_', '_'],
    note: 'Copies unread "C" to index 0, sets position=1, limit=capacity (6). Old backing bytes past position remain until overwritten.',
  },
  {
    id: 'clear',
    label: 'clear()',
    pos: 0,
    lim: 6,
    cap: 6,
    cells: ['C', '_', '_', '_', '_', '_'],
    note: 'Resets position=0, limit=capacity (6) WITHOUT erasing backing bytes — unread data is overwritten later.',
  },
];

function NioByteBufferStatesDiagram() {
  const [idx, setIdx] = useState(0);
  const s = BUFFER_STATES[idx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {BUFFER_STATES.map((st, i) => {
          const active = i === idx;
          return (
            <button
              key={st.id}
              type="button"
              aria-pressed={active}
              onClick={() => setIdx(i)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {st.label}
            </button>
          );
        })}
      </div>

      <div
        key={s.id}
        className="p-4 border space-y-3 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="grid grid-cols-6 gap-1.5 font-mono-tabular text-center text-[13px]">
          {s.cells.map((val, i) => {
            const inActiveWindow = i >= s.pos && i < s.lim;
            const isPos = i === s.pos;
            return (
              <div
                key={i}
                className="py-2 border flex flex-col items-center gap-0.5"
                style={{
                  backgroundColor: inActiveWindow ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: isPos ? 'var(--accent)' : 'var(--border-subtle)',
                  color: inActiveWindow ? 'var(--text-primary)' : 'var(--text-muted)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                <span className="font-bold">{val}</span>
                <span className="text-[10px] text-[var(--text-muted)]">
                  [{i}]{isPos ? ' P' : ''}{i === s.lim - 1 ? ' L' : ''}
                </span>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 font-mono-tabular text-[12px]" style={{ color: 'var(--text-secondary)' }}>
          <span>position = <strong style={{ color: 'var(--accent)' }}>{s.pos}</strong></span>
          <span>limit = <strong>{s.lim}</strong></span>
          <span>capacity = <strong>{s.cap}</strong></span>
          <span>remaining = <strong>{s.lim - s.pos}</strong></span>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{s.note}</p>
      </div>
    </div>
  );
}

/* 41. Serialization & Format Security Map (Interactive) */
type SerMode = 'java-native' | 'records' | 'json-proto';

const SER_MODES: Record<
  SerMode,
  { label: string; risk: string; summary: string; guidance: string }
> = {
  'java-native': {
    label: 'Java Serializable (Legacy)',
    risk: 'High Risk (Gadget Chains)',
    summary: 'Deserialization runs arbitrary readObject() / readResolve() hooks on untrusted class graphs BEFORE type checks.',
    guidance: 'Avoid for untrusted input. If required, enforce a strict allowlist with ObjectInputFilter (Java 9+ / JEP 415 JVM-wide filter factory in Java 17+).',
  },
  records: {
    label: 'Java Records (Java 16+)',
    risk: 'Safer (Constructor-based)',
    summary: 'Records deserialize by invoking their canonical constructor — validating invariants cleanly with no hidden field mutation or readObject() bypass.',
    guidance: 'Still verify class allowlists via ObjectInputFilter when using ObjectInputStream, since stream framing itself can carry arbitrary types.',
  },
  'json-proto': {
    label: 'JSON / Protobuf / XML (StAX)',
    risk: 'Low Risk (Data Only)',
    summary: 'Decodes passive data into explicit target schemas without invoking arbitrary gadget constructors or executing bytecode.',
    guidance: 'Prefer Jackson/Gson (strict DTO binding, disable default typing), Protobuf, or Avro for APIs, caches, and persisted state.',
  },
};

function SerializationDefenseMapDiagram() {
  const [mode, setMode] = useState<SerMode>('json-proto');
  const m = SER_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(SER_MODES) as SerMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {SER_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: mode === 'java-native' ? 'var(--bg-code)' : 'var(--accent-soft)',
          borderColor: mode === 'java-native' ? 'var(--border-strong)' : 'var(--accent)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: mode === 'java-native' ? 'var(--code-keyword)' : 'var(--accent)' }}>
          Risk Profile: <strong>{m.risk}</strong>
        </div>
        <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{m.summary}</p>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{m.guidance}</p>
      </div>
    </div>
  );
}

/* 42. Java 6-State Thread Lifecycle (Interactive) */
type ThreadStateId = 'NEW' | 'RUNNABLE' | 'BLOCKED' | 'WAITING' | 'TIMED_WAITING' | 'TERMINATED';

const THREAD_STATES: Record<ThreadStateId, { label: string; trigger: string; exit: string; note: string }> = {
  NEW: {
    label: 'NEW',
    trigger: 'new Thread(runnable)',
    exit: 't.start() → RUNNABLE',
    note: 'Allocated on heap, not yet started by the OS scheduler. Calling start() twice throws IllegalThreadStateException.',
  },
  RUNNABLE: {
    label: 'RUNNABLE',
    trigger: 't.start() or unpark / lock acquired / notify',
    exit: 'OS time-slice, I/O wait, lock contention, or return from run()',
    note: 'Java combines "ready" and "running" into one RUNNABLE state — the OS thread scheduler decides when it actually executes on a CPU core.',
  },
  BLOCKED: {
    label: 'BLOCKED',
    trigger: 'Waiting to enter a synchronized block/method held by another thread',
    exit: 'Monitor lock released → RUNNABLE',
    note: 'Specifically monitor-lock contention! LockSupport.park() / ReentrantLock.lock() enter WAITING (not BLOCKED).',
  },
  WAITING: {
    label: 'WAITING',
    trigger: 'Object.wait(), Thread.join(), LockSupport.park()',
    exit: 'notify()/notifyAll() (via BLOCKED to re-acquire monitor), target ends, unpark(), or interrupt()',
    note: 'Indefinite wait until another thread explicitly signals it. No CPU consumed while parked.',
  },
  TIMED_WAITING: {
    label: 'TIMED_WAITING',
    trigger: 'sleep(ms), wait(ms), join(ms), parkNanos(ns)',
    exit: 'Timeout expires, signal, or interrupt() (wait() re-enters BLOCKED first to re-acquire monitor)',
    note: 'Same as WAITING, but bounded by a deadline. Note: sleep() does NOT release held monitor locks!',
  },
  TERMINATED: {
    label: 'TERMINATED',
    trigger: 'run() returns normally OR uncaught exception escapes',
    exit: 'None (terminal state — cannot be restarted)',
    note: 'isAlive() returns false. You cannot call start() again on a terminated Thread.',
  },
};

function ThreadLifecycleStatesDiagram() {
  const [selected, setSelected] = useState<ThreadStateId>('RUNNABLE');
  const st = THREAD_STATES[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(THREAD_STATES) as ThreadStateId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[11.5px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {id}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          State: <strong>Thread.State.{st.label}</strong>
        </div>
        <div className="text-[12px] text-[var(--text-primary)] space-y-1">
          <div><strong>Entered via:</strong> <code>{st.trigger}</code></div>
          <div><strong>Leaves via:</strong> <code>{st.exit}</code></div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{st.note}</p>
      </div>
    </div>
  );
}

/* 43. JMM Happens-Before & volatile Visibility (Interactive) */
type JmmMode = 'volatile' | 'no-volatile';

function JmmHappensBeforeDiagram() {
  const [mode, setMode] = useState<JmmMode>('volatile');
  const isSafe = mode === 'volatile';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isSafe}
          onClick={() => setMode('volatile')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            isSafe ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          With volatile ready (happens-before!)
        </button>
        <button
          type="button"
          aria-pressed={!isSafe}
          onClick={() => setMode('no-volatile')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            !isSafe ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Plain boolean ready (data race!)
        </button>
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2.5 animate-answer-in font-mono-tabular text-[12px]"
        style={{
          backgroundColor: isSafe ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: isSafe ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="text-[var(--text-primary)]">
          <strong>Thread A (Writer):</strong> data = 42; {isSafe ? '→ [release: StoreStore + StoreLoad] → ready = true (volatile write)' : '→ (may reorder!) → ready = true'}
        </div>
        <div className="text-[var(--text-primary)]">
          <strong>Thread B (Reader):</strong> while (!ready) {'{}'} {isSafe ? '→ [acquire: LoadLoad + LoadStore] → reads data == 42 GUARANTEED!' : '→ may spin FOREVER (cached false) OR see data == 0!'}
        </div>
        <p className="font-sans text-[12px] text-[var(--text-secondary)] leading-relaxed">
          {isSafe
            ? 'In JMM, a volatile write happens-before every subsequent volatile read of the same variable — publishing BOTH ready AND every prior write (data = 42) transitively.'
            : 'Without volatile/synchronized, JIT/CPU may hoist ready into a register or reorder writes across threads — causing infinite loops or stale reads.'}
        </p>
      </div>
    </div>
  );
}

/* 44. ThreadPoolExecutor Task Routing Flow (Interactive) */
type PoolStep = 'core' | 'queue' | 'max' | 'reject';

const POOL_STEPS: Record<PoolStep, { label: string; condition: string; action: string; trap: string }> = {
  core: {
    label: '1. < corePoolSize',
    condition: 'runningThreads < corePoolSize',
    action: 'Spawn a new core worker thread immediately to execute the task (even if idle threads exist!).',
    trap: 'Core threads stay alive even when idle unless allowCoreThreadTimeOut(true) is set.',
  },
  queue: {
    label: '2. Queue task',
    condition: 'runningThreads >= corePoolSize && workQueue.offer(task)',
    action: 'Enqueue task into workQueue (e.g., ArrayBlockingQueue) waiting for an existing core thread.',
    trap: 'TRAP: Executors.newFixedThreadPool() uses an UNBOUNDED LinkedBlockingQueue — maxPoolSize is never reached and memory can OOM!',
  },
  max: {
    label: '3. < maxPoolSize',
    condition: 'workQueue FULL && runningThreads < maximumPoolSize',
    action: 'Spawn a temporary non-core worker thread to handle the burst load.',
    trap: 'Non-core threads exit after keepAliveTime of inactivity.',
  },
  reject: {
    label: '4. Reject!',
    condition: 'workQueue FULL && runningThreads == maximumPoolSize',
    action: 'Invoke RejectedExecutionHandler: AbortPolicy (throws), CallerRunsPolicy (backpressure!), DiscardPolicy, or DiscardOldestPolicy.',
    trap: 'CallerRunsPolicy slows producers naturally by running the task on the submitting thread.',
  },
};

function ThreadPoolExecutionFlowDiagram() {
  const [step, setStep] = useState<PoolStep>('queue');
  const s = POOL_STEPS[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(POOL_STEPS) as PoolStep[]).map((id) => {
          const active = id === step;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setStep(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {POOL_STEPS[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={step}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          Condition: <code>{s.condition}</code>
        </div>
        <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{s.action}</p>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{s.trap}</p>
      </div>
    </div>
  );
}

/* 45. Virtual Threads Carrier Mounting & Pinning (Interactive) */
type LoomMode = 'unmount' | 'pin-21' | 'unpin-24';

const LOOM_MODES: Record<LoomMode, { label: string; badge: string; detail: string; outcome: string }> = {
  unmount: {
    label: 'Normal blocking I/O (21+)',
    badge: 'Unmounts cleanly',
    detail: 'Virtual thread calls socket.read() → JVM saves its stack chunk to the heap and UNMOUNTS it from the carrier OS thread.',
    outcome: 'Carrier immediately runs another virtual thread → scales to 1,000,000+ concurrent I/O tasks!',
  },
  'pin-21': {
    label: 'synchronized + I/O (Java 21–23)',
    badge: 'PINNED!',
    detail: 'Inside a synchronized block on Java 21–23, the virtual thread CANNOT unmount from its carrier OS thread during blocking I/O.',
    outcome: 'Throughput collapses under high concurrency! Fix on 21–23: replace synchronized with ReentrantLock.',
  },
  'unpin-24': {
    label: 'synchronized + I/O (Java 24+, JEP 491)',
    badge: 'FIXED — Unmounts!',
    detail: 'JEP 491 (Java 24) rewrote monitor locking so virtual threads unmount cleanly even while holding synchronized monitors during I/O.',
    outcome: 'Pinning now occurs mainly inside native frames (JNI) or foreign-function calls.',
  },
};

function VirtualThreadsMountingDiagram() {
  const [mode, setMode] = useState<LoomMode>('unmount');
  const m = LOOM_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(LOOM_MODES) as LoomMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {LOOM_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: mode === 'pin-21' ? 'var(--bg-code)' : 'var(--accent-soft)',
          borderColor: mode === 'pin-21' ? 'var(--border-strong)' : 'var(--accent)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: mode === 'pin-21' ? 'var(--code-keyword)' : 'var(--accent)' }}>
          Carrier Status: <strong>{m.badge}</strong>
        </div>
        <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{m.detail}</p>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{m.outcome}</p>
      </div>
    </div>
  );
}

/* 46. ClassLoader Parent Delegation Chain (Interactive) */
type DelegationMode = 'parent-first' | 'child-first';

function ClassLoaderDelegationDiagram() {
  const [mode, setMode] = useState<DelegationMode>('parent-first');
  const isParent = mode === 'parent-first';

  const steps = isParent
    ? [
        '1. AppClassLoader receives loadClass("java.lang.String") → delegates UP to PlatformClassLoader (custom loaders override findClass()).',
        '2. PlatformClassLoader delegates UP to Bootstrap ClassLoader (native C++).',
        '3. Bootstrap finds java.lang.String in java.base and returns it — user code CANNOT spoof core JDK classes!',
      ]
    : [
        '1. Plugin/WAR ClassLoader overrides loadClass() to check its OWN classpath FIRST (still protecting java.* / core packages!).',
        '2. Allows two plugins/WARs in the same JVM to load DIFFERENT versions of the same library (e.g., Jackson 2.15 vs 2.17).',
        '3. Delegates UP to parent only if not found locally (used by Tomcat, OSGi, plugin hosts).',
      ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={isParent}
          onClick={() => setMode('parent-first')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            isParent ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Standard Parent Delegation
        </button>
        <button
          type="button"
          aria-pressed={!isParent}
          onClick={() => setMode('child-first')}
          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer transition-all ${
            !isParent ? 'theme-btn-primary' : 'theme-btn-secondary'
          }`}
        >
          Child-First Isolation (Plugins/WARs)
        </button>
      </div>

      <div
        key={mode}
        className="border divide-y overflow-hidden animate-answer-in"
        style={{
          backgroundColor: isParent ? 'var(--accent-soft)' : 'var(--bg-code)',
          borderColor: isParent ? 'var(--accent)' : 'var(--border-strong)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        {steps.map((s) => (
          <div key={s} className="px-3.5 py-2.5 text-[12px] text-[var(--text-primary)]" style={{ borderColor: 'var(--border-subtle)' }}>
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}

/* 47. 64-bit JVM Object Header Layout (Interactive) */
type HeaderMode = 'compressed' | 'uncompressed' | 'compact25';

const HEADER_MODES: Record<HeaderMode, { label: string; headerBytes: number; mark: string; klass: string; sampleObj: string; note: string }> = {
  compressed: {
    label: 'Compressed OOPs (Default <32 GB)',
    headerBytes: 12,
    mark: 'Mark Word (8 B): hash, GC age, lock bits',
    klass: 'Compressed Klass Ptr (4 B)',
    sampleObj: 'new Object() = 12 B header + 4 B padding = 16 B',
    note: 'Default on 64-bit HotSpot when heap < ~32 GB (-XX:+UseCompressedOops / UseCompressedClassPointers).',
  },
  uncompressed: {
    label: 'Uncompressed (>32 GB Heap)',
    headerBytes: 16,
    mark: 'Mark Word (8 B): hash, GC age, lock bits',
    klass: 'Full Klass Ptr (8 B)',
    sampleObj: 'new Object() = 16 B header + 0 B padding = 16 B',
    note: 'Beyond ~32 GB (with default 8-byte alignment), 32-bit shifted offsets cannot address the whole heap — pointer sizes jump to 8 B each!',
  },
  compact25: {
    label: 'Compact Object Headers (Java 24/25)',
    headerBytes: 8,
    mark: 'Single 64-bit Header (8 B): 22-bit Klass ID (1 KB blocks) + GC age + lock bits',
    klass: '',
    sampleObj: 'new Object() = 8 B header + 0 B padding = 8 B (-50%!)',
    note: 'JEP 450 (experimental Java 24) / JEP 519 (product opt-in flag Java 25: -XX:+UseCompactObjectHeaders, not default yet) cuts typical heap usage 10–20%!',
  },
};

function ObjectHeaderLayoutDiagram() {
  const [mode, setMode] = useState<HeaderMode>('compressed');
  const h = HEADER_MODES[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(HEADER_MODES) as HeaderMode[]).map((id) => {
          const active = id === mode;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setMode(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {HEADER_MODES[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={mode}
        className="p-4 border space-y-2.5 animate-answer-in font-mono-tabular text-[12px]"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 border font-semibold" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}>
            {h.mark}
          </span>
          {h.klass && (
            <span className="px-3 py-1.5 border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)', color: 'var(--text-primary)', borderRadius: 'var(--radius-control)' }}>
              {h.klass}
            </span>
          )}
        </div>
        <div style={{ color: 'var(--accent)' }}>
          Header size: <strong>{h.headerBytes} bytes</strong> · {h.sampleObj}
        </div>
        <p className="font-sans text-[12px] text-[var(--text-secondary)] leading-relaxed">{h.note}</p>
      </div>
    </div>
  );
}

/* 48. Tiered JIT Compilation Pipeline (Interactive) */
type TierId = 't0' | 't13' | 't4' | 'deopt';

const TIER_INFO: Record<TierId, { label: string; compiler: string; speed: string; detail: string }> = {
  t0: {
    label: 'Tier 0 · Interpreter',
    compiler: 'Bytecode Interpreter',
    speed: 'Instant startup, lowest peak speed',
    detail: 'Executes bytecode immediately with zero compile latency while counting method invocations and loop back-edges.',
  },
  t13: {
    label: 'Tiers 1–3 · C1 (Client)',
    compiler: 'Fast optimizing compiler',
    speed: 'Fast compile, moderate speed + profiling',
    detail: 'Tier 1 (no profile, trivial methods), Tier 2 (limited profile when C2 is backlogged), Tier 3 (full branch/type profile feeding C2 Tier 4).',
  },
  t4: {
    label: 'Tier 4 · C2 (Server)',
    compiler: 'Aggressive optimizing compiler',
    speed: 'Slower compile, peak native machine code',
    detail: 'Uses Tier 3 profiles for speculative inlining, escape analysis, scalar replacement, lock elision, and SIMD auto-vectorization.',
  },
  deopt: {
    label: 'Deoptimization Trap',
    compiler: 'Uncommon Trap → Tier 0',
    speed: 'Falls back safely when assumptions break',
    detail: 'If a speculative assumption fails (e.g., a previously monomorphic call site sees a new subclass), C2 jumps back to Interpreter, updates profiles, and recompiles.',
  },
};

function TieredJitPipelineDiagram() {
  const [tier, setTier] = useState<TierId>('t4');
  const t = TIER_INFO[tier];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(TIER_INFO) as TierId[]).map((id) => {
          const active = id === tier;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setTier(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {TIER_INFO[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={tier}
        className="p-4 border space-y-2 animate-answer-in"
        style={{
          backgroundColor: tier === 'deopt' ? 'var(--bg-code)' : 'var(--accent-soft)',
          borderColor: tier === 'deopt' ? 'var(--border-strong)' : 'var(--accent)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: tier === 'deopt' ? 'var(--code-keyword)' : 'var(--accent)' }}>
          <strong>{t.compiler}</strong> · {t.speed}
        </div>
        <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{t.detail}</p>
      </div>
    </div>
  );
}

/* 49. GC Collector Selector Matrix (Interactive) */
type GcId = 'serial' | 'parallel' | 'g1' | 'zgc' | 'shenandoah';

const GC_INFO: Record<GcId, { label: string; flag: string; pause: string; heap: string; bestFor: string }> = {
  serial: {
    label: 'Serial GC',
    flag: '-XX:+UseSerialGC',
    pause: 'Stop-the-world (single thread)',
    heap: 'Tiny (< 100 MB–1 GB)',
    bestFor: 'CLI tools, single-core containers, minimal memory footprint.',
  },
  parallel: {
    label: 'Parallel GC',
    flag: '-XX:+UseParallelGC',
    pause: 'Higher STW pauses (multi-thread)',
    heap: 'Medium–Large',
    bestFor: 'Batch jobs, offline analytics, max throughput where pauses are acceptable.',
  },
  g1: {
    label: 'G1GC (Default JDK 9+)',
    flag: '-XX:+UseG1GC',
    pause: 'Balanced (~10–200 ms target)',
    heap: '4 GB – 64 GB+',
    bestFor: 'General-purpose servers & microservices balancing latency and throughput.',
  },
  zgc: {
    label: 'ZGC (Gen default 23+, only 24+)',
    flag: '-XX:+UseZGC',
    pause: 'Sub-millisecond (< 1 ms, independent of heap size!)',
    heap: 'Multi-GB to Multi-TB',
    bestFor: 'Ultra-low-latency APIs & huge heaps. Generational ZGC is default in Java 23+ (JEP 474/490). Note: no Compressed OOPs (all refs are 8 B).',
  },
  shenandoah: {
    label: 'Shenandoah GC',
    flag: '-XX:+UseShenandoahGC',
    pause: 'Sub-millisecond to few ms (concurrent compaction)',
    heap: 'Medium to Multi-GB',
    bestFor: 'Low-latency OpenJDK workloads (note: not bundled in Oracle JDK builds; Generational mode finalized in Java 25, JEP 521).',
  },
};

function GcCollectorMatrixDiagram() {
  const [gc, setGc] = useState<GcId>('g1');
  const g = GC_INFO[gc];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(GC_INFO) as GcId[]).map((id) => {
          const active = id === gc;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setGc(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {GC_INFO[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={gc}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          Flag: <code>{g.flag}</code>
        </div>
        <div className="text-[12px] text-[var(--text-primary)] space-y-1">
          <div><strong>Pause profile:</strong> {g.pause}</div>
          <div><strong>Typical heap:</strong> {g.heap}</div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{g.bestFor}</p>
      </div>
    </div>
  );
}

/* 50. Annotation Retention Policy Lifecycle (Interactive) */
type RetentionId = 'SOURCE' | 'CLASS' | 'RUNTIME';

const RETENTION_INFO: Record<RetentionId, { label: string; survives: string; tools: string; examples: string }> = {
  SOURCE: {
    label: 'RetentionPolicy.SOURCE',
    survives: 'Discarded by javac after compilation (NOT in .class file)',
    tools: 'javac compiler checks, annotation processors (APT / Lombok / MapStruct)',
    examples: '@Override, @SuppressWarnings, @FunctionalInterface',
  },
  CLASS: {
    label: 'RetentionPolicy.CLASS (Default!)',
    survives: 'Stored in .class bytecode, IGNORED by JVM at runtime',
    tools: 'Bytecode analyzers, build-time weavers, Class-File API / ASM tools',
    examples: '@Nullable (some libs), bytecode instrumentation markers',
  },
  RUNTIME: {
    label: 'RetentionPolicy.RUNTIME',
    survives: 'Stored in .class AND visible via Reflection at runtime',
    tools: 'Spring, Jakarta EE, Jackson, JUnit, Hibernate, custom DI frameworks',
    examples: '@RestController, @Test, @Deprecated, @Entity',
  },
};

function AnnotationRetentionPipelineDiagram() {
  const [ret, setRet] = useState<RetentionId>('RUNTIME');
  const r = RETENTION_INFO[ret];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(RETENTION_INFO) as RetentionId[]).map((id) => {
          const active = id === ret;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setRet(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {id}
            </button>
          );
        })}
      </div>

      <div
        key={ret}
        className="p-4 border space-y-2.5 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-[11px]">
          {(['SOURCE', 'CLASS', 'RUNTIME'] as RetentionId[]).map((stage, idx) => {
            const rank = { SOURCE: 0, CLASS: 1, RUNTIME: 2 };
            const alive = idx <= rank[ret];
            return (
              <span
                key={stage}
                className="px-2 py-0.5 border font-semibold"
                style={{
                  backgroundColor: alive ? 'var(--accent-soft)' : 'var(--bg-surface)',
                  borderColor: alive ? 'var(--accent)' : 'var(--border-subtle)',
                  color: alive ? 'var(--accent)' : 'var(--text-muted)',
                  borderRadius: 'var(--radius-control)',
                }}
              >
                {idx === 0 ? '1. .java' : idx === 1 ? '2. .class' : '3. JVM'} {alive ? '✓' : '✕'}
              </span>
            );
          })}
        </div>
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          <strong>{r.label}</strong>
        </div>
        <div className="text-[12px] text-[var(--text-primary)] space-y-1">
          <div><strong>Lifetime:</strong> {r.survives}</div>
          <div><strong>Consumed by:</strong> {r.tools}</div>
          <div><strong>Examples:</strong> <code>{r.examples}</code></div>
        </div>
      </div>
    </div>
  );
}

/* 51. Metaprogramming & Invocation Strategy Picker (Interactive) */
type MetaId = 'reflection' | 'proxy' | 'methodhandle' | 'classfile';

const META_INFO: Record<MetaId, { label: string; speed: string; scope: string; bestFor: string }> = {
  reflection: {
    label: 'Reflection API',
    speed: 'Slower (per-call boxing/checks; JIT may optimize hot steady calls)',
    scope: 'Inspect/invoke any class, field, constructor, or method dynamically',
    bestFor: 'DI containers, serializers, test runners, generic debugging utilities.',
  },
  proxy: {
    label: 'JDK Dynamic Proxy',
    speed: 'Moderate (routes every call through InvocationHandler)',
    scope: 'Interfaces ONLY (cannot subclass concrete classes — use ByteBuddy for that!)',
    bestFor: 'Lightweight AOP, RPC stubs, transaction/logging wrappers around interfaces.',
  },
  methodhandle: {
    label: 'MethodHandle / VarHandle',
    speed: 'Near-direct call speed (JIT-inlined when static final!)',
    scope: 'Typed invocation & fine-grained memory ordering (acquire/release/opaque)',
    bestFor: 'High-perf frameworks, invokedynamic bootstrap, safe Unsafe replacement.',
  },
  classfile: {
    label: 'Class-File API (Java 24+)',
    speed: 'Zero steady-state call overhead (one-time transform at build/load time)',
    scope: 'Parse, generate, and transform .class files directly in the JDK (JEP 484)',
    bestFor: 'Java Agents, mocking libraries, replacing brittle shaded ASM copies.',
  },
};

function ProxyVsHandlesMatrixDiagram() {
  const [id, setId] = useState<MetaId>('methodhandle');
  const m = META_INFO[id];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(META_INFO) as MetaId[]).map((k) => {
          const active = k === id;
          return (
            <button
              key={k}
              type="button"
              aria-pressed={active}
              onClick={() => setId(k)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {META_INFO[k].label}
            </button>
          );
        })}
      </div>

      <div
        key={id}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="text-[12px] text-[var(--text-primary)] space-y-1">
          <div><strong>Speed:</strong> {m.speed}</div>
          <div><strong>Scope:</strong> {m.scope}</div>
          <div><strong>Best for:</strong> {m.bestFor}</div>
        </div>
      </div>
    </div>
  );
}

/* 52. FFM API Arena Lifetime Scopes (Java 22+, Interactive) */
type ArenaId = 'confined' | 'shared' | 'auto' | 'global';

const ARENA_INFO: Record<ArenaId, { label: string; threads: string; close: string; useCase: string }> = {
  confined: {
    label: 'Arena.ofConfined()',
    threads: 'Single owning thread ONLY (throws WrongThreadException otherwise!)',
    close: 'Deterministic via try-with-resources (zero overhead!)',
    useCase: 'Default choice for fast, scoped native buffers & C downcalls inside one request/method.',
  },
  shared: {
    label: 'Arena.ofShared()',
    threads: 'Safe across multiple threads concurrently',
    close: 'Deterministic via try-with-resources (uses thread-local handshake on close)',
    useCase: 'Off-heap buffers shared across worker threads or async stages with explicit teardown.',
  },
  auto: {
    label: 'Arena.ofAuto()',
    threads: 'Safe across multiple threads',
    close: 'Automatic (GC-managed; NOT closeable manually)',
    useCase: 'Long-lived off-heap segments whose lifetime mirrors Java objects (no deterministic unmap!).',
  },
  global: {
    label: 'Arena.global()',
    threads: 'Safe across all threads',
    close: 'Never freed (lives for entire JVM lifetime)',
    useCase: 'Static native constants, loaded C symbol lookup tables, singleton native memory.',
  },
};

function FfmArenaLifecycleDiagram() {
  const [arena, setArena] = useState<ArenaId>('confined');
  const a = ARENA_INFO[arena];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(ARENA_INFO) as ArenaId[]).map((id) => {
          const active = id === arena;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setArena(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {ARENA_INFO[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={arena}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          <strong>{a.label}</strong>
        </div>
        <div className="text-[12px] text-[var(--text-primary)] space-y-1">
          <div><strong>Thread access:</strong> {a.threads}</div>
          <div><strong>Deallocation:</strong> {a.close}</div>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{a.useCase}</p>
      </div>
    </div>
  );
}

/* 53. SQL Keys Hierarchy (Interactive) */
type SqlKeyId = 'superkey' | 'candidate' | 'primary' | 'alternate' | 'foreign';

const SQL_KEYS_INFO: Record<SqlKeyId, { label: string; cols: string; rule: string; example: string }> = {
  superkey: {
    label: 'Superkey',
    cols: '{id}, {email}, {id, email}, {id, name}',
    rule: 'ANY column set that uniquely identifies every row (assuming email & phone are UNIQUE + NOT NULL) — may include redundant columns.',
    example: '{id, name} uniquely identifies a row, though name is redundant.',
  },
  candidate: {
    label: 'Candidate Key',
    cols: '{id}, {email}, {phone}',
    rule: 'A MINIMAL superkey (assuming email & phone are UNIQUE + NOT NULL) — removing any column breaks uniqueness!',
    example: 'Both id and email are minimal unique identifiers.',
  },
  primary: {
    label: 'Primary Key (PK)',
    cols: 'id (surrogate BIGINT / UUIDv7)',
    rule: 'The ONE candidate key chosen as row identity (unique + NOT NULL). Syntax: IDENTITY (PG/MSSQL), AUTO_INCREMENT (MySQL), INTEGER PRIMARY KEY (SQLite).',
    example: 'Prefer immutable surrogate IDs so renames never cascade across foreign keys.',
  },
  alternate: {
    label: 'Alternate Key (UNIQUE)',
    cols: 'email, phone',
    rule: 'Candidate keys NOT chosen as PK — still enforced with UNIQUE + NOT NULL constraints.',
    example: 'email stays UNIQUE so two accounts can never register the same address.',
  },
  foreign: {
    label: 'Foreign Key (FK)',
    cols: 'orders.user_id → users.id (or self-ref)',
    rule: 'References a PK/UNIQUE key in another table (or the same table!) for referential integrity. Nullable FKs pass validation.',
    example: 'Rejects any non-NULL order.user_id that does not exist in users.',
  },
};

function SqlKeysHierarchyDiagram() {
  const [selected, setSelected] = useState<SqlKeyId>('primary');
  const k = SQL_KEYS_INFO[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(SQL_KEYS_INFO) as SqlKeyId[]).map((id) => {
          const active = id === selected;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelected(id)}
              className={`px-2.5 py-1 text-[12px] font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {SQL_KEYS_INFO[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={selected}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[11px] text-[var(--text-muted)]">
          Hierarchy: Superkey ⊇ Candidate Key = &#123;Primary Key&#125; ∪ &#123;Alternate Keys&#125;
        </div>
        <div className="font-mono-tabular text-[12px]" style={{ color: 'var(--accent)' }}>
          {k.label} · <code>{k.cols}</code>
        </div>
        <p className="text-[12.5px] text-[var(--text-primary)] leading-relaxed">{k.rule}</p>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          <strong>Example:</strong> {k.example}
        </p>
      </div>
    </div>
  );
}

/* 54. SQL Normalization 1NF → 2NF → 3NF → BCNF (Interactive) */
type NormStepId = 'raw' | '1nf' | '2nf' | '3nf' | 'bcnf';

const NORM_STEPS: Record<NormStepId, { label: string; tables: string[]; problem: string; fix: string }> = {
  raw: {
    label: '0NF (Raw)',
    tables: ['orders_raw(order_id, customer_id, customer_name, customer_zip, customer_city, items_csv="Pen:10,Book:50")'],
    problem: 'Repeating comma-separated values ("Pen:10,Book:50"), duplicated customer/city/zip, and update anomalies.',
    fix: 'Break into atomic single values per cell to reach 1NF.',
  },
  '1nf': {
    label: '1NF (Atomic)',
    tables: ['order_items(order_id, product_id, qty, unit_price, customer_id, customer_name, customer_zip, customer_city)'],
    problem: 'Candidate key (order_id, product_id), yet customer_* depend ONLY on order_id (partial dependency!).',
    fix: 'Move attributes depending on part of any candidate key into their own table (→ 2NF).',
  },
  '2nf': {
    label: '2NF (No Partial)',
    tables: [
      'orders(order_id, customer_id, customer_name, customer_zip, customer_city)',
      'order_items(order_id, product_id, qty, unit_price)',
    ],
    problem: 'customer_city depends on customer_zip, which depends on customer_id (transitive dependency!).',
    fix: 'Move non-key → non-key dependencies into separate tables (→ 3NF).',
  },
  '3nf': {
    label: '3NF (No Transitive)',
    tables: [
      'customers(customer_id, customer_name, customer_zip)',
      'zip_codes(customer_zip, customer_city)',
      'orders(order_id, customer_id)',
      'order_items(order_id, product_id, qty, unit_price)',
    ],
    problem: 'Covers 95% of OLTP schemas! Edge case: a determinant X that is NOT a superkey, even when Y is prime.',
    fix: 'Ensure EVERY non-trivial FD X → Y has a superkey on the left side (→ BCNF). Keep unit_price as an intentional checkout snapshot!',
  },
  bcnf: {
    label: 'BCNF (Strict)',
    tables: [
      'Example: tutoring(student, subject, tutor) with FDs: (student, subject) → tutor AND tutor → subject',
      'Split → tutors(tutor, subject) + student_tutors(student, tutor)',
    ],
    problem: 'Candidate keys are (student, subject) & (student, tutor), so tutor → subject passes 3NF (subject is prime!) yet fails BCNF.',
    fix: 'Split tutor → subject into its own table (lossless-join, though (student, subject) → tutor spans tables).',
  },
};

function SqlNormalizationStepsDiagram() {
  const [step, setStep] = useState<NormStepId>('raw');
  const n = NORM_STEPS[step];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(NORM_STEPS) as NormStepId[]).map((id) => {
          const active = id === step;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setStep(id)}
              className={`px-2.5 py-1 text-[12px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {NORM_STEPS[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={step}
        className="p-4 border space-y-2.5 animate-answer-in"
        style={{
          backgroundColor: step === 'raw' ? 'var(--bg-code)' : 'var(--accent-soft)',
          borderColor: step === 'raw' ? 'var(--border-strong)' : 'var(--accent)',
          borderRadius: 'var(--radius-card)',
        }}
      >
        <div className="space-y-1 font-mono-tabular text-[11.5px] text-[var(--text-primary)]">
          {n.tables.map((t) => (
            <div
              key={t}
              className="px-2.5 py-1.5 border"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-control)' }}
            >
              {t}
            </div>
          ))}
        </div>
        <p className="text-[12px] text-[var(--text-secondary)]"><strong>Watch for:</strong> {n.problem}</p>
        <p className="text-[12px] text-[var(--text-primary)]"><strong>Action:</strong> {n.fix}</p>
      </div>
    </div>
  );
}

/* 55. Foreign Key ON DELETE Actions Simulator (Interactive) */
type FkActionId = 'restrict' | 'cascade' | 'set-null' | 'set-default';

const FK_ACTIONS: Record<FkActionId, { label: string; outcome: string; childRow: string; useWhen: string }> = {
  restrict: {
    label: 'RESTRICT / NO ACTION',
    outcome: 'DELETE FROM users WHERE id = 1 → FAILS with FK violation! (NO ACTION is deferrable in PG/ANSI; RESTRICT is always immediate.)',
    childRow: 'invoices(id=10, user_id=1) — untouched & protected',
    useWhen: 'Financial records, invoices, audit logs — never accidentally wipe invoices when deleting a user!',
  },
  cascade: {
    label: 'CASCADE',
    outcome: 'DELETE FROM users WHERE id = 1 → SUCCEEDS and automatically deletes all matching child rows.',
    childRow: 'sessions(tok="abc", user_id=1) — DELETED automatically!',
    useWhen: 'Strictly owned ephemeral/dependent rows (sessions, draft items, post tags) — avoid on invoices/orders!',
  },
  'set-null': {
    label: 'SET NULL',
    outcome: 'DELETE FROM users WHERE id = 1 → SUCCEEDS; sets child FK column to NULL (column must allow NULL!).',
    childRow: 'tickets(id=10, assigned_to=NULL) — kept unlinked / anonymized',
    useWhen: 'Optional references (e.g., tickets.assigned_to when an employee leaves).',
  },
  'set-default': {
    label: 'SET DEFAULT',
    outcome: 'DELETE FROM users WHERE id = 1 → sets child FK to its DEFAULT (PG/SQLite/MSSQL; rejected by MySQL InnoDB!).',
    childRow: 'tickets(id=10, assigned_to=<default_id>) — reassigned',
    useWhen: 'Reassigning records to a sentinel "unassigned" parent row.',
  },
};

function SqlFkActionsDiagram() {
  const [action, setAction] = useState<FkActionId>('restrict');
  const f = FK_ACTIONS[action];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(Object.keys(FK_ACTIONS) as FkActionId[]).map((id) => {
          const active = id === action;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setAction(id)}
              className={`px-2.5 py-1 text-[11.5px] font-mono-tabular font-medium cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'theme-btn-secondary'
              }`}
            >
              {FK_ACTIONS[id].label}
            </button>
          );
        })}
      </div>

      <div
        key={action}
        className="p-4 border space-y-2 animate-answer-in"
        style={{ backgroundColor: 'var(--bg-code)', borderColor: 'var(--border-subtle)', borderRadius: 'var(--radius-card)' }}
      >
        <div className="font-mono-tabular text-[12px]" style={{ color: action === 'cascade' ? 'var(--code-keyword)' : 'var(--accent)' }}>
          {f.outcome}
        </div>
        <div className="font-mono-tabular text-[12px] text-[var(--text-primary)]">
          Child state: <code>{f.childRow}</code>
        </div>
        <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">
          <strong>Best for:</strong> {f.useWhen}
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          SQLite note: FKs are disabled per connection unless <code>PRAGMA foreign_keys = ON;</code> is set.
        </p>
      </div>
    </div>
  );
}

export function VisualDiagram({ variant, title, caption }: VisualDiagramProps) {
  let content: React.ReactNode;
  let badge: string | undefined;

  switch (variant) {
    case 'jvm-pipeline':
      badge = 'Interactive';
      content = <JvmPipelineDiagram />;
      break;
    case 'stack-vs-heap':
      badge = 'Memory layout';
      content = <StackVsHeapDiagram />;
      break;
    case 'twos-complement-wrap':
      badge = 'Interactive';
      content = <TwosComplementDiagram />;
      break;
    case 'surrogate-pair':
      badge = 'UTF-16 bits';
      content = <SurrogatePairDiagram />;
      break;
    case 'widening-ladder':
      badge = 'Type hierarchy';
      content = <WideningLadderDiagram />;
      break;
    case 'for-loop-flow':
      badge = 'Interactive';
      content = <ForLoopFlowDiagram />;
      break;
    case 'array-heap-layout':
      badge = 'Interactive';
      content = <ArrayHeapLayoutDiagram />;
      break;
    case 'call-stack-frames':
      badge = 'LIFO Stack';
      content = <CallStackFramesDiagram />;
      break;
    case 'package-tree':
      badge = 'Directory layout';
      content = <PackageTreeDiagram />;
      break;
    case 'object-aliasing':
      badge = 'Interactive';
      content = <ObjectAliasingDiagram />;
      break;
    case 'init-order-pipeline':
      badge = 'Interactive';
      content = <InitOrderPipelineDiagram />;
      break;
    case 'access-modifiers-matrix':
      badge = 'Interactive';
      content = <AccessModifiersMatrixDiagram />;
      break;
    case 'dynamic-dispatch':
      badge = 'Interactive';
      content = <DynamicDispatchDiagram />;
      break;
    case 'jvm-memory-areas':
      badge = 'Interactive';
      content = <JvmMemoryAreasDiagram />;
      break;
    case 'inheritance-types':
      badge = 'Interactive UML';
      content = <InheritanceTypesDiagram />;
      break;
    case 'autoboxing-cache':
      badge = 'Interactive';
      content = <AutoboxingCacheDiagram />;
      break;
    case 'sealed-adt-tree':
      badge = 'Interactive ADT';
      content = <SealedAdtTreeDiagram />;
      break;
    case 'pattern-switch-flow':
      badge = 'Interactive';
      content = <PatternSwitchFlowDiagram />;
      break;
    case 'string-pool-compact':
      badge = 'Interactive';
      content = <StringPoolCompactDiagram />;
      break;
    case 'stringbuilder-capacity':
      badge = 'Interactive';
      content = <StringBuilderCapacityDiagram />;
      break;
    case 'text-block-indent':
      badge = 'Interactive';
      content = <TextBlockIndentDiagram />;
      break;
    case 'regex-backtracking':
      badge = 'Interactive ReDoS';
      content = <RegexBacktrackingDiagram />;
      break;
    case 'datetime-types-map':
      badge = 'Interactive';
      content = <DateTimeTypesMapDiagram />;
      break;
    case 'exception-hierarchy-tree':
      badge = 'Interactive';
      content = <ExceptionHierarchyTreeDiagram />;
      break;
    case 'try-catch-finally-flow':
      badge = 'Interactive';
      content = <TryCatchFinallyFlowDiagram />;
      break;
    case 'twr-suppressed-flow':
      badge = 'Interactive';
      content = <TwrSuppressedFlowDiagram />;
      break;
    case 'logging-mdc-pipeline':
      badge = 'Interactive';
      content = <LoggingMdcPipelineDiagram />;
      break;
    case 'generics-variance-matrix':
      badge = 'Interactive';
      content = <GenericsVarianceMatrixDiagram />;
      break;
    case 'pecs-flow':
      badge = 'Interactive PECS';
      content = <PecsFlowDiagram />;
      break;
    case 'type-erasure-pipeline':
      badge = 'Interactive';
      content = <TypeErasurePipelineDiagram />;
      break;
    case 'heap-pollution-flow':
      badge = 'Interactive';
      content = <HeapPollutionFlowDiagram />;
      break;
    case 'collections-hierarchy-map':
      badge = 'Interactive';
      content = <CollectionsHierarchyMapDiagram />;
      break;
    case 'arraylist-vs-linkedlist':
      badge = 'Interactive';
      content = <ArrayListVsLinkedListDiagram />;
      break;
    case 'hashmap-bucket-tree':
      badge = 'Interactive';
      content = <HashMapBucketTreeDiagram />;
      break;
    case 'arraydeque-circular':
      badge = 'Interactive';
      content = <ArrayDequeCircularDiagram />;
      break;
    case 'stream-pipeline-fusion':
      badge = 'Interactive';
      content = <StreamPipelineFusionDiagram />;
      break;
    case 'collectors-decision-map':
      badge = 'Interactive';
      content = <CollectorsDecisionMapDiagram />;
      break;
    case 'gatherer-windows':
      badge = 'Interactive';
      content = <GathererWindowsDiagram />;
      break;
    case 'io-stream-bridge':
      badge = 'Interactive';
      content = <IoStreamBridgeDiagram />;
      break;
    case 'nio-bytebuffer-states':
      badge = 'Interactive';
      content = <NioByteBufferStatesDiagram />;
      break;
    case 'serialization-defense-map':
      badge = 'Security Map';
      content = <SerializationDefenseMapDiagram />;
      break;
    case 'thread-lifecycle-states':
      badge = 'Interactive';
      content = <ThreadLifecycleStatesDiagram />;
      break;
    case 'jmm-happens-before':
      badge = 'Interactive JMM';
      content = <JmmHappensBeforeDiagram />;
      break;
    case 'threadpool-execution-flow':
      badge = 'Interactive';
      content = <ThreadPoolExecutionFlowDiagram />;
      break;
    case 'virtual-threads-mounting':
      badge = 'Interactive Loom';
      content = <VirtualThreadsMountingDiagram />;
      break;
    case 'classloader-delegation':
      badge = 'Interactive';
      content = <ClassLoaderDelegationDiagram />;
      break;
    case 'object-header-layout':
      badge = 'Memory Layout';
      content = <ObjectHeaderLayoutDiagram />;
      break;
    case 'tiered-jit-pipeline':
      badge = 'Interactive JIT';
      content = <TieredJitPipelineDiagram />;
      break;
    case 'gc-collector-matrix':
      badge = 'Interactive GC';
      content = <GcCollectorMatrixDiagram />;
      break;
    case 'annotation-retention-pipeline':
      badge = 'Interactive';
      content = <AnnotationRetentionPipelineDiagram />;
      break;
    case 'proxy-vs-handles-matrix':
      badge = 'Interactive';
      content = <ProxyVsHandlesMatrixDiagram />;
      break;
    case 'ffm-arena-lifecycle':
      badge = 'FFM API (22+)';
      content = <FfmArenaLifecycleDiagram />;
      break;
    case 'sql-keys-hierarchy':
      badge = 'Interactive SQL';
      content = <SqlKeysHierarchyDiagram />;
      break;
    case 'sql-normalization-steps':
      badge = 'Interactive 1NF–BCNF';
      content = <SqlNormalizationStepsDiagram />;
      break;
    case 'sql-fk-actions':
      badge = 'Interactive FK';
      content = <SqlFkActionsDiagram />;
      break;
    default:
      return null;
  }

  return (
    <DiagramCardFrame title={title} caption={caption} badge={badge}>
      {content}
    </DiagramCardFrame>
  );
}
