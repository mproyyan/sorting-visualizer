import type { LanguageId } from '../types/visualizer';

export type TokenType =
  | 'keyword'
  | 'type'
  | 'builtin'
  | 'function'
  | 'number'
  | 'operator'
  | 'plain';

export interface Token {
  text: string;
  type: TokenType;
}

const GO_KEYWORDS = new Set([
  'func',
  'for',
  'if',
  'else',
  'return',
  'var',
  'const',
  'range',
  'break',
  'continue',
]);
const GO_TYPES = new Set(['int', 'string', 'bool', 'float64', 'byte']);
const GO_BUILTINS = new Set(['len', 'cap', 'append', 'make', 'copy']);
const GO_LITERALS = new Set(['true', 'false', 'nil']);

const TOKEN_REGEX =
  /([A-Za-z_][A-Za-z0-9_]*|\d+|:=|==|!=|<=|>=|&&|\|\||\+\+|--|[+\-*/%<>=!&|]+|\s+|[^\sA-Za-z0-9_+\-*/%<>=!&|]+)/g;

export function tokenizeLine(line: string, language: LanguageId): Token[] {
  if (language !== 'go' || line.length === 0) {
    return [{ text: line, type: 'plain' }];
  }

  const matches = line.match(TOKEN_REGEX);
  if (!matches) {
    return [{ text: line, type: 'plain' }];
  }

  return matches.map((part, index) => {
    if (/^\d+$/.test(part) || GO_LITERALS.has(part)) {
      return { text: part, type: 'number' };
    }
    if (GO_KEYWORDS.has(part)) {
      return { text: part, type: 'keyword' };
    }
    if (GO_TYPES.has(part)) {
      return { text: part, type: 'type' };
    }
    if (GO_BUILTINS.has(part)) {
      return { text: part, type: 'builtin' };
    }
    if (/^[:=+\-*/%<>&|!]+$/.test(part)) {
      return { text: part, type: 'operator' };
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(part)) {
      const nextPart = matches[index + 1];
      if (nextPart && nextPart.startsWith('(')) {
        return { text: part, type: 'function' };
      }
    }
    return { text: part, type: 'plain' };
  });
}
