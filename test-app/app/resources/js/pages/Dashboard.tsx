import AppLayout from '@/layouts/AppLayout';

export default function Dashboard() {
    return (
        <AppLayout title="Dashboard">
            <div className="grid gap-4 md:grid-cols-3">
                {[1, 2, 3].map((panel) => (
                    <div
                        key={panel}
                        className="aspect-video rounded-xl border border-neutral-200 dark:border-neutral-800"
                    />
                ))}
            </div>
        </AppLayout>
    );
}
