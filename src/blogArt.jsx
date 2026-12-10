// Cover photo per post slug. One source for both the blog index and the
// homepage "recent writing" teaser. A post with no photo falls back to a plain
// cool gray ground so nothing ships broken.
const covers = {
  'virtual-environments': { src: '/posts/covers/virtual-environments.jpg', fit: 'cover' },
  rice: { src: '/posts/covers/rice.jpg', fit: 'contain', share: '/og/rice.jpg' },
  'taking-pictures-while-traveling': { src: '/posts/covers/taking-pictures-while-traveling.jpg', fit: 'cover' },
};

// The picture a link preview shows. A tall cover gets a wide copy, so the preview does not crop it to a strip.
export const shareImage = (slug) => covers[slug]?.share || covers[slug]?.src;

export const Cover = ({ slug, aspect }) => {
  const cover = covers[slug];
  return (
    <div className="blog-cover" style={{ aspectRatio: aspect }} aria-hidden="true">
      {cover && <img src={cover.src} alt="" loading="lazy" className={cover.fit === 'contain' ? 'is-contain' : undefined} />}
    </div>
  );
};
