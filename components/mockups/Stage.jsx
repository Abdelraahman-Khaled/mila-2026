import Img from '@/components/Img';
import Laptop from './Laptop';
import Phone from './Phone';
import { useT } from '@/components/lang';
import { LAPTOP } from '@/lib/assets';

/** Showcase for a project: laptop + phone for web work, a fan of phones otherwise. */
export default function Stage({ p, small }) {
  const t = useT();
  const shotAlt = (kind) => p.short + (kind === 'video' ? t(' video cover', ' · غلاف فيديو') : t(' social design', ' · تصميم سوشيال'));
  const social = p.social || [];
  const video = p.video || [];
  const shots = [...social.map((src) => ({ src, kind: 'post' })), ...video.map((v) => ({ src: v.img, kind: 'video' }))];

  const mockup = LAPTOP[p.slug];
  if (p.web || mockup) {
    const first = shots[0];
    return (
      <div className={'stage-m web' + (small ? ' sm' : '')}>
        <div className="st-lap">
          <Laptop w={p.web?.[0]} mockup={mockup} alt={p.short + t(' website, live site screenshot', ' · لقطة من الموقع المباشر')} />
        </div>
        {first && (
          <Phone
            src={first.src}
            kind={first.kind}
            handle={p.handle || p.short}
            alt={shotAlt(first.kind)}
            className="st-ph"
          />
        )}
        {!first && p.identity && (
          <div className="st-id">
            <Img name={p.logo} alt={p.short + t(' identity', ' · الهوية')} loading="lazy" />
          </div>
        )}
        {!first && p.proof && (
          <div className="st-proof">
            <Img name={p.proof.img} alt={t('WhatsApp message from ', 'رسالة واتساب من ') + p.short} loading="lazy" />
          </div>
        )}
      </div>
    );
  }

  const hero = video.length ? { src: video[0].img, kind: 'video' } : { src: social[0], kind: 'post' };
  const rest = social.filter((s) => hero.kind === 'video' || s !== social[0]);
  const fan = [rest[0] && { src: rest[0], kind: 'post' }, hero, rest[1] && { src: rest[1], kind: 'post' }].filter(Boolean);

  return (
    <div className={'stage-m phones' + (small ? ' sm' : '')}>
      {fan.map((s, i) => (
        <Phone
          key={i}
          src={s.src}
          kind={s.kind}
          handle={p.handle || p.short}
          alt={shotAlt(s.kind)}
          className={'fan f' + i}
        />
      ))}
    </div>
  );
}
