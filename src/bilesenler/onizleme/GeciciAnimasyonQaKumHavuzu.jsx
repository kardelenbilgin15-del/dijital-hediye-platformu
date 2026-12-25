import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDil } from '../../baglam/DilBaglami';
import {
  AKTIF_ANIMASYON_TEMALARI,
  GECERLI_ANIMASYON_GUNLERI,
  ortamAnimasyonunuCoz,
} from '../../veri/ozelGunAnimasyonlari';
import { SLOT_TURLERI, sablonGetir } from '../../veri/sablonTanimlari';
import { KisiselWebSitesi } from './KisiselWebSitesi';
import '../../sayfalar/SonOnizlemeSayfasi.css';

const SENTETIK_METINLER = Object.freeze({
  sender_name: 'Kardelen',
  recipient_name: 'Deniz',
  special_date: '2026-12-25',
  tarih: '2026-12-25',
  personal_paragraph:
    'Birlikte biriktirdiğimiz her anı, güldüğümüz her günü ve paylaştığımız tüm güzel hatıraları aynı sıcaklıkta saklıyorum.',
  personal_paragraph_2:
    'Bu özel günün kalbine hep aynı heyecanı ve umudu taşımasını diliyorum.',
  poem: 'Sabah rüzgarı gibi hafif,\nBir gülüş kadar yakın her an.',
  note_1: 'İlk kahvemiz',
  note_2: 'Uzun yürüyüşler',
  note_3: 'Akşam ışıkları',
  note_4: 'En güzel anı',
  not_1: 'İlk kahvemiz',
  not_2: 'Uzun yürüyüşler',
  not_3: 'Akşam ışıkları',
  not_4: 'Her yeni gün seninle daha parlak.',
  not_5: 'Birlikte güldüğümüz nice yıllara.',
  not_6: 'Sabah güneşi',
  not_7: 'Deniz kıyısı',
  not_8: 'Sıcak tebessüm',
  not_9: 'Kalbimin en neşeli köşesi hep senin.',
  letter_1:
    'Her mevsim değişirken değişmeyen tek şey senin varlığının verdiği huzur ve neşe. İyi ki varsın.',
  yazi_1: 'Birlikte güldüğümüz gün',
  yazi_2: 'Unutulmaz akşam',
  yazi_3: 'En sevdiğimiz yol',
  yazi_4: 'Kalbimizdeki iz',
  yazi_5:
    'Satırlara sığmayan tüm teşekkürler, gülüşler ve güzel anılar hep seninle olsun.',
  yazi_6: 'Kardelen',
});

const SENTETIK_PALETLER = [
  ['#F5E6D3', '#C98A7B', '#3E2723'],
  ['#E0EAE6', '#6D8B82', '#263238'],
  ['#F7DCE2', '#B56B7A', '#4A1F28'],
  ['#EDE4D5', '#8C7051', '#2B2118'],
  ['#DCE5F0', '#5C7691', '#1D2939'],
  ['#F4E1C1', '#C88D44', '#3D2914'],
  ['#E8DDF2', '#8B6BA6', '#2B1B38'],
];

async function bellekIciSentetikMedyaUret() {
  const fotolar = [];
  for (let i = 0; i < 7; i += 1) {
    const [bg, mid, fg] = SENTETIK_PALETLER[i % SENTETIK_PALETLER.length];
    const c = document.createElement('canvas');
    c.width = 900;
    c.height = 1100;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 900, 1100);
    g.addColorStop(0, bg);
    g.addColorStop(1, mid);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 900, 1100);
    ctx.fillStyle = fg;
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(450, 420, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(150, 720, 600, 220);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Sentetik Örnek #${i + 1}`, 450, 560);
    const blob = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88));
    fotolar.push({
      id: `qa-sentetik-foto-${i + 1}`,
      ad: `qa-sentetik-foto-${i + 1}.jpg`,
      mimeTuru: 'image/jpeg',
      boyut: blob.size,
      onizlemeUrl: URL.createObjectURL(blob),
      kadraj: null,
    });
  }

  const videolar = [];
  for (let v = 0; v < 3; v += 1) {
    if (typeof MediaRecorder === 'undefined') break;
    const c = document.createElement('canvas');
    c.width = 360;
    c.height = 450;
    const ctx = c.getContext('2d');
    const stream = c.captureStream(12);
    const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
      ? 'video/webm;codecs=vp8'
      : 'video/webm';
    const rec = new MediaRecorder(stream, { mimeType: mime });
    const parcalar = [];
    rec.ondataavailable = (e) => {
      if (e.data?.size > 0) parcalar.push(e.data);
    };
    const bitti = new Promise((res) => {
      rec.onstop = () => res(new Blob(parcalar, { type: 'video/webm' }));
    });
    rec.start();
    for (let f = 0; f < 6; f += 1) {
      ctx.fillStyle = ['#EEDBD6', '#DCE4EB', '#F3E5D8'][v % 3];
      ctx.fillRect(0, 0, 360, 450);
      ctx.fillStyle = '#5B343D';
      ctx.beginPath();
      ctx.arc(180, 225, 42 + f * 5, 0, Math.PI * 2);
      ctx.fill();
      await new Promise((r) => setTimeout(r, 40));
    }
    rec.stop();
    const vBlob = await bitti;
    videolar.push({
      id: `qa-sentetik-video-${v + 1}`,
      ad: `qa-sentetik-video-${v + 1}.webm`,
      mimeTuru: 'video/webm',
      boyut: vBlob.size,
      onizlemeUrl: URL.createObjectURL(vBlob),
      kadraj: null,
    });
  }

  return { fotolar, videolar };
}

/**
 * OlusturmaSaglayici, localStorage ve IndexedDB'den TAMAMEN YALITILMIŞ
 * geliştirici-içi canlı animasyon inceleme kum havuzu (?qa=1).
 * Yalnızca bellekte üretilen sentetik görseller ve metinlerle çalışır.
 */
export function GeciciAnimasyonQaKumHavuzu() {
  const { dil, diliDegistir, ceviri } = useDil();
  const [parametreler, setParametreler] = useSearchParams();
  const [sentetikHavuz, setSentetikHavuz] = useState(null);
  const [azaltilmisHareket, setAzaltilmisHareket] = useState(false);

  const qGun = parametreler.get('gun');
  const qTema = parametreler.get('tema');
  const ozelGun = GECERLI_ANIMASYON_GUNLERI.includes(qGun) ? qGun : 'dogumGunu';
  const tasarimTemasi = AKTIF_ANIMASYON_TEMALARI.includes(qTema)
    ? qTema
    : 'eglenceli';

  const kombinasyonlar = useMemo(() => {
    const liste = [];
    for (const gun of GECERLI_ANIMASYON_GUNLERI) {
      for (const tema of AKTIF_ANIMASYON_TEMALARI) {
        liste.push({ gun, tema });
      }
    }
    return liste;
  }, []);

  useEffect(() => {
    let iptal = false;
    let olusturulanUrller = [];
    bellekIciSentetikMedyaUret().then((havuz) => {
      olusturulanUrller = [
        ...havuz.fotolar.map((f) => f.onizlemeUrl),
        ...havuz.videolar.map((v) => v.onizlemeUrl),
      ];
      if (iptal) {
        olusturulanUrller.forEach((u) => URL.revokeObjectURL(u));
        return;
      }
      setSentetikHavuz(havuz);
    });

    return () => {
      iptal = true;
      olusturulanUrller.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const guncelle = () => setAzaltilmisHareket(Boolean(mq.matches));
    guncelle();
    mq.addEventListener?.('change', guncelle);
    return () => mq.removeEventListener?.('change', guncelle);
  }, []);

  const sablon = useMemo(
    () => sablonGetir(ozelGun, tasarimTemasi),
    [ozelGun, tasarimTemasi]
  );

  const { slotMetinleri, slotMedyalari, fotograflar, videolar } = useMemo(() => {
    if (!sablon) {
      return { slotMetinleri: {}, slotMedyalari: {}, fotograflar: [], videolar: [] };
    }
    const metinHaritasi = {};
    const medyaHaritasi = {};
    const fotoList = sentetikHavuz?.fotolar || [];
    const videoList = sentetikHavuz?.videolar || [];
    let fIdx = 0;
    let vIdx = 0;

    for (const slot of sablon.slotlar) {
      if (slot.tur === SLOT_TURLERI.FOTOGRAF) {
        if (fotoList.length > 0) {
          const base = fotoList[fIdx % fotoList.length];
          medyaHaritasi[slot.slotId] = {
            ...base,
            slotId: slot.slotId,
            tur: SLOT_TURLERI.FOTOGRAF,
          };
          fIdx += 1;
        }
      } else if (slot.tur === SLOT_TURLERI.VIDEO) {
        if (videoList.length > 0) {
          const base = videoList[vIdx % videoList.length];
          medyaHaritasi[slot.slotId] = {
            ...base,
            slotId: slot.slotId,
            tur: SLOT_TURLERI.VIDEO,
          };
          vIdx += 1;
        }
      } else {
        metinHaritasi[slot.slotId] =
          SENTETIK_METINLER[slot.slotId] || 'Sentetik örnek metin';
      }
    }

    return {
      slotMetinleri: metinHaritasi,
      slotMedyalari: medyaHaritasi,
      fotograflar: fotoList,
      videolar: videoList,
    };
  }, [sablon, sentetikHavuz]);

  const gunMetni = ceviri.olusturAkisi.ozelGunAdimi.kategoriler[ozelGun];
  const temaMetni = ceviri.tasarimTemalari.ogeler[tasarimTemasi];

  useEffect(() => {
    document.title = `[QA Sandbox] ${gunMetni?.ad || ozelGun} · ${temaMetni?.ad || tasarimTemasi}`;
    window.scrollTo(0, 0);
  }, [ozelGun, tasarimTemasi, gunMetni?.ad, temaMetni?.ad]);

  const kombinasyonSec = (yeniGun, yeniTema) => {
    setParametreler({ qa: '1', gun: yeniGun, tema: yeniTema }, { replace: true });
  };

  const aktifIndeks = Math.max(
    0,
    kombinasyonlar.findIndex(
      (k) => k.gun === ozelGun && k.tema === tasarimTemasi
    )
  );

  const adimAt = (yon) => {
    const sonraki =
      kombinasyonlar[
        (aktifIndeks + yon + kombinasyonlar.length) % kombinasyonlar.length
      ];
    if (sonraki) kombinasyonSec(sonraki.gun, sonraki.tema);
  };

  const bolumeKaydir = (oran) => {
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    window.scrollTo({ top: Math.round(maxScroll * oran), behavior: 'smooth' });
  };

  const animasyonBilgi = ortamAnimasyonunuCoz(ozelGun, tasarimTemasi);

  return (
    <div className="son-onizleme-sayfa" data-qa-sandbox="isolated-synthetic">
      <header className="son-onizleme-cubuk">
        <div className="son-onizleme-cubuk-ic">
          <Link to="/" className="son-onizleme-geri">
            <span aria-hidden="true">←</span>
            <span>Ana Sayfa</span>
          </Link>

          <div className="son-onizleme-bilgi">
            <span className="son-onizleme-etiket">
              SENTETİK QA KUM HAVUZU (DEPOLAMA YOK)
            </span>
            <span className="son-onizleme-meta">
              {gunMetni?.ad} · {temaMetni?.ad}
            </span>
          </div>

          <div className="son-onizleme-sag">
            <div
              className="dil-degistirici"
              role="group"
              aria-label={ceviri.navigasyon.dilSecimiAria}
            >
              <button
                type="button"
                className={`dil-secenek ${dil === 'tr' ? 'aktif' : ''}`}
                aria-pressed={dil === 'tr'}
                onClick={() => diliDegistir('tr')}
              >
                TR
              </button>
              <span className="dil-ayrac" aria-hidden="true">/</span>
              <button
                type="button"
                className={`dil-secenek ${dil === 'en' ? 'aktif' : ''}`}
                aria-pressed={dil === 'en'}
                onClick={() => diliDegistir('en')}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="son-onizleme-ana">
        <KisiselWebSitesi
          ozelGun={ozelGun}
          tasarimTemasi={tasarimTemasi}
          kisiselBilgiler={{
            aliciAdi: SENTETIK_METINLER.recipient_name,
            hazirlayanAdi: SENTETIK_METINLER.sender_name,
            siteBasligi: '',
            mesaj: SENTETIK_METINLER.personal_paragraph,
            ozelTarih: SENTETIK_METINLER.special_date,
            kisaAciklama: SENTETIK_METINLER.not_4,
          }}
          fotograflar={fotograflar}
          videolar={videolar}
          ekBolumler={[]}
          sablon={sablon}
          slotMetinleri={slotMetinleri}
          slotMedyalari={slotMedyalari}
          eksikSlotlariGoster={false}
        />
      </main>

      <aside
        aria-label="Sentetik canlı animasyon inceleme çubuğu"
        style={{
          position: 'fixed',
          bottom: '14px',
          right: '14px',
          zIndex: 9999,
          maxWidth: 'calc(100vw - 28px)',
          background: 'rgba(20, 20, 24, 0.94)',
          color: '#F4F4F5',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          borderRadius: '12px',
          padding: '10px 12px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.38)',
          fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
          fontSize: '12px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center',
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
          SENTETİK QA {aktifIndeks + 1}/40
        </span>

        <select
          aria-label="Özel gün seç"
          value={ozelGun}
          onChange={(e) => kombinasyonSec(e.target.value, tasarimTemasi)}
          style={{
            background: '#27272E',
            color: '#FFF',
            border: '1px solid #3E3E48',
            borderRadius: '6px',
            padding: '4px 8px',
            fontSize: '12px',
          }}
        >
          {GECERLI_ANIMASYON_GUNLERI.map((g) => (
            <option key={g} value={g}>
              {ceviri.olusturAkisi.ozelGunAdimi.kategoriler[g]?.ad || g}
            </option>
          ))}
        </select>

        <select
          aria-label="Tasarım teması seç"
          value={tasarimTemasi}
          onChange={(e) => kombinasyonSec(ozelGun, e.target.value)}
          style={{
            background: '#27272E',
            color: '#FFF',
            border: '1px solid #3E3E48',
            borderRadius: '6px',
            padding: '4px 8px',
            fontSize: '12px',
          }}
        >
          {AKTIF_ANIMASYON_TEMALARI.map((t) => (
            <option key={t} value={t}>
              {ceviri.tasarimTemalari.ogeler[t]?.ad || t}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => adimAt(-1)}
          style={{
            background: '#27272E',
            color: '#FFF',
            border: '1px solid #3E3E48',
            borderRadius: '6px',
            padding: '4px 8px',
            cursor: 'pointer',
          }}
        >
          ←
        </button>
        <button
          type="button"
          onClick={() => adimAt(1)}
          style={{
            background: '#27272E',
            color: '#FFF',
            border: '1px solid #3E3E48',
            borderRadius: '6px',
            padding: '4px 8px',
            cursor: 'pointer',
          }}
        >
          →
        </button>

        <div style={{ display: 'inline-flex', gap: '4px' }}>
          {[
            ['Hero', 0],
            ['Orta', 0.34],
            ['Mesaj', 0.65],
            ['Son', 0.92],
          ].map(([etiket, oran]) => (
            <button
              key={etiket}
              type="button"
              onClick={() => bolumeKaydir(oran)}
              style={{
                background: '#1E293B',
                color: '#E2E8F0',
                border: '1px solid #334155',
                borderRadius: '6px',
                padding: '3px 7px',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              {etiket}
            </button>
          ))}
        </div>

        <span style={{ color: '#A1A1AA', fontSize: '11px' }}>
          {animasyonBilgi?.konseptId || 'kapalı'} ·{' '}
          {azaltilmisHareket ? 'Reduced Motion AÇIK (durgun)' : 'Canlı hareket'}
        </span>
      </aside>
    </div>
  );
}
