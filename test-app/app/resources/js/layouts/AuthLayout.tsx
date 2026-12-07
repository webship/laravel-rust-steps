import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';

import StatusLine from '@/components/StatusLine';

interface Props {
    title: string;
    description: string;
    head?: string;
    children: ReactNode;
}

export default function AuthLayout({ title, description, head = title, children }: Props) {
    return (
        <div className="flex min-h-svh items-center justify-center bg-white p-6 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <Head title={head} />
            <main className="grid w-full max-w-sm gap-6">
                <div className="grid gap-2 text-center">
                    <h1 className="text-xl font-medium">{title}</h1>
                    <p className="text-sm text-neutral-500">{description}</p>
                </div>
                <StatusLine />
                {children}
            </main>
        </div>
    );
}
