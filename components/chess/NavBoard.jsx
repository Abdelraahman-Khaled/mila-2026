'use client';

import { useState } from 'react';
import { useNav } from '@/components/nav';
import { useT } from '@/components/lang';
import Board from './Board';
import Piece from './Piece';
import KnightPiece from './KnightPiece';
import useKnight from './useKnight';
import { NAV_PIECES, NAV_SQUARES, cellStyle, isDark, knightTransform, lPath, sqToXY } from '@/lib/chess';

/** Home: "Pick a square" — move the knight to open a page. */
export default function NavBoard({ children }) {
  const { go } = useNav();
  const t = useT();
  const knight = useKnight('d4');
  const [hover, setHover] = useState(null);
  const [moving, setMoving] = useState(false);
  const target = NAV_SQUARES.find((s) => s.sq === hover);
  const hot = target ? lPath(knight.pos, sqToXY(target.sq)).cells.slice(1) : [];

  const play = (s) => {
    if (moving) return;
    setMoving(true);
    knight.move(sqToXY(s.sq), () => {
      go(s.to);
      setTimeout(() => {
        knight.reset('d4');
        setMoving(false);
        setHover(null);
      }, 900);
    });
  };

  return (
    <div className="navboard2">
      <div className="nb-left">
        {children}
        <div className="movelist">
          <p className="mono red">{t('Your move · click a red square', 'دورك · اضغط على مربع أحمر')}</p>
          <ol>
            {NAV_SQUARES.map((s) => (
              <li key={s.sq}>
                <button
                  type="button"
                  className={hover === s.sq ? 'on' : ''}
                  onMouseEnter={() => setHover(s.sq)}
                  onMouseLeave={() => setHover(null)}
                  onClick={() => play(s)}
                >
                  <span className="mono">N{s.sq}</span>
                  <b>{t(s.label, s.labelAr)}</b>
                  <em>{t(s.note, s.noteAr)}</em>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="nb-right">
        <div className="board" role="group" aria-label={t('Chessboard navigation. Move the knight to open a page.', 'تنقّل على رقعة الشطرنج. حرّك الحصان عشان تفتح صفحة.')} dir="ltr">
          <Board hot={hot}>
            {NAV_PIECES.map(([sq, type]) => {
              const [x, y] = sqToXY(sq);
              return (
                <div key={sq} className="pc" style={cellStyle(x, y)}>
                  <Piece type={type} />
                </div>
              );
            })}
            {NAV_SQUARES.map((s) => {
              const [x, y] = sqToXY(s.sq);
              return (
                <button
                  key={s.sq}
                  type="button"
                  className={'tgt' + (isDark(x, y) ? ' dk' : '') + (hover === s.sq ? ' on' : '')}
                  style={cellStyle(x, y)}
                  onMouseEnter={() => setHover(s.sq)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(s.sq)}
                  onBlur={() => setHover(null)}
                  onClick={() => play(s)}
                  aria-label={t(`Move the knight to ${s.sq}: ${s.label}`, `حرّك الحصان إلى ${s.sq}: ${s.labelAr}`)}
                >
                  <i />
                  <span>{t(s.label, s.labelAr)}</span>
                </button>
              );
            })}
            <div
              className="knight"
              ref={knight.ref}
              style={{ ...cellStyle(0, 0), transform: knightTransform(knight.pos[0], knight.pos[1]) }}
              aria-hidden="true"
            >
              <KnightPiece />
            </div>
          </Board>
        </div>
      </div>
    </div>
  );
}
