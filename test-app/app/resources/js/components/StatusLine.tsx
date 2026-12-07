import { usePage } from '@inertiajs/react';

import type { SharedProps } from '@/types';

export default function StatusLine() {
    const page = usePage<SharedProps>();
    const flashed = (page.flash as Record<string, unknown> | undefined)?.status;
    const status = typeof flashed === 'string' ? flashed : page.props.status;

    if (!status) return null;

    return <div className="text-center text-sm font-medium text-green-600">{status}</div>;
}
