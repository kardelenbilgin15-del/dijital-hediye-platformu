/**
 * Oluşturma akışı (/olustur) için 10 özel gün kategorisi ve başlangıç veri yapısı.
 * Seçilen bilgiler sonraki aşamalarda kullanılmak üzere düzenli bir nesnede saklanır.
 */
export const olusturmaOzelGunleri = [
  {
    anahtar: 'dogumGunu',
    sira: '01',
    vurguRengi: '#B58A86',
    kartZemin: '#F8F2EE',
  },
  {
    anahtar: 'yildonumu',
    sira: '02',
    vurguRengi: '#9B8579',
    kartZemin: '#F5EFE9',
  },
  {
    anahtar: 'sevgililerGunu',
    sira: '03',
    vurguRengi: '#A67874',
    kartZemin: '#F7EDED',
  },
  {
    anahtar: 'annelerGunu',
    sira: '04',
    vurguRengi: '#B89B8C',
    kartZemin: '#F8F3EF',
  },
  {
    anahtar: 'babalarGunu',
    sira: '05',
    vurguRengi: '#6F6A63',
    kartZemin: '#F2EFEA',
  },
  {
    anahtar: 'arkadaslik',
    sira: '06',
    vurguRengi: '#8E8477',
    kartZemin: '#F5F2EC',
  },
  {
    anahtar: 'mezuniyet',
    sira: '07',
    vurguRengi: '#7E7267',
    kartZemin: '#F3EFE8',
  },
  {
    anahtar: 'yeniIsBasari',
    sira: '08',
    vurguRengi: '#8D7A68',
    kartZemin: '#F6F1EA',
  },
  {
    anahtar: 'tesekkur',
    sira: '09',
    vurguRengi: '#A3867C',
    kartZemin: '#F7F1ED',
  },
  {
    anahtar: 'sanaOzel',
    sira: '10',
    vurguRengi: '#9D726E',
    kartZemin: '#F7EEEE',
  },
];

/**
 * Sonraki aşamaya aktarılacak düzenli seçim veri yapısı.
 */
export function olusturmaVerisiHazirla(ozelGunAnahtari = null, temaAnahtari = null) {
  return {
    ozelGun: ozelGunAnahtari,
    tasarimTemasi: temaAnahtari,
    tamamlananAdimlar: {
      ozelGunSecildi: Boolean(ozelGunAnahtari),
      temaSecildi: Boolean(temaAnahtari),
    },
  };
}
