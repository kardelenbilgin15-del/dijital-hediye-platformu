import { useEffect, useId, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDil } from '../baglam/DilBaglami';
import { useOlusturma } from '../baglam/OlusturmaBaglami';
import { OlusturUstCubuk } from '../bilesenler/olusturma/OlusturUstCubuk';
import {
  MAKS_SIFRE_UZUNLUGU,
  sifreKurallariniKontrolEt,
} from '../veri/sifreDogrulama';
import { ozetMedyaSayilariniHesapla } from '../veri/slotTaslakYardimcilari';
import './GuvenlikSayfasi.css';

function GozSimgesi({ goster }) {
  if (goster) {
    return (
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path d="M3 3l18 18" />
        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
        <path d="M9.9 5.1A10.4 10.4 0 0 1 12 5c5 0 9 4.2 10 7-.4 1.2-1.3 2.7-2.6 4" />
        <path d="M6.6 6.6C4.4 8.1 2.9 10.3 2 12c1 2.8 5 7 10 7 1.7 0 3.3-.5 4.7-1.2" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/**
 * Aşama 4 - Şifre ve Gizlilik Sayfası (/olustur/guvenlik)
 * Kullanıcının kişisel hediye sitesi için oturum içi şifre belirlemesini sağlar.
 * Şifre localStorage veya IndexedDB'ye yazılmaz; yalnızca React belleğinde tutulur.
 */
export function GuvenlikSayfasi() {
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
    fotograflar,
    videolar,
    hazirlananSifre,
    setHazirlananSifre,
    sifreTekrari,
    setSifreTekrari,
    yayinlananSite,
  } = useOlusturma();

  const sifreAlaniId = useId();
  const tekrarAlaniId = useId();
  const formId = useId();

  const [sifreyiGoster, setSifreyiGoster] = useState(false);
  const [tekrariGoster, setTekrariGoster] = useState(false);
  const [gonderildiMi, setGonderildiMi] = useState(false);

  const metin = ceviri.guvenlikAdimi;

  useEffect(() => {
    document.title = metin.sayfaBasligi;
    window.scrollTo(0, 0);
  }, [metin.sayfaBasligi]);

  if (yayinlananSite) {
    return <Navigate to="/olustur/yayinla" replace />;
  }

  if (!ozelGun || !tasarimTemasi) {
    return <Navigate to="/olustur" replace />;
  }

  if (medyaYukleniyorMu) {
    return null;
  }

  if (!sablonEksikleri.tamamMi) {
    return <Navigate to="/olustur/icerik" replace />;
  }

  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];
  const dogrulama = sifreKurallariniKontrolEt(hazirlananSifre, sifreTekrari);
  const { fotografSayisi: ozetFotoSayisi, videoSayisi: ozetVideoSayisi } =
    ozetMedyaSayilariniHesapla({
      sablon: aktifSablon,
      slotMedyalari,
      fotograflar,
      videolar,
    });

  const adimaGit = (hedefAdim) => {
    if (hedefAdim === 1 || hedefAdim === 2) {
      yonlendir('/olustur', { state: { adim: hedefAdim } });
      return;
    }
    if (hedefAdim === 3) {
      yonlendir('/olustur/icerik');
      return;
    }
    if (hedefAdim === 5 && dogrulama.gecerliMi) {
      yonlendir('/olustur/yayinla');
    }
  };

  const formuGonder = (olay) => {
    olay.preventDefault();
    setGonderildiMi(true);
    if (!dogrulama.gecerliMi) {
      return;
    }
    yonlendir('/olustur/yayinla');
  };

  const sifreDegistir = (yeniDeger) => {
    setHazirlananSifre(yeniDeger);
  };

  const tekrarDegistir = (yeniDeger) => {
    setSifreTekrari(yeniDeger);
  };

  const hataMesaji =
    gonderildiMi && !dogrulama.gecerliMi && dogrulama.hataAnahtari
      ? metin[dogrulama.hataAnahtari]
      : '';

  return (
    <div className="olustur-kabuk">
      <OlusturUstCubuk
        aktifAdim={4}
        onAdimaGit={adimaGit}
        ozelGunSecildiMi={Boolean(ozelGun)}
        temaSecildiMi={Boolean(tasarimTemasi)}
        icerikTamamMi={sablonEksikleri.tamamMi}
        sifreGecerliMi={dogrulama.gecerliMi}
      />

      <main className="olustur-ana-alan">
        <div className="kapsayici olustur-kapsayici">
          <div className="guvenlik-ust-baslik">
            <span className="bolum-etiket">{metin.etiket}</span>
            <h1 className="bolum-baslik">{metin.baslik}</h1>
            <p className="bolum-alt-metin">{metin.aciklama}</p>
          </div>

          <div className="guvenlik-izgara">
            <section
              className="guvenlik-kart"
              aria-labelledby="guvenlik-form-baslik"
            >
              <h2 id="guvenlik-form-baslik" className="gizli-erisim-baslik">
                {metin.etiket}
              </h2>

              <form
                id={formId}
                className="guvenlik-form"
                onSubmit={formuGonder}
                noValidate
              >
                <div className="guvenlik-alan">
                  <div className="guvenlik-etiket-satir">
                    <label htmlFor={sifreAlaniId} className="guvenlik-etiket">
                      {metin.sifreEtiketi}
                    </label>
                    <span className="guvenlik-karakter-sayac">
                      {hazirlananSifre.length} / {MAKS_SIFRE_UZUNLUGU}
                    </span>
                  </div>

                  <div className="guvenlik-girdi-kapsam">
                    <input
                      id={sifreAlaniId}
                      type={sifreyiGoster ? 'text' : 'password'}
                      className="guvenlik-girdi"
                      placeholder={metin.sifreYerTutucu}
                      value={hazirlananSifre}
                      onChange={(olay) => sifreDegistir(olay.target.value)}
                      autoComplete="new-password"
                      aria-invalid={
                        Boolean(hataMesaji && !dogrulama.uzunlukGecerliMi)
                      }
                    />
                    <button
                      type="button"
                      className="guvenlik-goz-dugme"
                      aria-label={
                        sifreyiGoster ? metin.sifreyiGizle : metin.sifreyiGoster
                      }
                      aria-pressed={sifreyiGoster}
                      onClick={() => setSifreyiGoster((onceki) => !onceki)}
                    >
                      <GozSimgesi goster={sifreyiGoster} />
                    </button>
                  </div>
                </div>

                <div className="guvenlik-alan">
                  <label htmlFor={tekrarAlaniId} className="guvenlik-etiket">
                    {metin.sifreTekrarEtiketi}
                  </label>

                  <div className="guvenlik-girdi-kapsam">
                    <input
                      id={tekrarAlaniId}
                      type={tekrariGoster ? 'text' : 'password'}
                      className="guvenlik-girdi"
                      placeholder={metin.sifreTekrarYerTutucu}
                      value={sifreTekrari}
                      onChange={(olay) => tekrarDegistir(olay.target.value)}
                      autoComplete="new-password"
                      aria-invalid={
                        Boolean(hataMesaji && !dogrulama.eslesiyorMu)
                      }
                    />
                    <button
                      type="button"
                      className="guvenlik-goz-dugme"
                      aria-label={
                        tekrariGoster ? metin.sifreyiGizle : metin.sifreyiGoster
                      }
                      aria-pressed={tekrariGoster}
                      onClick={() => setTekrariGoster((onceki) => !onceki)}
                    >
                      <GozSimgesi goster={tekrariGoster} />
                    </button>
                  </div>
                </div>

                <div className="guvenlik-kurallar">
                  <span className="guvenlik-kurallar-baslik">
                    {metin.kurallarBaslik}
                  </span>
                  <ul className="guvenlik-kural-listesi">
                    <li
                      className={`guvenlik-kural-oge ${
                        dogrulama.uzunlukGecerliMi ? 'saglandi' : ''
                      }`}
                    >
                      <span className="guvenlik-kural-isaret" aria-hidden="true">
                        {dogrulama.uzunlukGecerliMi ? '✓' : '·'}
                      </span>
                      <span>{metin.kuralUzunluk}</span>
                    </li>
                    <li
                      className={`guvenlik-kural-oge ${
                        dogrulama.eslesiyorMu ? 'saglandi' : ''
                      }`}
                    >
                      <span className="guvenlik-kural-isaret" aria-hidden="true">
                        {dogrulama.eslesiyorMu ? '✓' : '·'}
                      </span>
                      <span>{metin.kuralEslesme}</span>
                    </li>
                  </ul>
                </div>

                <p className="guvenlik-hash-notu">
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <rect x="4" y="11" width="16" height="10" rx="1.5" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                  <span>{metin.kuralHashNotu}</span>
                </p>

                {hataMesaji && (
                  <p className="guvenlik-hata-mesaji" role="alert">
                    {hataMesaji}
                  </p>
                )}
              </form>
            </section>

            <aside
              className="guvenlik-ozet-kart"
              aria-labelledby="guvenlik-ozet-baslik"
            >
              <span className="guvenlik-ozet-ust">{metin.ozetBaslik}</span>
              {aktifSablon ? (
                <h2 id="guvenlik-ozet-baslik" className="guvenlik-ozet-baslik">
                  {(slotMetinleri?.recipient_name || '').trim() || gunMetni?.ad}
                </h2>
              ) : (
                <>
                  {kisiselBilgiler.siteBasligi.trim() && (
                    <h2 id="guvenlik-ozet-baslik" className="guvenlik-ozet-baslik">
                      {kisiselBilgiler.siteBasligi.trim()}
                    </h2>
                  )}
                  {!kisiselBilgiler.siteBasligi.trim() && (
                    <h2 id="guvenlik-ozet-baslik" className="guvenlik-ozet-baslik">
                      {gunMetni?.ad}
                    </h2>
                  )}
                </>
              )}

              <dl className="guvenlik-ozet-liste">
                <div className="guvenlik-ozet-satir">
                  <dt>{metin.ozetGun}</dt>
                  <dd>{gunMetni?.ad}</dd>
                </div>
                <div className="guvenlik-ozet-satir">
                  <dt>{metin.ozetTema}</dt>
                  <dd>{temaMetni?.ad}</dd>
                </div>
                <div className="guvenlik-ozet-satir">
                  <dt>{metin.ozetMedya}</dt>
                  <dd>
                    {ozetFotoSayisi} {metin.fotoAdet} · {ozetVideoSayisi}{' '}
                    {metin.videoAdet}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>

          <div className="guvenlik-alt-cubuk">
            <Link to="/olustur/icerik" className="dugme dugme-ikincil">
              <span aria-hidden="true">←</span>
              <span>{metin.oncekiAdim}</span>
            </Link>

            <button
              type="submit"
              form={formId}
              className="dugme dugme-birincil"
            >
              <span>{metin.devamEt}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
