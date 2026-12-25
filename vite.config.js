import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const KOK_DIZIN = path.dirname(fileURLToPath(import.meta.url));

/**
 * macOS APFS disk üzerinde NFD kodlu Türkçe karakterli statik varlıkların
 * NFC kodlu URL istekleriyle (ve Tersine) dev/preview sunucularında sorunsuz
 * eşleşmesini sağlar; dosya adlarını değiştirmez.
 */
function unicodeStatikVarlikEklentisi() {
  const middlewareOlustur = (kokKlasor, tabanYol = '/') => (req, res, next) => {
    try {
      const hamUrl = req.url || '';
      const soruIndeks = hamUrl.indexOf('?');
      const yolKismi = soruIndeks >= 0 ? hamUrl.slice(0, soruIndeks) : hamUrl;
      const sorguKismi = soruIndeks >= 0 ? hamUrl.slice(soruIndeks) : '';
      const cozulmusYol = decodeURIComponent(yolKismi);
      const goreliHam =
        tabanYol !== '/' && cozulmusYol.startsWith(tabanYol)
          ? cozulmusYol.slice(tabanYol.length - 1)
          : cozulmusYol;

      const temizGoreli = goreliHam.replace(/^\/+/, '');
      if (
        !temizGoreli ||
        temizGoreli.includes('..') ||
        !temizGoreli.startsWith('images/')
      ) {
        return next();
      }

      const tamYol = path.resolve(kokKlasor, temizGoreli);
      if (!tamYol.startsWith(kokKlasor + path.sep)) {
        return next();
      }

      const dizin = path.dirname(tamYol);
      const arananAd = path.basename(tamYol);
      if (!fs.existsSync(dizin)) {
        return next();
      }

      const disktekiDosyalar = fs.readdirSync(dizin);
      if (disktekiDosyalar.includes(arananAd)) {
        return next();
      }

      const nfcAd = arananAd.normalize('NFC');
      const eslesenAd = disktekiDosyalar.find(
        (dosya) => dosya.normalize('NFC') === nfcAd
      );
      if (eslesenAd) {
        const goreliDizin = path.posix.dirname(temizGoreli);
        const onEk = tabanYol.endsWith('/') ? tabanYol : `${tabanYol}/`;
        req.url =
          encodeURI(`${onEk}${goreliDizin}/${eslesenAd}`) + sorguKismi;
      }
    } catch {
      // Hatalı URL kodlamasında standart Vite akışına bırak
    }
    return next();
  };

  return {
    name: 'unicode-statik-varlik-uyumu',
    configureServer(server) {
      server.middlewares.use(
        middlewareOlustur(path.resolve(KOK_DIZIN, 'public'), '/')
      );
    },
    configurePreviewServer(server) {
      server.middlewares.use(
        middlewareOlustur(
          path.resolve(KOK_DIZIN, 'dist'),
          '/dijital-hediye-platformu/'
        )
      );
    },
  };
}

export default defineConfig(({ command, mode }) => ({
  base:
    command === 'build' || mode === 'production'
      ? '/dijital-hediye-platformu/'
      : '/',
  plugins: [react(), unicodeStatikVarlikEklentisi()],
}));
