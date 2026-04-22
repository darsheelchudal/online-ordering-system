export interface Category {
    category_id: number;
    name: string;
    description?: string;
    created_at: Date;
    updated_at: Date;
    image_url: string;
}

// Data Transfer Object.
export interface CreateCategoryDTO {
    name: string;
    description?: string;
    image_url: string;
}

export interface UpdateCategoryDTO {
    name?: string;
    description?: string;
    image_url?: string;
}
