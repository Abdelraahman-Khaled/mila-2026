'use client';

import Img from '@/components/Img';
import { useT } from '@/components/lang';

/** The knight artwork used on every board (one shared optimised URL). */
export default function KnightPiece() {
  const t = useT();
  return <Img name="knight-piece" alt={t('Mila Knight chess knight', 'حصان الشطرنج من ميلا نايت')} />;
}
