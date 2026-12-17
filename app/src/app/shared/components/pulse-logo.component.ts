import { Component, input } from '@angular/core';

let laufendeNummer = 0;

/**
 * Logo von PulseDeck: Bildmarke und Name als festes Lockup, immer nebeneinander.
 *
 * Bildmarke: eine durchgehende Linie läuft waagrecht ein, schlägt zweimal mit steigender Höhe aus und mündet von links in den
 * Schaft eines P; der Schaft endet unten frei. Raster 45,8 × 28,6 Einheiten, Linie 4 Einheiten stark mit runden Enden, Kehren
 * mit 3,2 Einheiten Radius, dadurch überall 2,4 Einheiten Luft zwischen den Strichen. Favicon und App-Icons nutzen die kompakte
 * Fassung mit einem Ausschlag (dieselbe Linie, für kleine Größen). Verlauf Koralle → Rot → Pink wie auf der Website.
 * Gleiche Form wie favicon.svg und das Logo der Website.
 *
 * Regeln (h = Höhe der Bildmarke):
 * - Name in Inter Bold, Schriftgröße 0,68 h, auf die Mitte der Marke ausgerichtet; Abstand Marke–Name 0,3 h.
 * - Schutzzone um das Logo mindestens 0,3 h. Mindestgröße: 20 px Markenhöhe mit Namen, 16 px als Favicon.
 * - Marke nicht verzerren, nicht umfärben (einfarbig nur in Rot oder Textfarbe), nicht auf eine Kachel setzen; Kacheln nur für App-Icons.
 */
@Component({
    selector: 'app-pulse-logo',
    standalone: true,
    template: `
        <span class="logo" [style.gap.px]="groesse() * 0.3">
            <svg [attr.height]="groesse()" [attr.width]="(groesse() * 45.8) / 28.6" viewBox="-1 0.4 45.8 28.6" aria-hidden="true" focusable="false">
                <defs>
                    <linearGradient [attr.id]="verlaufId" gradientUnits="userSpaceOnUse" x1="-1" y1="0" x2="44.8" y2="0">
                        <stop offset="0" stop-color="#ff8a5c" />
                        <stop offset="0.5" stop-color="#ff4757" />
                        <stop offset="1" stop-color="#ff5fa2" />
                    </linearGradient>
                </defs>
                <path class="linie" pathLength="1" [attr.stroke]="'url(#' + verlaufId + ')'" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"
                    d="M1 19.6H3.6A3.2 3.2 0 0 0 6.8 16.4V13A3.2 3.2 0 0 1 13.2 13V16.4A3.2 3.2 0 0 0 19.6 16.4V9.6A3.2 3.2 0 0 1 26 9.6V16.4A3.2 3.2 0 0 0 32.4 16.4V5.6A3.2 3.2 0 0 1 35.6 2.4H35.8A7 7 0 0 1 35.8 16.4H32.4V27" />
            </svg>
            @if (name()) {
                <span class="name" [style.font-size.px]="groesse() * 0.68">PulseDeck</span>
            }
        </span>
    `,
    styles: `
        :host { display: inline-flex; color: var(--color-text); }
        .logo { display: inline-flex; align-items: center; }
        svg { display: block; flex-shrink: 0; overflow: visible; }
        .name { font-weight: 700; letter-spacing: -0.025em; line-height: 1; white-space: nowrap; }
        /* Beim Überfahren zeichnet sich die Linie neu, wie die Pulslinie im Footer der Website */
        @media (prefers-reduced-motion: no-preference) {
            :host(:hover) .linie { stroke-dasharray: 1 1; animation: zeichnen 0.9s var(--ease-raus, ease-out); }
        }
        @keyframes zeichnen {
            from { stroke-dashoffset: 1; }
            to { stroke-dashoffset: 0; }
        }
    `,
})
export class PulseLogoComponent {
    /** Höhe der Bildmarke in Pixeln; Name und Abstand richten sich danach */
    groesse = input(30);
    /** Name neben der Marke zeigen */
    name = input(true);
    /** Eindeutig je Instanz: Liegt das erste SVG mit derselben ID in einem verborgenen Bereich, malt Chrome den Verlauf sonst nicht */
    readonly verlaufId = `pd-verlauf-${++laufendeNummer}`;
}
