import { Form } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import AuthLayout from '@/layouts/AuthLayout';

export default function ResetPassword({ token, email }: { token: string; email: string }) {
    return (
        <AuthLayout title="Reset password" description="Please enter your new password below">
            <Form
                action="/reset-password"
                method="post"
                transform={(data) => ({ ...data, token, email })}
                resetOnSuccess={['password', 'password_confirmation']}
                className="grid gap-6"
            >
                {({ errors, processing }) => (
                    <>
                        <Field
                            name="email"
                            label="Email"
                            type="email"
                            autoComplete="username"
                            value={email}
                            readOnly
                            error={errors.email}
                        />
                        <Field
                            name="password"
                            label="Password"
                            type="password"
                            required
                            autoFocus
                            autoComplete="new-password"
                            placeholder="Password"
                            error={errors.password}
                        />
                        <Field
                            name="password_confirmation"
                            label="Confirm password"
                            type="password"
                            required
                            autoComplete="new-password"
                            placeholder="Confirm password"
                            error={errors.password_confirmation}
                        />
                        <Button type="submit" disabled={processing} data-test="reset-password-button">
                            Reset password
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
