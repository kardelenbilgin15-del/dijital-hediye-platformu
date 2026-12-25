import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import {
  ARKADASLIK_TOPLAM_MS,
  BABALAR_TOPLAM_MS,
  FAZ35_TOREN_GUNLERI,
  MEZUNIYET_TOPLAM_MS,
  SANA_OZEL_TOPLAM_MS,
  TESEKKUR_TOPLAM_MS,
  YENI_IS_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { AKTIF_ANIMASYON_TEMALARI } from '../../veri/ozelGunAnimasyonlari';
import { ArkadaslikAnilarToreni } from './ArkadaslikAnilarToreni';
import { BabalarGunuIzToreni } from './BabalarGunuIzToreni';
import { MezuniyetAgacToreni } from './MezuniyetAgacToreni';
import { SanaOzelEvrenToreni } from './SanaOzelEvrenToreni';
import { TesekkurNotToreni } from './TesekkurNotToreni';
import { YeniIsBasariYildizToreni } from './YeniIsBasariYildizToreni';

const FAZ35_ROTA_HARITASI = Object.freeze({
  babalarGunu: '/qa/babalar-gunu-toreni',
  arkadaslik: '/qa/arkadaslik-toreni',
  mezuniyet: '/qa/mezuniyet-toreni',
  yeniIsBasari: '/qa/yeni-is-toreni',
  tesekkur: '/qa/tesekkur-toreni',
  sanaOzel: '/qa/sana-ozel-toreni',
});

const FAZ35_QA_SURELERI = Object.freeze({
  babalarGunu: BABALAR_TOPLAM_MS,
  arkadaslik: ARKADASLIK_TOPLAM_MS,
  mezuniyet: MEZUNIYET_TOPLAM_MS,
  yeniIsBasari: YENI_IS_TOPLAM_MS,
  tesekkur: TESEKKUR_TOPLAM_MS,
  sanaOzel: SANA_OZEL_TOPLAM_MS,
});

/**
 * YALNIZCA GELİŞTİRME ORTAMI (import.meta.env.DEV) İÇİN YALITILMIŞ QA KUM HAVUZU — Faz 35
 * Babalar Günü, Arkadaşlık, Mezuniyet, Yeni İş/Başarı, Teşekkür & Sana Özel.
 */
export function GeciciFaz35TorenlerQaKumHavuzu({ varsayilanGun = 'babalarGunu' }) {
  const { dil, diliDegistir, ceviri } = useDil();
  const yonlendir = useNavigate();
  const [parametreler, setParametreler] = useSearchParams();

  const aktifGun = FAZ35_TOREN_GUNLERI.includes(varsayilanGun)
    ? varsayilanGun
    : 'babalarGunu';

  const qTema = parametreler.get('tema');
  const tasarimTemasi = AKTIF_ANIMASYON_TEMALARI.includes(qTema)
    ? qTema
    : 'minimalist';

  const qDil = parametreler.get('dil');
  useEffect(() => {
    if ((qDil === 'tr' || qDil === 'en') && qDil !== dil) {
      diliDegistir(qDil);
    }
  }, [qDil, dil, diliDegistir]);

  const [tekrarSayaci, setTekrarSayaci] = useState(0);
  const [tamamlandi, setTamamlandi] = useState(false);

  const temaDegistir = (yeniTema) => {
    const sonraki = new URLSearchParams(parametreler);
    sonraki.set('tema', yeniTema);
    setParametreler(sonraki, { replace: true });
    setTamamlandi(false);
    setTekrarSayaci((s) => s + 1);
  };

  const gunDegistir = (yeniGun) => {
    const yol = FAZ35_ROTA_HARITASI[yeniGun];
    if (!yol) return;
    const sonraki = new URLSearchParams(parametreler);
    sonraki.set('tema', tasarimTemasi);
    setTamamlandi(false);
    setTekrarSayaci((s) => s + 1);
    yonlendir(`${yol}?${sonraki.toString()}`, { replace: true });
  };

  const yenidenBaslat = () => {
    setTamamlandi(false);
    setTekrarSayaci((s) => s + 1);
  };

  const temalarMetni = ceviri.tasarimTemalari.ogeler;
  const aliciMetni = ceviri.aliciErisim;
  const gunKategorileri = ceviri.olusturAkisi.ozelGunAdimi.kategoriler;
  const aktifSureSn = ((FAZ35_QA_SURELERI[aktifGun] || 7000) / 1000).toFixed(1);
  const aktifStil = faz35TorenTemasiGetir(tasarimTemasi);
  const anahtar = `${aktifGun}-${tasarimTemasi}-${tekrarSayaci}`;

  return (
    <div
      data-qa-f35-sandbox="isolated-synthetic"
      style={{
        minHeight: '100vh',
        background: aktifStil.zemin,
        color: aktifStil.yaziRenk,
        position: 'relative',
      }}
    >
      {!tamamlandi ? (
        aktifGun === 'babalarGunu' ? (
          <BabalarGunuIzToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.babalarGunuToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        ) : aktifGun === 'arkadaslik' ? (
          <ArkadaslikAnilarToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.arkadaslikToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        ) : aktifGun === 'mezuniyet' ? (
          <MezuniyetAgacToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.mezuniyetToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        ) : aktifGun === 'yeniIsBasari' ? (
          <YeniIsBasariYildizToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.yeniIsBasariToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        ) : aktifGun === 'tesekkur' ? (
          <TesekkurNotToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.tesekkurToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        ) : (
          <SanaOzelEvrenToreni
            key={anahtar}
            tasarimTemasi={tasarimTemasi}
            ceviriTorenMetni={aliciMetni.sanaOzelToreni}
            atlaMetni={aliciMetni.atlaButonu}
            onTamamla={() => setTamamlandi(true)}
          />
        )
      ) : (
        <main
          data-testid="f35-qa-tamamlandi"
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '1rem',
            padding: '2rem',
            textAlign: 'center',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
        >
          <span
            style={{
              fontSize: '0.78rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              opacity: 0.72,
            }}
          >
            QA Önizleme · {gunKategorileri[aktifGun]?.ad || aktifGun} ·{' '}
            {temalarMetni[tasarimTemasi]?.ad || tasarimTemasi}
          </span>
          <h1
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: 'clamp(1.7rem, 3.6vw, 2.5rem)',
              fontWeight: 500,
              margin: 0,
            }}
          >
            {dil === 'tr'
              ? 'Giriş töreni tamamlandı — hediye sayfasına geçiliyor.'
              : 'Entrance ceremony finished — revealing gift page.'}
          </h1>
          <button
            type="button"
            onClick={yenidenBaslat}
            data-testid="f35-qa-tekrar-buton"
            style={{
              marginTop: '0.5rem',
              borderRadius: '999px',
              border: '1px solid currentColor',
              background: 'transparent',
              color: 'inherit',
              padding: '0.68rem 1.45rem',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            ↺ {dil === 'tr' ? 'Töreni Tekrar Oynat' : 'Replay Ceremony'}
          </button>
        </main>
      )}

      {/* Yüzen Yalıtılmış Geliştirme Kontrol Çubuğu */}
      <aside
        aria-label="Faz 35 Tören QA Çubuğu"
        style={{
          position: 'fixed',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '5px',
          maxWidth: 'calc(100vw - 20px)',
          padding: '7px 11px',
          borderRadius: '14px',
          background: 'rgba(18, 17, 17, 0.9)',
          backdropFilter: 'blur(12px)',
          color: '#FFFFFF',
          fontFamily: "'Plus Jakarta Sans', -apple-system, sans-serif",
          fontSize: '11px',
          boxShadow: '0 10px 28px rgba(0, 0, 0, 0.36)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <span
          style={{
            background: '#16A34A',
            color: '#052E16',
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: '999px',
            fontSize: '10px',
          }}
        >
          FAZ 35 QA · {aktifSureSn}sn
        </span>

        {FAZ35_TOREN_GUNLERI.map((gun) => {
          const secili = gun === aktifGun;
          return (
            <button
              key={gun}
              type="button"
              onClick={() => gunDegistir(gun)}
              style={{
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '7px',
                padding: '4px 8px',
                cursor: 'pointer',
                background: secili ? '#38BDF8' : 'rgba(255,255,255,0.08)',
                color: secili ? '#082F49' : '#FFFFFF',
                fontWeight: secili ? 700 : 500,
              }}
            >
              {gunKategorileri[gun]?.ad || gun}
            </button>
          );
        })}

        {AKTIF_ANIMASYON_TEMALARI.map((tema) => {
          const secili = tema === tasarimTemasi;
          return (
            <button
              key={tema}
              type="button"
              onClick={() => temaDegistir(tema)}
              style={{
                border: '1px solid rgba(255,255,255,0.22)',
                borderRadius: '7px',
                padding: '4px 8px',
                cursor: 'pointer',
                background: secili ? '#FFFFFF' : 'rgba(255,255,255,0.08)',
                color: secili ? '#111111' : '#FFFFFF',
                fontWeight: secili ? 700 : 500,
              }}
            >
              {temalarMetni[tema]?.ad || tema}
            </button>
          );
        })}

        <button
          type="button"
          onClick={yenidenBaslat}
          data-testid="f35-qa-cubuk-tekrar"
          style={{
            border: 'none',
            borderRadius: '7px',
            padding: '4px 10px',
            cursor: 'pointer',
            background: '#F59E0B',
            color: '#111111',
            fontWeight: 700,
          }}
        >
          ↻ {dil === 'tr' ? 'Tekrar Oynat' : 'Replay'}
        </button>

        <div style={{ display: 'flex', gap: '3px' }}>
          {['tr', 'en'].map((kod) => (
            <button
              key={kod}
              type="button"
              onClick={() => diliDegistir(kod)}
              style={{
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '6px',
                padding: '4px 6px',
                cursor: 'pointer',
                background: dil === kod ? '#F43F5E' : 'transparent',
                color: '#FFFFFF',
                fontWeight: 600,
              }}
            >
              {kod.toUpperCase()}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}
