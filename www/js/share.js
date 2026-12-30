/* OBI 2.1 — exportar y compartir una escala o acorde como imagen limpia (PNG) o como texto.
   En la app Android usa los plugins nativos Filesystem + Share; en la web, Web Share con archivo o descarga. */
window.OBI_SHARE = (() => {
  const PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'opacity', 'fill-opacity', 'stroke-opacity', 'font-size', 'font-weight', 'font-family', 'text-anchor', 'text-decoration'];

  // Copia los estilos calculados (tokens CSS del tema) dentro del SVG para que se vea igual fuera de la página
  function inlineSvg(svg) {
    const clone = svg.cloneNode(true);
    const src = [svg, ...svg.querySelectorAll('*')];
    const dst = [clone, ...clone.querySelectorAll('*')];
    src.forEach((el, i) => {
      const cs = getComputedStyle(el);
      const d = dst[i];
      PROPS.forEach((p) => { const v = cs.getPropertyValue(p); if (v && v !== 'none' && v !== 'normal' && !(p === 'opacity' && v === '1')) d.style.setProperty(p, v); else if (v === 'none' && (p === 'fill' || p === 'stroke')) d.style.setProperty(p, 'none'); });
      if (d.classList && d.classList.contains('fb-hit')) d.remove();
    });
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return new XMLSerializer().serializeToString(clone);
  }
  const loadImg = (url) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = url; });

  async function renderCard({ title, lines = [], svg }) {
    const css = getComputedStyle(document.documentElement);
    const v = (k, d) => (css.getPropertyValue(k) || '').trim() || d;
    const bg = v('--surface', '#221b16'); const ink = v('--ink', '#f7efe6'); const muted = v('--muted', '#b3a08e'); const acc = v('--acc', '#ff6a1a');
    const font = v('--font', 'system-ui, sans-serif');
    const scale = 2;
    let img = null; let iw = 0; let ih = 0;
    if (svg) {
      const vb = svg.viewBox.baseVal;
      iw = vb.width; ih = vb.height;
      const data = inlineSvg(svg);
      img = await loadImg(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(data)}`);
    }
    const W = Math.max(720, Math.min(1600, iw + 64));
    const pad = 32;
    const imgW = img ? Math.min(iw, W - pad * 2) : 0; const imgH = img ? (ih * imgW) / iw : 0;
    const H = pad + 44 + lines.length * 28 + 16 + imgH + 50;
    const c = document.createElement('canvas');
    c.width = W * scale; c.height = H * scale;
    const g = c.getContext('2d');
    g.scale(scale, scale);
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = acc; g.fillRect(0, 0, W, 6);
    g.fillStyle = acc; g.font = `900 30px ${font}`; g.textBaseline = 'top';
    g.fillText(title, pad, pad);
    g.fillStyle = ink; g.font = `700 18px ${font}`;
    lines.forEach((ln, i) => g.fillText(ln, pad, pad + 48 + i * 28));
    if (img) g.drawImage(img, pad, pad + 44 + lines.length * 28 + 16, imgW, imgH);
    g.fillStyle = muted; g.font = `800 14px ${font}`;
    g.fillText('OBI · guitarra', pad, H - 30);
    return c;
  }

  const toB64 = (blob) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  const safeName = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w\s-]/g, '').replace(/\s+/g, ' ').trim() || 'OBI';

  async function shareCard({ title, lines, svg, file, t }) {
    const toast = (m) => window.OBI_TOAST && window.OBI_TOAST(m);
    try {
      const canvas = await renderCard({ title, lines, svg });
      const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
      const name = `${safeName(file || title)}.png`;
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
        const FS = cap.Plugins.Filesystem || (cap.registerPlugin && cap.registerPlugin('Filesystem'));
        const SH = cap.Plugins.Share || (cap.registerPlugin && cap.registerPlugin('Share'));
        if (FS && SH) {
          const w = await FS.writeFile({ path: name, data: await toB64(blob), directory: 'CACHE' });
          await SH.share({ title, text: title, files: [w.uri], dialogTitle: t('shareImg') });
          return;
        }
      }
      const f = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast(t('imgSaved'));
    } catch (e) {
      if (e && e.name === 'AbortError') return;
      console.error(e);
      toast(t('shareFail'));
    }
  }

  // 2.4.3: comparte un archivo de texto (respaldo .json). En Android usa Filesystem + Share nativos.
  async function shareFile(name, text, title) {
    try {
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
        const FS = cap.Plugins.Filesystem || (cap.registerPlugin && cap.registerPlugin('Filesystem'));
        const SH = cap.Plugins.Share || (cap.registerPlugin && cap.registerPlugin('Share'));
        if (FS && SH) {
          const w = await FS.writeFile({ path: name, data: text, directory: 'CACHE', encoding: 'utf8' });
          await SH.share({ title, files: [w.uri], dialogTitle: title });
          return true;
        }
      }
      const f = new File([text], name, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return true; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    } catch (e) { return !!(e && e.name === 'AbortError'); }
  }

  // 0.2.6: compartir un archivo binario (tomas de práctica)
  async function shareBlob(blob, name, title) {
    try {
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
        const FS = cap.Plugins.Filesystem || (cap.registerPlugin && cap.registerPlugin('Filesystem'));
        const SH = cap.Plugins.Share || (cap.registerPlugin && cap.registerPlugin('Share'));
        if (FS && SH) { const w = await FS.writeFile({ path: name, data: await toB64(blob), directory: 'CACHE' }); await SH.share({ title, files: [w.uri], dialogTitle: title }); return true; }
      }
      const f = new File([blob], name, { type: blob.type });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return true; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return true;
    } catch (e) { return !!(e && e.name === 'AbortError'); }
  }

  async function copyText(text, t) {
    const toast = (m) => window.OBI_TOAST && window.OBI_TOAST(m);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
      toast(t('copied'));
    } catch (e) {
      const cap = window.Capacitor;
      const SH = cap && cap.Plugins && cap.Plugins.Share;
      if (SH) { try { await SH.share({ text }); return; } catch (e2) { /* nada */ } }
      toast(t('shareFail'));
    }
  }
  return { shareFile, shareBlob, shareCard, copyText, renderCard, inlineSvg, safeName };
})();
