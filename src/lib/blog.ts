// ══════════════════════════════════════════════════════════════
//  Đọc bài viết từ các file markdown trong content/blog/
//
//  Bài viết để dạng file markdown thay vì lưu trong database vì site này
//  xuất tĩnh hoàn toàn: nội dung phải có sẵn lúc build thì Google mới đọc
//  được ngay trong HTML.
// ══════════════════════════════════════════════════════════════

import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked, type Tokens } from 'marked';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');
const PUBLIC_DIR = path.join(process.cwd(), 'public');
const dimCache = new Map<string, { width: number; height: number } | null>();

function escAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isSafeHref(href: string): boolean {
  if (!href) return false;
  if (href.startsWith('/') || href.startsWith('#')) return true;
  try {
    const u = new URL(href);
    return u.protocol === 'http:' || u.protocol === 'https:' || u.protocol === 'mailto:';
  } catch {
    return false;
  }
}

/** Đọc kích thước pixel của ảnh PNG/JPEG cục bộ lúc build để tránh CLS. */
function readImageDimensions(srcPath: string): { width: number; height: number } | null {
  if (!srcPath.startsWith('/')) return null;
  if (dimCache.has(srcPath)) return dimCache.get(srcPath) ?? null;

  const abs = path.join(PUBLIC_DIR, srcPath.replace(/^\/+/, ''));
  if (!abs.startsWith(PUBLIC_DIR) || !fs.existsSync(abs)) {
    dimCache.set(srcPath, null);
    return null;
  }

  try {
    const buf = fs.readFileSync(abs);
    // PNG: signature + IHDR
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const dims = { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
      dimCache.set(srcPath, dims);
      return dims;
    }
    // JPEG: scan SOF0..SOF3, SOF5..SOF7, SOF9..SOF11, SOF13..SOF15
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) {
          i += 2;
          continue;
        }
        if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
          const height = buf.readUInt16BE(i + 5);
          const width = buf.readUInt16BE(i + 7);
          const dims = { width, height };
          dimCache.set(srcPath, dims);
          return dims;
        }
        const segLen = buf.readUInt16BE(i + 2);
        if (segLen < 2) break;
        i += 2 + segLen;
      }
    }
  } catch {
    /* ignore unreadable image */
  }

  dimCache.set(srcPath, null);
  return null;
}

const blogMarked = new Marked().use({
  renderer: {
    image({ href, title, text }: Tokens.Image) {
      const safeSrc = isSafeHref(href) ? href : '';
      if (!safeSrc) return escAttr(text || '');
      const dims = readImageDimensions(safeSrc);
      const dimAttrs = dims ? ` width="${dims.width}" height="${dims.height}"` : '';
      const titleAttr = title ? ` title="${escAttr(title)}"` : '';
      return `<img src="${escAttr(safeSrc)}" alt="${escAttr(text || '')}"${titleAttr}${dimAttrs} loading="lazy" decoding="async" />`;
    },
    link(token: Tokens.Link) {
      if (!isSafeHref(token.href)) {
        return escAttr(token.text || '');
      }
      return false;
    },
  },
});

export interface PostMeta {
  slug: string;
  title: string;
  description: string;
  /** Ngày đăng dạng YYYY-MM-DD. Dùng cho sitemap và thứ tự hiển thị. */
  date: string;
  /** Ngày sửa gần nhất, nếu có. */
  updated?: string;
  /** Ảnh đại diện, đường dẫn trong /public. */
  cover?: string;
  /** Nhãn phân loại, ví dụ 'Google Play', 'App Store'. */
  tags: string[];
  /** Số phút đọc ước tính. */
  readingMinutes: number;
  lang: 'vi' | 'en';
}

export interface Post extends PostMeta {
  /** HTML đã dựng sẵn từ markdown. */
  html: string;
}

/** 200 từ/phút là tốc độ đọc trung bình; làm tròn lên, tối thiểu 1 phút. */
function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

function readPostFile(slug: string): Post | null {
  const file = path.join(BLOG_DIR, `${slug}.md`);
  if (!fs.existsSync(file)) return null;

  const raw = fs.readFileSync(file, 'utf8');
  const { data, content } = matter(raw);

  if (!data.title || !data.date) {
    console.warn(`[blog] bỏ qua "${slug}": thiếu title hoặc date trong phần đầu file`);
    return null;
  }

  return {
    slug,
    title: String(data.title),
    description: String(data.description ?? ''),
    date: String(data.date),
    updated: data.updated ? String(data.updated) : undefined,
    cover: data.cover ? String(data.cover) : undefined,
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    lang: data.lang === 'en' ? 'en' : 'vi',
    readingMinutes: estimateReadingMinutes(content),
    html: blogMarked.parse(content, { async: false }) as string,
  };
}

/** Tất cả slug có bài. Dùng cho generateStaticParams. */
export function getAllSlugs(): string[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
}

export function getPost(slug: string): Post | null {
  return readPostFile(slug);
}

/** Danh sách bài, mới nhất trước. */
export function getAllPosts(): PostMeta[] {
  return getAllSlugs()
    .map(readPostFile)
    .filter((p): p is Post => p !== null)
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ html: _html, ...meta }) => meta);
}
