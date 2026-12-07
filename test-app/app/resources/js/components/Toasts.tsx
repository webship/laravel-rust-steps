import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

import type { Toast } from '@/types';

export default function Toasts() {
    const [toasts, setToasts] = useState<(Toast & { id: number })[]>([]);

    useEffect(
        () =>
            router.on('flash', (event) => {
                const toast = (event.detail.flash as Record<string, unknown>).toast as Toast | undefined;
                if (!toast || typeof toast.message !== 'string') return;
                const id = Date.now();
                setToasts((list) => [...list, { ...toast, id }]);
                setTimeout(() => setToasts((list) => list.filter((item) => item.id !== id)), 5000);
            }),
        [],
    );

    return (
        <div aria-live="polite" className="fixed right-4 bottom-4 z-50 grid gap-2">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    role="status"
                    data-toast=""
                    data-type={toast.type}
                    className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm shadow dark:border-neutral-700 dark:bg-neutral-900"
                >
                    {toast.message}
                </div>
            ))}
        </div>
    );
}
