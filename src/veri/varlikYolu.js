/**
 * Vite'nin tanımladığı aktif taban yolunu (`import.meta.env.BASE_URL`) güvenli şekilde döner.
 * Node test ortamında `import.meta.env` tanımlı olmadığında `'/'` varsayılanını kullanır.
 */
export function uygulamaTabanYoluAl() {
  if (
    typeof import.meta !== 'undefined' &&
    import.meta.env &&
    typeof import.meta.env.BASE_URL === 'string' &&
    import.meta.env.BASE_URL.trim()
  ) {
    return import.meta.env.BASE_URL;
  }
  return '/';
}

/**
 * `public/` altındaki statik varlık yollarını alt dizin (`base`) uyumlu tam yola dönüştürür.
 */
export function publicVarlikYolu(goreliYol, baseUrl = uygulamaTabanYoluAl()) {
  const hamBase =
    typeof baseUrl === 'string' && baseUrl.trim() ? baseUrl.trim() : '/';
  const taban = hamBase.endsWith('/') ? hamBase : `${hamBase}/`;
  const temizYol =
    typeof goreliYol === 'string' ? goreliYol.replace(/^\/+/, '') : '';
  return `${taban}${temizYol}`;
}
