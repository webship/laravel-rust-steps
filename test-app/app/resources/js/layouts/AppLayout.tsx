import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';

import Toasts from '@/components/Toasts';
import type { SharedProps } from '@/types';

function initials(name: string) {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]!.toUpperCase())
        .join('');
}

function UserMenu() {
    const user = usePage<SharedProps>().props.auth.user!;
    const [open, setOpen] = useState(false);
    const box = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const close = (event: Event) => {
            if (
                event instanceof KeyboardEvent ? event.key === 'Escape' : !box.current?.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('keydown', close);
        document.addEventListener('mousedown', close);
        return () => {
            document.removeEventListener('keydown', close);
            document.removeEventListener('mousedown', close);
        };
    }, [open]);

    return (
        <div ref={box} className="relative">
            <button
                type="button"
                data-test="sidebar-menu-button"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="flex w-full items-center gap-2 rounded-md p-2 text-left text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
                <span className="flex size-8 items-center justify-center rounded-full bg-neutral-200 text-xs dark:bg-neutral-700">
                    {initials(user.name)}
                </span>
                <span className="truncate">{user.name}</span>
            </button>
            {open && (
                <div
                    role="menu"
                    className="absolute bottom-full left-0 mb-2 grid w-56 gap-1 rounded-md border border-neutral-200 bg-white p-1 text-sm shadow dark:border-neutral-700 dark:bg-neutral-900"
                >
                    <div className="px-2 py-1.5">
                        <p className="font-medium">{user.name}</p>
                        <p className="text-neutral-500">{user.email}</p>
                    </div>
                    <Link
                        role="menuitem"
                        href="/settings/profile"
                        className="rounded px-2 py-1.5 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                        Settings
                    </Link>
                    <Link
                        role="menuitem"
                        href="/logout"
                        method="post"
                        as="button"
                        data-test="logout-button"
                        className="rounded px-2 py-1.5 text-left hover:bg-neutral-100 dark:hover:bg-neutral-800"
                    >
                        Log out
                    </Link>
                </div>
            )}
        </div>
    );
}

export default function AppLayout({ title, children }: { title: string; children: ReactNode }) {
    const { url } = usePage();
    const current = (href: string) => (url === href || url.startsWith(href + '?') ? 'page' : undefined);

    return (
        <div className="flex min-h-svh bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
            <Head title={title} />
            <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-neutral-200 p-3 dark:border-neutral-800">
                <div className="grid gap-4">
                    <Link href="/dashboard" className="px-2 font-semibold">
                        {usePage<SharedProps>().props.name}
                    </Link>
                    <nav aria-label="Platform" className="grid gap-1 text-sm">
                        <p className="px-2 text-xs text-neutral-500">Platform</p>
                        <Link
                            href="/dashboard"
                            aria-current={current('/dashboard')}
                            className="rounded-md px-2 py-1.5 hover:bg-neutral-100 aria-[current=page]:bg-neutral-100 dark:hover:bg-neutral-800 dark:aria-[current=page]:bg-neutral-800"
                        >
                            Dashboard
                        </Link>
                    </nav>
                </div>
                <UserMenu />
            </aside>
            <main className="flex-1 p-6">{children}</main>
            <Toasts />
        </div>
    );
}
