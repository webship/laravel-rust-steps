import { Form } from '@inertiajs/react';

import Button from '@/components/Button';
import Field from '@/components/Field';
import SettingsLayout from '@/layouts/SettingsLayout';

export default function Security() {
    return (
        <SettingsLayout title="Security settings">
            <h2 className="sr-only">Security settings</h2>
            <div className="grid gap-6">
                <div>
                    <h3 className="text-lg font-medium">Update password</h3>
                    <p className="text-sm text-neutral-500">
                        Ensure your account is using a long, random password to stay secure
                    </p>
                </div>
                <Form
                    action="/settings/password"
                    method="put"
                    options={{ preserveScroll: true }}
                    resetOnSuccess
                    resetOnError={['current_password', 'password', 'password_confirmation']}
                    className="grid gap-6"
                >
                    {({ errors, processing }) => (
                        <>
                            <Field
                                name="current_password"
                                label="Current password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Current password"
                                error={errors.current_password}
                            />
                            <Field
                                name="password"
                                label="New password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="New password"
                                error={errors.password}
                            />
                            <Field
                                name="password_confirmation"
                                label="Confirm password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Confirm password"
                                error={errors.password_confirmation}
                            />
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-fit"
                                data-test="update-password-button"
                            >
                                Save
                            </Button>
                        </>
                    )}
                </Form>
            </div>
        </SettingsLayout>
    );
}
