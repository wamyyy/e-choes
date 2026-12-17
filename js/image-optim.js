








(function () {
  'use strict';

  const EXT_RE = /\.(jpe?g|png)$/i;

  function withExt(src, ext) {
    return src.replace(EXT_RE, `.${ext}`);
  }

  











  function buildPicture(src, alt, opts = {}) {
    const {
      imgClass = '',
      wrapperClass = '',
      eager = false,
      id = ''
    } = opts;

    const manifest = window.IMAGE_MANIFEST || {};
    const dims = manifest[src];
    const widthAttr = dims ? `width="${dims.width}"` : '';
    const heightAttr = dims ? `height="${dims.height}"` : '';

    const webp = withExt(src, 'webp');
    const avif = withExt(src, 'avif');

    const loadingAttr = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
    const idAttr = id ? `id="${id}"` : '';

    return `
      <div class="img-shimmer ${wrapperClass}">
        <picture>
          <source type="image/avif" srcset="${avif}">
          <source type="image/webp" srcset="${webp}">
          <img
            ${idAttr}
            class="shimmer-img ${imgClass}"
            src="${src}"
            alt="${alt}"
            ${widthAttr} ${heightAttr}
            ${loadingAttr}
            decoding="async"
            onload="this.classList.add('loaded'); this.closest('.img-shimmer')?.classList.add('loaded');"
            onerror="this.closest('.img-shimmer')?.classList.add('loaded');">
        </picture>
      </div>
    `;
  }

  




  function syncCachedImages(root = document) {
    root.querySelectorAll('.shimmer-img').forEach(img => {
      if (img.complete && img.naturalWidth > 0) {
        img.classList.add('loaded');
        img.closest('.img-shimmer')?.classList.add('loaded');
      }
    });
  }

  
  
  const FORMAT_TEST_IMAGES = {
    avif: 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=',
    webp: 'data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA=='
  };

  const support = { avif: null, webp: null };
  let preferredExt = 'original';

  function testFormat(name) {
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => { support[name] = img.width > 0; resolve(); };
      img.onerror = () => { support[name] = false; resolve(); };
      img.src = FORMAT_TEST_IMAGES[name];
    });
  }

  Promise.all([testFormat('avif'), testFormat('webp')]).then(() => {
    if (support.avif) preferredExt = 'avif';
    else if (support.webp) preferredExt = 'webp';
    else preferredExt = 'original';
  });

  





  function bestSrc(src) {
    if (preferredExt === 'avif') return withExt(src, 'avif');
    if (preferredExt === 'webp') return withExt(src, 'webp');
    return src;
  }

  window.NEXSOLE = window.NEXSOLE || {};
  window.NEXSOLE.imageOptim = { buildPicture, syncCachedImages, withExt, bestSrc };
})();
