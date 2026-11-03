'use client';

import { useEffect, useRef, useState } from 'react';
import Link from '@/components/Link';
import Board from './Board';
import Piece from './Piece';
import KnightPiece from './KnightPiece';
import useKnight from './useKnight';
import { PROBLEMS, SERVICES, getProject, getService } from '@/lib/data';
import { cellStyle, knightTransform, lPath, sqToXY } from '@/lib/chess';
import Icon from '@/components/Icon';

/** Each opponent piece is a business problem; capture one to see our move. */
export default function ServicesGame({ initial }) {
  const knight = useKnight('g1');
  const valid = initial && PROBLEMS.find((p) => p.id === initial) ? initial : null;
  const [captured, setCaptured] = useState([]);
  const [current, setCurrent] = useState(valid);
  const [hover, setHover] = useState(null);
  const moving = useRef(false);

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
  const hot = aiming ? lPath(knight.pos, sqToXY(aiming.sq)).cells.slice(1) : [];

  const take = (id) => {
    if (moving.current || captured.includes(id)) {
      if (captured.includes(id)) setCurrent(id);
      return;
    }
    moving.current = true;
    const p = PROBLEMS.find((x) => x.id === id);
    knight.move(sqToXY(p.sq), () => {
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
        <div className="board" role="group" aria-label="Services game. Each opponent piece is a business problem.">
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
                  aria-label={`Capture: ${p.q}`}
                  disabled={gone}
                  tabIndex={gone ? -1 : 0}
                >
                  <Piece type={p.piece} />
                  {hover === p.id && !gone && <span className="tip">{p.q}</span>}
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
        <div className="pgame-bar mono">
          <span>
            {'Captured '}
            {captured.length}
            {' / '}
            {PROBLEMS.length}
          </span>
          <button type="button" onClick={reset}>
            Reset board <Icon name="rotate" />
          </button>
        </div>
      </div>
      <div className="pgame-side">
        {shown ? (
          <div key={shown.id} className="pgame-out" aria-live="polite">
            <p className="mono red">Check · the problem</p>
            <p className="d3">“{shown.q}”</p>
            <p className="mono mute" style={{ marginTop: 26 }}>
              {'Our move · '}
              {shown.services.length}
              {' of '}
              {SERVICES.length}
              {' services'}
            </p>
            <div className="movesvc">
              {shown.services.map((id) => (
                <span key={id}>{getService(id).name}</span>
              ))}
            </div>
            <p className="mono mute" style={{ marginTop: 26 }}>
              Checkmate · where we played it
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
            <p className="mono red">How to play</p>
            <p className="d3">Every opponent is a real business problem.</p>
            <p className="mute" style={{ marginTop: 16 }}>
              Pick one. The knight takes it and shows you our move.
            </p>
          </div>
        )}
        <ul className="opplist" aria-label="Opponents">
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
