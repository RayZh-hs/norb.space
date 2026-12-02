import type { Blockquote, Paragraph, Parent, PhrasingContent, Root, Text } from 'mdast'
import type { Plugin } from 'unified'
import { SKIP, visit } from 'unist-util-visit'

const ANNOTATION_START_RE = /^\|(?:[ \t]+|(?=\r?\n))/
const LINE_PREFIX_RE = /^\|[ \t]+/
const BARE_PIPE_LINE_RE = /^\|[ \t]*$/

function extractAnnotationParagraphs(children: PhrasingContent[]): Paragraph[] {
  const groups: PhrasingContent[][] = [[]]
  let atLineStart = true

  const currentGroup = () => groups[groups.length - 1]

  const appendText = (value: string) => {
    if (!value) return
    const group = currentGroup()
    const prev = group[group.length - 1]
    if (prev && prev.type === 'text') {
      prev.value += value
    } else {
      group.push({ type: 'text', value })
    }
  }

  for (let childIndex = 0; childIndex < children.length; childIndex++) {
    const child = children[childIndex]
    if (child.type === 'break') {
      currentGroup().push(child)
      atLineStart = true
      continue
    }

    if (child.type !== 'text') {
      currentGroup().push(child)
      atLineStart = false
      continue
    }

    const lines = (child as Text).value.split(/\r?\n/)

    for (let i = 0; i < lines.length; i++) {
      const isStartOfLine = i > 0 || atLineStart
      let line = lines[i]

      if (
        isStartOfLine &&
        BARE_PIPE_LINE_RE.test(line) &&
        (i < lines.length - 1 || childIndex === children.length - 1)
      ) {
        if (currentGroup().length > 0) {
          groups.push([])
        }
        continue
      }

      if (isStartOfLine && LINE_PREFIX_RE.test(line)) {
        line = line.replace(LINE_PREFIX_RE, '')
      }

      if (i > 0 && currentGroup().length > 0) {
        appendText('\n')
      }

      if (line) {
        appendText(line)
      }
    }

    atLineStart = false
  }

  const paragraphs: Paragraph[] = []
  for (const group of groups) {
    if (group.length === 0) continue

    const first = group[0]
    if (first.type === 'text') {
      first.value = first.value.replace(/^\n+/, '')
      if (!first.value) group.shift()
    }

    const last = group[group.length - 1]
    if (last && last.type === 'text') {
      last.value = last.value.replace(/\n+$/, '')
      if (!last.value) group.pop()
    }

    if (group.length > 0) {
      paragraphs.push({
        type: 'paragraph',
        children: group
      })
    }
  }

  return paragraphs
}

export const remarkAnnotation: Plugin<[], Root> = function () {
  return function (tree: Root) {
    visit(
      tree,
      'paragraph',
      (node: Paragraph, index: number | undefined, parent: Parent | undefined) => {
        if (!parent || typeof index !== 'number') return
        if (node.children.length === 0) return

        const firstChild = node.children[0]
        if (firstChild.type !== 'text') return
        if (!ANNOTATION_START_RE.test((firstChild as Text).value)) return

        const paragraphs = extractAnnotationParagraphs(node.children)
        if (paragraphs.length === 0) return

        const annotationNode: Blockquote = {
          type: 'blockquote',
          children: paragraphs,
          data: {
            hName: 'aside',
            hProperties: {
              className: ['md-annotation'],
              role: 'note'
            }
          }
        }

        parent.children[index] = annotationNode
        return SKIP
      }
    )
  }
}

export default remarkAnnotation
