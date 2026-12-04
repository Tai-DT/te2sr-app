import { ApertureLoadingBlock } from '@/components/motion/MotionPrimitives';

export default function RootLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-4">
      <ApertureLoadingBlock size={52} label="TE2SR — Testing to Store Release" />
    </div>
  );
}
