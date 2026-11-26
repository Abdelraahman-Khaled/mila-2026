'use client';

import Link from './Link';
import Icon from '@/components/Icon';
import Board from '@/components/chess/Board';
import Img from '@/components/Img';
import { useT } from './lang';

/**
 * 404 in the brand's chess language: the knight's L-move lands on a square
 * that isn't on the board. Board, knight and red L-path are the same pieces
 * used across the site.
 */
export default function NotFound() {
  const t = useT();
  return (
    <section className="env-ink nf">
      <div className="wrap nf-grid">
        <div className="nf-copy">
          <p className="mono red">{t('Error 404 · Page not found', 'خطأ 404 · الصفحة غير موجودة')}</p>
          <h1 className="d1">{t('Wrong square.', 'مربع غلط.')}</h1>
          <p className="lede mute">
            {t(
              "The knight jumped to a square that isn't on the board. The page you're looking for has moved or no longer exists.",
              'الحصان قفز لمربع مو موجود على الرقعة. الصفحة اللي تدورها انتقلت أو ما عادت موجودة.',
            )}
          </p>
          <div className="nf-ctas">
            <Link to="/" className="btn">
              {t('Back to the start ', 'ارجع للبداية ')}
              <span className="arr">
                <Icon name="ne" />
              </span>
            </Link>
            <Link to="/work" className="tlink">
              {t('See our work ', 'شوف أعمالنا ')}
              <span className="arr">
                <Icon name="ne" />
              </span>
            </Link>
            <Link to="/contact" className="tlink">
              {t('Talk to us ', 'كلّمنا ')}
              <span className="arr">
                <Icon name="ne" />
              </span>
            </Link>
          </div>
        </div>
        {/* 4×4 board under one empty "off-board" row; the move ends in that row. */}
        <div className="nf-art" aria-hidden="true">
          <div className="nf-board">
            <Board size={4} coords={false} hot={[[2, 1]]} />
          </div>
          <svg className="nf-path" viewBox="0 0 4 5">
            <path d="M2.5 2.5 V0.5 H2.96" />
            <circle cx="2.96" cy="0.5" r=".09" />
          </svg>
          <div className="nf-ghost">404</div>
          <div className="nf-knight">
            <Img name="knight-piece" alt={t('Mila Knight chess knight', 'حصان الشطرنج من ميلا نايت')} />
          </div>
        </div>
      </div>
    </section>
  );
}
