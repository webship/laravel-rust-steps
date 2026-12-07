import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import AuthLayout from '@/layouts/AuthLayout';

export default function ForgotPassword() {
    return (
        <AuthLayout title="Forgot password" description="Enter your email to receive a password reset link">
            <Form action="/forgot-password" method="post" className="grid gap-6">
                {({ errors, processing }) => (
                    <>
                        <Field
                            name="email"
                            label="Email address"
                            type="email"
                            required
                            autoFocus
                            autoComplete="off"
                            placeholder="email@example.com"
                            error={errors.email}
                        />
                        <Button type="submit" disabled={processing} data-test="email-password-reset-link-button">
                            Email password reset link
                        </Button>
                    </>
                )}
            </Form>
            <p className="text-center text-sm text-neutral-500">
                Or, return to{' '}
                <Link href="/login" className="underline">
                    log in
                </Link>
            </p>
        </AuthLayout>
    );
}
