import { createElement, Fragment, type ReactNode } from 'react';

function m(
  tag: string,
  props: Record<string, unknown> | null,
  ...children: ReactNode[]
): ReactNode {
  return createElement(tag, props, ...children);
}

interface MathRendererProps {
  latex: string;
  display?: boolean;
}

const SYMBOL_MAP: Record<string, string> = {
  times: '×',
  cdot: '·',
  div: '÷',
  pm: '±',
  mp: '∓',
  leq: '≤',
  le: '≤',
  geq: '≥',
  ge: '≥',
  neq: '≠',
  ne: '≠',
  approx: '≈',
  equiv: '≡',
  sim: '∼',
  infty: '∞',
  in: '∈',
  notin: '∉',
  subset: '⊂',
  subseteq: '⊆',
  supset: '⊃',
  supseteq: '⊇',
  cup: '∪',
  cap: '∩',
  emptyset: '∅',
  forall: '∀',
  exists: '∃',
  land: '∧',
  lor: '∨',
  neg: '¬',
  rightarrow: '→',
  to: '→',
  leftarrow: '←',
  leftrightarrow: '↔',
  Rightarrow: '⇒',
  Leftarrow: '⇐',
  Leftrightarrow: '⇔',
  mapsto: '↦',
  sum: '∑',
  prod: '∏',
  lfloor: '⌊',
  rfloor: '⌋',
  lceil: '⌈',
  rceil: '⌉',
  langle: '⟨',
  rangle: '⟩',
  dots: '…',
  ldots: '…',
  cdots: '⋯',
  Theta: 'Θ',
  theta: 'θ',
  Omega: 'Ω',
  omega: 'ω',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  Delta: 'Δ',
  epsilon: 'ε',
  varepsilon: 'ε',
  lambda: 'λ',
  mu: 'μ',
  pi: 'π',
  sigma: 'σ',
  Sigma: 'Σ',
  phi: 'φ',
  psi: 'ψ',
  rho: 'ρ',
  tau: 'τ',
  '{': '{',
  '}': '}',
  '%': '%',
  '&': '&',
  _: '_',
  ' ': ' ',
  ',': ' ',
  ';': ' ',
  ':': ' ',
  '!': '',
  quad: '  ',
  qquad: '    ',
};

const FUNCTION_NAMES = new Set([
  'log',
  'ln',
  'lg',
  'exp',
  'sin',
  'cos',
  'tan',
  'min',
  'max',
  'sup',
  'inf',
  'lim',
  'gcd',
  'mod',
  'bmod',
  'Pr',
]);

class LatexParser {
  private pos = 0;
  private keyCounter = 0;

  constructor(private readonly input: string) {}

  private nextKey(prefix: string): string {
    return `${prefix}-${this.keyCounter++}`;
  }

  private skipWhitespace(): void {
    while (this.pos < this.input.length && /\s/.test(this.input[this.pos])) {
      this.pos += 1;
    }
  }

  private readBracedGroup(): string {
    this.skipWhitespace();
    if (this.input[this.pos] !== '{') {
      const ch = this.input[this.pos] ?? '';
      this.pos += 1;
      return ch;
    }
    this.pos += 1; // skip '{'
    let depth = 1;
    const start = this.pos;
    while (this.pos < this.input.length && depth > 0) {
      const ch = this.input[this.pos];
      if (ch === '\\' && this.pos + 1 < this.input.length) {
        this.pos += 2;
        continue;
      }
      if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      if (depth > 0) this.pos += 1;
    }
    const content = this.input.slice(start, this.pos);
    if (this.input[this.pos] === '}') this.pos += 1;
    return content;
  }

  private readBracketGroup(): string | null {
    this.skipWhitespace();
    if (this.input[this.pos] !== '[') return null;
    this.pos += 1;
    const start = this.pos;
    while (this.pos < this.input.length && this.input[this.pos] !== ']') {
      this.pos += 1;
    }
    const content = this.input.slice(start, this.pos);
    if (this.input[this.pos] === ']') this.pos += 1;
    return content;
  }

  private parseAtom(): ReactNode {
    this.skipWhitespace();
    if (this.pos >= this.input.length) return null;

    const ch = this.input[this.pos];

    if (ch === '{') {
      const group = this.readBracedGroup();
      return m('mrow', { key: this.nextKey('grp') }, ...parseLatexToNodes(group));
    }

    if (ch === '\\') {
      this.pos += 1;
      if (this.pos >= this.input.length) return null;

      // Single-char escaped symbol
      if (!/[a-zA-Z]/.test(this.input[this.pos])) {
        const sym = this.input[this.pos];
        this.pos += 1;
        if (sym === '\\') {
          return m('mspace', { key: this.nextKey('br'), linebreak: 'newline' });
        }
        return m('mo', { key: this.nextKey('esc') }, SYMBOL_MAP[sym] ?? sym);
      }

      const start = this.pos;
      while (this.pos < this.input.length && /[a-zA-Z]/.test(this.input[this.pos])) {
        this.pos += 1;
      }
      const cmd = this.input.slice(start, this.pos);

      if (cmd === 'left' || cmd === 'right') {
        this.skipWhitespace();
        const delim = this.input[this.pos] ?? '';
        if (delim === '\\') {
          this.pos += 1;
          const dStart = this.pos;
          while (this.pos < this.input.length && /[a-zA-Z]/.test(this.input[this.pos])) {
            this.pos += 1;
          }
          const dCmd = this.input.slice(dStart, this.pos);
          return m('mo', { key: this.nextKey('delim') }, SYMBOL_MAP[dCmd] ?? dCmd);
        }
        if (delim === '.') {
          this.pos += 1;
          return null;
        }
        this.pos += 1;
        return m('mo', { key: this.nextKey('delim') }, delim);
      }

      if (cmd === 'text' || cmd === 'mathrm' || cmd === 'mathbf' || cmd === 'mathit') {
        const textVal = this.readBracedGroup();
        const fontWeight = cmd === 'mathbf' ? 'bold' : undefined;
        return m(
          'mtext',
          { key: this.nextKey('txt'), style: fontWeight ? { fontWeight } : undefined },
          textVal,
        );
      }

      if (cmd === 'frac' || cmd === 'dfrac' || cmd === 'tfrac') {
        const num = this.readBracedGroup();
        const den = this.readBracedGroup();
        return m(
          'mfrac',
          { key: this.nextKey('frac') },
          m('mrow', null, ...parseLatexToNodes(num)),
          m('mrow', null, ...parseLatexToNodes(den)),
        );
      }

      if (cmd === 'sqrt') {
        const rootIdx = this.readBracketGroup();
        const inner = this.readBracedGroup();
        if (rootIdx !== null) {
          return m(
            'mroot',
            { key: this.nextKey('mroot') },
            m('mrow', null, ...parseLatexToNodes(inner)),
            m('mrow', null, ...parseLatexToNodes(rootIdx)),
          );
        }
        return m('msqrt', { key: this.nextKey('sqrt') }, m('mrow', null, ...parseLatexToNodes(inner)));
      }

      if (FUNCTION_NAMES.has(cmd)) {
        return m('mi', { key: this.nextKey('fn'), mathvariant: 'normal' }, cmd);
      }

      if (cmd in SYMBOL_MAP) {
        const mapped = SYMBOL_MAP[cmd];
        if (!mapped.trim()) {
          return m('mspace', { key: this.nextKey('sp'), width: '0.25em' });
        }
        return m('mo', { key: this.nextKey('sym') }, mapped);
      }

      return m('mi', { key: this.nextKey('cmd') }, cmd);
    }

    // Numbers
    if (/[0-9]/.test(ch)) {
      const start = this.pos;
      while (this.pos < this.input.length && /[0-9.]/.test(this.input[this.pos])) {
        this.pos += 1;
      }
      return m('mn', { key: this.nextKey('num') }, this.input.slice(start, this.pos));
    }

    // Identifiers
    if (/[a-zA-Z]/.test(ch)) {
      this.pos += 1;
      return m('mi', { key: this.nextKey('id') }, ch);
    }

    // Operators & punctuation
    this.pos += 1;
    return m('mo', { key: this.nextKey('op') }, ch);
  }

  public parse(): ReactNode[] {
    const nodes: ReactNode[] = [];
    while (this.pos < this.input.length) {
      this.skipWhitespace();
      if (this.pos >= this.input.length) break;

      let base = this.parseAtom();
      if (base === null) continue;

      // Handle optional _subscript and ^superscript in either order
      let sub: ReactNode | null = null;
      let sup: ReactNode | null = null;

      for (let k = 0; k < 2; k += 1) {
        this.skipWhitespace();
        const nextCh = this.input[this.pos];
        if (nextCh === '_' && sub === null) {
          this.pos += 1;
          sub = this.parseAtom() ?? m('mrow', null);
        } else if (nextCh === '^' && sup === null) {
          this.pos += 1;
          sup = this.parseAtom() ?? m('mrow', null);
        } else {
          break;
        }
      }

      if (sub !== null && sup !== null) {
        base = m('msubsup', { key: this.nextKey('subsup') }, base, sub, sup);
      } else if (sub !== null) {
        base = m('msub', { key: this.nextKey('sub') }, base, sub);
      } else if (sup !== null) {
        base = m('msup', { key: this.nextKey('sup') }, base, sup);
      }

      nodes.push(base);
    }
    return nodes;
  }
}

function parseLatexToNodes(latex: string): ReactNode[] {
  return new LatexParser(latex).parse();
}

export function MathRenderer({ latex, display = false }: MathRendererProps) {
  const rendered = parseLatexToNodes(latex.trim());
  const row = m('mrow', null, ...rendered.map((node, idx) => <Fragment key={idx}>{node}</Fragment>));

  if (display) {
    return (
      <div className="my-3 overflow-x-auto rounded-none border border-[#E0E0E0] bg-white px-4 py-3 text-center text-base text-gray-900 shadow-[var(--elevation-1)]">
        {m('math', { display: 'block' }, row)}
      </div>
    );
  }

  return (
    <span className="mx-0.5 inline-flex items-baseline font-medium text-[#3730A3]">
      {m('math', { display: 'inline' }, row)}
    </span>
  );
}
