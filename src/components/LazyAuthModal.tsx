'use client';

import dynamic from 'next/dynamic';
import { useAuth } from '@/lib/auth';

const AuthModal = dynamic(
  () => import('./AuthModal').then((m) => m.AuthModal),
  { ssr: false },
);

/** Chỉ tải chunk AuthModal + script Google Sign-In khi người dùng mở modal. */
export function LazyAuthModal() {
  const { isAuthModalOpen } = useAuth();
  if (!isAuthModalOpen) return null;
  return <AuthModal />;
}
