import Img from '@/components/Img';

export default function Phone({ src, kind = 'post', handle, alt, className = '', style }) {
  return (
    <div className={'phone ' + className} style={style}>
      <div className={'ph-screen ' + kind}>
        {kind === 'post' && (
          <div className="ph-top mono" aria-hidden="true">
            <i />
            {handle || 'instagram'}
          </div>
        )}
        <Img name={src} alt={alt} loading="lazy" sizes="(max-width: 860px) 60vw, 440px" />
        {kind === 'video' && <span className="ph-play" aria-hidden="true" />}
        {kind === 'post' && (
          <div className="ph-lines" aria-hidden="true">
            <i />
            <i />
          </div>
        )}
      </div>
    </div>
  );
}
