/* Emsile – Arapçanın İlk Basamağı · uygulama */
"use strict";
const V = window.EMSILE, ZAMAN = window.SES_ZAMAN || {};
const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const ANA = $("#ana");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sec = a => a[Math.floor(Math.random() * a.length)];
const FIIL = V.fiiller, FIIL_KOK = Object.fromEntries(FIIL.map((f, i) => [f.kok, i]));
const TABLO_AD = Object.fromEntries(V.tablo_tanim.map(t => [t.id, t.ad]));
const BAB_AD = n => V.bablar[n].ad;
const imza = '<svg class="imza-logo" viewBox="4 25 102 32" width="64" height="20" role="img" aria-label="imza"><path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" d="M8 40 C24 30 40 30 52 42 L55 38 L58 42 C70 30 86 30 102 40"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7" d="M52 42 L55 52 L58 42"/></svg>';

/* ---------------- kayıt ---------------- */
const ANAHTAR = "emsile.v1";
let K = (() => { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { return {}; } })();
K.dersler ??= {}; K.kutular ??= {}; K.sinavlar ??= []; K.ayar ??= { hiz: 1, boyut: 1, ab: 1, gece: false, renk: true }; K.seri ??= { son: "", gun: 0 };
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(K)); } catch (e) {} };
const bugunStr = () => new Date().toISOString().slice(0, 10);
function seriGuncelle() {
  const b = bugunStr(); if (K.seri.son === b) return;
  const dun = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  K.seri.gun = K.seri.son === dun ? K.seri.gun + 1 : 1; K.seri.son = b; kaydet();
}
function ayarUygula() {
  document.body.classList.toggle("gece", !!K.ayar.gece);
  document.body.classList.toggle("renksiz", !K.ayar.renk);
  document.documentElement.style.setProperty("--yb", K.ayar.boyut);
  document.documentElement.style.setProperty("--ab", K.ayar.ab);
}
const simdikiDers = () => { for (const d of V.dersler) if (!K.dersler[d.no]?.tamam) return d.no; return V.dersler.length; };

/* ---------------- Arapça yazım (renkli kök) ---------------- */
const HARF = /[ء-ي]/;
function renkli(ar, maske, bag = "") {
  // ar içindeki harfler: maskede olan kök (lacivert), diğerleri ek (turuncu). bag: edat (yeşil)
  let h = "";
  if (bag) h += `<span class="d">${esc(bag)}</span>`;
  if (!maske) return h + esc(ar);
  const set = new Set(maske);
  let i = -1, kume = "", tur = "";
  const bosalt = () => { if (kume) h += `<span class="${tur}">${kume}</span>`; kume = ""; };
  // edat (boşluktan önceki kelimeler, ör. لَمْ) kökte değilse yeşil
  const kelimeler = ar.split(" ");
  const sonKelimeBas = ar.length - kelimeler[kelimeler.length - 1].length;
  for (let p = 0; p < ar.length; p++) {
    const ch = ar[p];
    if (HARF.test(ch)) {
      i++;
      let t = set.has(i) ? "k" : (p < sonKelimeBas ? "d" : "e");
      if (t !== tur) { bosalt(); tur = t; }
      kume += ch;
    } else if (ch === " ") { bosalt(); tur = ""; h += " "; }
    else kume += ch;
  }
  bosalt();
  return h;
}
const arIc = s => esc(s).replace(/([؀-ۿ][؀-ۿً-ْٰ\s،]*[؀-ۿً-ْ])/g, '<span class="ar-i" lang="ar">$1</span>');

/* ---------------- ses ---------------- */
const SES = { el: new Audio(), kuyruk: [], aktif: null, zam: null, yanki: false };
SES.el.preload = "auto";
function sesVar(dosya) { return !!ZAMAN[dosya] || ZAMAN[dosya] === null; }
function sesDur() {
  SES.kuyruk = []; clearTimeout(SES.zam); SES.el.pause(); vurguKaldir(); $("#durDug").classList.add("gizli");
}
function vurguKaldir() { $$(".caliyor").forEach(e => e.classList.remove("caliyor")); }
function cal(parcalar, opt = {}) {
  // parcalar: [{dosya, i (parça no) | null = bütün dosya, el (vurgulanacak öğe)}]
  sesDur(); SES.kuyruk = parcalar.slice(); SES.yanki = !!opt.yanki; $("#durDug").classList.remove("gizli"); siradaki();
}
function siradaki() {
  vurguKaldir();
  const p = SES.kuyruk.shift();
  if (!p) { $("#durDug").classList.add("gizli"); return; }
  const a = ZAMAN[p.dosya];
  let bas = 0, son = null;
  if (p.i != null && a && a[p.i]) { [bas, son] = a[p.i]; }
  if (p.el) { p.el.classList.add("caliyor"); p.el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  const url = "ses/" + p.dosya + ".mp3";
  const basla = () => {
    try { SES.el.currentTime = bas; } catch (e) {}
    SES.el.playbackRate = K.ayar.hiz;
    SES.el.play().catch(() => { sesDur(); });
  };
  SES.el.onended = null; SES.el.ontimeupdate = null;
  const bitti = () => {
    SES.el.pause(); SES.el.ontimeupdate = null; SES.el.onended = null;
    const sure = son != null ? (son - bas) : (SES.el.duration || 1);
    const bekle = SES.yanki ? (sure / K.ayar.hiz) * 1300 + 900 : 250;
    SES.zam = setTimeout(siradaki, bekle);
  };
  if (son != null) SES.el.ontimeupdate = () => { if (SES.el.currentTime >= son) bitti(); };
  SES.el.onended = bitti;
  if (!SES.el.src.endsWith(encodeURI(url)) && !SES.el.src.endsWith(url)) {
    SES.el.src = url;
    SES.el.addEventListener("loadedmetadata", basla, { once: true });
    SES.el.load();
  } else basla();
}
$("#durDug").onclick = sesDur;

/* ---------------- öğe havuzu ---------------- */
// öğe: {tur:"t", f, t, r} tablo satırı · {tur:"m", f, l, i} muhtelife · {tur:"kok", f} · {tur:"z", n} · {tur:"b", f}
function tablo(f, tid) { return FIIL[f].tablolar.find(t => t.id === tid); }
function dersAnahtarlari(no) { return V.dersler[no - 1].yeni; }
function dersFiilleri(no) {
  const d = V.dersler[no - 1];
  return (d.fiil.length ? d.fiil : FIIL.map(f => f.kok)).map(k => FIIL_KOK[k]);
}
function anahtarOgeleri(an, fiiller) {
  const out = [];
  for (const f of fiiller) {
    const F = FIIL[f];
    if (an === "kok") out.push({ tur: "kok", f });
    else if (an === "bab") out.push({ tur: "b", f });
    else if (an === "zamirler") { if (f === fiiller[0]) for (let n = 1; n <= 14; n++) out.push({ tur: "z", n }); }
    else if (an === "muhtelife") F.muhtelife.forEach((s, l) => s.forEach((_, i) => out.push({ tur: "m", f, l, i })));
    else if (an === "tum_tablolar") F.tablolar.forEach(t => t.satir.forEach((_, r) => out.push({ tur: "t", f, t: t.id, r })));
    else if (an === "m_mazi_satir") F.muhtelife[0].forEach((_, i) => out.push({ tur: "m", f, l: 0, i }));
    else if (an.startsWith("m_")) F.muhtelife.forEach((s, l) => s.forEach((d, i) => { if (d.id === an) out.push({ tur: "m", f, l, i }); }));
    else {
      const [tid, aralik] = an.split(":");
      const t = tablo(f, tid); if (!t) continue;
      let [a, b] = aralik ? aralik.split("-").map(Number) : [1, 14];
      t.satir.forEach((s, r) => { if (s.s >= a && s.s <= b) out.push({ tur: "t", f, t: tid, r }); });
    }
  }
  return out;
}
function dersHavuzu(no) {
  const yeni = dersAnahtarlari(no).filter(a => a !== "tekrar");
  const fl = dersFiilleri(no);
  let ogeler = [];
  for (const an of yeni) ogeler.push(...anahtarOgeleri(an, an === "zamirler" ? [0] : fl));
  return ogeler;
}
function birikmisHavuz(no, fiiller) {
  let ogeler = [];
  for (let n = 1; n <= no; n++) {
    const fl = fiiller || dersFiilleri(n);
    for (const an of dersAnahtarlari(n)) if (an !== "tekrar") ogeler.push(...anahtarOgeleri(an, an === "zamirler" ? [0] : fl));
  }
  return ogeler;
}
const ogeAnahtar = o => o.tur === "t" ? `t|${o.f}|${o.t}|${o.r}` : o.tur === "m" ? `m|${o.f}|${o.l}|${o.i}` : o.tur === "z" ? `z|${o.n}` : `${o.tur}|${o.f}`;
function anahtardanOge(k) {
  const p = k.split("|");
  if (p[0] === "t") return { tur: "t", f: +p[1], t: p[2], r: +p[3] };
  if (p[0] === "m") return { tur: "m", f: +p[1], l: +p[2], i: +p[3] };
  if (p[0] === "z") return { tur: "z", n: +p[1] };
  return { tur: p[0], f: +p[1] };
}
function konuAdi(o) {
  if (o.tur === "t") return TABLO_AD[o.t];
  if (o.tur === "m") return "Muhtelife · " + FIIL[o.f].muhtelife[o.l][o.i].terim.replace(/ \(.*\)/, "");
  return { kok: "Kök bulma", z: "Zamirler ve sîgalar", b: "Bâblar" }[o.tur];
}

/* ---------------- soru üretimi ---------------- */
const ZAMIR_ETIKET = n => `${V.sigalar[n - 1].ad} — ${V.sigalar[n - 1].tr}`;
function seceneklerden(dogru, adaylar, anahtar = x => x) {
  const goruldu = new Set([anahtar(dogru)]); const s = [dogru];
  for (const a of karistir(adaylar)) { const k = anahtar(a); if (!goruldu.has(k)) { goruldu.add(k); s.push(a); } if (s.length === 4) break; }
  return s.length >= 2 ? karistir(s) : null;
}
function soruUret(o, turler) {
  const F = FIIL[o.f ?? 0];
  if (o.tur === "z") {
    const z = V.zamirler[o.n - 1];
    const ayni = new Set(V.zamirler.map((x, i) => x === z ? ZAMIR_ETIKET(i + 1) : null).filter(Boolean));
    const ad = V.sigalar.map((_, i) => ZAMIR_ETIKET(i + 1)).filter(x => !ayni.has(x));
    if (Math.random() < .5) {
      const s = seceneklerden(ZAMIR_ETIKET(o.n), ad); if (!s) return null;
      return { o, metin: "Bu zamir hangi sîgayı gösterir?", ar: z, sec: s, dogru: ZAMIR_ETIKET(o.n), aciklama: `${z} → ${ZAMIR_ETIKET(o.n)}` };
    }
    const ad2 = [...new Set(V.zamirler)].filter(x => x !== z);
    const s = seceneklerden(z, ad2); if (!s) return null;
    return { o, metin: `“${V.sigalar[o.n - 1].tr}” (${V.sigalar[o.n - 1].ad}) zamiri hangisidir?`, sec: s, secAr: true, dogru: z, aciklama: `${ZAMIR_ETIKET(o.n)} → ${z}` };
  }
  if (o.tur === "b") {
    const ad = [1, 2, 3, 4, 5, 6].map(BAB_AD);
    const s = seceneklerden(BAB_AD(F.bab), ad); if (!s) return null;
    return { o, metin: "Bu fiil hangi bâbdandır?", ar: F.baslik, alt: F.anlam, sec: s, dogru: BAB_AD(F.bab), aciklama: `${F.baslik}: ${BAB_AD(F.bab)} (${V.bablar[F.bab].formul})` };
  }
  if (o.tur === "kok") {
    const t = sec(F.tablolar), r = sec(t.satir);
    const kokYaz = k => [...k].join(" ");
    const adaylar = FIIL.map(x => kokYaz(x.kok));
    const s = seceneklerden(kokYaz(F.kok), adaylar); if (!s) return null;
    return { o, metin: "Bu kelimenin kökü hangisidir?", ar: r.ar, maske: r.k, sec: s, secAr: true, dogru: kokYaz(F.kok), aciklama: `${r.ar} → kök: ${kokYaz(F.kok)} (${F.anlam})` };
  }
  if (o.tur === "t") {
    const T = tablo(o.f, o.t), R = T.satir[o.r];
    const tum = F.tablolar.flatMap(t => t.satir.map(s => ({ t, s })));
    const ayniAr = tum.filter(x => x.s.ar === R.ar);
    const etiket = x => `${x.t.ad} · ${x.s.etiket}${x.s.kim ? " (" + x.s.kim + ")" : ""}`;
    const adayHam = tum.filter(x => (x.t.id === T.id || x.s.s === R.s) && x.s.ar !== R.ar);
    const bilinen = adayHam.filter(x => BILINEN.has(x.t.id));
    const adayTablo = new Set(bilinen.map(x => x.s.ar)).size >= 3 ? bilinen : adayHam;
    const aciklama = `${R.ar} — ${ayniAr.map(etiket).join(" / ")} — “${R.tr}”`;
    const dosya = `${F.id}/${T.id}`;
    const tur = sec(turler.filter(x => x !== "dinle" || (ZAMAN[dosya] && ZAMAN[dosya][o.r])));
    if (tur === "siga") {
      const yasak = new Set(ayniAr.map(etiket));
      const s = seceneklerden(etiket({ t: T, s: R }), adayTablo.map(etiket).filter(x => !yasak.has(x))); if (!s) return null;
      return { o, metin: "Bu kelime hangi sîgadır?", ar: R.ar, maske: R.k, alt: F.anlam, sec: s, dogru: etiket({ t: T, s: R }), aciklama, ses: { dosya, i: o.r } };
    }
    if (tur === "anlam") {
      const yasak = new Set(ayniAr.map(x => x.s.tr));
      const s = seceneklerden(R.tr, adayTablo.map(x => x.s.tr).filter(x => !yasak.has(x))); if (!s) return null;
      return { o, metin: "Bu kelimenin anlamı hangisidir?", ar: R.ar, maske: R.k, sec: s, dogru: R.tr, aciklama, ses: { dosya, i: o.r } };
    }
    const s = seceneklerden(R.ar, adayTablo.map(x => x.s.ar)); if (!s) return null;
    const maskeler = Object.fromEntries(tum.map(x => [x.s.ar, x.s.k]));
    if (tur === "dinle") return { o, metin: "Dinleyin: duyduğunuz kelime hangisi?", dinle: { dosya, i: o.r }, sec: s, secAr: true, maskeler, dogru: R.ar, aciklama, ses: { dosya, i: o.r } };
    return { o, metin: `<b class="ar-i" lang="ar">${esc(F.baslik)}</b> (${esc(F.anlam)}) fiilinin<br><b>${esc(T.ad)}</b> · ${esc(R.etiket)}${R.kim ? " <i>(" + esc(R.kim) + ")</i>" : ""} hâli hangisidir?`, html: true, sec: s, secAr: true, maskeler, dogru: R.ar, aciklama, ses: { dosya, i: o.r } };
  }
  if (o.tur === "m") {
    const S = F.muhtelife[o.l], D = S[o.i];
    const yaz = d => d.bag + d.ar;
    const tum = F.muhtelife.flatMap((s, l) => s.map((d, i) => ({ d, l, i })));
    const ayni = tum.filter(x => yaz(x.d) === yaz(D));
    const dosya = `${F.id}/m${String(o.l + 1).padStart(2, "0")}`;
    const aciklama = `${yaz(D)} — ${D.terim} — “${D.tr}”`;
    const secenekTur = ["terim", "anlam", "dinle", "sira"].filter(x => x !== "dinle" || (ZAMAN[dosya] && ZAMAN[dosya][o.i]));
    let tur = sec(secenekTur);
    const sonraki = S[o.i + 1] || F.muhtelife[o.l + 1]?.[0];
    if (tur === "sira" && (!sonraki || new Set(ayni.map(x => { const s2 = F.muhtelife[x.l][x.i + 1] || F.muhtelife[x.l + 1]?.[0]; return s2 ? yaz(s2) : ""; })).size > 1)) tur = "terim";
    if (tur === "terim") {
      const yasak = new Set(ayni.map(x => x.d.terim));
      const s = seceneklerden(D.terim, tum.map(x => x.d.terim).filter(x => !yasak.has(x))); if (!s) return null;
      return { o, metin: "Emsile-i Muhtelife'de bu kelimenin adı nedir?", ar: D.ar, bag: D.bag, maske: D.k, sec: s, dogru: D.terim, aciklama, ses: { dosya, i: o.i } };
    }
    if (tur === "anlam") {
      const yasak = new Set(ayni.map(x => x.d.tr));
      const s = seceneklerden(D.tr, tum.map(x => x.d.tr).filter(x => !yasak.has(x))); if (!s) return null;
      return { o, metin: "Anlamı hangisidir?", ar: D.ar, bag: D.bag, maske: D.k, sec: s, dogru: D.tr, aciklama, ses: { dosya, i: o.i } };
    }
    if (tur === "sira") {
      const s = seceneklerden(yaz(sonraki), tum.map(x => yaz(x.d)).filter(x => x !== yaz(sonraki))); if (!s) return null;
      return { o, metin: "Emsile-i Muhtelife'de bundan sonra hangisi gelir?", ar: D.ar, bag: D.bag, maske: D.k, sec: s, secAr: true, dogru: yaz(sonraki), aciklama: `${yaz(D)} → ${yaz(sonraki)}` };
    }
    const s = seceneklerden(yaz(D), tum.map(x => yaz(x.d))); if (!s) return null;
    return { o, metin: "Dinleyin: duyduğunuz hangisi?", dinle: { dosya, i: o.i }, sec: s, secAr: true, dogru: yaz(D), aciklama, ses: { dosya, i: o.i } };
  }
  return null;
}
const TURLER_VARSAYILAN = ["siga", "bul", "anlam", "dinle"];
let BILINEN = new Set();
function soruDizisi(ogeler, adet, turler = TURLER_VARSAYILAN) {
  const out = [], kullan = new Set();
  BILINEN = new Set(ogeler.filter(o => o.tur === "t").map(o => o.t));
  let deneme = 0;
  while (out.length < adet && deneme < adet * 30 && ogeler.length) {
    deneme++;
    const o = sec(ogeler); const k = ogeAnahtar(o);
    if (kullan.has(k) && kullan.size < ogeler.length) continue;
    const s = soruUret(o, turler); if (!s) continue;
    kullan.add(k); out.push(s);
  }
  return out;
}

/* ---------------- aralıklı tekrar (Leitner) ---------------- */
const ARALIK = [0, 1, 3, 7, 14, 30];
function kutuIsle(o, dogru) {
  const k = ogeAnahtar(o); const b = K.kutular[k] || { k: 0, t: 0, y: 0 };
  if (dogru) { b.k = Math.min(5, b.k + 1); } else { b.k = 1; b.y++; }
  b.t = Date.now() + ARALIK[b.k] * 864e5 - (dogru ? 0 : 1);
  K.kutular[k] = b;
}
const vadesiGelen = () => Object.entries(K.kutular).filter(([_, b]) => b.t <= Date.now()).map(([k]) => anahtardanOge(k));
const hatalar = () => Object.entries(K.kutular).filter(([_, b]) => b.k <= 1 && b.y > 0).map(([k]) => anahtardanOge(k));

/* ---------------- sınav arayüzü ---------------- */
function sinavCalistir(kok, sorular, opt = {}) {
  let i = 0, dogruSay = 0; const konular = {}; const yanlislar = [];
  const sure = opt.sure || 0; let sayac = null;
  const goster = () => {
    clearInterval(sayac);
    if (i >= sorular.length) return bitir();
    const S = sorular[i];
    const arHtml = S.ar ? `<div class="soru-ar" lang="ar">${renkli(S.ar, S.maske, S.bag)}</div>` : "";
    kok.innerHTML = `<div class="kart soru-kart">
      <div class="soru-ust"><span>Soru ${i + 1} / ${sorular.length}</span><span>${sure ? '<span class="sure" id="sure">' + sure + '</span> sn · ' : ""}✔ ${dogruSay}</span></div>
      <div class="ilerleme"><i style="width:${i / sorular.length * 100}%"></i></div>
      <div class="soru-metin">${S.html ? S.metin : esc(S.metin)}</div>
      ${arHtml}${S.alt ? `<div class="soluk kucuk">${esc(S.alt)}</div>` : ""}
      ${S.dinle ? `<button class="dug altin" id="dinleDug">🔊 Dinle</button>` : ""}
      <div class="secenekler ${S.secAr ? "iki" : ""}">${S.sec.map((x, j) => `<button class="secenek ${S.secAr ? "ar-s" : ""}" data-j="${j}" ${S.secAr ? 'lang="ar"' : ""}>${S.secAr ? (S.maskeler && S.maskeler[x] ? renkli(x, S.maskeler[x]) : esc(x)) : esc(x)}</button>`).join("")}</div>
      <div id="gb"></div></div>`;
    if (S.dinle) { const d = $("#dinleDug", kok); d.onclick = () => cal([{ dosya: S.dinle.dosya, i: S.dinle.i }]); setTimeout(() => d.click(), 250); }
    if (sure) { let k = sure; sayac = setInterval(() => { k--; const e = $("#sure"); if (e) e.textContent = k; if (k <= 0) { clearInterval(sayac); cevapla(-1); } }, 1000); }
    $$(".secenek", kok).forEach(b => b.onclick = () => cevapla(+b.dataset.j));
  };
  const cevapla = j => {
    clearInterval(sayac);
    const S = sorular[i]; const dogru = j >= 0 && S.sec[j] === S.dogru;
    $$(".secenek", kok).forEach((b, k) => { b.disabled = true; if (S.sec[k] === S.dogru) b.classList.add("dogru"); else if (k === j) b.classList.add("yanlis"); });
    const konu = konuAdi(S.o); konular[konu] ??= [0, 0]; konular[konu][1]++;
    if (dogru) { dogruSay++; konular[konu][0]++; } else yanlislar.push(S);
    kutuIsle(S.o, dogru); kaydet();
    $("#gb", kok).innerHTML = `<div class="geri-bildirim ${dogru ? "iyi" : "kotu"}">
      <b>${dogru ? "✔ Doğru!" : (j < 0 ? "⏱ Süre doldu." : "✘ Yanlış.")}</b> ${arIc(S.aciklama)}
      <div class="ust-satir" style="margin-top:.6rem">${S.ses ? '<button class="dug ikincil kucuk" id="gbSes">🔊 Dinle</button>' : ""}
      <button class="dug" id="ileri">${i + 1 < sorular.length ? "Sonraki ›" : "Sonucu gör"}</button></div></div>`;
    if (S.ses) $("#gbSes", kok).onclick = () => cal([{ dosya: S.ses.dosya, i: S.ses.i }]);
    if (!dogru && S.ses && !S.dinle) cal([{ dosya: S.ses.dosya, i: S.ses.i }]);
    $("#ileri", kok).onclick = () => { i++; goster(); };
    $("#ileri", kok).focus();
  };
  const bitir = () => {
    const yuzde = Math.round(dogruSay / sorular.length * 100);
    const kayit = { tarih: new Date().toISOString(), ad: opt.ad || "Sınav", dogru: dogruSay, toplam: sorular.length, konular };
    if (!opt.kaydetme) { K.sinavlar.push(kayit); kaydet(); }
    const satirlar = Object.entries(konular).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1])
      .map(([k, [d, t]]) => `<div class="cubuk"><span class="ad">${esc(k)}</span><span class="b"><i style="width:${d / t * 100}%"></i></span><span>${d}/${t}</span></div>`).join("");
    const mesaj = yuzde >= 90 ? "Mükemmel! Bu konu oturmuş." : yuzde >= 75 ? "Çok iyi. Yanlışlarınızı 'Hatalarım'dan tekrar edin." : yuzde >= 50 ? "İyi gidiyor. Tabloyu bir kez daha dinleyip tekrar deneyin." : "Bu konuyu bir kez daha çalışalım: önce dinleyin, sonra yankı yöntemiyle tekrar edin.";
    kok.innerHTML = `<div class="kart" style="text-align:center"><h2>Sonuç: ${dogruSay} / ${sorular.length} (%${yuzde})</h2><p>${mesaj}</p></div>
      <div class="kart"><h3>Konulara göre</h3>${satirlar}</div>
      ${yanlislar.length ? `<div class="kart"><h3>Yanlış yaptıklarım</h3>${yanlislar.map(S => `<p>${arIc(S.aciklama)}</p>`).join("")}</div>` : ""}
      <div class="ust-satir">${opt.sonra || ""}<button class="dug ikincil" id="tekrarSinav">↻ Yeni sorularla tekrar</button></div>`;
    $("#tekrarSinav", kok).onclick = () => opt.yeniden ? opt.yeniden() : location.reload();
    if (opt.bitince) opt.bitince(yuzde, kok);
  };
  goster();
}

/* ---------------- tablo ve muhtelife çizimi ---------------- */
function tabloHtml(f, tid, opt = {}) {
  const F = FIIL[f], T = tablo(f, tid); if (!T) return "";
  const dosya = `${F.id}/${tid}`;
  const satir = T.satir.map((r, i) => {
    const ayrac = (r.s === 3 || r.s === 6 || r.s === 9 || r.s === 12) && T.satir.length === 14 ? "ayrac" : "";
    return `<tr class="${ayrac}" data-i="${i}"><td class="no">${r.s}</td><td class="siga">${esc(r.etiket)}${r.kim ? `<small>${esc(r.kim)}</small>` : ""}</td>
      <td class="arap" lang="ar"><span class="ic">${renkli(r.ar, r.k)}</span></td><td class="tr"><span class="ic">${esc(r.tr)}</span></td></tr>`;
  }).join("");
  return `<div class="kart tablo-kart" data-dosya="${dosya}">
    <div class="ust-satir"><h3 style="margin:0">${esc(T.ad)}</h3><span class="soluk kucuk">${esc(T.acik)}</span></div>
    <div class="arac"><button class="dug kucuk" data-is="hepsi">🔊 Hepsini dinle</button><button class="dug kucuk ikincil" data-is="yanki">🗣 Yankı (dinle-söyle)</button>
      <button class="cip" data-is="gizlear">Arapçayı gizle</button><button class="cip" data-is="gizletr">Türkçeyi gizle</button></div>
    <table class="cekim">${satir}</table></div>`;
}
function tabloBagla(kok) {
  $$(".tablo-kart", kok).forEach(k => {
    const dosya = k.dataset.dosya, satirlar = $$("tr", k);
    const liste = () => satirlar.map((tr, i) => ({ dosya, i, el: tr }));
    $('[data-is=hepsi]', k).onclick = () => cal(liste());
    $('[data-is=yanki]', k).onclick = () => cal(liste(), { yanki: true });
    $('[data-is=gizlear]', k).onclick = e => { k.classList.toggle("gizle-ar"); e.target.classList.toggle("secili"); $$("td.ac", k).forEach(t => t.classList.remove("ac")); };
    $('[data-is=gizletr]', k).onclick = e => { k.classList.toggle("gizle-tr"); e.target.classList.toggle("secili"); $$("td.ac", k).forEach(t => t.classList.remove("ac")); };
    satirlar.forEach((tr, i) => {
      $("td.arap", tr).onclick = e => { if (k.classList.contains("gizle-ar")) e.currentTarget.classList.toggle("ac"); cal([{ dosya, i, el: tr }]); };
      $("td.tr", tr).onclick = e => { if (k.classList.contains("gizle-tr")) e.currentTarget.classList.toggle("ac"); };
    });
  });
}
function muhtelifeHtml(f, satirFiltre) {
  const F = FIIL[f];
  const satirlar = F.muhtelife.map((s, l) => {
    if (satirFiltre && !satirFiltre(s, l)) return "";
    const dosya = `${F.id}/m${String(l + 1).padStart(2, "0")}`;
    return `<div class="mh-satir" data-dosya="${dosya}"><button class="ses-dug" title="Satırı dinle">🔊</button><div class="mh-ogeler">${s.map((d, i) =>
      `<div class="mh-oge" data-i="${i}"><span class="a" lang="ar">${renkli(d.ar, d.k, d.bag)}</span><span class="t">${esc(d.tr)}</span><span class="m">${esc(d.terim)}</span></div>`).join("")}</div><span class="sno">${l + 1}</span></div>`;
  }).join("");
  return `<div class="muhtelife-kutu">
    <div class="arac"><button class="dug kucuk" data-is="hepsi">🔊 Baştan sona dinle</button><button class="dug kucuk ikincil" data-is="yanki">🗣 Yankı (dinle-söyle)</button>
    <button class="cip" data-is="gizlear">Arapçayı gizle</button><button class="cip" data-is="gizletr">Türkçeyi gizle</button></div>${satirlar}
    <p class="uyari">Lacivert: kök harfleri · Turuncu: eklenen harfler · Yeşil: edat ve bağlaçlar. Zarf, âlet, merre, nev', tasğîr, mensûb, mübalağa, tafdîl ve taaccüb kalıpları kurala göre (kıyâsî) kurulmuştur; bir kalıbın her fiilde kullanılması gerekmez.</p></div>`;
}
function muhtelifeBagla(kok) {
  const kutu = $(".muhtelife-kutu", kok); if (!kutu) return;
  const tum = () => $$(".mh-satir", kutu).flatMap(s => $$(".mh-oge", s).map((el, i) => ({ dosya: s.dataset.dosya, i, el })));
  $('[data-is=hepsi]', kutu).onclick = () => cal(tum());
  $('[data-is=yanki]', kutu).onclick = () => cal(tum(), { yanki: true });
  $('[data-is=gizlear]', kutu).onclick = e => { kutu.classList.toggle("gizle-ar"); e.target.classList.toggle("secili"); $$(".mh-oge.ac", kutu).forEach(x => x.classList.remove("ac")); };
  $('[data-is=gizletr]', kutu).onclick = e => { kutu.classList.toggle("gizle-tr"); e.target.classList.toggle("secili"); $$(".mh-oge.ac", kutu).forEach(x => x.classList.remove("ac")); };
  $$(".mh-satir", kutu).forEach(s => {
    const dosya = s.dataset.dosya; const ogeler = $$(".mh-oge", s);
    $(".ses-dug", s).onclick = () => cal(ogeler.map((el, i) => ({ dosya, i, el })));
    ogeler.forEach((el, i) => el.onclick = () => { el.classList.toggle("ac"); cal([{ dosya, i, el }]); });
  });
}

/* ---------------- sayfalar ---------------- */
function sayfaBugun() {
  const n = simdikiDers(), d = V.dersler[n - 1];
  const tamam = Object.values(K.dersler).filter(x => x.tamam).length;
  const vade = vadesiGelen().length, hata = hatalar().length;
  ANA.innerHTML = `<div class="karsilama"><span class="buyuk-ar">أَمْثِلَة</span>
    <div class="soluk" style="color:#dfe6f5">${tamam ? "Hoş geldiniz, kaldığınız yerden devam edelim." : "Arapçaya Emsile ile başlıyoruz."}</div>
    <h1>Ders ${n}: ${esc(d.baslik)}</h1><div style="opacity:.85">${esc(V.haftalar[d.hafta])} · ${d.hafta}. hafta</div>
    <a class="dug" href="#/ders/${n}">▶ Derse başla</a>
    <div class="istat"><div><b>${tamam}/40</b>ders</div><div><b>${K.seri.gun || 0}</b>gün seri</div><div><b>${vade}</b>tekrar bekliyor</div></div></div>
    <div class="izgara" style="margin-top:1rem">
      <a class="kutu-link" href="#/tekrar"><span class="ikon">🔁</span><b>Günün tekrarı</b><span class="soluk kucuk">${vade ? vade + " öğenin tekrar zamanı geldi" : "Aralıklı tekrar: bugün hızlı 10 soru"}</span></a>
      <a class="kutu-link" href="#/emsile/0/muhtelife"><span class="ikon">🔊</span><b>Muhtelife'yi dinle</b><span class="soluk kucuk">نَصَرَ يَنْصُرُ نَصْرًا…</span></a>
      <a class="kutu-link" href="#/sinav"><span class="ikon">✅</span><b>Kendini sına</b><span class="soluk kucuk">Konu, fiil ve soru sayısını siz seçin</span></a>
      <a class="kutu-link" href="#/hatalar"><span class="ikon">📌</span><b>Hatalarım</b><span class="soluk kucuk">${hata} öğe</span></a>
      <a class="kutu-link" href="#/fiiller"><span class="ikon">📚</span><b>47 fiil</b><span class="soluk kucuk">Altı bâbdan çekim tabloları</span></a>
      <a class="kutu-link" href="#/nasil"><span class="ikon">🧭</span><b>Nasıl çalışmalıyım?</b><span class="soluk kucuk">Günde 20–25 dakika, 40 gün</span></a>
    </div>`;
}
function sayfaDersler() {
  const n = simdikiDers();
  let h = "<h1>40 Günlük Program</h1><p class='soluk'>Her gün bir ders, yaklaşık 20–25 dakika. Her ders aynı beş adımla ilerler: Hatırla · Öğren · Dinle-söyle · Kendini sına · Günün ezberi.</p>";
  let hafta = 0;
  for (const d of V.dersler) {
    if (d.hafta !== hafta) { hafta = d.hafta; h += `<div class="hafta">${hafta}. hafta · ${esc(V.haftalar[hafta])}</div>`; }
    const t = K.dersler[d.no]?.tamam;
    h += `<a class="ders-satir ${t ? "tamam" : ""} ${d.no === n ? "simdi" : ""}" href="#/ders/${d.no}"><span class="no">${t ? "✔" : d.no}</span><span>${esc(d.baslik)}${K.dersler[d.no]?.puan != null ? ` <span class="soluk kucuk">· sınav %${K.dersler[d.no].puan}</span>` : ""}</span></a>`;
  }
  ANA.innerHTML = h;
}
function sayfaDers(no, adim = 0) {
  const d = V.dersler[no - 1]; if (!d) return sayfaDersler();
  const adimlar = ["① Hatırla", "② Öğren", "③ Dinle-söyle", "④ Kendini sına", "⑤ Günün ezberi"];
  ANA.innerHTML = `<div class="soluk kucuk">${d.hafta}. hafta · Ders ${no}/40</div><h1>${esc(d.baslik)}</h1>
    <div class="adimlar">${adimlar.map((a, i) => `<button data-a="${i}" class="${i === adim ? "secili" : ""}">${a}</button>`).join("")}</div><div id="adim"></div>
    <div class="ust-satir" style="margin-top:1rem">${no > 1 ? `<a class="dug ikincil kucuk" href="#/ders/${no - 1}">‹ Önceki ders</a>` : ""}<span style="flex:1"></span>${no < 40 ? `<a class="dug ikincil kucuk" href="#/ders/${no + 1}">Sonraki ders ›</a>` : ""}</div>`;
  $$(".adimlar button").forEach(b => b.onclick = () => { sesDur(); sayfaDers(no, +b.dataset.a); });
  const A = $("#adim");
  const ileri = (yazi = "Devam ›") => `<div style="margin-top:1rem"><button class="dug" id="ileriAdim">${yazi}</button></div>`;
  const ileriBagla = () => { const b = $("#ileriAdim"); if (b) b.onclick = () => { sesDur(); sayfaDers(no, adim + 1); scrollTo(0, 0); }; };
  const fl = dersFiilleri(no);
  const ornekF = d.fiil.length ? FIIL_KOK[d.fiil[0]] : 0;
  const yeniTablolar = d.yeni.filter(a => !a.startsWith("m_") && !["kok", "bab", "zamirler", "tekrar", "muhtelife", "tum_tablolar"].includes(a)).map(a => a.split(":")[0]);
  const muhIdler = d.yeni.filter(a => a.startsWith("m_"));
  const gorselAlan = (fIdx) => {
    let h = "";
    if (d.yeni.includes("zamirler")) h += zamirHtml();
    if (d.yeni.includes("bab")) h += babHtml();
    for (const t of [...new Set(yeniTablolar)]) h += tabloHtml(fIdx, t);
    if (d.yeni.includes("muhtelife")) h += muhtelifeHtml(fIdx);
    else if (muhIdler.length) h += muhtelifeHtml(fIdx, (s, l) => s.some(x => muhIdler.includes(x.id)) || (muhIdler.includes("m_mazi_satir") && l === 0));
    if (d.yeni.includes("tum_tablolar")) h += `<div class="kart"><p>Bu derste bütün tablolar çalışılır. <a href="#/emsile/${fIdx}/muttarida">${esc(FIIL[fIdx].baslik)} tablolarını aç ›</a></p></div>`;
    return h;
  };
  const fiilSecici = (secili) => fl.length > 1 ? `<div class="arac"><span class="soluk kucuk">Örnek fiil:</span>${fl.map(f => `<button class="cip ${f === secili ? "secili" : ""}" data-f="${f}" lang="ar" style="font-family:Amiri,serif;font-size:1.1rem">${esc(FIIL[f].baslik.split(" ")[0])}</button>`).join("")}</div>` : "";
  if (adim === 0) {
    const vade = vadesiGelen();
    const once = no > 1 ? birikmisHavuz(no - 1) : [];
    let ogeler = vade.length ? vade : once;
    if (!ogeler.length) {
      A.innerHTML = `<div class="kart">İlk ders: hatırlanacak bir şey yok. Haydi başlayalım!</div>` + ileri("Öğrenmeye geç ›"); ileriBagla(); return;
    }
    A.innerHTML = `<p class="soluk">Önceki derslerden 5 kısa soru. Unuttuklarınız aralıklı tekrar kutusuna girer ve yeniden sorulur.</p><div id="sk"></div>`;
    sinavCalistir($("#sk"), soruDizisi(ogeler, 5), { ad: `Ders ${no} hatırla`, kaydetme: true, sonra: `<button class="dug" id="ileriAdim2">Öğrenmeye geç ›</button>`, bitince: () => { $("#ileriAdim2").onclick = () => sayfaDers(no, 1); } });
    return;
  }
  if (adim === 1) {
    const ciz = (fIdx) => {
      A.innerHTML = `<div class="kart anlat">${d.anlat.map(p => p.startsWith("ar:") ? `<div class="ar-satir" lang="ar">${esc(p.slice(3))}</div>` : `<p>${arIc(p)}</p>`).join("")}</div>
        <div class="ipucu"><b>📌 Hafıza ipucu:</b> ${arIc(d.ipucu)}</div>${fiilSecici(fIdx)}${gorselAlan(fIdx)}${ileri("Dinle-söyle ›")}`;
      tabloBagla(A); muhtelifeBagla(A); ileriBagla();
      $$("[data-f]", A).forEach(b => b.onclick = () => ciz(+b.dataset.f));
    };
    ciz(ornekF); return;
  }
  if (adim === 2) {
    const ciz = (fIdx) => {
      A.innerHTML = `<div class="kart vurgu"><b>Yankı yöntemi:</b> 1) Bir kez “Hepsini dinle”. 2) “Yankı” düğmesine basın: her kelimeden sonra durur, siz yüksek sesle tekrar edersiniz. 3) Üçüncü turda “Arapçayı gizle”yi açıp Türkçesinden Arapçasını söyleyin, dokunarak kontrol edin.</div>
        ${fiilSecici(fIdx)}${gorselAlan(fIdx) || `<div class="kart">Bu derste dinlemek için: <a href="#/emsile/${fIdx}/muhtelife">Muhtelife</a> · <a href="#/emsile/${fIdx}/muttarida">Muttarida tabloları</a></div>`}${ileri("Kendini sına ›")}`;
      tabloBagla(A); muhtelifeBagla(A); ileriBagla();
      $$("[data-f]", A).forEach(b => b.onclick = () => ciz(+b.dataset.f));
    };
    ciz(ornekF); return;
  }
  if (adim === 3) {
    const yeni = dersHavuzu(no), eski = no > 1 ? birikmisHavuz(no - 1, d.yeni.includes("tekrar") ? fl : null) : [];
    const yeniden = () => {
      let sorular = soruDizisi(yeni.length ? yeni : eski, eski.length ? 6 : 10);
      if (eski.length) sorular = karistir(sorular.concat(soruDizisi(eski, d.yeni.includes("tekrar") ? (no === 40 ? 40 : no === 15 ? 20 : no === 35 ? 25 : 10) : 4)));
      A.innerHTML = `<p class="soluk">Bu dersin konularından ve önceki konulardan sorular. %80 ve üstü: dersi tamamlayabilirsiniz.</p><div id="sk"></div>`;
      sinavCalistir($("#sk"), sorular, { ad: `Ders ${no}`, yeniden, sonra: `<button class="dug" id="ileriAdim2">Günün ezberi ›</button>`,
        bitince: (yuzde) => { K.dersler[no] = Object.assign(K.dersler[no] || {}, { puan: Math.max(yuzde, K.dersler[no]?.puan || 0) }); kaydet(); $("#ileriAdim2").onclick = () => sayfaDers(no, 4);
          if (no === 40 && yuzde >= 85) karne(yuzde); } });
    };
    yeniden(); return;
  }
  if (adim === 4) {
    const t = K.dersler[no]?.tamam;
    A.innerHTML = `<div class="kart"><h3>Günün ezberi</h3><div class="ezber">${arIc(d.ezber)}</div></div>
      <div class="ipucu"><b>📌 Hafıza ipucu:</b> ${arIc(d.ipucu)}</div>
      <div class="kart"><b>Yarın için:</b> Yatmadan önce ezberi bir kez sesli söyleyin; sabah dersten önce bir kez daha. Unutmaya en güçlü ilaç, aralıklı tekrardır.</div>
      <button class="dug altin" id="tamamDug">${t ? "✔ Bu ders tamamlandı" : "✔ Dersi tamamladım"}</button>`;
    $("#tamamDug").onclick = () => { K.dersler[no] = Object.assign(K.dersler[no] || {}, { tamam: true, tarih: bugunStr() }); seriGuncelle(); kaydet(); location.hash = no < 40 ? "#/" : "#/dersler"; };
  }
}
function karne(yuzde) {
  const k = document.createElement("div");
  k.innerHTML = `<div class="karne" style="margin-top:1rem"><div class="ar" lang="ar">بَارَكَ اللّٰهُ فِيكَ</div><h2>Emsile Karnesi</h2>
    <p>40 günlük Emsile programını tamamladınız.<br>Büyük sınav başarısı: <b>%${yuzde}</b></p><p class="soluk kucuk">${new Date().toLocaleDateString("tr-TR")}</p>
    <button class="dug" onclick="print()">🖨 Yazdır</button></div>`;
  $("#sk").appendChild(k);
}
function zamirHtml() {
  return `<div class="kart tablo-kart" data-dosya="genel/zamirler"><h3>14 sîga ve zamirleri</h3><div class="arac"><button class="dug kucuk" data-is="hepsi">🔊 Hepsini dinle</button><button class="dug kucuk ikincil" data-is="yanki">🗣 Yankı</button><button class="cip" data-is="gizlear">Arapçayı gizle</button><button class="cip" data-is="gizletr">Türkçeyi gizle</button></div>
    <table class="cekim">${V.sigalar.map((s, i) => `<tr class="${[3, 6, 9, 12].includes(s.no) ? "ayrac" : ""}"><td class="no">${s.no}</td><td class="siga">${esc(s.ad)}</td><td class="arap" lang="ar"><span class="ic">${esc(V.zamirler[i])}</span></td><td class="tr"><span class="ic">${esc(s.tr)}</span></td></tr>`).join("")}</table></div>`;
}
function babHtml() {
  return `<div class="kart"><h3>Altı bâb</h3><table class="cekim">${[1, 2, 3, 4, 5, 6].map(n => {
    const ornek = FIIL.find(f => f.bab === n);
    return `<tr><td class="no">${n}</td><td class="siga">${esc(BAB_AD(n))}<small>${esc(V.bablar[n].formul)}</small></td><td class="arap" lang="ar">${esc(V.bablar[n].ornek)}</td><td class="tr"><a href="#/emsile/${FIIL.indexOf(ornek)}/muhtelife">Çekimi aç ›</a></td></tr>`;
  }).join("")}</table></div>`;
}
function fiilSecHtml(f) {
  let h = `<select id="fiilSec">`;
  for (let b = 1; b <= 6; b++) {
    h += `<optgroup label="${esc(BAB_AD(b))}">`;
    FIIL.forEach((x, i) => { if (x.bab === b) h += `<option value="${i}" ${i === f ? "selected" : ""}>${esc(x.baslik)} — ${esc(x.anlam)}</option>`; });
    h += `</optgroup>`;
  }
  return h + `</select>`;
}
function sayfaEmsile(f = 0, kip = "muhtelife", tid = "mazi_malum") {
  const F = FIIL[f];
  const tablolar = F.tablolar;
  if (!tablolar.find(t => t.id === tid)) tid = tablolar[0].id;
  ANA.innerHTML = `<h1>Emsile</h1>
    <div class="arac">${fiilSecHtml(f)}<span class="etiket">${esc(BAB_AD(F.bab))}</span>${F.mut ? "" : '<span class="etiket lazim">lâzım (geçişsiz)</span>'}</div>
    <div class="arac"><button class="cip ${kip === "muhtelife" ? "secili" : ""}" data-k="muhtelife">Emsile-i Muhtelife</button><button class="cip ${kip === "muttarida" ? "secili" : ""}" data-k="muttarida">Emsile-i Muttarida (tablolar)</button></div>
    <div id="icerik"></div>`;
  $("#fiilSec").onchange = e => location.hash = `#/emsile/${e.target.value}/${kip}${kip === "muttarida" ? "/" + tid : ""}`;
  $$("[data-k]", ANA).forEach(b => b.onclick = () => location.hash = `#/emsile/${f}/${b.dataset.k}${b.dataset.k === "muttarida" ? "/" + tid : ""}`);
  const I = $("#icerik");
  if (kip === "muhtelife") {
    I.innerHTML = (F.mut ? "" : `<div class="kart kucuk soluk">${esc(F.baslik)} lâzım (geçişsiz) bir fiildir; meçhul ve ism-i mef'ûl kalıpları bu fiilde 'bihî' ile kurulduğu için tabloya konmamıştır.</div>`) + muhtelifeHtml(f);
    muhtelifeBagla(I);
  } else {
    I.innerHTML = `<div class="arac">${tablolar.map(t => `<button class="cip ${t.id === tid ? "secili" : ""}" data-t="${t.id}">${esc(t.ad)}</button>`).join("")}</div>
      ${tabloHtml(f, tid)}<div class="ust-satir"><button class="dug ikincil kucuk" id="tumTablo">🔊 Bütün tabloları sırayla dinle</button><a class="dug kucuk" href="#/sinav/fiil/${f}/${tid}">✅ Bu tablodan sına</a></div>`;
    $$("[data-t]", I).forEach(b => b.onclick = () => location.hash = `#/emsile/${f}/muttarida/${b.dataset.t}`);
    tabloBagla(I);
    $("#tumTablo").onclick = () => cal(tablolar.flatMap(t => t.satir.map((_, i) => ({ dosya: `${F.id}/${t.id}`, i }))));
  }
}
function sayfaFiiller() {
  let h = `<h1>Fiiller</h1><p class="soluk">47 sahih-sâlim fiil, altı bâba göre. Hepsi Emsile kalıplarına harfi harfine uyar. Bir fiile dokunun: Muhtelife ve bütün tabloları açılır.</p>`;
  for (let b = 1; b <= 6; b++) {
    h += `<div class="hafta">${b}. ${esc(BAB_AD(b))} <span class="soluk kucuk" lang="ar">${esc(V.bablar[b].ornek)}</span> <span class="soluk kucuk">· ${esc(V.bablar[b].formul)}</span></div>`;
    FIIL.forEach((x, i) => { if (x.bab === b) h += `<a class="fiil-satir" href="#/emsile/${i}/muhtelife"><span class="ar" lang="ar">${esc(x.baslik)}</span><span>${esc(x.anlam)}<br><span class="soluk kucuk" lang="ar">${esc(x.masdar)}</span> ${x.mut ? "" : '<span class="etiket lazim">lâzım</span>'}</span></a>`; });
  }
  ANA.innerHTML = h;
}
function sayfaSinav() {
  const n = simdikiDers();
  ANA.innerHTML = `<h1>Kendini sına</h1>
    <div class="kart"><h3>Kapsam</h3><select id="kapsam">${V.dersler.map(d => `<option value="${d.no}" ${d.no === Math.max(1, n) ? "selected" : ""}>Ders 1–${d.no} (${esc(d.baslik)})</option>`).join("")}</select>
      <h3>Fiiller</h3><div id="fiilKip">
        <button class="cip secili" data-v="ders">Derslerdeki fiiller</button><button class="cip" data-v="nasara">Yalnız نَصَرَ</button><button class="cip" data-v="tum">Bütün 47 fiil</button></div>
      <h3>Soru türleri</h3><div id="turler">
        <button class="cip secili" data-v="siga">Sîgasını bul</button><button class="cip secili" data-v="bul">Kelimeyi bul</button><button class="cip secili" data-v="anlam">Anlamını bul</button><button class="cip secili" data-v="dinle">Dinle-bul</button></div>
      <h3>Soru sayısı</h3><div id="adet"><button class="cip" data-v="10">10</button><button class="cip secili" data-v="20">20</button><button class="cip" data-v="40">40</button></div>
      <h3>Süre</h3><div id="sure"><button class="cip secili" data-v="0">Süresiz</button><button class="cip" data-v="15">15 sn</button><button class="cip" data-v="10">10 sn</button></div>
      <div style="margin-top:1rem"><button class="dug altin" id="basla">▶ Sınavı başlat</button></div></div>
    <div class="kart"><h3>Geçmiş sınavlar</h3>${K.sinavlar.length ? K.sinavlar.slice(-8).reverse().map(s => `<div class="cubuk"><span class="ad">${new Date(s.tarih).toLocaleDateString("tr-TR")} · ${esc(s.ad)}</span><span class="b"><i style="width:${s.dogru / s.toplam * 100}%"></i></span><span>${s.dogru}/${s.toplam}</span></div>`).join("") : '<p class="soluk">Henüz sınav yok.</p>'}</div>`;
  const tekSec = id => $$(`#${id} .cip`).forEach(b => b.onclick = () => { $$(`#${id} .cip`).forEach(x => x.classList.remove("secili")); b.classList.add("secili"); });
  ["fiilKip", "adet", "sure"].forEach(tekSec);
  $$("#turler .cip").forEach(b => b.onclick = () => b.classList.toggle("secili"));
  $("#basla").onclick = () => {
    const no = +$("#kapsam").value, fk = $("#fiilKip .secili").dataset.v, adet = +$("#adet .secili").dataset.v, sure = +$("#sure .secili").dataset.v;
    let turler = $$("#turler .secili").map(b => b.dataset.v); if (!turler.length) turler = TURLER_VARSAYILAN;
    const fl = fk === "nasara" ? [0] : fk === "tum" ? FIIL.map((_, i) => i) : null;
    const ogeler = birikmisHavuz(no, fl);
    const yeniden = () => { ANA.innerHTML = `<h1>Sınav</h1><div id="sk"></div>`; sinavCalistir($("#sk"), soruDizisi(ogeler, adet, turler), { ad: `Ders 1–${no}`, sure, yeniden }); };
    yeniden();
  };
}
function sayfaTabloSinav(f, tid) {
  const T = tablo(f, tid); if (!T) return sayfaSinav();
  const ogeler = T.satir.map((_, r) => ({ tur: "t", f, t: tid, r }));
  const yeniden = () => { ANA.innerHTML = `<h1>${esc(FIIL[f].baslik)} · ${esc(T.ad)}</h1><div id="sk"></div>`; sinavCalistir($("#sk"), soruDizisi(ogeler, 10), { ad: T.ad, yeniden, sonra: `<a class="dug" href="#/emsile/${f}/muttarida/${tid}">‹ Tabloya dön</a>` }); };
  yeniden();
}
function sayfaTekrar() {
  let ogeler = vadesiGelen();
  const n = simdikiDers();
  const not = ogeler.length ? `${ogeler.length} öğenin tekrar zamanı geldi.` : "Tekrar bekleyen öğe yok; işlediğiniz derslerden karışık 10 soru.";
  if (!ogeler.length) ogeler = birikmisHavuz(Math.max(1, n - (K.dersler[n]?.tamam ? 0 : 1) || 1));
  const yeniden = () => { ANA.innerHTML = `<h1>Günün tekrarı</h1><p class="soluk">${not}</p><div id="sk"></div>`; sinavCalistir($("#sk"), soruDizisi(ogeler, Math.min(15, Math.max(10, ogeler.length))), { ad: "Günün tekrarı", yeniden }); seriGuncelle(); };
  yeniden();
}
function sayfaHatalar() {
  const h = hatalar();
  if (!h.length) { ANA.innerHTML = `<h1>Hatalarım</h1><div class="kart">Şu an hata kutunuz boş. Sınavlarda yanlış yaptığınız her öğe buraya gelir ve doğru bilene kadar sorulur.</div>`; return; }
  const yeniden = () => { ANA.innerHTML = `<h1>Hatalarım</h1><p class="soluk">${h.length} öğe. Doğru bildiğiniz öğe kutudan çıkar, ileride tekrar sorulur.</p><div id="sk"></div>`; sinavCalistir($("#sk"), soruDizisi(h, Math.min(20, h.length)), { ad: "Hatalarım", yeniden: sayfaHatalar }); };
  yeniden();
}
function sayfaNasil() {
  ANA.innerHTML = `<h1>Nasıl çalışmalıyım?</h1>
  <div class="kart anlat"><p><b>Günde 20–25 dakika, 40 gün.</b> Az ama her gün çalışmak, bir günde çok çalışmaktan daha kalıcıdır.</p>
  <p><b>Her ders beş adım:</b> ① Hatırla (önceki derslerden 5 soru) · ② Öğren (kısa anlatım, renkli tablo) · ③ Dinle-söyle (yankı yöntemi) · ④ Kendini sına (yeni ve eski konular karışık) · ⑤ Günün ezberi.</p>
  <p><b>Yankı yöntemi:</b> Ses bir kelimeyi okur ve durur; siz yüksek sesle tekrar edersiniz. Sesli tekrar, sessiz okumadan çok daha kalıcıdır.</p>
  <p><b>Aralıklı tekrar:</b> Doğru bildiğiniz öğe 1, 3, 7, 14 ve 30 gün sonra yeniden sorulur. Yanlış bildiğiniz öğe 'Hatalarım' kutusuna düşer ve ertesi gün tekrar gelir.</p>
  <p><b>Renkler:</b> <span class="k">Lacivert kök harfleri</span>, <span class="e">turuncu ekler</span>, <span class="d">yeşil edatlar</span>. Göz, kalıbı kısa sürede tanır.</p>
  <p><b>Ezber:</b> Tabloda “Arapçayı gizle”yi açın; Türkçesine bakıp Arapçasını söyleyin, dokunarak kontrol edin.</p>
  <p><b>Sınavlar:</b> 15. ders (1. sınav), 35. ders (2. sınav) ve 40. ders (büyük sınav). 'Sınav' sekmesinde istediğiniz zaman kendi sınavınızı kurabilirsiniz.</p></div>
  <div class="kart kucuk soluk">Sesler, Arapça telaffuz örneği olarak bilgisayar sesiyle üretilmiştir; doğru telaffuz için bir hocadan dinlemeyi de ihmal etmeyin. Bütün çekimler iki ayrı çekim motoru ve klasik Emsile metniyle karşılaştırılarak sınanmıştır.</div>`;
}
const BIZE_YAZIN = "https://docs.google.com/forms/d/e/1FAIpQLSeKX5NBeBaiudzAsx7XNRmrNlDMBv82fJ-GYELKQKSLqEJMTQ/viewform?usp=pp_url&entry.929041082=" + encodeURIComponent("Emsile – Arapçanın İlk Basamağı");
function sayfaDaha() {
  const top = Object.values(K.kutular).length;
  ANA.innerHTML = `<h1>Daha</h1>
    <div class="izgara">
      <a class="kutu-link" href="#/fiiller"><span class="ikon">📚</span><b>Fiiller</b><span class="soluk kucuk">47 fiil, 6 bâb</span></a>
      <a class="kutu-link" href="#/hatalar"><span class="ikon">📌</span><b>Hatalarım</b><span class="soluk kucuk">${hatalar().length} öğe</span></a>
      <a class="kutu-link" href="#/nasil"><span class="ikon">🧭</span><b>Nasıl çalışmalıyım?</b><span class="soluk kucuk">Yöntem</span></a>
    </div>
    <div class="kart"><h3>✉️ Bize Yazın</h3>
      <p>Bir hata gördünüz mü, bir öneriniz mi var? Bize yazın; cevap almak isterseniz e-posta adresinizi bırakabilirsiniz. <span class="soluk">(İnternet bağlantısı gerekir.)</span></p>
      <p><a class="dug kucuk" href="${BIZE_YAZIN}" target="_blank" rel="noopener">✉️ Bize Yazın</a></p></div>
    ${location.protocol.startsWith("http") ? kurulumKarti() : ""}
    <div class="kart"><h3>Ayarlar</h3>
      <p>Ses hızı: <span id="hiz">${[0.75, 1, 1.25].map(x => `<button class="cip ${K.ayar.hiz === x ? "secili" : ""}" data-v="${x}">${x === 1 ? "Normal" : x < 1 ? "Yavaş" : "Hızlı"}</button>`).join("")}</span></p>
      <p>Yazı boyutu: <span id="boyut">${[0.9, 1, 1.15, 1.3].map(x => `<button class="cip ${K.ayar.boyut === x ? "secili" : ""}" data-v="${x}">${Math.round(x * 100)}%</button>`).join("")}</span></p>
      <p>Arapça yazı boyutu: <span id="ab">${[0.85, 1, 1.25, 1.5].map(x => `<button class="cip ${K.ayar.ab === x ? "secili" : ""}" data-v="${x}">${Math.round(x * 100)}%</button>`).join("")}</span></p>
      <p><button class="cip ${K.ayar.gece ? "secili" : ""}" id="gece">🌙 Gece modu</button> <button class="cip ${K.ayar.renk ? "secili" : ""}" id="renk">🎨 Renkli kök harfleri</button></p></div>
    <div class="kart"><h3>İlerleme</h3><p>${Object.values(K.dersler).filter(x => x.tamam).length}/40 ders · ${K.sinavlar.length} sınav · ${top} öğe tekrar kutusunda</p>
      <div class="ust-satir"><button class="dug ikincil kucuk" id="disa">⬇ İlerlemeyi dışa aktar</button><label class="dug ikincil kucuk">⬆ İçe aktar<input type="file" id="ice" accept=".json" hidden></label><button class="dug ikincil kucuk" id="sifirla">Sıfırla</button></div>
      <p class="soluk kucuk">İlerleme yalnızca bu cihazda saklanır. Başka cihaza geçerken dışa aktarıp orada içe aktarın.</p></div>
    <div class="kart kucuk soluk"><b>Doğruluk:</b> Programdaki 47 fiil, idğâm ve i'lâl gerektirmeyen sahih-sâlim fiillerdir. 8.406 çekim; iki bağımsız çekim motoru, elle yazılmış klasik Emsile metni ve yazım kuralı denetimiyle sınanmıştır. Sesler bilgisayar sesiyle üretilmiş telaffuz örnekleridir.</div>`;
  const grup = (id, alan) => $$(`#${id} .cip`).forEach(b => b.onclick = () => { K.ayar[alan] = +b.dataset.v; kaydet(); ayarUygula(); sayfaDaha(); });
  grup("hiz", "hiz"); grup("boyut", "boyut"); grup("ab", "ab");
  $("#gece").onclick = () => { K.ayar.gece = !K.ayar.gece; kaydet(); ayarUygula(); sayfaDaha(); };
  $("#renk").onclick = () => { K.ayar.renk = !K.ayar.renk; kaydet(); ayarUygula(); sayfaDaha(); };
  $("#disa").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(K)], { type: "application/json" })); a.download = "emsile-ilerleme.json"; a.click(); };
  $("#ice").onchange = e => { const r = new FileReader(); r.onload = () => { try { K = JSON.parse(r.result); kaydet(); ayarUygula(); alert("İlerleme yüklendi."); sayfaDaha(); } catch (x) { alert("Dosya okunamadı."); } }; r.readAsText(e.target.files[0]); };
  if ($("#kur")) $("#kur").onclick = async () => { kurIstemi.prompt(); await kurIstemi.userChoice; kurIstemi = null; sayfaDaha(); };
  if ($("#sesIndir")) { sesDurumu().then(d => { if (d && $("#sesYazi")) $("#sesYazi").textContent = d.var >= d.toplam ? `Bütün sesler (${d.toplam}) bu cihazda.` : `${d.var} / ${d.toplam} ses bu cihazda.`; });
    $("#sesIndir").onclick = () => sesleriIndir($("#sesIndir"), $("#sesYazi")); }
  $("#sifirla").onclick = () => { if (confirm("Bütün ilerleme silinsin mi? Bu işlem geri alınamaz.")) { localStorage.removeItem(ANAHTAR); location.reload(); } };
}

/* ---------------- telefona kurma, internetsiz ses ---------------- */
let kurIstemi = null;
const kurulu = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); kurIstemi = e; if (location.hash.startsWith("#/daha")) sayfaDaha(); });
const SES_ONBELLEK = "emsile-ses-2";
async function sesDurumu() {
  if (!("caches" in window) || !location.protocol.startsWith("http")) return null;
  const c = await caches.open(SES_ONBELLEK); const k = await c.keys();
  return { var: k.length, toplam: Object.keys(window.SES_ZAMAN || {}).length };
}
async function sesleriIndir(dugme, yazi) {
  const c = await caches.open(SES_ONBELLEK);
  const varolan = new Set((await c.keys()).map(r => new URL(r.url).pathname.split("/ses/")[1]));
  const liste = Object.keys(window.SES_ZAMAN).filter(k => !varolan.has(k + ".mp3"));
  const toplam = Object.keys(window.SES_ZAMAN).length; let bitti = toplam - liste.length, hata = 0;
  dugme.disabled = true;
  const isci = async () => { while (liste.length) { const k = liste.shift();
    try { const yol = new URL("ses/" + k + ".mp3", location.href).href; const r = await fetch(yol, { cache: "no-store" }); if (r.ok && r.status === 200) await c.put(yol, r); else hata++; } catch (e) { hata++; }
    bitti++; yazi.textContent = `${bitti} / ${toplam} ses indirildi…`; } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(isci));
  yazi.textContent = hata ? `${toplam - hata} / ${toplam} ses indirildi. ${hata} ses inemedi; internet bağlantısını kontrol edip yeniden deneyin.` : `Bütün sesler (${toplam}) bu cihazda. Artık internetsiz dinleyebilirsiniz.`;
  dugme.disabled = false;
}
function kurulumKarti() {
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const adim = kurulu() ? `<p>✅ Program bu cihazda uygulama olarak kurulu.</p>`
    : kurIstemi ? `<p><button class="dug kucuk" id="kur">📲 Bu cihaza kur</button></p>`
    : ios ? `<ol class="kucuk"><li>Bu sayfayı <b>Safari</b> ile açın.</li><li>Alttaki <b>Paylaş</b> düğmesine dokunun.</li><li><b>“Ana Ekrana Ekle”</b>yi seçin, sonra <b>Ekle</b>'ye dokunun.</li></ol>`
    : `<ol class="kucuk"><li>Android'de <b>Chrome</b> ile açın.</li><li>Sağ üstteki <b>⋮</b> menüsüne dokunun.</li><li><b>“Ana ekrana ekle”</b> ya da <b>“Uygulamayı yükle”</b>yi seçin.</li></ol><p class="soluk kucuk">Bilgisayarda: adres çubuğunun sağındaki “yükle” simgesine tıklayın.</p>`;
  return `<div class="kart"><h3>Telefona kur, internetsiz kullan</h3>${adim}
    <p class="kucuk">Dinlediğiniz sesler cihazda saklanır. Hepsini şimdi indirirseniz (yaklaşık 145 MB, Wi-Fi önerilir) bütün program internetsiz çalışır.</p>
    <p><button class="dug ikincil kucuk" id="sesIndir">⬇ Bütün sesleri indir</button> <span class="soluk kucuk" id="sesYazi"></span></p></div>`;
}

/* ---------------- yönlendirme ---------------- */
function yonlendir() {
  sesDur();
  const p = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  const menu = { "": "bugun", dersler: "dersler", ders: "dersler", emsile: "emsile", sinav: "sinav", daha: "daha", fiiller: "daha", hatalar: "daha", nasil: "daha", tekrar: "bugun" }[p[0]] || "bugun";
  $$("#menu a").forEach(a => a.classList.toggle("secili", a.dataset.k === menu));
  switch (p[0]) {
    case "dersler": sayfaDersler(); break;
    case "ders": sayfaDers(+p[1] || 1); break;
    case "emsile": sayfaEmsile(Math.min(FIIL.length - 1, +p[1] || 0), p[2] || "muhtelife", p[3]); break;
    case "sinav": p[1] === "fiil" ? sayfaTabloSinav(+p[2], p[3]) : sayfaSinav(); break;
    case "fiiller": sayfaFiiller(); break;
    case "hatalar": sayfaHatalar(); break;
    case "tekrar": sayfaTekrar(); break;
    case "nasil": sayfaNasil(); break;
    case "daha": sayfaDaha(); break;
    default: sayfaBugun();
  }
  ANA.insertAdjacentHTML("beforeend", `<footer class="emsile-imza">${imza}</footer>`);
  scrollTo(0, 0);
}
addEventListener("hashchange", yonlendir);
ayarUygula(); yonlendir();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
if (navigator.storage && navigator.storage.persist && location.protocol.startsWith("http")) navigator.storage.persist().catch(() => {});
