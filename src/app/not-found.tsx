import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Logo } from '@/components/brand/Logo';
import { buttonVariants } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main id="main-content" className="flex-1 max-w-xl w-full mx-auto px-4 py-20 text-center space-y-5">
        <div className="flex justify-center">
          <Logo variant="symbol" height={56} interactive />
        </div>
        <p className="text-xs font-bold uppercase tracking-widest text-brand-700">404</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900">
          Không tìm thấy trang này
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được di chuyển. Bạn có thể quay về trang chủ hoặc xem các gói Closed Testing từ 300.000đ.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/" className={buttonVariants({ variant: 'primary', size: 'md', cta: true })}>
            Về trang chủ
          </Link>
          <Link href="/services/testing" className={buttonVariants({ variant: 'secondary', size: 'md', cta: true })}>
            Gói Closed Testing
          </Link>
          <Link href="/blog" className={buttonVariants({ variant: 'ghost', size: 'md' })}>
            Hướng dẫn Blog
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
