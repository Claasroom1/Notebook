// Tafel-App – Schüler-Version: nur hier (wird nach schueler.js und mitschrift.js geladen)
//   · 📋 Stundenablauf gibt es nicht (Werkzeug der Lehrkraft)
//   · 💼 Wirtschaft: Bildtafeln leer – nur Rahmen, Pfeile und Überschrift, die Begriffe schreiben die Schülerinnen und Schüler selbst hinein
//   · Kategorie „📋 Stunde & Rückmeldung“ heißt „📝 Mitschrift & Lernen“
'use strict';
(function () {
const B = T.BAUSTEINE; if (!B || !T._svg) return;
const { nachDemZeichnen } = T.VL;

// ---------- 📋 Stundenablauf entfällt ----------
delete B.stundenablauf;
if (T.KACHEL_VARIANTEN) delete T.KACHEL_VARIANTEN['stundenablauf:leer'];

// ---------- 💼 Wirtschaft: leere Vorlagen ----------
// Stehen bleiben nur Überschrift (💼 …), Stufennummern, Achsen (Menge, Preis), „Beispiel:“ und die Spaltenköpfe des Haushaltsplans.
const BLEIBT = /^(💼 .*|[1-5]|Menge|Preis|Beispiel:|€|Summe|Einnahmen|Ausgaben|Einnahmen − Ausgaben =|🏠|🏭)$/;
for (const k of ['wi_maslow', 'wi_bedarf', 'wi_gueter', 'wi_prinzip', 'wi_kreislauf', 'wi_markt']) {
  const Bk = B[k]; if (!Bk || !Bk.gen) continue; const alt = Bk.gen;
  Bk.gen = (d, P) => { const g = alt(d, P); return g && typeof g.svg === 'string' ? { ...g, svg: g.svg.replace(/<text[^>]*>([^<]*)<\/text>/g, (m, t) => BLEIBT.test(t.trim()) ? m : '') } : g; };
  Bk.felder = []; delete Bk.schnell; /* Namen/Beispiele/Überhänge ein-aus: gibt es leer nicht */
}

// ---------- Alle Bildtafeln mit 🙈 Erarbeiten (Fach-Tafeln, Klassenleben, Lernen, Erklärtafeln …) kommen unausgefüllt ----------
// Nur die Überschrift bleibt, alle übrigen Texte sind zarte Linien zum Hineinschreiben. Aufdecken gibt es nicht (Lösung = Sache der Lehrkraft).
for (const k of Object.keys(B)) {
  const Bk = B[k]; if (!Bk || !Bk.__gen || typeof Bk.gen !== 'function') continue; /* __gen = von erarbeiten.js eingerichtet */
  if (/^be_|^kl_streit$/.test(k)) continue; /* 🦺 Belehrungen: Schülerinnen und Schüler sehen sie vollständig (zum Nachlesen, man kann darauf verweisen) */
  if (/^ma_(einheiten|teilbar)$/.test(k)) { /* Aufgabe bleibt lesbar, Ergebnis, Umrechnungszahlen und Regeln trägt man selbst ein; Aufdecken gibt es nicht */
    const g1 = Bk.__gen, t1 = Bk.tippen, s1 = Bk.schnell; Bk.gen = (d, P) => g1({ ...d, erarbeiten: false, ergebnis: false, faktoren: false, regeln: false, auf: [] }, P);
    Bk.tippen = (o, id) => (/^(erg|l_alle|talle|[pt]\d+)$/.test(id) ? undefined : t1(o, id)); Bk.schnell = d => s1({ ...d, erarbeiten: false }).filter(q => !/Erarbeiten|decken|ein\/aus/i.test(q.l || '')); continue;
  }
  const g0 = Bk.gen; Bk.gen = (d, P) => g0({ ...d, erarbeiten: true, offen: [], auf: [] }, P); /* auf = geprüfte Zeilen bei den Teilbarkeitsregeln */
  const t0 = Bk.tippen; Bk.tippen = (o, id) => (/^t\d+$/.test(id) ? undefined : (t0 && t0(o, id)));
  const s0 = Bk.schnell; Bk.schnell = d => (typeof s0 === 'function' ? s0(d) : (s0 || [])).filter(q => !(q && (/Erarbeiten|aufdecken|verdecken|Texte|Zahlen anpassen/i.test(q.l || '') || (/^(ma_einheiten|ma_vierecke|ma_winkel|ma_teilbar|ge_gradnetz|it_werkzeuge?)$/.test(k) && /ein\/aus/.test(q.l || '')))));
}

// Zahlenmauer: Lösungen gibt es hier nicht (Leiste und Menü)
{ const Z = B.zahlenmauer, s = Z.schnell, t = Z.teil; Z.schnell = d => (typeof s === 'function' ? s(d) : s).filter(q => !/Lösung|Verdecken/.test(q.l || '')); Z.teil = (d, id) => t(d, id).filter(q => !/Ergebnis/.test(q.l || '')); }

// Einfügen: Kategorie „📋 Stunde & Rückmeldung“ heißt hier „📝 Mitschrift & Lernen“ (ältere Fassung – die Kategorie gibt es inzwischen nicht mehr)
nachDemZeichnen.push(() => {
  document.querySelectorAll('button').forEach(b => { for (const n of b.childNodes) if (n.nodeType === 3 && n.nodeValue.includes('📋 Stunde & Rückmeldung')) n.nodeValue = n.nodeValue.replace('📋 Stunde & Rückmeldung', '📝 Mitschrift & Lernen'); });
});

// ---------- 📏 Maße beim Aufziehen: Dreieck, Rechteck, Trapez, Parallelogramm, Raute ----------
// Solange eine Form aufgezogen wird, steht an jeder Seite ihre Länge in cm (wie beim Lineal bzw. bei der Strecke) –
// so lassen sich Figuren mit vorgegebenen Maßen zeichnen. Nach dem Loslassen verschwinden die Zahlen wieder (keine Lösung bleibt stehen).
{
  const FORMEN = /^(dreieck|rechteck|trapez|parallelogramm|raute)$/, kaesten = [];
  document.head.append(Object.assign(document.createElement('style'), { textContent:
    '.live-mass{position:fixed;z-index:25;pointer-events:none;transform:translate(-50%,-50%);padding:2px 8px;border-radius:8px;background:rgba(255,255,255,.92);color:#1d4ed8;font:700 17px "Segoe UI",system-ui,sans-serif;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.18)}' }));
  const kasten = i => kaesten[i] || (kaesten[i] = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'live-mass' })));
  const weg = () => kaesten.forEach(k => { k.style.display = 'none'; });
  const tick = () => {
    const L = T.live;
    if (!L || L.t !== 's' || !FORMEN.test(L.fz || '') || !L.p || L.p.length < 3 || !T.S || !T.S.board) weg();
    else {
      const v = T.page().view, P = L.p, n = P.length, mx = P.reduce((s, q) => s + q[0], 0) / n, my = P.reduce((s, q) => s + q[1], 0) / n;
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]) / T.CM, k = kasten(i);
        if (len < 0.2) { k.style.display = 'none'; continue; }
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2; if ((cx - mx) * nx + (cy - my) * ny < 0) { nx = -nx; ny = -ny; } /* nach außen */
        const sx = cx * v.z + v.x + T.ox + nx * 26, sy = cy * v.z + v.y + ny * 22;
        k.textContent = T.zahl(len, 1) + ' cm'; k.style.left = sx + 'px'; k.style.top = sy + 'px'; k.style.display = 'block';
      }
      for (let i = n; i < kaesten.length; i++) kaesten[i].style.display = 'none';
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
})();
