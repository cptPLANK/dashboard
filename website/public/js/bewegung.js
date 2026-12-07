// Bewegung beim Hineinscrollen (Gestaltung in src/styles/bewegung.css).
// Liegt als statische Datei in public/, weil die CSP der Website (script-src 'self') Inline-Scripts blockiert.
// Ablauf: Elemente bekommen .bereit (Startzustand) und beim Sichtbarwerden .sichtbar (Auftritt).
// Was beim Start schon im Bild ist, bleibt unangetastet; ohne Script oder bei „Bewegung reduzieren“ bleibt alles still und sichtbar.
(() => {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const imBild = (el) => el.getBoundingClientRect().top < window.innerHeight;
  const zufall = (min, max) => (min + Math.random() * (max - min)).toFixed(2);

  const beobachter = (optionen) => {
    const io = new IntersectionObserver((eintraege) => {
      // Was im selben Moment erscheint, kommt nacheinander (--i nach Reihenfolge im Dokument)
      const neu = eintraege.filter((e) => e.isIntersecting).map((e) => e.target);
      neu.forEach((el, i) => {
        if (el.classList.contains('zb') && el.dataset.takt === undefined) el.style.setProperty('--i', i);
        el.classList.add('sichtbar');
        io.unobserve(el);
      });
    }, optionen);
    return io;
  };
  // Inhalte starten etwas oberhalb der Unterkante; die Wortmarke liegt ganz unten auf der Seite und startet,
  // sobald gut die Hälfte von ihr zu sehen ist (sonst erreicht sie auf flachen Handybildschirmen nie die Startlinie)
  const inhalt = beobachter({ rootMargin: '0px 0px -12% 0px' });
  const fuss = beobachter({ threshold: 0.6 });
  const vormerken = (el, ...klassen) => {
    if (imBild(el)) return false;
    el.classList.add('bereit', ...klassen.filter(Boolean));
    (el.classList.contains('wortmarke') ? fuss : inhalt).observe(el);
    return true;
  };

  // Text in Wörter zerlegen. Elemente mit Verlauf (.verlauf-text) bleiben beim Aufsteigen ein Stück,
  // damit der Verlauf über background-clip erhalten bleibt; [data-chaos] bekommt eine eigene Behandlung.
  const zerlege = (wurzel, modus) => {
    let i = 0;
    const lauf = (knoten) => {
      for (const kind of [...knoten.childNodes]) {
        if (kind.nodeType === Node.TEXT_NODE) {
          if (!kind.textContent.trim()) continue;
          const teile = document.createDocumentFragment();
          for (const stueck of kind.textContent.split(/(\s+)/)) {
            if (!stueck) continue;
            if (!stueck.trim()) {
              teile.append(stueck);
              continue;
            }
            const wort = document.createElement('span');
            wort.className = 'w';
            wort.style.setProperty('--i', i++);
            wort.textContent = stueck;
            teile.append(wort);
          }
          kind.replaceWith(teile);
        } else if (kind.nodeType === Node.ELEMENT_NODE && !kind.hasAttribute('data-chaos')) {
          if (modus === 'heben' && kind.matches('.verlauf-text')) {
            kind.classList.add('w');
            kind.style.setProperty('--i', i++);
          } else {
            if (kind.matches('mark')) kind.style.setProperty('--i', i);
            lauf(kind);
          }
        }
      }
    };
    lauf(wurzel);
  };

  // Buchstaben durcheinanderwerfen; jeder Buchstabe trägt seinen Ausschnitt des Verlaufs selbst
  const chaos = (el) => {
    const text = el.textContent;
    const vorlesen = document.createElement('span');
    vorlesen.className = 'sr-only';
    vorlesen.textContent = text;
    const buchstaben = document.createElement('span');
    buchstaben.setAttribute('aria-hidden', 'true');
    for (const stueck of text.split(/(\s+)/)) {
      if (!stueck) continue;
      if (!stueck.trim()) {
        buchstaben.append(stueck);
        continue;
      }
      const wort = document.createElement('span');
      wort.className = 'cw';
      for (const z of stueck) {
        const c = document.createElement('span');
        c.className = 'c';
        c.textContent = z;
        c.style.setProperty('--x', `${zufall(-0.55, 0.55)}em`);
        c.style.setProperty('--y', `${zufall(-0.45, 0.45)}em`);
        c.style.setProperty('--r', `${zufall(-38, 38)}deg`);
        c.style.setProperty('--d', `${zufall(0.55, 1.05)}s`);
        wort.append(c);
      }
      buchstaben.append(wort);
    }
    el.classList.remove('verlauf-text');
    el.classList.add('chaos');
    el.replaceChildren(vorlesen, buchstaben);
    const messen = () => {
      el.style.setProperty('--bw', `${buchstaben.offsetWidth}px`);
      for (const c of buchstaben.querySelectorAll('.c')) c.style.setProperty('--bx', `${c.offsetLeft - buchstaben.offsetLeft}px`);
    };
    messen();
    new ResizeObserver(messen).observe(el);
  };

  // Aufsteigende Überschriften: ausdrücklich markierte und alle großen Zwischenüberschriften
  for (const el of document.querySelectorAll('[data-woerter="heben"], main .titel-2:not([data-woerter]):not(.woerter-laden)')) {
    if (imBild(el)) continue;
    zerlege(el, 'heben');
    el.querySelectorAll('[data-chaos]').forEach(chaos);
    vormerken(el, 'wh');
  }
  // Aussagen, die sich Wort für Wort einfärben
  for (const el of document.querySelectorAll('[data-woerter="faerben"]')) {
    if (imBild(el)) continue;
    zerlege(el, 'faerben');
    vormerken(el, 'wf');
  }
  // Listen und Karten: Kinder blenden nacheinander ein; data-takt verlangsamt die Folge (z. B. Chatnachrichten)
  for (const liste of document.querySelectorAll('[data-staffel]')) {
    const takt = liste.dataset.staffel;
    [...liste.children].forEach((kind, i) => {
      if (takt) {
        kind.dataset.takt = takt;
        kind.style.setProperty('--takt', `${takt}ms`);
        kind.style.setProperty('--i', i);
      }
      vormerken(kind, 'zb');
    });
  }
  // Screenshots in Verlaufsrahmen, einzelne Blöcke und die Wortmarke im Footer
  document.querySelectorAll('.verlauf-rahmen').forEach((el) => vormerken(el));
  document.querySelectorAll('[data-zeigen]').forEach((el) => vormerken(el, el.classList.contains('wortmarke') ? '' : 'zb'));
})();
