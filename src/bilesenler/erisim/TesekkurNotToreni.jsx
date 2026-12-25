import { useMemo } from 'react';
import {
  TESEKKUR_SURELERI_MS,
  TESEKKUR_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './TesekkurNotToreni.css';

const ASAMA_KAPALI = 'kapali_kat';
const ASAMA_YATAY_ACIK = 'yatay_acilis';
const ASAMA_TAM_ACIK = 'tam_acilis_tipografi';
const ASAMA_GECIS = 'gecis';

const TESEKKUR_ADIMLARI = Object.freeze([
  { gecikmeMs: TESEKKUR_SURELERI_MS.kapaliKatMs, asama: ASAMA_YATAY_ACIK },
  {
    gecikmeMs:
      TESEKKUR_SURELERI_MS.kapaliKatMs + TESEKKUR_SURELERI_MS.yatayAcilisMs,
    asama: ASAMA_TAM_ACIK,
  },
  {
    gecikmeMs:
      TESEKKUR_SURELERI_MS.kapaliKatMs +
      TESEKKUR_SURELERI_MS.yatayAcilisMs +
      TESEKKUR_SURELERI_MS.tamAcilisTipografiMs,
    asama: ASAMA_GECIS,
  },
]);

// Sayfa yüzeyini tüm 4 kadranıyla dolduran çok dilli tipografik duvar kümeleri
const UST_TIPOGRAFI = Object.freeze([
  { metin: 'Merci', boyut: 'sm', stil: 'italik' },
  { metin: 'Gracias', boyut: 'md', stil: 'duz' },
  { metin: 'Danke schön', boyut: 'sm', stil: 'serif' },
  { metin: 'ありがとう', boyut: 'xs', stil: 'duz' },
  { metin: 'Grazie mille', boyut: 'md', stil: 'italik' },
  { metin: 'Obrigado', boyut: 'sm', stil: 'serif' },
  { metin: 'شكراً جزيلاً', boyut: 'sm', stil: 'duz' },
  { metin: 'Ευχαριστώ', boyut: 'xs', stil: 'serif' },
  { metin: 'Takk', boyut: 'sm', stil: 'italik' },
  { metin: 'Dziękuję', boyut: 'md', stil: 'serif' },
  { metin: 'Спасибо', boyut: 'xs', stil: 'duz' },
  { metin: '감사합니다', boyut: 'sm', stil: 'duz' },
  { metin: 'Kiitos', boyut: 'md', stil: 'italik' },
  { metin: 'Mahalo', boyut: 'sm', stil: 'serif' },
  { metin: 'Bedankt', boyut: 'xs', stil: 'duz' },
  { metin: 'Tusen takk', boyut: 'sm', stil: 'italik' },
  { metin: 'Shukran', boyut: 'xs', stil: 'serif' },
  { metin: 'Xièxie', boyut: 'sm', stil: 'duz' },
]);

const ORTA_SOL_TIPOGRAFI = Object.freeze([
  { metin: 'Merci', boyut: 'xs', stil: 'italik' },
  { metin: 'Grazie', boyut: 'sm', stil: 'serif' },
  { metin: 'Danke', boyut: 'xs', stil: 'duz' },
  { metin: 'Tak', boyut: 'sm', stil: 'italik' },
]);

const ORTA_SAG_TIPOGRAFI = Object.freeze([
  { metin: 'Gracias', boyut: 'xs', stil: 'serif' },
  { metin: 'Spasibo', boyut: 'sm', stil: 'italik' },
  { metin: 'Mahalo', boyut: 'xs', stil: 'duz' },
  { metin: 'Kiitos', boyut: 'sm', stil: 'serif' },
]);

const ALT_TIPOGRAFI = Object.freeze([
  { metin: 'ありがとうございます', boyut: 'xs', stil: 'duz' },
  { metin: 'Mulțumesc', boyut: 'md', stil: 'italik' },
  { metin: 'Merci beaucoup', boyut: 'sm', stil: 'serif' },
  { metin: 'Dhanyavaad', boyut: 'xs', stil: 'duz' },
  { metin: 'Tack så mycket', boyut: 'md', stil: 'serif' },
  { metin: '谢谢', boyut: 'sm', stil: 'duz' },
  { metin: 'Muchas gracias', boyut: 'sm', stil: 'italik' },
  { metin: 'Herzlichen Dank', boyut: 'xs', stil: 'serif' },
  { metin: 'תודה רבה', boyut: 'sm', stil: 'duz' },
  { metin: 'Obrigada', boyut: 'md', stil: 'italik' },
  { metin: 'Grazie', boyut: 'xs', stil: 'serif' },
  { metin: 'Asante', boyut: 'sm', stil: 'duz' },
  { metin: 'Köszönöm', boyut: 'md', stil: 'italik' },
  { metin: 'Hvala', boyut: 'xs', stil: 'serif' },
  { metin: 'Salamat', boyut: 'sm', stil: 'duz' },
  { metin: 'Efharistó', boyut: 'sm', stil: 'italik' },
  { metin: 'Děkuji', boyut: 'xs', stil: 'serif' },
]);

/**
 * Faz 35 — Teşekkür: Dikey + yatay iki kere katlanmış kâğıttan açılan
 * çok dilli tipografik sayfa ("Her şey için...").
 */
export function TesekkurNotToreni({
  tasarimTemasi = 'minimalist',
  ceviriTorenMetni = {},
  atlaMetni = 'Atla',
  onTamamla,
}) {
  const temaStili = useMemo(
    () => faz35TorenTemasiGetir(tasarimTemasi),
    [tasarimTemasi]
  );

  const { asama, atla } = useGirisToreniKontrolu({
    baslangicAsamasi: ASAMA_KAPALI,
    adimPlan: TESEKKUR_ADIMLARI,
    toplamSureMs: TESEKKUR_TOPLAM_MS,
    onTamamla,
  });

  const yatayAcikMi =
    asama === ASAMA_YATAY_ACIK ||
    asama === ASAMA_TAM_ACIK ||
    asama === ASAMA_GECIS;
  const tamAcikMi = asama === ASAMA_TAM_ACIK || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.zemin,
    '--gt-zemin-ikincil': temaStili.zeminIkincil,
    '--gt-yazi-renk': temaStili.yaziRenk,
    '--gt-atla-zemin': temaStili.atlaZemin,
    '--gt-atla-kenar': temaStili.atlaKenar,
    '--f35-not-kagit': temaStili.notKagit,
    '--f35-not-kat': temaStili.notKat,
    '--f35-murekkep': temaStili.murekkep,
    '--f35-murekkep-soluk': temaStili.murekkepSoluk,
  };

  const dilModu = ceviriTorenMetni.dilModu === 'en' ? 'en' : 'tr';
  const merkezBaslik =
    ceviriTorenMetni.merkezBaslik ||
    (dilModu === 'en' ? 'Thank You' : 'Teşekkür Ederim');
  const karsitIkincil = dilModu === 'en' ? 'Teşekkür Ederim' : 'Thank You';
  const mesaj = ceviriTorenMetni.mesaj || 'Her şey için...';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} tesekkur-toren ${
        cikisMi ? 'gt-cikis' : ''
      }`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={
        ceviriTorenMetni.ariaEtiketi ||
        'Teşekkür çok dilli katlanmış mektup töreni'
      }
      data-testid="tesekkur-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      <div className="giris-toren-merkez tesekkur-merkez">
        {/* 2 Katlamalı (1 Dikey + 1 Yatay = 4 Çeyrek Kadran) Açılan Sayfa */}
        <div
          className={`tesekkur-sayfa-kapsam ${
            yatayAcikMi ? 'kat-yatay-acik' : ''
          } ${tamAcikMi ? 'kat-tam-acik' : ''}`.trim()}
          data-testid="tesekkur-not"
        >
          <div className="tesekkur-katli-paket" aria-hidden="true">
            <span className="paket-kat-cizgi" />
          </div>

          <div className="tesekkur-acik-sayfa">
            <span className="sayfa-kat-dikey" aria-hidden="true" />
            <span className="sayfa-kat-yatay" aria-hidden="true" />

            {/* Çok Dilli Tipografi Duvarı — Üst Bölge */}
            <div className="tipografi-duvar" aria-hidden="true">
              {UST_TIPOGRAFI.map((item, i) => (
                <span
                  key={i}
                  className={`tipo-kelime tipo-${item.boyut} tipo-${item.stil}`}
                >
                  {item.metin}
                </span>
              ))}
              <span className="tipo-kelime tipo-md tipo-serif">
                {karsitIkincil}
              </span>
            </div>

            {/* Orta Satır: Yan Çok Dilli Kümeler + Ortada Büyük Ana Dil Vurgusu */}
            <div className="tesekkur-orta-satir">
              <div className="tipografi-yan" aria-hidden="true">
                {ORTA_SOL_TIPOGRAFI.map((item, i) => (
                  <span
                    key={i}
                    className={`tipo-kelime tipo-${item.boyut} tipo-${item.stil}`}
                  >
                    {item.metin}
                  </span>
                ))}
              </div>

              <div
                className="tesekkur-merkez-baslik-alani"
                data-testid="tesekkur-ana-yazi"
              >
                <span className="tesekkur-merkez-baslik">{merkezBaslik}</span>
              </div>

              <div className="tipografi-yan" aria-hidden="true">
                {ORTA_SAG_TIPOGRAFI.map((item, i) => (
                  <span
                    key={i}
                    className={`tipo-kelime tipo-${item.boyut} tipo-${item.stil}`}
                  >
                    {item.metin}
                  </span>
                ))}
              </div>
            </div>

            {/* Çok Dilli Tipografi Duvarı — Alt Bölge */}
            <div className="tipografi-duvar" aria-hidden="true">
              {ALT_TIPOGRAFI.map((item, i) => (
                <span
                  key={i}
                  className={`tipo-kelime tipo-${item.boyut} tipo-${item.stil}`}
                >
                  {item.metin}
                </span>
              ))}
            </div>
          </div>
        </div>

        <p
          className={`giris-toren-mesaj ${
            tamAcikMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="tesekkur-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
