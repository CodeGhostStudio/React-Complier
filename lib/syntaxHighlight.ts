export type TokenKind = 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'prop';

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const JS_TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b(?:import|from|export|default|function|return|const|let|var|if|else|for|while|switch|case|break|new|typeof|instanceof|async|await|try|catch|finally|throw|interface|type|extends|implements|enum|as|true|false|null|undefined)\b|\b\d+(?:\.\d+)?\b|<\/?[A-Za-z][A-Za-z0-9.]*|\/>)/g;

const CSS_TOKEN_REGEX =
  /(\/\*[\s\S]*?\*\/|#[0-9a-fA-F]{3,8}\b|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?(?:px|rem|em|%|vh|vw|ms|s|deg)?\b|([a-z-]+)(?=\s*:)|[.#][a-zA-Z_-][a-zA-Z0-9_-]*)/g;

export function tokenizeCode(code: string, filename: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let lastIndex = 0;

  if (filename.endsWith('.css')) {
    for (const match of code.matchAll(CSS_TOKEN_REGEX)) {
      const idx = match.index ?? 0;
      const text = match[0];
      if (idx > lastIndex) {
        tokens.push({ kind: 'plain', text: code.slice(lastIndex, idx) });
      }
      if (text.startsWith('/*')) {
        tokens.push({ kind: 'comment', text });
      } else if (/^#[0-9a-fA-F]{3,8}$/.test(text)) {
        tokens.push({ kind: 'number', text });
      } else if (text.startsWith('.') || text.startsWith('#')) {
        tokens.push({ kind: 'keyword', text });
      } else if (text.startsWith("'") || text.startsWith('"')) {
        tokens.push({ kind: 'string', text });
      } else if (match[2]) {
        tokens.push({ kind: 'prop', text });
      } else {
        tokens.push({ kind: 'number', text });
      }
      lastIndex = idx + text.length;
    }
    if (lastIndex < code.length) {
      tokens.push({ kind: 'plain', text: code.slice(lastIndex) });
    }
    return tokens;
  }

  for (const match of code.matchAll(JS_TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    const text = match[0];
    if (idx > lastIndex) {
      tokens.push({ kind: 'plain', text: code.slice(lastIndex, idx) });
    }
    if (text.startsWith('//') || text.startsWith('/*')) {
      tokens.push({ kind: 'comment', text });
    } else if (text.startsWith("'") || text.startsWith('"') || text.startsWith('`')) {
      tokens.push({ kind: 'string', text });
    } else if (text.startsWith('<') || text === '/>') {
      tokens.push({ kind: 'tag', text });
    } else if (/^\d/.test(text)) {
      tokens.push({ kind: 'number', text });
    } else {
      tokens.push({ kind: 'keyword', text });
    }
    lastIndex = idx + text.length;
  }
  if (lastIndex < code.length) {
    tokens.push({ kind: 'plain', text: code.slice(lastIndex) });
  }
  return tokens;
}

export function getTokenColor(kind: TokenKind, isDarkMode: boolean): string | undefined {
  if (kind === 'plain') return undefined;
  const dark: Record<Exclude<TokenKind, 'plain'>, string> = {
    comment: '#7D6550',
    string: '#9BD6A8',
    keyword: '#F0C68A',
    number: '#E5A375',
    tag: '#8CC9F2',
    prop: '#E8BA7D',
  };
  const light: Record<Exclude<TokenKind, 'plain'>, string> = {
    comment: '#8E755C',
    string: '#1F6B3A',
    keyword: '#8C4E12',
    number: '#A44618',
    tag: '#1B5A8A',
    prop: '#7E4A16',
  };
  return isDarkMode ? dark[kind] : light[kind];
}
