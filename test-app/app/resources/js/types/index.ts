export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
}

export interface Toast {
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
}

export interface SharedProps {
    name: string;
    status: string | null;
    auth: { user: User | null };
    [key: string]: unknown;
}
