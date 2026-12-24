/**
 * Dijital hediye sayfaları için tanımlanan tüm tasarım temaları.
 * Arşivlenen temalar yeni oluşturma akışında gizlenir; mevcut yayınlanmış
 * hediyelerin geriye dönük görüntülenmesi için bu dizide korunmaya devam eder.
 */
export const ARSIVLENMIS_TEMA_ANAHTARLARI = Object.freeze([
  'glamour',
  'editorial',
]);

const ARSIVLENMIS_TEMA_SETI = new Set(ARSIVLENMIS_TEMA_ANAHTARLARI);

export const tasarimTemalariVerisi = [
  {
    anahtar: 'minimalist',
    zeminRengi: '#FFFFFF',
    ikincilZemin: '#FAFAFA',
    cerceveRengi: '#111111',
    metinRengi: '#111111',
    ikincilMetinRengi: '#555555',
    vurguRengi: '#111111',
    yaziTipiSinifi: 'tema-yazi-duz',
    baslikYaziTipi: "'Plus Jakarta Sans', sans-serif",
    govdeYaziTipi: "'Plus Jakarta Sans', sans-serif",
    palet: ['#FFFFFF', '#FAFAFA', '#111111'],
  },
  {
    anahtar: 'vintage',
    zeminRengi: '#F4F1EA',
    ikincilZemin: '#EFECE4',
    cerceveRengi: '#C9C2B6',
    metinRengi: '#1F1D1A',
    ikincilMetinRengi: '#6B655D',
    vurguRengi: '#1F1D1A',
    yaziTipiSinifi: 'tema-yazi-serif-italik',
    baslikYaziTipi: "'Cormorant Garamond', Georgia, serif",
    govdeYaziTipi: "'Lora', Georgia, serif",
    palet: ['#F4F1EA', '#EFECE4', '#C9C2B6'],
  },
  {
    anahtar: 'romantik',
    zeminRengi: '#FAF4F2',
    ikincilZemin: '#F3E5E3',
    cerceveRengi: '#E6D4D0',
    metinRengi: '#2C2322',
    ikincilMetinRengi: '#6D5856',
    vurguRengi: '#8E615D',
    yaziTipiSinifi: 'tema-yazi-serif',
    baslikYaziTipi: "'Cormorant Garamond', Georgia, serif",
    govdeYaziTipi: "'Plus Jakarta Sans', sans-serif",
    palet: ['#FAF4F2', '#EEDDDD', '#B58A86'],
  },
  {
    anahtar: 'glamour',
    zeminRengi: '#24211F',
    ikincilZemin: '#2F2A27',
    cerceveRengi: '#48403A',
    metinRengi: '#F7F2EA',
    ikincilMetinRengi: '#C9BFB2',
    vurguRengi: '#C9B18C',
    yaziTipiSinifi: 'tema-yazi-serif',
    baslikYaziTipi: "'Playfair Display', Georgia, serif",
    govdeYaziTipi: "'Plus Jakarta Sans', sans-serif",
    palet: ['#24211F', '#3A342F', '#C9B18C'],
  },
  {
    anahtar: 'editorial',
    zeminRengi: '#F6F3EE',
    ikincilZemin: '#EAE4DA',
    cerceveRengi: '#D8D1C7',
    metinRengi: '#1C1B19',
    ikincilMetinRengi: '#5B554E',
    vurguRengi: '#635C54',
    yaziTipiSinifi: 'tema-yazi-editorial',
    baslikYaziTipi: "'Cormorant Garamond', Georgia, serif",
    govdeYaziTipi: "'Lora', Georgia, serif",
    palet: ['#F6F3EE', '#E4DDD2', '#1C1B19'],
  },
  {
    anahtar: 'eglenceli',
    zeminRengi: '#FFF8E7',
    ikincilZemin: '#D7B4E8',
    cerceveRengi: '#D84315',
    metinRengi: '#26101B',
    ikincilMetinRengi: '#5E2434',
    vurguRengi: '#FF6B00',
    yaziTipiSinifi: 'tema-yazi-duz-yumusak',
    baslikYaziTipi: "'Playfair Display', Georgia, serif",
    govdeYaziTipi: "'Plus Jakarta Sans', sans-serif",
    palet: ['#D7B4E8', '#FFC7DA', '#FF6B00'],
  },
];

/**
 * Yeni hediye oluşturma ve tema seçim ekranlarında kullanıcıya sunulan 4 aktif tema.
 */
export const aktifTasarimTemalari = Object.freeze(
  tasarimTemalariVerisi.filter(
    (tema) => !ARSIVLENMIS_TEMA_SETI.has(tema.anahtar)
  )
);

/**
 * Verilen tema anahtarının yeni hediye oluşturma için seçilebilir aktif bir tema olup olmadığını döner.
 */
export function aktifSecilebilirTemaMi(temaAnahtari) {
  return (
    typeof temaAnahtari === 'string' &&
    aktifTasarimTemalari.some((tema) => tema.anahtar === temaAnahtari)
  );
}
