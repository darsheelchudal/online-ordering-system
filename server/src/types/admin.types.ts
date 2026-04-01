export interface Admin {
    admin_id: number;
    name: string;
    email: string;
    password: string;
    role?: string;
    created_at: string;
    updated_at: string;
}

export interface CreateAdminDTO {
    name: string;
    email: string;
    password: string;
}

export interface LoginAdminDTO {
    email: string;
    password: string;
}