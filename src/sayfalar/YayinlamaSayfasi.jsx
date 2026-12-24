import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { OlusturUstCubuk } from '../bilesenler/olusturma/OlusturUstCubuk';
import { sifreKurallariniKontrolEt } from '../veri/sifreDogrulama';
import { ozetMedyaSayilariniHesapla } from '../veri/slotTaslakYardimcilari';
import { hataMesajiCozumle, siteYayinla } from '../veri/yayinlamaServisi';
import {
  paylasimBaglantisiOlustur,
  yayinBasariVerisiOlustur,
  yayinlamaIlerlemeMetniGetir,
} from '../veri/yayinlamaYardimcilari';
import { uygulamaTabanYoluAl } from '../veri/varlikYolu';
import './YayinlamaSayfasi.css';

async function panoyaKopyala(metin) {
  if (!metin) return false;
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(metin);
      return true;
    } catch {
      // Clipboard API engellenirse yedek yönteme geç
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const gecici = document.createElement('textarea');
    gecici.value = metin;
    gecici.setAttribute('readonly', '');
    gecici.style.position = 'fixed';
    gecici.style.opacity = '0';
    document.body.appendChild(gecici);
    gecici.select();
    const basarili = document.execCommand('copy');
    document.body.removeChild(gecici);
    return basarili;
  } catch {
    return false;
  }
}

/**
 * Aşama 5 - Yayınlama ve Hediye Kodu Ekranı (/olustur/yayinla)
 * Geçerli şifre ile siteYayinla servisini tetikler, sunucudan dönen site kodunu ve paylaşım bağlantısını sunar.
 * Yayınlama tamamlandığında önceki oluşturma adımlarına dönüşü kilitler.
 */
export function YayinlamaSayfasi() {
  const { ceviri } = useDil();
  const yonlendir = useNavigate();
  const {
    ozelGun,
    tasarimTemasi,
    aktifSablon,
    sablonEksikleri,
    slotMetinleri,
    slotMedyalari,
    medyaYukleniyorMu,
    kisiselBilgiler,
    ekBolumler,
    fotograflar,
    videolar,
    hazirlananSifre,
    sifreTekrari,
    yayinlananSite,
    yayinlamayiTamamla,
    yeniHediyeBaslat,
  } = useOlusturma();

  const [yayinlaniyorMu, setYayinlaniyorMu] = useState(false);
  const [ilerlemeDurumu, setIlerlemeDurumu] = useState({
    asama: 'baslatiliyor',
    detay: null,
  });
  const [hataMesaji, setHataMesaji] = useState('');
  const [kopyalananAlan, setKopyalananAlan] = useState(null);
  const [kopyalamaHatasi, setKopyalamaHatasi] = useState(false);

  const yayinlaniyorRef = useRef(false);
  const kopyaZamanlayiciRef = useRef(null);

  const metin = ceviri.yayinlamaAdimi;
  const guvenlikMetni = ceviri.guvenlikAdimi;

  useEffect(() => {
    document.title = metin.sayfaBasligi;
    window.scrollTo(0, 0);
  }, [metin.sayfaBasligi]);

  useEffect(() => {
    const { fotografSayisi: ozetFotoSayisi, videoSayisi: ozetVideoSayisi } =
    ozetMedyaSayilariniHesapla({
      sablon: aktifSablon,
      slotMedyalari,
      fotograflar,
      videolar,
    });

  return () => {
      if (kopyaZamanlayiciRef.current) {
        clearTimeout(kopyaZamanlayiciRef.current);
      }
    };
  }, []);

  if (!yayinlananSite && (!ozelGun || !tasarimTemasi)) {
    return <Navigate to="/olustur" replace />;
  }

  if (!yayinlananSite && medyaYukleniyorMu) {
    return null;
  }

  if (!yayinlananSite && !sablonEksikleri.tamamMi) {
    return <Navigate to="/olustur/icerik" replace />;
  }

  const sifreGecerliMi = sifreKurallariniKontrolEt(
    hazirlananSifre,
    sifreTekrari
  ).gecerliMi;

  if (!yayinlananSite && !sifreGecerliMi) {
    return <Navigate to="/olustur/guvenlik" replace />;
  }

  const gunMetni = ozelGun
    ? ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun]
    : null;
  const temaMetni = tasarimTemasi
    ? ceviri.tasarimTemalari.ogeler[tasarimTemasi]
    : null;

  const adimaGit = (hedefAdim) => {
    if (yayinlaniyorRef.current || yayinlananSite) return;
    if (hedefAdim === 1 || hedefAdim === 2) {
      yonlendir('/olustur', { state: { adim: hedefAdim } });
      return;
    }
    if (hedefAdim === 3) {
      yonlendir('/olustur/icerik');
      return;
    }
    if (hedefAdim === 4) {
      yonlendir('/olustur/guvenlik');
    }
  };

  const yayiniBaslat = async () => {
    if (yayinlaniyorRef.current || yayinlananSite) return;

    const guncelKontrol = sifreKurallariniKontrolEt(
      hazirlananSifre,
      sifreTekrari
    );
    if (!guncelKontrol.gecerliMi) {
      yonlendir('/olustur/guvenlik', { replace: true });
      return;
    }

    yayinlaniyorRef.current = true;
    setYayinlaniyorMu(true);
    setHataMesaji('');
    setIlerlemeDurumu({ asama: 'baslatiliyor', detay: null });

    try {
      const sonuc = await siteYayinla({
        ozelGun,
        tasarimTemasi,
        kisiselBilgiler,
        ekBolumler,
        fotograflar,
        videolar,
        sablon: aktifSablon,
        slotMetinleri,
        slotMedyalari,
        sifre: hazirlananSifre,
        onIlerleme: (asama, detay) => {
          setIlerlemeDurumu({ asama, detay: detay || null });
        },
      });

      const basariVerisi = yayinBasariVerisiOlustur(sonuc, {
        siteBasligi:
          (slotMetinleri?.recipient_name || '').trim() ||
          kisiselBilgiler.siteBasligi,
        gunAdi: gunMetni?.ad,
      });
      if (!basariVerisi) {
        setHataMesaji(metin.hatalar.YAYINLAMA_HATASI);
        return;
      }

      // Başarı bilgisini bellekte korurken şifreyi ve yerel taslak depolarını (localStorage / IndexedDB) temizle
      yayinlamayiTamamla(basariVerisi);
    } catch (hata) {
      setHataMesaji(
        hataMesajiCozumle(hata, metin.hatalar, 'YAYINLAMA_HATASI')
      );
    } finally {
      yayinlaniyorRef.current = false;
      setYayinlaniyorMu(false);
    }
  };

  const alanKopyala = async (alan, deger) => {
    setKopyalamaHatasi(false);
    const basarili = await panoyaKopyala(deger);
    if (!basarili) {
      setKopyalamaHatasi(true);
      return;
    }

    setKopyalananAlan(alan);
    if (kopyaZamanlayiciRef.current) {
      clearTimeout(kopyaZamanlayiciRef.current);
    }
    kopyaZamanlayiciRef.current = setTimeout(() => {
      setKopyalananAlan(null);
    }, 2500);
  };

  const paylasimBaglantisi = yayinlananSite
    ? paylasimBaglantisiOlustur(
        yayinlananSite.siteKodu,
        typeof window !== 'undefined' ? window.location.origin : '',
        uygulamaTabanYoluAl()
      )
    : '';

  const paylasimDestekleniyorMu =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const baglantiyiPaylas = async () => {
    if (!paylasimDestekleniyorMu || !paylasimBaglantisi) return;
    try {
      await navigator.share({
        title:
          yayinlananSite.paylasimBasligi ||
          kisiselBilgiler.siteBasligi.trim() ||
          gunMetni?.ad ||
          '',
        text: `${metin.basari.paylasMetni} ${yayinlananSite.siteKodu}`,
        url: paylasimBaglantisi,
      });
    } catch {
      // Kullanıcı paylaşımı iptal ettiğinde sessizce devam et
    }
  };

  const yeniHediyeIleBasla = () => {
    yeniHediyeBaslat();
    yonlendir('/olustur', { replace: true });
  };

  const { fotografSayisi: ozetFotoSayisi, videoSayisi: ozetVideoSayisi } =
    ozetMedyaSayilariniHesapla({
      sablon: aktifSablon,
      slotMedyalari,
      fotograflar,
      videolar,
    });

  return (
    <div className="olustur-kabuk">
      <OlusturUstCubuk
        aktifAdim={5}
        onAdimaGit={adimaGit}
        ozelGunSecildiMi={Boolean(ozelGun)}
        temaSecildiMi={Boolean(tasarimTemasi)}
        icerikTamamMi={sablonEksikleri.tamamMi}
        yayinlandiMi={Boolean(yayinlananSite)}
        adimlarKilitliMi={yayinlaniyorMu || Boolean(yayinlananSite)}
      />

      <main className="olustur-ana-alan">
        <div className="kapsayici olustur-kapsayici">
          {yayinlananSite ? (
            <section
              className="yayin-basari-cerceve"
              aria-labelledby="yayin-basari-baslik"
            >
              <div className="yayin-basari-ust">
                <span className="yayin-basari-rozet">
                  {metin.basari.etiket}
                </span>
                <h1 id="yayin-basari-baslik" className="bolum-baslik">
                  {metin.basari.baslik}
                </h1>
                <p className="bolum-alt-metin">{metin.basari.aciklama}</p>
              </div>

              <div className="yayin-bilgi-izgara">
                <div className="yayin-bilgi-kutu">
                  <span className="yayin-bilgi-etiket">
                    {metin.basari.siteKoduEtiketi}
                  </span>
                  <div className="yayin-deger-satir">
                    <code className="yayin-kod-deger">
                      {yayinlananSite.siteKodu}
                    </code>
                    <button
                      type="button"
                      className="dugme dugme-ikincil yayin-kopyala-dugme"
                      onClick={() =>
                        alanKopyala('kod', yayinlananSite.siteKodu)
                      }
                    >
                      {kopyalananAlan === 'kod'
                        ? metin.basari.kopyalandi
                        : metin.basari.koduKopyala}
                    </button>
                  </div>
                </div>

                <div className="yayin-bilgi-kutu">
                  <span className="yayin-bilgi-etiket">
                    {metin.basari.baglantiEtiketi}
                  </span>
                  <div className="yayin-deger-satir">
                    <code className="yayin-baglanti-deger">
                      {paylasimBaglantisi}
                    </code>
                    <button
                      type="button"
                      className="dugme dugme-ikincil yayin-kopyala-dugme"
                      onClick={() =>
                        alanKopyala('baglanti', paylasimBaglantisi)
                      }
                    >
                      {kopyalananAlan === 'baglanti'
                        ? metin.basari.kopyalandi
                        : metin.basari.baglantiyiKopyala}
                    </button>
                  </div>
                </div>
              </div>

              {kopyalamaHatasi && (
                <p className="yayin-hata-mesaji" role="alert">
                  {metin.basari.kopyalamaBasarisiz}
                </p>
              )}

              <div className="yayin-basari-eylemler">
                {paylasimDestekleniyorMu && (
                  <button
                    type="button"
                    className="dugme dugme-birincil"
                    onClick={baglantiyiPaylas}
                  >
                    {metin.basari.paylasButonu}
                  </button>
                )}

                <button
                  type="button"
                  className="dugme dugme-ikincil"
                  onClick={yeniHediyeIleBasla}
                >
                  {metin.basari.yeniHediyeButonu}
                </button>

                <Link to="/" className="dugme dugme-ikincil">
                  {ceviri.olusturAkisi.anaSayfayaDon}
                </Link>
              </div>
            </section>
          ) : (
            <>
              <div className="yayin-ust-baslik">
                <span className="bolum-etiket">{metin.etiket}</span>
                <h1 className="bolum-baslik">{metin.baslik}</h1>
                <p className="bolum-alt-metin">{metin.aciklama}</p>
              </div>

              <div className="yayin-izgara">
                <section
                  className="yayin-ozet-kart"
                  aria-labelledby="yayin-ozet-baslik"
                >
                  <h2 id="yayin-ozet-baslik" className="yayin-kart-baslik">
                    {metin.ozetBaslik}
                  </h2>

                  <dl className="yayin-ozet-liste">
                    <div className="yayin-ozet-satir">
                      <dt>{metin.ozetGun}</dt>
                      <dd>{gunMetni?.ad || metin.belirtilmedi}</dd>
                    </div>
                    <div className="yayin-ozet-satir">
                      <dt>{metin.ozetTema}</dt>
                      <dd>{temaMetni?.ad || metin.belirtilmedi}</dd>
                    </div>
                    {!aktifSablon && (
                      <div className="yayin-ozet-satir">
                        <dt>{metin.ozetBaslikEtiket}</dt>
                        <dd>
                          {kisiselBilgiler.siteBasligi.trim() ||
                            metin.belirtilmedi}
                        </dd>
                      </div>
                    )}
                    {(!aktifSablon ||
                      aktifSablon.slotlar.some(
                        (s) => s.slotId === 'recipient_name'
                      )) && (
                      <div className="yayin-ozet-satir">
                        <dt>{metin.ozetAliciEtiket}</dt>
                        <dd>
                          {(slotMetinleri?.recipient_name || '').trim() ||
                            kisiselBilgiler.aliciAdi.trim() ||
                            metin.belirtilmedi}
                        </dd>
                      </div>
                    )}
                    <div className="yayin-ozet-satir">
                      <dt>{metin.ozetMedyaEtiket}</dt>
                      <dd>
                        {ozetFotoSayisi} {guvenlikMetni.fotoAdet} ·{' '}
                        {ozetVideoSayisi} {guvenlikMetni.videoAdet}
                      </dd>
                    </div>
                    <div className="yayin-ozet-satir">
                      <dt>{metin.ozetSifreEtiket}</dt>
                      <dd className="yayin-sifre-durum">
                        {metin.sifreAktifMetni}
                      </dd>
                    </div>
                  </dl>
                </section>

                <aside className="yayin-aksiyon-kart">
                  {yayinlaniyorMu && (
                    <div
                      className="yayin-ilerleme-kutu"
                      role="status"
                      aria-live="polite"
                    >
                      <span className="yayin-yukleniyor-nokta" aria-hidden="true" />
                      <p className="yayin-ilerleme-metin">
                        {yayinlamaIlerlemeMetniGetir(
                          ilerlemeDurumu.asama,
                          ilerlemeDurumu.detay,
                          metin.ilerleme
                        )}
                      </p>
                    </div>
                  )}

                  {hataMesaji && (
                    <p className="yayin-hata-mesaji" role="alert">
                      {hataMesaji}
                    </p>
                  )}

                  <button
                    type="button"
                    className="dugme dugme-birincil yayin-baslat-dugme"
                    disabled={yayinlaniyorMu}
                    aria-busy={yayinlaniyorMu}
                    onClick={yayiniBaslat}
                  >
                    <span>
                      {yayinlaniyorMu
                        ? yayinlamaIlerlemeMetniGetir(
                            ilerlemeDurumu.asama,
                            ilerlemeDurumu.detay,
                            metin.ilerleme
                          )
                        : metin.yayinlaButonu}
                    </span>
                    {!yayinlaniyorMu && <span aria-hidden="true">→</span>}
                  </button>

                  <div className="yayin-ikincil-baglantilar">
                    <Link
                      to="/olustur/onizleme"
                      className={`dugme dugme-ikincil ${
                        yayinlaniyorMu ? 'yayin-baglanti-pasif' : ''
                      }`}
                      aria-disabled={yayinlaniyorMu}
                      onClick={(olay) => yayinlaniyorMu && olay.preventDefault()}
                    >
                      {metin.onizlemeyeBak}
                    </Link>
                  </div>
                </aside>
              </div>

              <div className="yayin-alt-cubuk">
                <button
                  type="button"
                  className="dugme dugme-ikincil"
                  disabled={yayinlaniyorMu}
                  onClick={() => adimaGit(4)}
                >
                  <span aria-hidden="true">←</span>
                  <span>{metin.oncekiAdim}</span>
                </button>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
