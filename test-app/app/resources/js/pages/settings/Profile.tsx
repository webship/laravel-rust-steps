import { Form, Link, usePage } from '@inertiajs/react';

import Button from '@/components/Button';
import DeleteAccount from '@/components/DeleteAccount';
import Field from '@/components/Field';
import SettingsLayout from '@/layouts/SettingsLayout';
import type { SharedProps } from '@/types';

export default function Profile({ mustVerifyEmail }: { mustVerifyEmail: boolean }) {
    const user = usePage<SharedProps>().props.auth.user!;

    return (
        <SettingsLayout title="Profile settings">
            <h2 className="sr-only">Profile settings</h2>
            <div className="grid gap-6">
                <div>
                    <h3 className="text-lg font-medium">Profile</h3>
                    <p className="text-sm text-neutral-500">Update your name and email address</p>
                </div>
                <Form
                    action="/settings/profile"
                    method="patch"
                    options={{ preserveScroll: true }}
                    className="grid gap-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <Field
                                name="name"
                                label="Name"
                                required
                                autoComplete="name"
                                placeholder="Full name"
                                defaultValue={user.name}
                                error={errors.name}
                            />
                            <Field
                                name="email"
                                label="Email address"
                                type="email"
                                required
                                autoComplete="username"
                                placeholder="Email address"
                                defaultValue={user.email}
                                error={errors.email}
                            />
                            {mustVerifyEmail && (
                                <p className="text-sm text-neutral-500">
                                    Your email address is unverified.{' '}
                                    <Link
                                        href="/email/verification-notification"
                                        method="post"
                                        as="button"
                                        className="underline"
                                    >
                                        Click here to resend the verification email.
                                    </Link>
                                </p>
                            )}
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-fit"
                                data-test="update-profile-button"
                            >
                                Save
                            </Button>
                        </>
                    )}
                </Form>
            </div>
            {!mustVerifyEmail && <DeleteAccount />}
        </SettingsLayout>
    );
}
