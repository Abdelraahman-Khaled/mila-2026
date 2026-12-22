'use client';

import { CdnPicture } from '@/components/CdnMedia';
import VideoPlayer from '@/components/VideoPlayer';
import { useLightbox } from '@/components/Lightbox';
import { useLang } from '@/components/lang';

const LABELS_AR = {
  '': 'أعمال مختارة',
  designs: 'التصاميم',
  social: 'السوشيال ميديا',
  videos: 'الفيديوهات',
  posts: 'المنشورات',
  carousel: 'الكاروسيل',
  banner: 'البانر',
  'id-cards': 'بطاقات التعريف',
  countdown: 'العد التنازلي',
  'seamless-expo': 'معرض سيملس',
  'screen-videos': 'فيديوهات الشاشات',
  branding: 'الهوية البصرية',
  'black-friday': 'عروض الجمعة البيضاء',
  'year-end-offers': 'عروض نهاية السنة',
};

const LABELS = {
  '': 'Selected work',
  designs: 'Designs',
  social: 'Social media',
  videos: 'Videos',
  posts: 'Posts',
  carousel: 'Carousel',
  banner: 'Banner',
  'id-cards': 'ID cards',
  countdown: 'Countdown',
  'seamless-expo': 'Seamless expo',
  'screen-videos': 'Screen videos',
  branding: 'Brand identity',
  'black-friday': 'White Friday offers',
  'year-end-offers': 'Year-end offers',
};

const label = (id, lang) =>
  id
    .split('/')
    .map((part) => (lang === 'ar' ? LABELS_AR[part] : null) ?? LABELS[part] ?? part.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()))
    .join(' · ');

// One tile shape per collection: the median image ratio, so most images are
// shown whole and the odd ones are only lightly cropped (lightbox shows them in full).
function tileRatio(images) {
  const r = images
    .filter((m) => m.width && m.height)
    .map((m) => m.width / m.height)
    .sort((a, b) => a - b);
  if (!r.length) return '4 / 5';
  return String(+r[Math.floor((r.length - 1) / 2)].toFixed(4));
}

/** Images + videos from the CDN, grouped by collection, in an even grid. Images open the lightbox. */
export default function WorkGallery({ name, collections }) {
  const open = useLightbox();
  const lang = useLang();
  const groups = collections
    .map((c) => ({ ...c, media: c.media.filter((m) => m.kind !== 'document') }))
    .filter((c) => c.media.length);
  if (!groups.length) return null;

  return (
    <div className="wgal-wrap">
      {groups.map((c) => {
        const images = c.media.filter((m) => m.kind === 'image');
        const items = images.map((m) => ({ media: m, alt: `${name} · ${m.alt}` }));
        const onlyVideos = !images.length;
        // Same tile shape for every item in the collection (videos included).
        const ratio = tileRatio(onlyVideos ? c.media : images);
        const cls = onlyVideos ? 'wgal wgal-videos' : Number(ratio) > 1.4 ? 'wgal wgal-wide' : 'wgal';
        return (
          <div key={c.id} className="wcol">
            {groups.length > 1 && <h3 className="mono wcol-h">{label(c.id, lang)}</h3>}
            <div className={cls} style={{ '--ar': ratio }}>
              {c.media.map((m) =>
                m.kind === 'video' ? (
                  <div key={m.id} className="frame wgal-item">
                    <VideoPlayer media={m} title={`${name} · ${m.alt}`} ratio={onlyVideos ? ratio : undefined} />
                  </div>
                ) : (
                  <button
                    key={m.id}
                    type="button"
                    className="frame zoomable wgal-item"
                    onClick={(e) => open(items, images.indexOf(m), e.currentTarget)}
                    aria-label={`${lang === 'ar' ? 'تكبير' : 'Enlarge'}: ${name} · ${m.alt}`}
                  >
                    <CdnPicture media={m} alt={`${name} · ${m.alt}`} sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw" />
                  </button>
                ),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
