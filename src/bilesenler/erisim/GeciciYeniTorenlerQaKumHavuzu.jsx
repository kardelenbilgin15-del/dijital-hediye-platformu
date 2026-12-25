import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import {
  ANNELER_TOPLAM_MS,
  FAZ34_TOREN_GUNLERI,
  GIRIS_TOREN_TEMA_STILLERI,
  SEVGILILER_TOPLAM_MS,
  YILDONUMU_TOPLAM_MS,
  girisTorenTemasiGetir,
} from '../../veri/girisTorenleriVerisi';
import { AKTIF_ANIMASYON_TEMALARI } from '../../veri/ozelGunAnimasyonlari';
import { AnnelereGunuCicekToreni } from './AnnelereGunuCicekToreni';
import { SevgililerGunuKalpToreni } from './SevgililerGunuKalpToreni';
import { YildonumuMektupToreni } from './YildonumuMektupToreni';

const ROTA_GUN_HARITASI = Object.freeze({
  yildonumu: '/qa/yildonumu-toreni',
  sevgililerGunu: '/qa/sevgililer-gunu-toreni',
  annelerGunu: '/qa/anneler-gunu-toreni',
});

/**
 * YALNIZCA GELİŞTİRME ORTAMI (import.meta.env.DEV) İÇİN YALITILMIŞ QA KUM HAVUZU
 * Yıldönümü, Sevgililer Günü & Anneler Günü giriş törenleri.
 *
 * - localStorage, IndexedDB, OlusturmaSaglayici, yayinlamaServisi veya Supabase'e erismez.
 * - Tam prodüksiyon sürelerini (6.8sn–7.2sn) oynatır; tema geçişi, Atla ve Tekrar Oynat sunar.
 */
export function GeciciYeniTorenlerQaKumHavuzu({ varsayilanGun = 'yildonumu' }) {
  const { dil, diliDegistir, ceviri } = useDil();
  const yonlendir = useNavigate();
  const [parametreler, setParametreler] = useSearchParams();

  const aktifGun = FAZ34_TOREN_GUNLERI.includes(varsayilanGun)
    ? varsayilanGun
    : 'yildonumu';

  const qTema = parametreler.get('tema');
  const tasarimTemasi = AKTIF_ANIMASYON_TEMALARI.includes(qTema)
    ? qTema
    : 'romantik';

  const [tekrarSayaci, setTekrarSayaci] = useState(1);
  const [torenTamamlandi, setTorenTamamlandi] = useState(false);

  const temaStili = girisTorenTemasiGetir(tasarimTemasi);
  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[aktifGun];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];

  const toplamSaniye =
    aktifGun === 'yildonumu'
      ? (YILDONUMU_TOPLAM_MS / 1000).toFixed(1)
      : aktifGun === 'sevgililerGunu'
      ? (SEVGILILER_TOPLAM_MS / 1000).toFixed(1)
      : (ANNELER_TOPLAM_MS / 1000).toFixed(1);

  useEffect(() => {
    setTorenTamamlandi(false);
    setTekrarSayaci((n) => n + 1);
  }, [aktifGun]);

  useEffect(() => {
    document.title = `[QA Tören] ${gunMetni?.ad || aktifGun} · ${temaMetni?.ad || tasarimTemasi}`;
  }, [aktifGun, tasarimTemasi, gunMetni?.ad, temaMetni?.ad]);

  const temayiDegistir = (yeniTema) => {
    if (
      !Object.prototype.hasOwnProperty.call(GIRIS_TOREN_TEMA_STILLERI, yeniTema)
    ) {
      return;
    }
    setParametreler({ tema: yeniTema }, { replace: true });
    setTorenTamamlandi(false);
    setTekrarSayaci((n) => n + 1);
  };

  const gunuDegistir = (yeniGun) => {
    const hedefRota = ROTA_GUN_HARITASI[yeniGun];
    if (!hedefRota) return;
    yonlendir(`${hedefRota}?tema=${tasarimTemasi}`);
  };

  const tekrarOynat = () => {
    setTorenTamamlandi(false);
    setTekrarSayaci((n) => n + 1);
  };

  const ortakProps = {
    tasarimTemasi,
    atlaMetni: ceviri.aliciErisim.atlaButonu,
    onTamamla: () => setTorenTamamlandi(true),
  };

  return (
    <div
      data-qa-f34-sandbox="isolated-synthetic"
      data-toren-durumu={torenTamamlandi ? 'tamamlandi' : 'oynuyor'}
      style={{
        minHeight: '100vh',
        backgroundColor: temaStili.zemin,
        color: temaStili.yaziRenk,
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {!torenTamamlandi ? (
        <>
          {aktifGun === 'yildonumu' && (
            <YildonumuMektupToreni
              key={`y-${tasarimTemasi}-${tekrarSayaci}`}
              {...ortakProps}
              ceviriTorenMetni={ceviri.aliciErisim.yildonumuToreni}
            />
          )}
          {aktifGun === 'sevgililerGunu' && (
            <SevgililerGunuKalpToreni
              key={`s-${tasarimTemasi}-${tekrarSayaci}`}
              {...ortakProps}
              ceviriTorenMetni={ceviri.aliciErisim.sevgililerGunuToreni}
            />
          )}
          {aktifGun === 'annelerGunu' && (
            <AnnelereGunuCicekToreni
              key={`a-${tasarimTemasi}-${tekrarSayaci}`}
              {...ortakProps}
              ceviriTorenMetni={ceviri.aliciErisim.annelerGunuToreni}
            />
          )}
        </>
      ) : (
        <main
          data-testid="f34-qa-tamamlandi"
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem 1.25rem 6rem',
          }}
        >
          <div
            style={{
              width: 'min(100%, 28rem)',
              padding: '2rem',
              borderRadius: '14px',
              background: 'rgba(20, 20, 24, 0.9)',
              color: '#F4F4F5',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              boxShadow: '0 18px 42px rgba(0, 0, 0, 0.34)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                background: '#10B981',
                color: '#06281E',
                padding: '3px 10px',
                borderRadius: '999px',
              }}
            >
              Tören Tamamlandı ({toplamSaniye} sn)
            </span>
            <h1 style={{ margin: 0, fontSize: '1.22rem', fontWeight: 600 }}>
              {gunMetni?.ad || aktifGun} · {temaMetni?.ad || tasarimTemasi}
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '0.9rem',
                lineHeight: 1.55,
                color: '#D4D4D8',
              }}
            >
              Gerçek alıcı akışında tören tamamlandığında veya Atla
              tıklandığında şifreli hediye web sayfası yumuşakça açılır.
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.6rem',
                justifyContent: 'center',
                marginTop: '0.3rem',
              }}
            >
              <button
                type="button"
                data-testid="f34-qa-tekrar-buton"
                onClick={tekrarOynat}
                style={{
                  background: '#FFFFFF',
                  color: '#111111',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.6rem 1.15rem',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Tekrar Oynat
              </button>
              <a
                href={`/olustur/onizleme?qa=1&gun=${aktifGun}&tema=${tasarimTemasi}`}
                style={{
                  background: '#27272E',
                  color: '#F4F4F5',
                  border: '1px solid #3E3E48',
                  borderRadius: '8px',
                  padding: '0.6rem 1.05rem',
                  textDecoration: 'none',
                  fontSize: '0.88rem',
                }}
              >
                Hediye Sayfası QA →
              </a>
            </div>
          </div>
        </main>
      )}

      {/* Yalıtılmış Sabit Tören QA Denetim Çubuğu */}
      <aside
        aria-label="Faz 34 tören QA kontrol çubuğu"
        style={{
          position: 'fixed',
          bottom: '12px',
          right: '12px',
          left: '12px',
          marginInline: 'auto',
          width: 'fit-content',
          maxWidth: 'calc(100vw - 24px)',
          zIndex: 100,
          background: 'rgba(20, 20, 24, 0.94)',
          color: '#F4F4F5',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          borderRadius: '12px',
          padding: '8px 12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.36)',
          fontSize: '12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            fontWeight: 700,
            background: '#10B981',
            color: '#06281E',
            borderRadius: '999px',
            padding: '2px 8px',
            fontSize: '11px',
          }}
        >
          SENTETİK TÖREN QA · {toplamSaniye}sn
        </span>

        <div
          role="group"
          aria-label="Tören özel günü seç"
          style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '4px' }}
        >
          {FAZ34_TOREN_GUNLERI.map((g) => {
            const aktif = aktifGun === g;
            return (
              <button
                key={g}
                type="button"
                data-testid={`f34-qa-gun-${g}`}
                onClick={() => gunuDegistir(g)}
                aria-pressed={aktif}
                style={{
                  background: aktif ? '#38BDF8' : '#27272E',
                  color: aktif ? '#082F49' : '#E4E4E7',
                  border: '1px solid #3E3E48',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11.5px',
                  fontWeight: aktif ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {ceviri.olusturAkisi.ozelGunAdimi.kategoriler[g]?.ad || g}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Tören teması seç"
          style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '4px' }}
        >
          {AKTIF_ANIMASYON_TEMALARI.map((t) => {
            const aktif = tasarimTemasi === t;
            return (
              <button
                key={t}
                type="button"
                data-testid={`f34-qa-tema-${t}`}
                onClick={() => temayiDegistir(t)}
                aria-pressed={aktif}
                style={{
                  background: aktif ? '#FFFFFF' : '#27272E',
                  color: aktif ? '#111111' : '#E4E4E7',
                  border: aktif ? '1px solid #FFFFFF' : '1px solid #3E3E48',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11.5px',
                  fontWeight: aktif ? 700 : 500,
                  cursor: 'pointer',
                }}
              >
                {ceviri.tasarimTemalari.ogeler[t]?.ad || t}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-testid="f34-qa-cubuk-tekrar"
          onClick={tekrarOynat}
          style={{
            background: '#F59E0B',
            color: '#18181B',
            border: 'none',
            borderRadius: '6px',
            padding: '4px 10px',
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ↻ Tekrar Oynat
        </button>

        <div
          role="group"
          aria-label={ceviri.navigasyon.dilSecimiAria}
          style={{ display: 'inline-flex', gap: '2px', alignItems: 'center' }}
        >
          <button
            type="button"
            onClick={() => diliDegistir('tr')}
            aria-pressed={dil === 'tr'}
            style={{
              background: dil === 'tr' ? '#3F3F46' : 'transparent',
              color: '#FFF',
              border: '1px solid #3E3E48',
              borderRadius: '5px',
              padding: '3px 6px',
              fontSize: '11px',
              cursor: 'pointer',
            }}
          >
            TR
          </button>
          <button
            type="button"
            onClick={() => diliDegistir('en')}
            aria-pressed={dil === 'en'}
            style={{
              background: dil === 'en' ? '#3F3F46' : 'transparent',
              color: '#FFF',
              border: '1px solid #3E3E48',
              borderRadius: '5px',
              padding: '3px 6px',
              fontSize: '11px',
              cursor: 'pointer',
            }}
          >
            EN
          </button>
        </div>
      </aside>
    </div>
  );
}
