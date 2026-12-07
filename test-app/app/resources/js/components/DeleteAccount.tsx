import { Form } from '@inertiajs/react';
import { useRef } from 'react';

import Button from '@/components/Button';
import Field from '@/components/Field';

export default function DeleteAccount() {
    const dialog = useRef<HTMLDialogElement>(null);

    return (
        <div className="grid gap-4">
            <div>
                <h2 className="text-lg font-medium">Delete account</h2>
                <p className="text-sm text-neutral-500">Delete your account and all of its resources</p>
            </div>
            <div className="grid gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
                <p>
                    <strong>Warning</strong> Please proceed with caution, this cannot be undone.
                </p>
                <Button
                    type="button"
                    className="w-fit bg-red-600 hover:bg-red-500 dark:bg-red-600 dark:text-white"
                    data-test="delete-user-button"
                    onClick={() => dialog.current?.showModal()}
                >
                    Delete account
                </Button>
            </div>
            <dialog
                ref={dialog}
                aria-labelledby="delete-account-title"
                className="m-auto w-full max-w-md rounded-lg p-6 backdrop:bg-black/50 dark:bg-neutral-900 dark:text-neutral-100"
            >
                <Form action="/settings/profile" method="delete" resetOnError={['password']} className="grid gap-4">
                    {({ errors, processing, clearErrors, reset }) => (
                        <>
                            <h2 id="delete-account-title" className="text-lg font-medium">
                                Are you sure you want to delete your account?
                            </h2>
                            <p className="text-sm text-neutral-500">
                                Once your account is deleted, all of its resources and data will also be permanently
                                deleted. Please enter your password to confirm you would like to permanently delete your
                                account.
                            </p>
                            <Field
                                name="password"
                                id="delete-password"
                                label="Password"
                                type="password"
                                autoComplete="current-password"
                                placeholder="Password"
                                error={errors.password}
                            />
                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    className="bg-neutral-200 text-neutral-900 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-white"
                                    onClick={() => {
                                        clearErrors();
                                        reset();
                                        dialog.current?.close();
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="bg-red-600 hover:bg-red-500 dark:bg-red-600 dark:text-white"
                                    data-test="confirm-delete-user-button"
                                >
                                    Delete account
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </dialog>
        </div>
    );
}
