import { useState } from 'react';
import styled from 'styled-components';
import { EditRecipeForm } from './EditRecipeForm';
import type { User } from '../types/users';
import type { Recipe } from '../types/recipes';

const Section = styled.section`
  margin-bottom: 2rem;
  padding: 1.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  background: #fafafa;
`;

const Title = styled.h2`
  margin: 0 0 1rem;
  font-size: 1.25rem;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const Card = styled.li`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1rem;
  background: white;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
`;

const CardContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const RecipeName = styled.strong`
  display: block;
  font-size: 1rem;
  margin-bottom: 0.25rem;
`;

const Meta = styled.span`
  font-size: 0.875rem;
  color: #616161;
`;

const IngredientsPreview = styled.p`
  margin: 0.25rem 0 0;
  font-size: 0.875rem;
  color: #757575;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Button = styled.button`
  padding: 0.4rem 0.75rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 0.875rem;
  cursor: pointer;
  flex-shrink: 0;

  &:hover {
    background: #1565c0;
  }
`;

const Empty = styled.p`
  margin: 0;
  color: #757575;
  font-size: 0.9375rem;
`;

const Error = styled.p`
  margin: 0;
  color: #c62828;
  font-size: 0.875rem;
`;

interface RecipeListProps {
  recipes: Recipe[];
  authors: User[];
  onRecipeUpdated: (recipe: Recipe) => void;
  loadError?: string | null;
}

export function RecipeList({
  recipes,
  authors,
  onRecipeUpdated,
  loadError,
}: RecipeListProps) {
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  function handleSave(updated: Recipe) {
    onRecipeUpdated(updated);
    setEditingRecipe(null);
  }

  function getAuthorName(authorId: string): string {
    const author = authors.find((u) => u.id === authorId);
    return author ? author.name : `Author ID#${authorId}`;
  }

  if (loadError) {
    return (
      <Section>
        <Title>Recipes</Title>
        <Error>{loadError}</Error>
      </Section>
    );
  }

  return (
    <Section>
      <Title>Recipes</Title>
      {recipes.length === 0 ? (
        <Empty>No recipes yet. Add one above.</Empty>
      ) : (
        <List>
          {recipes.map((recipe) => (
            <Card key={recipe.id}>
              <CardContent>
                <RecipeName>{recipe.name}</RecipeName>
                <Meta>By {getAuthorName(recipe.author_id)}</Meta>
                { recipe.ingredients && recipe.ingredients.length > 0 && (
                  <IngredientsPreview>
                    {recipe.ingredients.map((ingredient) => ingredient.name).join(', ')}
                  </IngredientsPreview>
                )}
              </CardContent>
              <Button
                type="button"
                onClick={() => setEditingRecipe(recipe)}
                aria-label={`Edit ${recipe.name}`}
              >
                Edit
              </Button>
            </Card>
          ))}
        </List>
      )}
      {editingRecipe && (
        <EditRecipeForm
          recipe={editingRecipe}
          authors={authors}
          onSave={handleSave}
          onCancel={() => setEditingRecipe(null)}
        />
      )}
    </Section>
  );
}
