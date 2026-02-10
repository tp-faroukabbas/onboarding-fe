import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { getRecipes } from '../api/recipes';
import { AddAuthorForm } from '../components/AddAuthorForm';
import { AddRecipeForm } from '../components/AddRecipeForm';
import { RecipeList } from '../components/RecipeList';
import type { User } from '../types/users';
import type { Recipe } from '../types/recipes';

const Page = styled.main`
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
`;

const PageTitle = styled.h1`
  margin: 0 0 2rem;
  font-size: 1.75rem;
  font-weight: 600;
`;

export function RecipeManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [recipesLoadError, setRecipesLoadError] = useState<string | null>(null);

  const loadRecipes = useCallback(async () => {
    setRecipesLoadError(null);
    try {
      const data = await getRecipes();
      setRecipes(data);
    } catch (err) {
      setRecipesLoadError(
        err instanceof Error ? err.message : 'Failed to load recipes'
      );
      setRecipes([]);
    }
  }, []);

  useEffect(() => {
    loadRecipes();
  }, [loadRecipes]);

  function handleAuthorAdded(user: User) {
    setUsers((prev) => [...prev, user]);
  }

  function handleRecipeAdded(recipe: Recipe) {
    setRecipes((prev) => [...prev, recipe]);
  }

  function handleRecipeUpdated(updated: Recipe) {
    setRecipes((prev) =>
      prev.map((r) => (r.id === updated.id ? updated : r))
    );
  }

  return (
    <Page>
      <PageTitle>Recipe manager</PageTitle>
      <AddAuthorForm onAuthorAdded={handleAuthorAdded} />
      <AddRecipeForm authors={users} onRecipeAdded={handleRecipeAdded} />
      <RecipeList
        recipes={recipes}
        authors={users}
        onRecipeUpdated={handleRecipeUpdated}
        loadError={recipesLoadError}
      />
    </Page>
  );
}
