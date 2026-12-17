/**
 * Avatare ohne Bild: je Name ein fester Farbverlauf aus der Palette der Website (Rot, Pink, Violett, Blau, Teal, Koralle),
 * darauf weiße Initialen. Ersetzt die zufälligen Einzelfarben, die teils zu hell für weiße Schrift waren.
 */

/** Paare [von, bis]; die Farben stammen aus website/src/styles/global.css (--color-v-*). */
export const AVATAR_VERLAEUFE: ReadonlyArray<readonly [string, string]> = [
    ['#ff4757', '#ff5fa2'], // Rot → Pink
    ['#ff5fa2', '#b25bdc'], // Pink → Violett
    ['#b25bdc', '#4f6bed'], // Violett → Blau
    ['#4f6bed', '#3aa6ee'], // Blau → Himmel
    ['#14bfa6', '#4f6bed'], // Teal → Blau
    ['#ff8a5c', '#ff4757'], // Koralle → Rot
];

/** CSS-Hintergrund (linear-gradient) für einen Namen; gleicher Name, gleicher Verlauf. */
export function avatarVerlauf(name: string | null | undefined): string {
    const text = name ?? '';
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
        hash = (text.charCodeAt(i) + ((hash << 5) - hash)) | 0;
    }
    const [von, bis] = AVATAR_VERLAEUFE[Math.abs(hash % AVATAR_VERLAEUFE.length)];
    return `linear-gradient(135deg, ${von}, ${bis})`;
}
