import { useState } from 'react';

import SettingsLayout from '@/layouts/SettingsLayout';
import { chooseAppearance, storedAppearance, type Appearance as Choice } from '@/lib/appearance';

const options: { value: Choice; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
];

export default function Appearance() {
    const [chosen, setChosen] = useState<Choice>(storedAppearance);

    return (
        <SettingsLayout title="Appearance settings">
            <h2 className="sr-only">Appearance settings</h2>
            <div className="grid gap-6">
                <div>
                    <h3 className="text-lg font-medium">Appearance settings</h3>
                    <p className="text-sm text-neutral-500">Update the appearance settings for your account</p>
                </div>
                <div className="inline-flex w-fit gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-800">
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            aria-pressed={chosen === option.value}
                            onClick={() => {
                                chooseAppearance(option.value);
                                setChosen(option.value);
                            }}
                            className="rounded-md px-3.5 py-1.5 text-sm aria-pressed:bg-white aria-pressed:shadow-xs dark:aria-pressed:bg-neutral-700"
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            </div>
        </SettingsLayout>
    );
}
