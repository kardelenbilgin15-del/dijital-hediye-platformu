import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import {
  TOREN_SURELERI_MS,
  TOREN_TEMA_STILLERI,
  TOREN_TOPLAM_SURE_MS,
  torenTemasiGetir,
} from '../../veri/dogumGunuToreniVerisi';
import { AKTIF_ANIMASYON_TEMALARI } from '../../veri/ozelGunAnimasyonlari';
import { DogumGunuPastaToreni } from './DogumGunuPastaToreni';

/**
 * YALNIZCA GELİŞTİRME ORTAMI (import.meta.env.DEV) İÇİN YALITILMIŞ DOĞUM GÜNÜ TÖRENİ QA KUM HAVUZU
 *
 * - localStorage, IndexedDB, OlusturmaSaglayici, yayinlamaServisi veya Supabase'e asla erişmez.
 * - Doğum Günü dilek & mum üfleme törenini gerçek 9.85 sn süresiyle kesintisiz oynatır.
 * - Tema değiştirme ve sayfa yenilemeden anında tekrar oynatma imkânı sunar.
 */
export function GeciciTorenQaKumHavuzu() {
  const { dil, diliDegistir, ceviri } = useDil();
  const [parametreler, setParametreler] = useSearchParams();

  const qTema = parametreler.get('tema');
  const tasarimTemasi = AKTIF_ANIMASYON_TEMALARI.includes(qTema)
    ? qTema
    : 'romantik';

  const [tekrarSayaci, setTekrarSayaci] = useState(1);
  const [torenTamamlandi, setTorenTamamlandi] = useState(false);

  const temaStili = torenTemasiGetir(tasarimTemasi);
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];

  useEffect(() => {
    document.title = `[QA Tören] Doğum Günü · ${temaMetni?.ad || tasarimTemasi}`;
  }, [tasarimTemasi, temaMetni?.ad]);

  const temayiDegistirVeBaslat = (yeniTema) => {
    if (!Object.prototype.hasOwnProperty.call(TOREN_TEMA_STILLERI, yeniTema)) {
      return;
    }
    setParametreler(
      (onceki) => {
        const yeni = new URLSearchParams(onceki);
        if (!yeni.get('qa')) yeni.set('qa', 'toren');
        yeni.set('tema', yeniTema);
        return yeni;
      },
      { replace: true }
    );
    setTorenTamamlandi(false);
    setTekrarSayaci((n) => n + 1);
  };

  const toreniTekrarOynat = () => {
    setTorenTamamlandi(false);
    setTekrarSayaci((n) => n + 1);
  };

  return (
    <div
      data-qa-toren-sandbox="isolated-synthetic"
      data-toren-durumu={torenTamamlandi ? 'tamamlandi' : 'oynuyor'}
      style={{
        minHeight: '100vh',
        backgroundColor: temaStili.zemin,
        color: temaStili.baslikRenk,
        fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
      }}
    >
      {!torenTamamlandi ? (
        <DogumGunuPastaToreni
          key={`${tasarimTemasi}-${tekrarSayaci}`}
          tasarimTemasi={tasarimTemasi}
          ceviriTorenMetni={ceviri.aliciErisim.dogumGunuToreni}
          onTamamla={() => setTorenTamamlandi(true)}
        />
      ) : (
        <main
          data-testid="toren-qa-tamamlandi"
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
              Tören Tamamlandı ({(TOREN_TOPLAM_SURE_MS / 1000).toFixed(2)} sn)
            </span>
            <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
              {temaMetni?.ad || tasarimTemasi} — Doğum Günü Girişi Hazır
            </h1>
            <p
              style={{
                margin: 0,
                fontSize: '0.9rem',
                lineHeight: 1.55,
                color: '#D4D4D8',
              }}
            >
              Gerçek alıcı akışında bu aşamadan hemen sonra şifreli doğum günü
              hediye sayfası açılır ({TOREN_SURELERI_MS.dilekMs / 1000}s dilek +{' '}
              {TOREN_SURELERI_MS.geriSayimSaniye}s geri sayım + üfleme).
            </p>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.6rem',
                justifyContent: 'center',
                marginTop: '0.35rem',
              }}
            >
              <button
                type="button"
                data-testid="toren-qa-tekrar-buton"
                onClick={toreniTekrarOynat}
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
                href={`/olustur/onizleme?qa=1&gun=dogumGunu&tema=${tasarimTemasi}`}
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
        aria-label="Doğum günü töreni QA kontrol çubuğu"
        style={{
          position: 'fixed',
          bottom: '14px',
          right: '14px',
          left: '14px',
          marginInline: 'auto',
          width: 'fit-content',
          maxWidth: 'calc(100vw - 28px)',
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
          SENTETİK TÖREN QA · 9.85sn
        </span>

        <div
          role="group"
          aria-label="Tören teması seç"
          style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '4px' }}
        >
          {AKTIF_ANIMASYON_TEMALARI.map((t) => {
            const aktifMi = tasarimTemasi === t;
            return (
              <button
                key={t}
                type="button"
                data-testid={`toren-qa-tema-${t}`}
                onClick={() => temayiDegistirVeBaslat(t)}
                aria-pressed={aktifMi}
                style={{
                  background: aktifMi ? '#FFFFFF' : '#27272E',
                  color: aktifMi ? '#111111' : '#E4E4E7',
                  border: aktifMi
                    ? '1px solid #FFFFFF'
                    : '1px solid #3E3E48',
                  borderRadius: '6px',
                  padding: '4px 9px',
                  fontSize: '12px',
                  fontWeight: aktifMi ? 700 : 500,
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
          data-testid="toren-qa-cubuk-tekrar"
          onClick={toreniTekrarOynat}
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
