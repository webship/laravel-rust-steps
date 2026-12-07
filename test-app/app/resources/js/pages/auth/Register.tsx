import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import AuthLayout from '@/layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout
            head="Register"
            title="Create an account"
            description="Enter your details below to create your account"
        >
            <Form
                action="/register"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="grid gap-6"
            >
                {({ errors, processing }) => (
                    <>
                        <Field
                            name="name"
                            label="Name"
                            required
                            autoFocus
                            autoComplete="name"
                            placeholder="Full name"
                            error={errors.name}
                        />
                        <Field
                            name="email"
                            label="Email address"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="email@example.com"
                            error={errors.email}
                        />
                        <Field
                            name="password"
                            label="Password"
                            type="password"
                            required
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
                        <Button type="submit" disabled={processing} data-test="register-user-button">
                            Create account
                        </Button>
                    </>
                )}
            </Form>
            <p className="text-center text-sm text-neutral-500">
                Already have an account?{' '}
                <Link href="/login" className="underline">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    );
}
