import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import AuthLayout from '@/layouts/AuthLayout';

export default function VerifyEmail() {
    return (
        <AuthLayout
            title="Email verification"
            description="Please verify your email address by clicking on the link we just emailed to you."
        >
            <Form action="/email/verification-notification" method="post" className="grid gap-4 text-center">
                {({ processing }) => (
                    <>
                        <Button type="submit" disabled={processing}>
                            Resend verification email
                        </Button>
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            data-test="logout-button"
                            className="text-sm underline"
                        >
                            Log out
                        </Link>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
