import { Form, Link } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import AuthLayout from '@/layouts/AuthLayout';

export default function Login() {
    return (
        <AuthLayout
            head="Log in"
            title="Log in to your account"
            description="Enter your email and password below to log in"
        >
            <Form
                action="/login"
                method="post"
                resetOnSuccess={['password']}
                resetOnError={['password']}
                className="grid gap-6"
            >
                {({ errors, processing }) => (
                    <>
                        <Field
                            name="email"
                            label="Email address"
                            type="email"
                            required
                            autoFocus
                            autoComplete="email"
                            placeholder="email@example.com"
                            error={errors.email}
                        />
                        <div className="grid gap-2">
                            <Field
                                name="password"
                                label="Password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="Password"
                                error={errors.password}
                            />
                            <Link href="/forgot-password" className="text-sm underline">
                                Forgot your password?
                            </Link>
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" id="remember" name="remember" value="1" />
                            Remember me
                        </label>
                        <Button type="submit" disabled={processing} data-test="login-button">
                            Log in
                        </Button>
                    </>
                )}
            </Form>
            <p className="text-center text-sm text-neutral-500">
                Don't have an account?{' '}
                <Link href="/register" className="underline">
                    Sign up
                </Link>
            </p>
        </AuthLayout>
    );
}
