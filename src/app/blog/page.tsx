import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Badge } from '@/components/ui/Badge';
import { AnimatedAperture } from '@/components/brand/AnimatedAperture';
import { RevealGrid, RevealItem, ScrollProgressBar } from '@/components/motion/MotionPrimitives';
import { organizationSchema } from '@/lib/structured-data';
import { getAllPosts } from '@/lib/blog';
import { Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Hướng dẫn đưa app lên Store',
  description:
    'Bài viết về closed testing Google Play, quy trình duyệt App Store, ASO và những lỗi khiến app bị từ chối — viết từ kinh nghiệm làm thật, kèm ảnh chụp màn hình.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Hướng dẫn đưa app lên Store — TE2SR',
    description: 'Closed testing Google Play, quy trình duyệt App Store, ASO — viết từ kinh nghiệm làm thật.',
    url: 'https://te2sr.com/blog',
  },
};

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

function renderCard(p: ReturnType<typeof getAllPosts>[number]) {
  const thumb = p.cover || '/images/blog-store-guide.webp';
  return (
    <RevealItem key={p.slug} className="flex">
      <article className="group flex flex-col w-full rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden hover:-translate-y-1 hover:border-brand-600/40 hover:shadow-md transition-[transform,box-shadow,border-color] duration-200">
        <Link href={`/blog/${p.slug}`} className="flex flex-col justify-between h-full">
          <div>
            <div className="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
              <img
                src={thumb}
                alt={p.title}
                width={1200}
                height={675}
                className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="p-5 sm:p-6">
              {p.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-2.5">
                  {p.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              <h2 className="text-lg font-bold font-display text-slate-900 leading-snug group-hover:text-brand-700 transition-colors">
                {p.title}
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-3">
                {p.description}
              </p>
            </div>
          </div>

          <div className="px-5 sm:px-6 pb-5 pt-2 flex items-center gap-3 text-xs text-slate-600 font-medium border-t border-slate-100 mt-auto">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden />
              {formatDate(p.date)}
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden />
              {p.readingMinutes} {p.lang === 'en' ? 'min read' : 'phút đọc'}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-brand-700 font-semibold">
              {p.lang === 'en' ? 'Read' : 'Đọc tiếp'}
              <ArrowRight className="w-3.5 h-3.5" aria-hidden />
            </span>
          </div>
        </Link>
      </article>
    </RevealItem>
  );
}

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const viPosts = posts.filter((p) => p.lang !== 'en');
  const enPosts = posts.filter((p) => p.lang === 'en');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <JsonLd data={organizationSchema} />
      <ScrollProgressBar />
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Editorial Magazine Header */}
        <section className="bg-white bg-aperture-grid border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <header className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2.5">
                <AnimatedAperture size={22} mode="intro" className="shrink-0" />
                <Badge tone="info" className="uppercase tracking-wider">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden />
                  <span>Kiến thức đưa app lên Store</span>
                </Badge>
              </div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-display tracking-tight leading-[1.15]">
                Hướng dẫn từ việc làm thật
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[62ch]">
                Những gì chúng tôi gặp khi đưa app của khách qua closed testing và vòng duyệt của Google
                Play, App Store. Có ảnh chụp màn hình thật, không viết chung chung.
              </p>
            </header>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden shadow-md aspect-[16/9]">
                <img
                  src="/images/blog-store-guide.webp"
                  alt="Bộ tài liệu chuẩn hóa quy trình kiểm thử và phát hành app"
                  width={1200}
                  height={675}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {posts.length === 0 ? (
            <p className="text-sm text-slate-600">Chưa có bài viết nào.</p>
          ) : (
            <>
              <RevealGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {viPosts.map(renderCard)}
              </RevealGrid>

              {enPosts.length > 0 && (
                <section className="mt-16 pt-10 border-t border-slate-200">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-6 font-display">
                    In English
                  </h2>
                  <RevealGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {enPosts.map(renderCard)}
                  </RevealGrid>
                </section>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
