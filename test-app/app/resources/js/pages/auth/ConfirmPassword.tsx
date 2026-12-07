import { Form } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import AuthLayout from '@/layouts/AuthLayout';

export default function ConfirmPassword() {
    return (
        <AuthLayout
            title="Confirm password"
            description="This is a secure area of the application. Please confirm your password before continuing."
        >
            <Form
                action="/user/confirm-password"
                method="post"
                resetOnSuccess={['password']}
                resetOnError={['password']}
                className="grid gap-6"
            >
                {({ errors, processing }) => (
                    <>
                        <Field
                            name="password"
                            label="Password"
                            type="password"
                            required
                            autoFocus
                            autoComplete="current-password"
                            placeholder="Password"
                            error={errors.password}
                        />
                        <Button type="submit" disabled={processing} data-test="confirm-password-button">
                            Confirm password
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
