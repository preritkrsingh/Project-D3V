export type CodeTokenType =
  | 'keyword'
  | 'type'
  | 'string'
  | 'number'
  | 'comment'
  | 'method'
  | 'operator'
  | 'plain';

export interface CodeToken {
  type: CodeTokenType;
  value: string;
}

const JAVA_KEYWORDS = new Set([
  'abstract',
  'assert',
  'boolean',
  'break',
  'byte',
  'case',
  'catch',
  'char',
  'class',
  'const',
  'continue',
  'default',
  'do',
  'double',
  'else',
  'enum',
  'extends',
  'false',
  'final',
  'finally',
  'float',
  'for',
  'if',
  'implements',
  'import',
  'instanceof',
  'int',
  'interface',
  'long',
  'module',
  'native',
  'new',
  'non-sealed',
  'null',
  'package',
  'permits',
  'private',
  'protected',
  'public',
  'record',
  'return',
  'sealed',
  'short',
  'static',
  'strictfp',
  'super',
  'switch',
  'synchronized',
  'this',
  'throw',
  'throws',
  'transient',
  'true',
  'try',
  'var',
  'void',
  'volatile',
  'when',
  'while',
  'yield',
]);

const BASH_KEYWORDS = new Set([
  'javac',
  'java',
  'jshell',
  'javap',
  'javadoc',
  'jar',
  'jlink',
  'jpackage',
  'jdeps',
  'jcmd',
  'jfr',
  'xxd',
  'chmod',
  'echo',
  'export',
  'cd',
  'ls',
  'if',
  'then',
  'fi',
  'for',
  'do',
  'done',
]);

function pushToken(tokens: CodeToken[], type: CodeTokenType, value: string): void {
  if (!value) return;
  const prev = tokens[tokens.length - 1];
  if (prev && prev.type === type) {
    prev.value += value;
  } else {
    tokens.push({ type, value });
  }
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch);
}

function isIdentPart(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

function isDigit(ch: string): boolean {
  return ch >= '0' && ch <= '9';
}

function readQuoted(code: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < code.length) {
    if (code[i] === '\\') {
      i += 2;
      continue;
    }
    if (code[i] === quote) {
      return i + 1;
    }
    if (code[i] === '\n' && quote === "'") {
      return i;
    }
    i++;
  }
  return code.length;
}

function readNumber(code: string, start: number): number {
  let i = start;
  if (code[i] === '0' && (code[i + 1] === 'x' || code[i + 1] === 'X' || code[i + 1] === 'b' || code[i + 1] === 'B')) {
    i += 2;
    while (i < code.length && /[0-9a-fA-F_]/.test(code[i])) i++;
  } else {
    while (i < code.length && /[0-9_]/.test(code[i])) i++;
    if (code[i] === '.' && i + 1 < code.length && isDigit(code[i + 1])) {
      i++;
      while (i < code.length && /[0-9_]/.test(code[i])) i++;
    }
    if (code[i] === 'e' || code[i] === 'E') {
      const save = i;
      i++;
      if (code[i] === '+' || code[i] === '-') i++;
      if (i < code.length && isDigit(code[i])) {
        while (i < code.length && /[0-9_]/.test(code[i])) i++;
      } else {
        i = save;
      }
    }
  }
  if (i < code.length && /[lLfFdD]/.test(code[i])) {
    i++;
  }
  return i;
}

function tokenizeJava(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let i = 0;

  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];

    // Single-line comment
    if (ch === '/' && next === '/') {
      const end = code.indexOf('\n', i);
      const sliceEnd = end === -1 ? code.length : end;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Block / Javadoc comment
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const sliceEnd = end === -1 ? code.length : end + 2;
      pushToken(tokens, 'comment', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // Text block """..."""
    if (ch === '"' && next === '"' && code[i + 2] === '"') {
      const end = code.indexOf('"""', i + 3);
      const sliceEnd = end === -1 ? code.length : end + 3;
      pushToken(tokens, 'string', code.slice(i, sliceEnd));
      i = sliceEnd;
      continue;
    }

    // String or char literal
    if (ch === '"' || ch === "'") {
      const end = readQuoted(code, i, ch);
      pushToken(tokens, 'string', code.slice(i, end));
      i = end;
      continue;
    }

    // Annotation (@Override, @param, etc.)
    if (ch === '@' && next && isIdentStart(next)) {
      let j = i + 2;
      while (j < code.length && isIdentPart(code[j])) j++;
      pushToken(tokens, 'operator', code.slice(i, j));
      i = j;
      continue;
    }

    // Numeric literal
    if (isDigit(ch)) {
      const end = readNumber(code, i);
      pushToken(tokens, 'number', code.slice(i, end));
      i = end;
      continue;
    }

    // Identifier / keyword / type / method call
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < code.length && isIdentPart(code[j])) j++;
      const word = code.slice(i, j);

      // Peek past whitespace to see if this is a method invocation/declaration
      let k = j;
      while (k < code.length && (code[k] === ' ' || code[k] === '\t')) k++;
      const followedByParen = code[k] === '(';

      if (JAVA_KEYWORDS.has(word)) {
        pushToken(tokens, 'keyword', word);
      } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && !followedByParen) {
        pushToken(tokens, 'type', word);
      } else if (/^[A-Z][A-Z0-9_]{2,}$/.test(word)) {
        pushToken(tokens, 'number', word);
      } else if (followedByParen) {
        pushToken(tokens, 'method', word);
      } else {
        pushToken(tokens, 'plain', word);
      }
      i = j;
      continue;
    }

    // Operators & arrows
    if ('+-*/%=!<>&|^~?:'.includes(ch)) {
      pushToken(tokens, 'operator', ch);
      i++;
      continue;
    }

    pushToken(tokens, 'plain', ch);
    i++;
  }

  return tokens;
}

function tokenizeBash(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split('\n');

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) pushToken(tokens, 'plain', '\n');
    const trimmed = line.trimStart();
    if (trimmed.startsWith('#')) {
      pushToken(tokens, 'comment', line);
      return;
    }

    let i = 0;
    while (i < line.length) {
      const ch = line[i];

      if (ch === '"' || ch === "'") {
        const end = readQuoted(line, i, ch);
        pushToken(tokens, 'string', line.slice(i, end));
        i = end;
        continue;
      }

      if (ch === '#') {
        pushToken(tokens, 'comment', line.slice(i));
        break;
      }

      if (ch === '$' && /[A-Za-z_{]/.test(line[i + 1] ?? '')) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_{}]/.test(line[j])) j++;
        pushToken(tokens, 'type', line.slice(i, j));
        i = j;
        continue;
      }

      if (ch === '-' && /[A-Za-z-]/.test(line[i + 1] ?? '') && (i === 0 || /\s/.test(line[i - 1]))) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9-]/.test(line[j])) j++;
        pushToken(tokens, 'operator', line.slice(i, j));
        i = j;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_.-]/.test(line[j])) j++;
        const word = line.slice(i, j);
        if (BASH_KEYWORDS.has(word)) {
          pushToken(tokens, 'keyword', word);
        } else if (word.endsWith('.java') || word.endsWith('.class') || word.endsWith('.jar')) {
          pushToken(tokens, 'type', word);
        } else {
          pushToken(tokens, 'plain', word);
        }
        i = j;
        continue;
      }

      if (isDigit(ch) && (i === 0 || /[\s=:(]/.test(line[i - 1]))) {
        const end = readNumber(line, i);
        pushToken(tokens, 'number', line.slice(i, end));
        i = end;
        continue;
      }

      pushToken(tokens, 'plain', ch);
      i++;
    }
  });

  return tokens;
}

const SQL_KEYWORDS = new Set([
  'add', 'all', 'alter', 'and', 'as', 'asc', 'begin', 'between', 'by', 'cascade',
  'case', 'check', 'column', 'commit', 'conflict', 'constraint', 'create', 'cross',
  'current', 'database', 'default', 'delete', 'desc', 'distinct', 'do', 'drop',
  'else', 'end', 'except', 'exists', 'false', 'fetch', 'filter', 'first', 'foreign',
  'from', 'full', 'generated', 'grant', 'group', 'having', 'identity', 'if', 'in',
  'index', 'inner', 'insert', 'intersect', 'into', 'is', 'join', 'key', 'left',
  'like', 'limit', 'merge', 'natural', 'no', 'not', 'nothing', 'null', 'nulls',
  'offset', 'on', 'only', 'or', 'order', 'outer', 'over', 'partition', 'primary',
  'range', 'recursive', 'references', 'rename', 'restrict', 'returning', 'revoke',
  'right', 'rollback', 'row', 'rows', 'savepoint', 'schema', 'select', 'set', 'table',
  'then', 'to', 'transaction', 'trigger', 'true', 'truncate', 'union', 'unique',
  'update', 'using', 'values', 'view', 'when', 'where', 'with',
]);

const SQL_TYPES = new Set([
  'bigint', 'bool', 'boolean', 'char', 'date', 'decimal', 'double', 'float', 'int',
  'integer', 'json', 'jsonb', 'numeric', 'real', 'serial', 'smallint', 'text', 'time',
  'timestamp', 'timestamptz', 'uuid', 'varchar',
]);

function tokenizeSql(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const lines = code.split('\n');

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) pushToken(tokens, 'plain', '\n');
    let i = 0;

    while (i < line.length) {
      const ch = line[i];

      if (ch === '-' && line[i + 1] === '-') {
        pushToken(tokens, 'comment', line.slice(i));
        break;
      }

      if (ch === '/' && line[i + 1] === '*') {
        const end = line.indexOf('*/', i + 2);
        const sliceEnd = end === -1 ? line.length : end + 2;
        pushToken(tokens, 'comment', line.slice(i, sliceEnd));
        i = sliceEnd;
        continue;
      }

      if (ch === "'" || ch === '"') {
        const quote = ch;
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === quote && line[j + 1] === quote) {
            j += 2;
            continue;
          }
          if (line[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        pushToken(tokens, 'string', line.slice(i, j));
        i = j;
        continue;
      }

      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < line.length && /[A-Za-z0-9_]/.test(line[j])) j++;
        const word = line.slice(i, j);
        const lower = word.toLowerCase();
        if (SQL_KEYWORDS.has(lower)) {
          pushToken(tokens, 'keyword', word);
        } else if (SQL_TYPES.has(lower)) {
          pushToken(tokens, 'type', word);
        } else if (line[j] === '(') {
          pushToken(tokens, 'method', word);
        } else {
          pushToken(tokens, 'plain', word);
        }
        i = j;
        continue;
      }

      if (isDigit(ch) && (i === 0 || !/[A-Za-z_]/.test(line[i - 1]))) {
        const end = readNumber(line, i);
        pushToken(tokens, 'number', line.slice(i, end));
        i = end;
        continue;
      }

      if ('=<>!+-*/%,;().'.includes(ch)) {
        pushToken(tokens, 'operator', ch);
        i++;
        continue;
      }

      pushToken(tokens, 'plain', ch);
      i++;
    }
  });

  return tokens;
}

/**
 * Pure, safe tokenizer returning typed tokens for React rendering (no innerHTML).
 */
export function tokenizeCode(code: string, language: string): CodeToken[] {
  const lang = language.toLowerCase();
  if (lang === 'java') return tokenizeJava(code);
  if (lang === 'sql') return tokenizeSql(code);
  if (lang === 'bash' || lang === 'sh' || lang === 'shell') return tokenizeBash(code);
  if (lang === 'text' || lang === 'jshell') return tokenizeJava(code);
  return [{ type: 'plain', value: code }];
}
