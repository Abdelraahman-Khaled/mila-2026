'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from '@/components/Link';
import Board from './Board';
import Piece from './Piece';
import KnightPiece from './KnightPiece';
import useKnight from './useKnight';
import { useContent, useT } from '@/components/lang';
import { cellStyle, knightRoute, knightTransform, sqToXY } from '@/lib/chess';
import Icon from '@/components/Icon';

/** Each opponent piece is a business problem; capture one to see our move. */
export default function ServicesGame({ initial }) {
  const t = useT();
  const { PROBLEMS, SERVICES, getProject, getService } = useContent();
  const knight = useKnight('g1');
  const valid = initial && PROBLEMS.find((p) => p.id === initial) ? initial : null;
  const [captured, setCaptured] = useState([]);
  const [current, setCurrent] = useState(valid);
  const [hover, setHover] = useState(null);
  const moving = useRef(false);
  const boardRef = useRef(null);
  const tipRef = useRef(null);
  const [place, setPlace] = useState({ h: 'c', v: 'up' });

  useEffect(() => {
    if (valid) {
      const p = PROBLEMS.find((x) => x.id === valid);
      knight.reset(p.sq);
      setCaptured([valid]);
      setCurrent(valid);
    }
    // Runs once on mount, like the original.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = PROBLEMS.find((p) => p.id === current);
  const aiming = PROBLEMS.find((p) => p.id === hover && !captured.includes(p.id));

  // Real knight moves: the shortest chain of L-jumps to the piece, never
  // landing on another piece still on the board.
  const routeTo = (p, from = knight.pos) =>
    knightRoute(
      from,
      sqToXY(p.sq),
      PROBLEMS.filter((x) => x.id !== p.id && !captured.includes(x.id)).map((x) => sqToXY(x.sq)),
    );
  const hot = aiming ? routeTo(aiming) : [];

  // Tooltip placement: try above/below the piece, aligned centre/left/right,
  // and keep the first spot that covers no other piece (or the knight) and
  // stays on the board. Runs before paint, so there is no visible jump.
  useLayoutEffect(() => {
    const tip = tipRef.current;
    const board = boardRef.current;
    if (!tip || !board || !aiming) return;
    const btn = tip.parentElement;
    const sq = btn.getBoundingClientRect();
    const bd = board.getBoundingClientRect();
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const gap = sq.height * 0.04;
    const others = [...board.querySelectorAll('.opp:not(.gone), .knight')]
      .filter((el) => el !== btn)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const ix = r.width * 0.18;
        const iy = r.height * 0.12;
        return { l: r.left + ix, r: r.right - ix, t: r.top + iy, b: r.bottom - iy };
      });
    const [x] = sqToXY(aiming.sq);
    const order = x <= 2 ? ['l', 'c', 'r'] : x >= 5 ? ['r', 'c', 'l'] : ['c', 'l', 'r'];
    let best = null;
    for (const v of ['up', 'down']) {
      for (const hz of order) {
        const top = v === 'up' ? sq.top - gap - h : sq.bottom + gap;
        const left = hz === 'c' ? sq.left + sq.width / 2 - w / 2 : hz === 'l' ? sq.left : sq.right - w;
        const r = { l: left, r: left + w, t: top, b: top + h };
        const outside =
          Math.max(0, bd.left - r.l) + Math.max(0, r.r - bd.right) + Math.max(0, bd.top - r.t) + Math.max(0, r.b - bd.bottom);
        const overlap = others.reduce(
          (sum, o) => sum + Math.max(0, Math.min(r.r, o.r) - Math.max(r.l, o.l)) * Math.max(0, Math.min(r.b, o.b) - Math.max(r.t, o.t)),
          0,
        );
        const score = outside * 1000 + overlap;
        if (!best || score < best.score) best = { score, h: hz, v };
      }
    }
    setPlace((p) => (p.h === best.h && p.v === best.v ? p : { h: best.h, v: best.v }));
  }, [aiming, captured, knight.pos]);

  const take = (id) => {
    if (moving.current || captured.includes(id)) {
      if (captured.includes(id)) setCurrent(id);
      return;
    }
    moving.current = true;
    const p = PROBLEMS.find((x) => x.id === id);
    knight.moveAlong(routeTo(p), () => {
      setCaptured((c) => [...c, id]);
      setCurrent(id);
      moving.current = false;
    });
  };
  const reset = () => {
    knight.reset('g1');
    setCaptured([]);
    setCurrent(null);
  };

  return (
    <div className="pgame">
      <div className="pgame-board">
        <div className="board" ref={boardRef} role="group" aria-label={t('Services game. Each opponent piece is a business problem.', 'لعبة الخدمات. كل قطعة خصم هي مشكلة بزنس.')} dir="ltr">
          <Board hot={hot}>
            {PROBLEMS.map((p) => {
              const [x, y] = sqToXY(p.sq);
              const gone = captured.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={'opp' + (gone ? ' gone' : '') + (hover === p.id ? ' on' : '')}
                  style={cellStyle(x, y)}
                  onClick={() => take(p.id)}
                  onMouseEnter={() => setHover(p.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(p.id)}
                  onBlur={() => setHover(null)}
                  aria-label={t('Capture: ', 'خذ: ') + p.q}
                  disabled={gone}
                  tabIndex={gone ? -1 : 0}
                >
                  <Piece type={p.piece} />
                  {hover === p.id && !gone && (
                    <span ref={tipRef} className="tip" data-h={place.h} data-v={place.v}>
                      {p.q}
                    </span>
                  )}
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
        {/* Phones: the question shows here instead of a tooltip over the small board. */}
        <p className={"pgame-hint" + (aiming ? " on" : "")} aria-hidden="true">
          {aiming ? aiming.q : t('Tap a piece to take it.', 'اضغط على قطعة عشان تاخذها.')}
        </p>
        <div className="pgame-bar mono">
          <span>
            {t('Captured ', 'المأخوذ ')}
            {captured.length}
            {' / '}
            {PROBLEMS.length}
          </span>
          <button type="button" onClick={reset}>
            {t('Reset board', 'أعد الرقعة')} <Icon name="rotate" />
          </button>
        </div>
      </div>
      <div className="pgame-side">
        {shown ? (
          <div key={shown.id} className="pgame-out" aria-live="polite">
            <p className="mono red">{t('Check · the problem', 'كش · المشكلة')}</p>
            <p className="d3">“{shown.q}”</p>
            <p className="mono mute" style={{ marginTop: 26 }}>
              {t(
                `Our move · ${shown.services.length} of ${SERVICES.length} services`,
                `نقلتنا · ${shown.services.length} من ${SERVICES.length} خدمات`,
              )}
            </p>
            <div className="movesvc">
              {shown.services.map((id) => (
                <span key={id}>{getService(id).name}</span>
              ))}
            </div>
            <p className="mono mute" style={{ marginTop: 26 }}>
              {t('Checkmate · where we played it', 'كش ملك · وين لعبناها')}
            </p>
            <p className="pres">{shown.result}</p>
            <div style={{ marginTop: 14, display: 'flex', gap: 18, flexWrap: 'wrap' }}>
              {shown.proof.map((slug) => (
                <Link key={slug} to={'/work/' + slug} className="tlink">
                  {getProject(slug).short} <span className="arr"><Icon name="ne" /></span>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="pgame-intro">
            <p className="mono red">{t('How to play', 'طريقة اللعب')}</p>
            <p className="d3">{t('Every opponent is a real business problem.', 'كل خصم هو مشكلة بزنس حقيقية.')}</p>
            <p className="mute" style={{ marginTop: 16 }}>
              {t('Pick one. The knight takes it and shows you our move.', 'اختر وحدة. الحصان ياخذها ويوريك نقلتنا.')}
            </p>
          </div>
        )}
        <ul className="opplist" aria-label={t('Opponents', 'الخصوم')}>
          {PROBLEMS.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className={(captured.includes(p.id) ? 'gone ' : '') + (current === p.id ? 'cur' : '')}
                onClick={() => take(p.id)}
                onMouseEnter={() => setHover(p.id)}
                onMouseLeave={() => setHover(null)}
              >
                <Piece type={p.piece} />
                <span>{p.q}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
