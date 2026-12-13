/**
 * Merkezi Marka Yapılandırması
 * Marka adı, logo ve kurumsal kimlik belirlendiğinde yalnızca bu dosya
 * ve MarkaAlani bileşeni güncellenerek tüm platformda kolayca değiştirilebilir.
 */
export const markaAyari = {
  /** Logo görseli belirlendiğinde buraya görsel yolu/bileşeni eklenebilir */
  logoGorseli: null,
  /** Geçici metin alanı kullanılıyor; marka adı uydurulmamıştır */
  geciciMod: true,
  /** İleride gerçek marka adı belirlendiğinde her iki dil için buraya yazılabilir */
  ozelMarkaAdi: {
    tr: '',
    en: '',
  },
};
