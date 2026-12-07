export type Appearance = 'light' | 'dark' | 'system';

const query = () => window.matchMedia('(prefers-color-scheme: dark)');

export function storedAppearance(): Appearance {
    try {
        const value = localStorage.getItem('appearance');
        return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
        return 'system';
    }
}

export function applyAppearance(appearance: Appearance = storedAppearance()): void {
    const dark = appearance === 'dark' || (appearance === 'system' && query().matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

export function chooseAppearance(appearance: Appearance): void {
    try {
        if (appearance === 'system') localStorage.removeItem('appearance');
        else localStorage.setItem('appearance', appearance);
    } catch {
        // Storage blocked: the choice lasts for this page only.
    }
    applyAppearance(appearance);
}

export function initializeAppearance(): void {
    applyAppearance();
    query().addEventListener('change', () => applyAppearance());
}
