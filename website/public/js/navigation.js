// Hauptmenü (Markup: src/components/SiteHeader.astro, Gestaltung: src/styles/navigation.css), angelehnt an netlify.com.
// Liegt als statische Datei in public/, weil die CSP der Website (script-src 'self') Inline-Scripts blockiert.
// Am Desktop öffnen die Dropdowns beim Überfahren; eine Markierung gleitet hinter den Menüpunkten her und alle Dropdowns
// teilen sich eine Fläche, die ihre Größe an das offene Panel anpasst. Ohne Script funktioniert das Menü per Klick.
(() => {
  const kopf = document.querySelector('[data-kopf]');
  if (!kopf) return;
  const menue = kopf.querySelector('.kopf-menue');
  const markierung = kopf.querySelector('.kopf-markierung');
  const flaeche = kopf.querySelector('.kopf-flaeche');
  const dropdowns = [...kopf.querySelectorAll('details.kopf-dd')];
  const einfache = [...menue.querySelectorAll('a.kopf-link, .kopf-sekundaer a')];
  const breit = matchMedia('(width >= 64rem)');
  const maus = matchMedia('(hover: hover) and (pointer: fine)');
  const mitMaus = () => breit.matches && maus.matches;
  kopf.classList.add('mit-js');

  // Trennlinie unter der Leiste, sobald die Seite scrollt
  const scroll = () => kopf.classList.toggle('gescrollt', window.scrollY > 4);
  addEventListener('scroll', scroll, { passive: true });
  scroll();

  const offen = () => dropdowns.find((d) => d.open);
  let ueber = null; // einfacher Link unter dem Mauszeiger
  let timer;

  // Element an neue Maße setzen; war es unsichtbar, springt es dorthin, statt von der alten Stelle hinzugleiten
  const setze = (el, werte) => {
    const war = el.classList.contains('an');
    el.classList.toggle('springt', !war);
    for (const [k, v] of Object.entries(werte)) el.style.setProperty(k, v);
    if (!war) void el.offsetWidth;
    el.classList.remove('springt');
    el.classList.add('an');
  };

  const markiere = (punkt, dunkel) => {
    if (!punkt || !breit.matches) return markierung.classList.remove('an');
    const basis = menue.getBoundingClientRect();
    const r = punkt.getBoundingClientRect();
    markierung.classList.toggle('dunkel', dunkel);
    setze(markierung, { '--mx': `${r.left - basis.left}px`, '--mw': `${r.width}px` });
  };

  const passeFlaecheAn = () => {
    const d = offen();
    if (!d || !breit.matches) return flaeche.classList.remove('an');
    const panel = d.querySelector('.kopf-panel');
    setze(flaeche, { '--fw': `${panel.offsetWidth}px`, '--fh': `${panel.offsetHeight}px` });
  };

  // Beim Wechsel gleitet der Inhalt aus der Richtung des neuen Menüpunkts herein
  const richtung = (d) => {
    const vorher = offen();
    kopf.dataset.richtung =
      vorher && vorher !== d && flaeche.classList.contains('an') ? (dropdowns.indexOf(d) > dropdowns.indexOf(vorher) ? 'vor' : 'zurueck') : '';
  };
  const oeffne = (d) => {
    if (d.open) return;
    richtung(d);
    for (const x of dropdowns) if (x !== d) x.open = false;
    d.open = true;
  };
  const schliesse = () => {
    for (const d of dropdowns) d.open = false;
  };

  for (const d of dropdowns) {
    const summary = d.querySelector('summary');
    d.addEventListener('toggle', () => {
      const o = offen();
      if (o) markiere(o.querySelector('summary'), true);
      else markiere(ueber, false);
      passeFlaecheAn();
    });
    summary.addEventListener('pointerenter', () => {
      if (!mitMaus()) return;
      clearTimeout(timer);
      // Kurze Absicht abwarten, wenn noch nichts offen ist (Mauszeiger, der nur über die Leiste huscht)
      if (offen()) oeffne(d);
      else timer = setTimeout(() => oeffne(d), 70);
    });
    summary.addEventListener('pointerleave', () => {
      if (!d.open) clearTimeout(timer);
    });
    summary.addEventListener('click', (e) => {
      richtung(d);
      // Mit der Maus hat das Überfahren schon geöffnet; ein Klick soll das Menü dann nicht gleich wieder schließen
      if (mitMaus() && e.detail > 0 && d.open) e.preventDefault();
    });
  }

  for (const a of einfache) {
    a.addEventListener('pointerenter', () => {
      if (!mitMaus()) return;
      clearTimeout(timer);
      ueber = a.classList.contains('kopf-link') ? a : null;
      if (offen()) schliesse();
      markiere(ueber, false);
    });
    a.addEventListener('pointerleave', () => {
      if (ueber !== a) return;
      ueber = null;
      if (!offen()) markiere(null);
    });
  }

  menue.addEventListener('pointerenter', () => clearTimeout(timer));
  menue.addEventListener('pointerleave', () => {
    if (!mitMaus()) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      schliesse();
      markiere(null);
    }, 250);
  });

  // Escape, Klick daneben und Fokus außerhalb schließen das Dropdown (am Handy übernimmt das Popover Escape selbst)
  document.addEventListener('keydown', (e) => {
    const d = offen();
    if (e.key !== 'Escape' || !d || !breit.matches) return;
    schliesse();
    d.querySelector('summary').focus();
  });
  document.addEventListener('pointerdown', (e) => {
    if (breit.matches && offen() && !menue.contains(e.target)) schliesse();
  });
  menue.addEventListener('focusout', (e) => {
    if (breit.matches && offen() && !menue.contains(e.relatedTarget)) schliesse();
  });

  // Fläche folgt dem Panel, wenn sich dessen Größe ändert (Schriften geladen, Fenster verändert)
  const groesse = new ResizeObserver(() => offen() && passeFlaecheAn());
  for (const d of dropdowns) groesse.observe(d.querySelector('.kopf-panel'));
  addEventListener('resize', () => {
    const o = offen();
    if (o) markiere(o.querySelector('summary'), true);
  });

  // Wechsel zwischen Handy- und Desktop-Darstellung: alles zurücksetzen
  breit.addEventListener('change', () => {
    schliesse();
    markiere(null);
    passeFlaecheAn();
    if (breit.matches && menue.matches(':popover-open')) menue.hidePopover();
  });
})();
