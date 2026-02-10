import { apiRequest } from './client';
import type { Recipe, RecipesResponse } from '../types/recipes';
import type { CreateRecipeInput, UpdateRecipeInput } from '../types/recipes';

export async function getRecipes(): Promise<Recipe[]> {
  return apiRequest<RecipesResponse>('/recipes').then(data => data.recipes);
}

export async function createRecipe(data: CreateRecipeInput): Promise<Recipe> {
  return apiRequest<Recipe>('/recipes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateRecipe(
  id: number,
  data: UpdateRecipeInput
): Promise<Recipe> {
  return apiRequest<Recipe>(`/recipes/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}
