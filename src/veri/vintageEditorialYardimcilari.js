/**
 * Vintage Editoryal Dergi & Nostaljik Fotoğraf Arşivi teması için
 * kullanıcı verilerini tekrar etmeden ve uydurma içerik üretmeden bölümlere dağıtan yardımcılar.
 */

/**
 * Alıcı ve site başlığından dergi kapağı satırlarını (serif ad, el yazısı hitap, soyadı, tarih/sayı etiketi) türetir.
 */
export function vintageKapakBasligiHazirla({
  siteBasligi = '',
  aliciAdi = '',
  gunAd = '',
  bicimliTarih = '',
  ozelSayiOnEki = '',
}) {
  const temizBaslik = siteBasligi.trim();
  const temizAlici = aliciAdi.trim();
  const temizGun = gunAd.trim();
  const temizTarih = bicimliTarih.trim();

  let ustAd = '';
  let altSoyad = '';
  let elYazisiHitap = '';

  if (temizAlici) {
    const aliciKelimeleri = temizAlici.split(/\s+/).filter(Boolean);
    if (aliciKelimeleri.length >= 2) {
      ustAd = aliciKelimeleri.slice(0, -1).join(' ');
      altSoyad = aliciKelimeleri[aliciKelimeleri.length - 1];
    } else {
      ustAd = aliciKelimeleri[0] || '';
    }

    if (temizBaslik && temizBaslik.toLowerCase() !== temizAlici.toLowerCase()) {
      elYazisiHitap = temizBaslik;
    } else if (temizGun) {
      elYazisiHitap = temizGun;
    }
  } else if (temizBaslik) {
    const baslikKelimeleri = temizBaslik.split(/\s+/).filter(Boolean);
    if (baslikKelimeleri.length >= 3) {
      const orta = Math.ceil(baslikKelimeleri.length / 2);
      ustAd = baslikKelimeleri.slice(0, orta).join(' ');
      altSoyad = baslikKelimeleri.slice(orta).join(' ');
    } else {
      ustAd = temizBaslik;
    }
    if (temizGun && temizGun.toLowerCase() !== temizBaslik.toLowerCase()) {
      elYazisiHitap = temizGun;
    }
  } else {
    ustAd = temizGun;
  }

  let ozelSayiEtiketi = '';
  if (temizTarih && temizGun && elYazisiHitap !== temizGun && ustAd !== temizGun) {
    ozelSayiEtiketi = `${temizGun} · ${temizTarih}`;
  } else if (temizTarih) {
    ozelSayiEtiketi = ozelSayiOnEki ? `${ozelSayiOnEki} · ${temizTarih}` : temizTarih;
  } else if (temizGun && elYazisiHitap !== temizGun && ustAd !== temizGun) {
    ozelSayiEtiketi = temizGun;
  }

  return {
    ustAd,
    altSoyad,
    elYazisiHitap,
    ozelSayiEtiketi,
  };
}

/**
 * Bir cümleyi metni değiştirmeden script vurgusu yapılacak kelime indeksine göre parçalar.
 */
export function scriptVurguParcalarinaAyir(hamMetin = '') {
  const temiz = (hamMetin || '').trim();
  if (!temiz) return null;

  const kelimeler = temiz.split(/\s+/).filter(Boolean);
  if (kelimeler.length === 0) return null;
  if (kelimeler.length === 1) {
    return { onceki: '', vurgu: kelimeler[0], sonraki: '' };
  }

  let vurguIndeksi = kelimeler.length === 2 ? 1 : Math.floor(kelimeler.length / 2);
  if (kelimeler.length >= 3) {
    const aday = kelimeler
      .map((k, i) => ({
        i,
        puan: k.replace(/[^\p{L}\p{N}]/gu, '').length,
      }))
      .slice(1)
      .sort((a, b) => b.puan - a.puan)[0];
    if (aday && aday.puan >= 3) {
      vurguIndeksi = aday.i;
    }
  }

  return {
    onceki: kelimeler.slice(0, vurguIndeksi).join(' '),
    vurgu: kelimeler[vurguIndeksi],
    sonraki: kelimeler.slice(vurguIndeksi + 1).join(' '),
  };
}

function posterMaddeleriniCoz(bolum) {
  const satirlar = (bolum?.icerik || '')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (satirlar.length >= 4 && satirlar.length <= 8 && satirlar.every((s) => s.length <= 65)) {
    return satirlar;
  }
  return null;
}

function mesajiCumlelereBol(tekParagraf = '') {
  const temiz = tekParagraf.trim();
  if (!temiz) return [];
  return temiz
    .split(/(?<=[.!?…])\s+/)
    .map((c) => c.trim())
    .filter(Boolean);
}

/**
 * Tüm fotoğrafları ve kullanıcı ek bölümlerini tekrar etmeden,
 * hiçbir gerçek kullanıcı verisini kaybetmeden ve boş bölümleri gizleyecek şekilde planlar.
 */
export function vintageDergiPlanla({
  kisaAciklama = '',
  mesaj = '',
  gecerliFotograflar = [],
  doluEkBolumler = [],
  posterVarsayilanEtiket = '',
}) {
  const fotoHavuz = [...gecerliFotograflar];
  const fotoAl = () => (fotoHavuz.length > 0 ? fotoHavuz.shift() : null);

  const ekHavuz = doluEkBolumler.map((b) => ({
    id: b.id,
    baslik: (b.baslik || '').trim(),
    icerik: (b.icerik || '').trim(),
  }));

  // 1. Tipografik poster adayını ayır (kullanıcının kendi kısa kavram listesi varsa)
  let posterVerisi = null;
  const satirPosterIndeks = ekHavuz.findIndex((b) => posterMaddeleriniCoz(b) !== null);
  if (satirPosterIndeks !== -1) {
    const secilen = ekHavuz.splice(satirPosterIndeks, 1)[0];
    posterVerisi = {
      etiket: secilen.baslik || posterVarsayilanEtiket,
      maddeler: posterMaddeleriniCoz(secilen),
    };
  } else {
    const yalnizBaslikIndeksleri = [];
    ekHavuz.forEach((b, i) => {
      if (b.baslik && !b.icerik) yalnizBaslikIndeksleri.push(i);
    });
    if (yalnizBaslikIndeksleri.length >= 4) {
      const alinacaklar = yalnizBaslikIndeksleri.slice(0, 8);
      const alinacakSet = new Set(alinacaklar);
      const maddeler = [];
      for (let i = ekHavuz.length - 1; i >= 0; i -= 1) {
        if (alinacakSet.has(i)) {
          maddeler.unshift(ekHavuz[i].baslik);
          ekHavuz.splice(i, 1);
        }
      }
      posterVerisi = {
        etiket: posterVarsayilanEtiket,
        maddeler,
      };
    }
  }

  // 2. Mesajı paragraflara ayır; yeterince uzunsa ilk kısa vurucu ifadeyi C bölümüne ayır
  const hamParagraflar = (mesaj || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  let ilkVurguMetni = '';
  let zamanTuneliParagraflari = [...hamParagraflar];

  if (
    zamanTuneliParagraflari.length >= 2 &&
    zamanTuneliParagraflari[0].length <= 160 &&
    fotoHavuz.length >= 2
  ) {
    ilkVurguMetni = zamanTuneliParagraflari.shift();
  } else if (zamanTuneliParagraflari.length === 1 && fotoHavuz.length >= 2) {
    const cumleler = mesajiCumlelereBol(zamanTuneliParagraflari[0]);
    if (cumleler.length >= 3 && cumleler[0].length <= 150) {
      ilkVurguMetni = cumleler[0];
      zamanTuneliParagraflari = [cumleler.slice(1).join(' ')];
    }
  }

  if (!ilkVurguMetni && fotoHavuz.length >= 2 && ekHavuz.length >= 2) {
    const kısaAdayIdx = ekHavuz.findIndex(
      (b) => ((b.icerik || b.baslik).length <= 150) && (b.baslik || b.icerik)
    );
    if (kısaAdayIdx !== -1) {
      const aday = ekHavuz.splice(kısaAdayIdx, 1)[0];
      ilkVurguMetni = aday.icerik || aday.baslik;
    }
  }

  // 3. Önce kullanıcının ilk fotoğraflarını ana vitrine (Zaman Tüneli & İlk Banner) ayır
  const zamanTuneliIcerikVar =
    zamanTuneliParagraflari.length > 0 || ekHavuz.length > 0;
  const zamanTuneliFoto =
    zamanTuneliIcerikVar && fotoHavuz.length >= 1 ? fotoAl() : null;

  const ilkBannerFoto =
    ilkVurguMetni && fotoHavuz.length >= 1
      ? fotoAl()
      : !zamanTuneliFoto && fotoHavuz.length >= 2
        ? fotoAl()
        : null;

  // 4. Zengin fotoğraf sayısı varsa Hero kapak fotoğraflarını kalan havuzdan ayır
  const heroKucukFotolar = [];
  let heroDetayFoto = null;
  if (fotoHavuz.length >= 8) {
    heroKucukFotolar.push(fotoAl(), fotoAl(), fotoAl());
    heroDetayFoto = fotoAl();
  } else if (fotoHavuz.length >= 5) {
    heroKucukFotolar.push(fotoAl(), fotoAl());
    heroDetayFoto = fotoAl();
  } else if (fotoHavuz.length >= 3) {
    heroKucukFotolar.push(fotoAl());
  }

  // 5. E. İkinci vurgu, 16:9 Banner ve iki kısa sütun (yeterli içerik + foto varsa)
  let ikinciVurguBaslik = '';
  let ikinciBannerFoto = null;
  let ikinciVurguSutunlari = [];

  if (fotoHavuz.length >= 3 && ekHavuz.length >= 3) {
    const vurguBolum = ekHavuz.shift();
    ikinciVurguBaslik = vurguBolum.baslik || vurguBolum.icerik;
    ikinciBannerFoto = fotoAl();
    ikinciVurguSutunlari = [ekHavuz.shift(), ekHavuz.shift()];
  } else if (fotoHavuz.length >= 4 && zamanTuneliParagraflari.length >= 3) {
    const vurguAdayi = zamanTuneliParagraflari.pop();
    if (vurguAdayi && vurguAdayi.length <= 160) {
      ikinciVurguBaslik = vurguAdayi;
      ikinciBannerFoto = fotoAl();
    } else {
      zamanTuneliParagraflari.push(vurguAdayi);
    }
  }

  // 6. F. Fotoğraf ve metin kompozisyonu (sol kare + kısa not + sağ alt küçük kare)
  let kompozisyonAnaFoto = null;
  let kompozisyonDetayFoto = null;
  let kompozisyonMetin = null;

  if (fotoHavuz.length >= 4 && ekHavuz.length >= 1) {
    kompozisyonAnaFoto = fotoAl();
    kompozisyonMetin = ekHavuz.shift();
    kompozisyonDetayFoto = fotoAl();
  } else if (fotoHavuz.length >= 2 && ekHavuz.length >= 2) {
    kompozisyonAnaFoto = fotoAl();
    kompozisyonMetin = ekHavuz.shift();
    kompozisyonDetayFoto = fotoAl();
  }

  // 7. G. Tipografik poster çevresi küçük fotoğrafları (3'lü arşiv kart sırasını koruyarak)
  let posterSolFoto = null;
  let posterSagFoto = null;
  if (posterVerisi && fotoHavuz.length >= 5) {
    posterSolFoto = fotoAl();
    posterSagFoto = fotoAl();
  }

  // 9. Zaman Tüneli alt başlıkları vs. Anı Kartları Arşivi (H) paylaşımı
  // Kalan ek bölümleri: fotoğrafsızlarsa Zaman Tüneli altına (en fazla 2), kalanlar veya fotoğraflı eşleşmeler Anı Kartlarına!
  const aniKartlari = [];
  const kalanFotoSayisi = fotoHavuz.length;

  const kartEkSayisi = Math.min(kalanFotoSayisi, ekHavuz.length);
  const zamanTuneliAltBasliklari = [];
  const fazlaEkSayisi = ekHavuz.length - kartEkSayisi;

  if (fazlaEkSayisi > 0) {
    const alinacak = Math.min(2, fazlaEkSayisi);
    for (let i = 0; i < alinacak; i += 1) {
      zamanTuneliAltBasliklari.push(ekHavuz.shift());
    }
  }

  while (fotoHavuz.length > 0) {
    const foto = fotoAl();
    const eslesenEk = ekHavuz.length > 0 ? ekHavuz.shift() : null;
    aniKartlari.push({
      anahtar: foto.id,
      foto,
      baslik: eslesenEk?.baslik || '',
      not: eslesenEk?.icerik || '',
    });
  }

  // Hâlâ ek bölüm kaldıysa (örneğin hiç fotoğraf kalmadığında) fotoğrafsız metin kartı olarak Zaman Tüneli veya Arşivde göster
  const kalanMetinBolumleri = ekHavuz.splice(0, ekHavuz.length);

  return {
    heroGirisMetni: (kisaAciklama || '').trim(),
    heroKucukFotolar,
    heroDetayFoto,
    ilkVurguMetni,
    ilkBannerFoto,
    zamanTuneliFoto,
    zamanTuneliParagraflari,
    zamanTuneliAltBasliklari,
    ikinciVurguBaslik,
    ikinciBannerFoto,
    ikinciVurguSutunlari,
    kompozisyonAnaFoto,
    kompozisyonDetayFoto,
    kompozisyonMetin,
    posterVerisi,
    posterSolFoto,
    posterSagFoto,
    aniKartlari,
    kalanMetinBolumleri,
  };
}
