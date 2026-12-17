import { AVATAR_VERLAEUFE, avatarVerlauf } from './avatar-verlauf';

describe('avatarVerlauf', () => {
    it('liefert für denselben Namen immer denselben Verlauf', () => {
        expect(avatarVerlauf('Katrin Vogel')).toBe(avatarVerlauf('Katrin Vogel'));
    });

    it('nimmt nur Verläufe aus der Palette', () => {
        const erlaubt = AVATAR_VERLAEUFE.map(([von, bis]) => `linear-gradient(135deg, ${von}, ${bis})`);
        for (const name of ['Aylin Demir', 'Eva Brandt', 'Omar Haddad', 'AG Wahlkampf', 'Vorstand', 'x'.repeat(500)]) {
            expect(erlaubt).toContain(avatarVerlauf(name));
        }
    });

    it('verteilt verschiedene Namen auf mehrere Verläufe', () => {
        const namen = ['Aylin Demir', 'Eva Brandt', 'Frank Lehmann', 'Jonas Heinrich', 'Katrin Vogel', 'Leon Bauer', 'Mira Aksoy', 'Nadine Roth'];
        expect(new Set(namen.map(avatarVerlauf)).size).toBeGreaterThan(2);
    });

    it('kommt ohne Namen aus', () => {
        expect(avatarVerlauf('')).toMatch(/^linear-gradient/);
        expect(avatarVerlauf(null)).toMatch(/^linear-gradient/);
        expect(avatarVerlauf(undefined)).toMatch(/^linear-gradient/);
    });
});
