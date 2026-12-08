import type { APIRoute, GetStaticPaths } from 'astro'
import { readdir, readFile } from 'node:fs/promises'
import { extname, relative, resolve, sep } from 'node:path'

export const prerender = true

const TALKS_ROOT = resolve(process.cwd(), 'src', 'content', 'talks')

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf'
}

async function collectFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => [])
  const files: string[] = []
  for (const entry of entries) {
    const full = resolve(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(full)))
    } else if (entry.isFile()) {
      files.push(full)
    }
  }
  return files
}

export const getStaticPaths: GetStaticPaths = async () => {
  const talkDirs = await readdir(TALKS_ROOT, { withFileTypes: true }).catch(() => [])
  const paths: Array<{ params: { slug: string; file: string }; props: { absPath: string } }> = []

  for (const dir of talkDirs) {
    if (!dir.isDirectory()) continue
    const assetsRoot = resolve(TALKS_ROOT, dir.name, 'assets')
    const files = await collectFiles(assetsRoot)
    for (const absPath of files) {
      const rel = relative(assetsRoot, absPath).split(sep).join('/')
      paths.push({
        params: { slug: dir.name, file: rel },
        props: { absPath }
      })
    }
  }

  return paths
}

export const GET: APIRoute = async ({ props }) => {
  const absPath = (props as { absPath?: string }).absPath
  if (!absPath) {
    return new Response('Not found', { status: 404 })
  }

  const data = await readFile(absPath)
  const contentType = MIME_TYPES[extname(absPath).toLowerCase()] || 'application/octet-stream'

  return new Response(new Uint8Array(data), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400'
    }
  })
}
