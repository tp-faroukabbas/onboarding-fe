export interface RecipesResponse {
  recipes: Recipe[];
}

export interface RecipeIngredient {
  id: string;
  name: string;
}

export interface Recipe {
  id: number;
  name: string;
  author_id: string;
  ingredients: RecipeIngredient[];
}

export interface CreateRecipeInput {
  name: string;
  author_id: string;
  ingredients: string[];
}

export interface UpdateRecipeInput {
  name?: string;
  author_id?: string;
  ingredient_names?: string[];
}
