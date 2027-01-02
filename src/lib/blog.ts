import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import readingTime from 'reading-time'

const BLOG_DIR = path.join(process.cwd(), 'content/blog')

export interface BlogPost {
  slug: string
  title: string
  metaTitle?: string
  description: string
  date: string
  dateModified?: string
  author: string
  category: string
  tags: string[]
  targetKeyword?: string
  ogImage?: string
  heroImage?: string
  heroImageAlt?: string
  tldr?: string
  readingTime: string
  featured: boolean
  noIndex?: boolean
  content: string
}

function parsePostFile(slug: string, fileContents: string): BlogPost {
  const { data, content } = matter(fileContents)
  const stats = readingTime(content)
  const targetKeyword =
    data.targetKeyword || data.target_keyword || data.keyword || undefined
  const heroImage = data.heroImage || data.hero_image || data.image || undefined

  return {
    slug,
    title: data.title || '',
    metaTitle: data.metaTitle || data.meta_title || undefined,
    description: data.description || '',
    date: data.date || '',
    dateModified:
      data.dateModified || data.date_modified || data.updatedAt || data.updated_at || undefined,
    author: data.author || 'Audiment Team',
    category: data.category || 'Audit Management',
    tags: Array.isArray(data.tags) ? data.tags : [],
    targetKeyword: typeof targetKeyword === 'string' ? targetKeyword.trim() || undefined : undefined,
    ogImage: data.ogImage || data.og_image || undefined,
    heroImage,
    heroImageAlt: data.heroImageAlt || data.hero_image_alt || undefined,
    tldr: data.tldr || data.quickAnswer || data.quick_answer || undefined,
    readingTime: stats.text,
    featured: data.featured || false,
    noIndex: Boolean(data.noIndex || data.noindex),
    content,
  }
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return []

  const files = fs.readdirSync(BLOG_DIR)
  return files
    .filter(f => f.endsWith('.mdx'))
    .map(filename => {
      const slug = filename.replace('.mdx', '')
      const fullPath = path.join(BLOG_DIR, filename)
      const fileContents = fs.readFileSync(fullPath, 'utf8')
      return parsePostFile(slug, fileContents)
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

export function getPostBySlug(slug: string): BlogPost | null {
  const fullPath = path.join(BLOG_DIR, `${slug}.mdx`)
  if (!fs.existsSync(fullPath)) return null

  const fileContents = fs.readFileSync(fullPath, 'utf8')
  return parsePostFile(slug, fileContents)
}

export function getPostsByCategory(category: string): BlogPost[] {
  return getAllPosts().filter(p => p.category === category)
}
