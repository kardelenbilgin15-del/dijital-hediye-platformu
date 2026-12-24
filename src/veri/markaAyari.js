import { publicVarlikYolu } from './varlikYolu.js';

/**
 * Merkezi Marka Yapılandırması — Kutla
 * Tüm platform üst çubuk, oluşturma akışı ve alt bilgi bileşenleri bu yapılandırmayı okur.
 */
export const markaAyari = {
  logoGorseli: publicVarlikYolu('images/brand/kutla-logo.png'),
  geciciMod: false,
  slogan: 'Bir kutlama, iki tıklama.',
  ozelMarkaAdi: {
    tr: 'Kutla',
    en: 'Kutla',
  },
};
