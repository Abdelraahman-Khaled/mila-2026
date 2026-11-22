// Port of the old site's formatContent (milaknight-old/app/utils/youtube.js + tiktok.js):
// turns YouTube / TikTok links in the backend HTML into player iframes.
// No wrapper divs: globals.css already sizes `.art-rich iframe` and `.art-body table`.

const getYoutubeId = (value) => {
  const m = String(value || '').match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return m ? m[1] : '';
};

const youtubeEmbed = (id) =>
  id
    ? `<iframe src="https://www.youtube.com/embed/${id}" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
    : '';

const getTiktokId = (value) => {
  const m = String(value || '').match(
    /tiktok\.com\/(?:@[^/]+\/)?(?:video|photo|embed(?:\/v2)?|player\/v1)\/(\d{6,25})/i,
  );
  return m ? m[1] : '';
};

const tiktokEmbed = (id) =>
  id
    ? `<iframe src="https://www.tiktok.com/player/v1/${id}?music_info=1&description=1&rel=0" title="TikTok video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>`
    : '';

const YT_LINK = /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)[A-Za-z0-9_-]{11}[^\s"'<)]*/;
const TT_LINK = /(?:https?:\/\/)?(?:www\.|m\.)?tiktok\.com\/(?:@[^/\s"'<]+\/)?(?:video|photo|embed(?:\/v2)?|player\/v1)\/\d{6,25}[^\s"'<)]*/;

export function formatContent(html) {
  if (!html) return '';
  let out = String(html);

  // The backend may store the iframe HTML-escaped (&lt;iframe ...&gt;); decode it.
  out = out.replace(/&lt;iframe[\s\S]*?&lt;\/iframe&gt;/gi, (m) =>
    m
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&amp;/g, '&'),
  );

  // TikTok: pasted iframes / official blockquote snippet -> clean player/v1 iframe.
  out = out.replace(
    /<iframe[^>]*src=["'][^"']*tiktok\.com\/(?:embed(?:\/v2)?|player\/v1)\/(\d{6,25})[^"']*["'][^>]*>\s*<\/iframe>/gi,
    (m, id) => tiktokEmbed(id) || m,
  );
  out = out.replace(
    /<blockquote[^>]*class=["'][^"']*tiktok-embed[^"']*["'][^>]*>[\s\S]*?<\/blockquote>(?:\s*<script[^>]*tiktok\.com[^>]*><\/script>)?/gi,
    (m) => {
      const id = m.match(/data-video-id=["'](\d{6,25})["']/i) || m.match(/\/video\/(\d{6,25})/i);
      return id ? tiktokEmbed(id[1]) || m : m;
    },
  );

  // Links wrapped in <a>, then bare links in text.
  for (const [re, getId, embed] of [
    [YT_LINK, getYoutubeId, youtubeEmbed],
    [TT_LINK, getTiktokId, tiktokEmbed],
  ]) {
    out = out.replace(
      new RegExp(`<a\\b[^>]*href=["'](${re.source})["'][^>]*>[\\s\\S]*?<\\/a>`, 'gi'),
      (m, url) => embed(getId(url)) || m,
    );
    out = out.replace(new RegExp(`(^|[\\s>(])(${re.source})`, 'gi'), (m, pre, url) => {
      const e = embed(getId(url));
      return e ? pre + e : m;
    });
  }

  return out;
}
