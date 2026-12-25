import { useMemo } from 'react';
import {
  ARKADASLIK_SURELERI_MS,
  ARKADASLIK_TOPLAM_MS,
  faz35TorenTemasiGetir,
} from '../../veri/faz35TorenleriVerisi';
import { useGirisToreniKontrolu } from './useGirisToreniKontrolu';
import './GirisTorenleriOrtak.css';
import './ArkadaslikAnilarToreni.css';

const ASAMA_KAPALI = 'kapali_defter';
const ASAMA_ACIK = 'kapak_acilis';
const ASAMA_YAKINLAS = 'yakinlasma_anilar';
const ASAMA_GECIS = 'gecis';

const ARKADASLIK_ADIMLARI = Object.freeze([
  { gecikmeMs: ARKADASLIK_SURELERI_MS.kapaliDefterMs, asama: ASAMA_ACIK },
  {
    gecikmeMs:
      ARKADASLIK_SURELERI_MS.kapaliDefterMs +
      ARKADASLIK_SURELERI_MS.kapakAcilisMs,
    asama: ASAMA_YAKINLAS,
  },
  {
    gecikmeMs:
      ARKADASLIK_SURELERI_MS.kapaliDefterMs +
      ARKADASLIK_SURELERI_MS.kapakAcilisMs +
      ARKADASLIK_SURELERI_MS.yakinlasmaAnilarMs,
    asama: ASAMA_GECIS,
  },
]);

/**
 * Faz 35 — Arkadaşlık: Üzerinde yazı olmayan kapalı anı defterinin kapağı açılır,
 * defter kullanıcıya doğru yaklaşır; iç sayfalarda arkadaşlık çizimleri ve okunmayan not çizgileri belirir.
 */
export function ArkadaslikAnilarToreni({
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
    adimPlan: ARKADASLIK_ADIMLARI,
    toplamSureMs: ARKADASLIK_TOPLAM_MS,
    onTamamla,
  });

  const kapakAcikMi =
    asama === ASAMA_ACIK || asama === ASAMA_YAKINLAS || asama === ASAMA_GECIS;
  const yakinlastiMi = asama === ASAMA_YAKINLAS || asama === ASAMA_GECIS;
  const cikisMi = asama === ASAMA_GECIS;

  const stilDegiskenleri = {
    '--gt-zemin': temaStili.zemin,
    '--gt-zemin-ikincil': temaStili.zeminIkincil,
    '--gt-yazi-renk': temaStili.yaziRenk,
    '--gt-atla-zemin': temaStili.atlaZemin,
    '--gt-atla-kenar': temaStili.atlaKenar,
    '--f35-kapak': temaStili.kapakRenk,
    '--f35-kapak-kenar': temaStili.kapakKenar,
    '--f35-sayfa': temaStili.sayfaRenk,
    '--f35-sayfa-cizgi': temaStili.sayfaCizgi,
    '--f35-bant': temaStili.bantRenk,
    '--f35-vurgu': temaStili.kartVurgu,
    '--f35-ikincil': temaStili.kartIkincil,
    '--f35-murekkep': temaStili.murekkep,
  };

  const mesaj = ceviriTorenMetni.mesaj || 'Biriktirdiğimiz güzel anlar...';

  return (
    <section
      className={`giris-toren-kapsam gt-tema-${temaStili.anahtar} arkadaslik-toren ${
        cikisMi ? 'gt-cikis' : ''
      }`.trim()}
      style={stilDegiskenleri}
      role="dialog"
      aria-modal="true"
      aria-label={ceviriTorenMetni.ariaEtiketi || 'Arkadaşlık anı defteri töreni'}
      data-testid="arkadaslik-toren"
    >
      <button
        type="button"
        className="giris-toren-atla-dugme"
        onClick={atla}
        data-testid="toren-atla-dugme"
      >
        {atlaMetni}
      </button>

      <div className="giris-toren-merkez arkadaslik-merkez">
        <div
          className={`defter-sahne ${kapakAcikMi ? 'defter-kapak-acik' : ''} ${
            yakinlastiMi ? 'defter-yakinlas' : ''
          }`.trim()}
          data-testid="arkadaslik-album"
        >
          {/* Sol + Sağ Yapraktan Oluşan Fiziksel Defter Yapısı */}
          <div className="defter-kitap-govde">
            {/* Arka Sol Yaprak (Kapağın Altından Açığa Çıkar) */}
            <div className="defter-sayfa defter-sayfa-sol">
              {/* Fotoğraf Çerçevesi 1: Işıklar Altında Omuz Omuza İki Arkadaş */}
              <div className="ani-kart ani-kart-sol" aria-hidden="true">
                <span className="ani-bant" />
                <svg viewBox="0 0 124 98" className="ani-cizim-svg">
                  <rect width="124" height="98" rx="4" fill={temaStili.zeminIkincil} />
                  {/* Sıcak ışık dizisi */}
                  <path
                    d="M4 16 Q62 32 120 14"
                    fill="none"
                    stroke={temaStili.kartVurgu}
                    strokeWidth="1.2"
                    opacity="0.55"
                  />
                  {[22, 46, 74, 100].map((lx, i) => (
                    <circle
                      key={i}
                      cx={lx}
                      cy={20 + (i === 1 || i === 2 ? 4 : 0)}
                      r="3.2"
                      fill={temaStili.altinAna}
                    />
                  ))}
                  {/* Soldaki arkadaş silüeti */}
                  <circle cx="46" cy="46" r="9" fill={temaStili.kartVurgu} />
                  <path
                    d="M30 90 C30 67, 36 58, 46 58 C56 58, 60 66, 61 90 Z"
                    fill={temaStili.kartVurgu}
                  />
                  {/* Sağdaki arkadaş silüeti — omuzda kol */}
                  <circle cx="78" cy="48" r="8.8" fill={temaStili.kartIkincil} />
                  <path
                    d="M62 90 C63 67, 68 60, 78 60 C89 60, 94 69, 95 90 Z"
                    fill={temaStili.kartIkincil}
                  />
                  <path
                    d="M52 63 Q64 56 77 66"
                    fill="none"
                    stroke={temaStili.kartVurgu}
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
                {/* El yazısını temsil eden okunmayan kısa çizgiler */}
                <svg viewBox="0 0 110 14" className="ani-altyazi-cizgi">
                  <path
                    d="M16 7 C28 3, 40 10, 56 6 C72 3, 84 9, 94 6"
                    fill="none"
                    stroke={temaStili.sayfaCizgi}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Okunabilir olmayan küçük el yazısı çizgi notu */}
              <div className="ani-not-kagidi ani-not-sol" aria-hidden="true">
                <svg viewBox="0 0 120 34" className="ani-karalama-svg">
                  <path
                    d="M8 10 Q18 6 28 10 T48 10 T68 10 T88 9 T108 11"
                    fill="none"
                    stroke={temaStili.murekkep}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 22 Q18 19 30 23 T54 22 T78 21 T96 23"
                    fill="none"
                    stroke={temaStili.murekkep}
                    strokeOpacity="0.68"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Orta Cilt Dikişi */}
            <div className="defter-sirt-cizgi" aria-hidden="true" />

            {/* Sağ Sayfa */}
            <div className="defter-sayfa defter-sayfa-sag">
              {/* Üst not parçası (yalnızca temsilî yazı çizgileri) */}
              <div className="ani-not-kagidi ani-not-sag" aria-hidden="true">
                <svg viewBox="0 0 120 34" className="ani-karalama-svg">
                  <path
                    d="M8 11 Q20 7 32 11 T56 10 T82 11 T106 10"
                    fill="none"
                    stroke={temaStili.murekkep}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M8 23 Q22 20 36 24 T62 22 T84 24"
                    fill="none"
                    stroke={temaStili.murekkep}
                    strokeOpacity="0.68"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Fotoğraf Çerçevesi 2: Tokuşturulan İki Kahve / Bardak & Paylaşılan Işıltı */}
              <div className="ani-kart ani-kart-sag" aria-hidden="true">
                <span className="ani-bant" />
                <svg viewBox="0 0 124 98" className="ani-cizim-svg">
                  <rect
                    width="124"
                    height="98"
                    rx="4"
                    fill={temaStili.kartVurgu}
                    opacity="0.14"
                  />
                  {/* Tokuşma kıvılcımı (kısa neşeli çizgiler) */}
                  <line x1="62" y1="22" x2="62" y2="12" stroke={temaStili.altinAna} strokeWidth="2.2" strokeLinecap="round" />
                  <line x1="51" y1="26" x2="43" y2="18" stroke={temaStili.altinAna} strokeWidth="2" strokeLinecap="round" />
                  <line x1="73" y1="26" x2="81" y2="18" stroke={temaStili.altinAna} strokeWidth="2" strokeLinecap="round" />
                  {/* Sol el & fincan/bardak (-12deg eğimli) */}
                  <g transform="translate(42 60) rotate(-14)">
                    <rect x="-12" y="-18" width="24" height="32" rx="4" fill={temaStili.kartVurgu} />
                    <path d="M12 -10 C20 -10, 20 4, 12 4" fill="none" stroke={temaStili.kartVurgu} strokeWidth="3" />
                  </g>
                  {/* Sağ el & fincan/bardak (+14deg eğimli) */}
                  <g transform="translate(82 60) rotate(14)">
                    <rect x="-12" y="-18" width="24" height="32" rx="4" fill={temaStili.kartIkincil} />
                    <path d="M-12 -10 C-20 -10, -20 4, -12 4" fill="none" stroke={temaStili.kartIkincil} strokeWidth="3" />
                  </g>
                  {/* İki neşeli nokta kalp / dostluk halkası */}
                  <circle cx="52" cy="86" r="3" fill={temaStili.kartVurgu} opacity="0.65" />
                  <circle cx="72" cy="86" r="3" fill={temaStili.kartIkincil} opacity="0.65" />
                </svg>
                <svg viewBox="0 0 110 14" className="ani-altyazi-cizgi">
                  <path
                    d="M14 7 C30 10, 44 3, 62 7 C78 10, 88 4, 96 7"
                    fill="none"
                    stroke={temaStili.sayfaCizgi}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Sol Sırt Ekseninden Düzgünce Sola Açılan YAZISIZ Ön Kapak */}
            <div className="defter-on-kapak" aria-hidden="true">
              <div className="kapak-on-yuz">
                <span className="kapak-sirt-serit" />
                <span className="kapak-dikis-cerceve">
                  <span className="kapak-kabartma-amblem" />
                </span>
                <span className="kapak-kose kapak-kose-ust" />
                <span className="kapak-kose kapak-kose-alt" />
              </div>
              <div className="kapak-ic-yuz" />
            </div>
          </div>
        </div>

        <p
          className={`giris-toren-mesaj ${
            yakinlastiMi ? 'gt-mesaj-gorunur' : ''
          }`.trim()}
          data-testid="arkadaslik-toren-mesaj"
        >
          {mesaj}
        </p>
      </div>
    </section>
  );
}
