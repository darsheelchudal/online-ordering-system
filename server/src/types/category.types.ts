export interface Category {
  category_id: number;
  name: string;
  description?: string;
  created_at: Date;
  updated_at: Date;
}

// Data Transfer Object.
export interface CreateCategoryDTO {
  name: string;
  description?: string;
}

export interface UpdateCategoryDTO {
  name?: string;
  description?: string;
}
