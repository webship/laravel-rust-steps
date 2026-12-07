import { Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import AppLayout from '@/layouts/AppLayout';

const items = [
    { title: 'Profile', href: '/settings/profile' },
    { title: 'Security', href: '/settings/security' },
    { title: 'Appearance', href: '/settings/appearance' },
];

export default function SettingsLayout({ title, children }: { title: string; children: ReactNode }) {
    const { url } = usePage();

    return (
        <AppLayout title={title}>
            <div className="grid gap-6">
                <div>
                    <h1 className="text-xl font-semibold">Settings</h1>
                    <p className="text-sm text-neutral-500">Manage your profile and account settings</p>
                </div>
                <div className="flex flex-col gap-8 lg:flex-row">
                    <nav aria-label="Settings" className="grid w-48 content-start gap-1 text-sm">
                        {items.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={url.startsWith(item.href) ? 'page' : undefined}
                                className="rounded-md px-2 py-1.5 hover:bg-neutral-100 aria-[current=page]:bg-neutral-100 dark:hover:bg-neutral-800 dark:aria-[current=page]:bg-neutral-800"
                            >
                                {item.title}
                            </Link>
                        ))}
                    </nav>
                    <section className="grid max-w-xl flex-1 content-start gap-8">{children}</section>
                </div>
            </div>
        </AppLayout>
    );
}
