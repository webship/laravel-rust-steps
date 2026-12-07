import { useState, type InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
    name: string;
    label: string;
    error?: string;
}

export default function Field({ name, label, error, type = 'text', id = name, ...input }: Props) {
    const [shown, setShown] = useState(false);
    const password = type === 'password';

    return (
        <div className="grid gap-2">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    name={name}
                    type={password && shown ? 'text' : type}
                    aria-invalid={error ? true : undefined}
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                    {...input}
                />
                {password && (
                    <button
                        type="button"
                        onClick={() => setShown(!shown)}
                        aria-label={shown ? 'Hide password' : 'Show password'}
                        className="absolute inset-y-0 right-0 px-3 text-xs text-neutral-500"
                    >
                        {shown ? 'Hide' : 'Show'}
                    </button>
                )}
            </div>
            {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
    );
}
