import { useState, useEffect } from 'react';
import styled from 'styled-components';
import { updateRecipe } from '../api/recipes';
import type { User } from '../types/users';
import type { Recipe } from '../types/recipes';

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const Modal = styled.div`
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  max-width: 480px;
  width: 90%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
`;

const Title = styled.h3`
  margin: 0 0 1rem;
  font-size: 1.25rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const Input = styled.input`
  padding: 0.5rem 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;

  &:focus {
    outline: none;
    border-color: #1976d2;
    box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
  }
`;

const Select = styled.select`
  padding: 0.5rem 0.75rem;
  border: 1px solid #ccc;
  border-radius: 4px;
  font-size: 1rem;
  background: white;

  &:focus {
    outline: none;
    border-color: #1976d2;
  }
`;

const IngredientRow = styled.div`
  display: flex;
  gap: 0.5rem;
  align-items: center;
`;

const Button = styled.button`
  padding: 0.5rem 1rem;
  background: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  align-self: flex-start;

  &:hover:not(:disabled) {
    background: #1565c0;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ButtonSecondary = styled(Button)`
  background: #757575;

  &:hover:not(:disabled) {
    background: #616161;
  }
`;

const ButtonSmall = styled.button`
  padding: 0.25rem 0.5rem;
  background: transparent;
  color: #c62828;
  border: 1px solid #c62828;
  border-radius: 4px;
  font-size: 0.875rem;
  cursor: pointer;

  &:hover {
    background: rgba(198, 40, 40, 0.08);
  }
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 0.5rem;
  margin-top: 0.5rem;
`;

const Message = styled.p<{ $error?: boolean }>`
  margin: 0;
  font-size: 0.875rem;
  color: ${(p) => (p.$error ? '#c62828' : '#2e7d32')};
`;

const Label = styled.label`
  font-size: 0.875rem;
  font-weight: 500;
  color: #424242;
`;

interface EditRecipeFormProps {
  recipe: Recipe;
  authors: User[];
  onSave: (recipe: Recipe) => void;
  onCancel: () => void;
}

export function EditRecipeForm({
  recipe,
  authors,
  onSave,
  onCancel,
}: EditRecipeFormProps) {
  const [name, setName] = useState(recipe.name);
  const [authorId, setAuthorId] = useState<string>(String(recipe.author_id));
  const [ingredients, setIngredients] = useState<string[]>(
    recipe.ingredients && recipe.ingredients.length > 0 ? [...recipe.ingredients.map((ingredient) => ingredient.name)] : ['']
  );
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  useEffect(() => {
    setName(recipe.name);
    setAuthorId(String(recipe.author_id));
    setIngredients(
      recipe.ingredients && recipe.ingredients.length > 0 ? [...recipe.ingredients.map((ingredient) => ingredient.name)] : ['']
    );
  }, [recipe]);

  function addIngredient() {
    setIngredients((prev) => [...prev, '']);
  }

  function removeIngredient(index: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  }

  function setIngredient(index: number, value: string) {
    setIngredients((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const authorIdNum = authorId === '' ? null : Number(authorId);
    if (!name.trim()) {
      setMessage({ text: 'Recipe name is required', error: true });
      return;
    }
    if (authorIdNum == null || authorIdNum <= 0) {
      setMessage({ text: 'Please select an author', error: true });
      return;
    }
    const ingredientList = ingredients.map((s) => s.trim()).filter(Boolean);
    setLoading(true);
    try {
      const updated = await updateRecipe(recipe.id, {
        name: name.trim(),
        author_id: authorIdNum,
        ingredient_names: ingredientList,
      });
      onSave(updated);
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Failed to update recipe',
        error: true,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Overlay onClick={onCancel}>
      <Modal onClick={(e) => e.stopPropagation()}>
        <Title>Edit recipe</Title>
        <Form onSubmit={handleSubmit}>
          <Label htmlFor="edit-recipe-name">Recipe name</Label>
          <Input
            id="edit-recipe-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />
          <Label htmlFor="edit-recipe-author">Author</Label>
          <Select
            id="edit-recipe-author"
            value={authorId}
            onChange={(e) => setAuthorId(e.target.value)}
            disabled={loading}
          >
            <option value="">Select author</option>
            {authors.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.email})
              </option>
            ))}
          </Select>
          <Label>Ingredients</Label>
          {ingredients.map((ing, index) => (
            <IngredientRow key={index}>
              <Input
                type="text"
                placeholder="Ingredient"
                value={ing}
                onChange={(e) => setIngredient(index, e.target.value)}
                disabled={loading}
                aria-label={`Ingredient ${index + 1}`}
              />
              <ButtonSmall
                type="button"
                onClick={() => removeIngredient(index)}
                disabled={loading || ingredients.length <= 1}
                aria-label={`Remove ingredient ${index + 1}`}
              >
                Remove
              </ButtonSmall>
            </IngredientRow>
          ))}
          <ButtonSecondary type="button" onClick={addIngredient} disabled={loading}>
            Add ingredient
          </ButtonSecondary>
          {message && (
            <Message $error={message.error}>{message.text}</Message>
          )}
          <ButtonRow>
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Save'}
            </Button>
            <ButtonSecondary type="button" onClick={onCancel} disabled={loading}>
              Cancel
            </ButtonSecondary>
          </ButtonRow>
        </Form>
      </Modal>
    </Overlay>
  );
}
