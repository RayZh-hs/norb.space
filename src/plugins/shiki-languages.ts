import type { LanguageRegistration } from 'shiki'

export const ebnfLanguage: LanguageRegistration = {
  name: 'ebnf',
  aliases: ['bnf'],
  displayName: 'EBNF',
  scopeName: 'source.ebnf',
  patterns: [
    { include: '#comments' },
    { include: '#strings' },
    { include: '#special-sequence' },
    { include: '#hex-literal' },
    { include: '#rule-definition' },
    { include: '#angle-nonterminal' },
    { include: '#numbers' },
    { include: '#operators' },
    { include: '#punctuation' },
    { include: '#nonterminal' }
  ],
  repository: {
    comments: {
      patterns: [
        {
          name: 'comment.block.ebnf',
          begin: '\\(\\*',
          end: '\\*\\)'
        },
        {
          name: 'comment.block.ebnf',
          begin: '/\\*',
          end: '\\*/'
        },
        {
          name: 'comment.line.double-slash.ebnf',
          match: '//.*$'
        },
        {
          name: 'comment.line.number-sign.ebnf',
          match: '(?<!\\S)#(?!x[0-9A-Fa-f]).*$'
        }
      ]
    },
    strings: {
      patterns: [
        {
          name: 'string.quoted.double.ebnf',
          begin: '"',
          end: '"',
          patterns: [
            {
              name: 'constant.character.escape.ebnf',
              match: '\\\\.'
            }
          ]
        },
        {
          name: 'string.quoted.single.ebnf',
          begin: "'",
          end: "'",
          patterns: [
            {
              name: 'constant.character.escape.ebnf',
              match: '\\\\.'
            }
          ]
        },
        {
          name: 'string.quoted.other.ebnf',
          begin: '`',
          end: '`'
        }
      ]
    },
    'special-sequence': {
      name: 'string.other.special-sequence.ebnf',
      match: '\\?\\s+[^?\\r\\n]+?\\s+\\?'
    },
    'hex-literal': {
      name: 'constant.character.escape.ebnf',
      match: '#x[0-9A-Fa-f]+'
    },
    'rule-definition': {
      patterns: [
        {
          match: '^(\\s*)(<)([A-Za-z_][A-Za-z0-9_\\s-]*)(>)(\\s*)(::=|:=|->|→|=)',
          captures: {
            2: { name: 'punctuation.definition.tag.ebnf' },
            3: { name: 'entity.name.type.ebnf' },
            4: { name: 'punctuation.definition.tag.ebnf' },
            6: { name: 'keyword.operator.assignment.ebnf' }
          }
        },
        {
          match: '^(\\s*)([A-Za-z_][A-Za-z0-9_-]*)(\\s*)(::=|:=|->|→|=)',
          captures: {
            2: { name: 'entity.name.type.ebnf' },
            4: { name: 'keyword.operator.assignment.ebnf' }
          }
        }
      ]
    },
    'angle-nonterminal': {
      match: '(<)([A-Za-z_][A-Za-z0-9_\\s-]*)(>)',
      captures: {
        1: { name: 'punctuation.definition.tag.ebnf' },
        2: { name: 'variable.ebnf' },
        3: { name: 'punctuation.definition.tag.ebnf' }
      }
    },
    numbers: {
      name: 'constant.numeric.ebnf',
      match: '\\b\\d+\\b'
    },
    operators: {
      patterns: [
        {
          name: 'keyword.operator.assignment.ebnf',
          match: '::=|:=|->|→|='
        },
        {
          name: 'keyword.operator.ebnf',
          match: '\\||\\*|\\+|\\?|-|~|!|/'
        }
      ]
    },
    punctuation: {
      patterns: [
        {
          name: 'punctuation.section.brackets.ebnf',
          match: '[\\[\\](){}]'
        },
        {
          name: 'punctuation.terminator.ebnf',
          match: '[;,.]'
        }
      ]
    },
    nonterminal: {
      name: 'variable.ebnf',
      match: '\\b[A-Za-z_][A-Za-z0-9_-]*\\b'
    }
  }
}

export const abnfLanguage: LanguageRegistration = {
  name: 'abnf',
  displayName: 'ABNF',
  scopeName: 'source.abnf',
  patterns: [
    { include: '#strings' },
    { include: '#comments' },
    { include: '#numeric-values' },
    { include: '#rule-definition' },
    { include: '#prose-value' },
    { include: '#repetition' },
    { include: '#operators' },
    { include: '#punctuation' },
    { include: '#nonterminal' }
  ],
  repository: {
    strings: {
      patterns: [
        {
          match: '(%[is])("[^"\\r\\n]*")',
          captures: {
            1: { name: 'storage.type.string.abnf' },
            2: { name: 'string.quoted.double.abnf' }
          }
        },
        {
          name: 'string.quoted.double.abnf',
          begin: '"',
          end: '"',
          patterns: [
            {
              name: 'constant.character.escape.abnf',
              match: '\\\\.'
            }
          ]
        },
        {
          name: 'string.quoted.single.abnf',
          begin: "'",
          end: "'",
          patterns: [
            {
              name: 'constant.character.escape.abnf',
              match: '\\\\.'
            }
          ]
        }
      ]
    },
    comments: {
      name: 'comment.line.semicolon.abnf',
      match: ';.*$'
    },
    'numeric-values': {
      patterns: [
        {
          name: 'constant.numeric.binary.abnf',
          match: '%b[01]+(?:-[01]+|(?:\\.[01]+)*)'
        },
        {
          name: 'constant.numeric.decimal.abnf',
          match: '%d[0-9]+(?:-[0-9]+|(?:\\.[0-9]+)*)'
        },
        {
          name: 'constant.numeric.hex.abnf',
          match: '%x[0-9A-Fa-f]+(?:-[0-9A-Fa-f]+|(?:\\.[0-9A-Fa-f]+)*)'
        }
      ]
    },
    'rule-definition': {
      match: '^(\\s*)([A-Za-z][A-Za-z0-9_-]*)(\\s*)(::=|=/|=)',
      captures: {
        2: { name: 'entity.name.type.abnf' },
        4: { name: 'keyword.operator.assignment.abnf' }
      }
    },
    'prose-value': {
      name: 'string.other.prose.abnf',
      match: '<[^<>\\r\\n]+>'
    },
    repetition: {
      patterns: [
        {
          match: '(\\d*)(\\*)(\\d*)',
          captures: {
            1: { name: 'constant.numeric.abnf' },
            2: { name: 'keyword.operator.quantifier.abnf' },
            3: { name: 'constant.numeric.abnf' }
          }
        },
        {
          name: 'constant.numeric.abnf',
          match: '\\b\\d+\\b'
        }
      ]
    },
    operators: {
      patterns: [
        {
          name: 'keyword.operator.assignment.abnf',
          match: '::=|=/|='
        },
        {
          name: 'keyword.operator.abnf',
          match: '[/|+?-]'
        }
      ]
    },
    punctuation: {
      name: 'punctuation.section.brackets.abnf',
      match: '[\\[\\]()]'
    },
    nonterminal: {
      name: 'variable.abnf',
      match: '\\b[A-Za-z][A-Za-z0-9_-]*\\b'
    }
  }
}

export const customShikiLanguages: LanguageRegistration[] = [ebnfLanguage, abnfLanguage]
