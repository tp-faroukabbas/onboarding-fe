import { useState } from 'react';
import styled from 'styled-components';
import { createUser } from '../api/users';
import type { User } from '../types/users';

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

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 320px;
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

const Message = styled.p<{ $error?: boolean }>`
  margin: 0;
  font-size: 0.875rem;
  color: ${(p) => (p.$error ? '#c62828' : '#2e7d32')};
`;

interface AddAuthorFormProps {
  onAuthorAdded: (user: User) => void;
}

export function AddAuthorForm({ onAuthorAdded }: AddAuthorFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (!name.trim() || !email.trim()) {
      setMessage({ text: 'Name and email are required', error: true });
      return;
    }
    setLoading(true);
    try {
      const user = await createUser({ name: name.trim(), email: email.trim() });
      onAuthorAdded(user);
      setName('');
      setEmail('');
      setMessage({ text: `Author "${user.name}" added.` });
    } catch (err) {
      setMessage({
        text: err instanceof Error ? err.message : 'Failed to add author',
        error: true,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section>
      <Title>Add author</Title>
      <Form onSubmit={handleSubmit}>
        <Input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={loading}
          aria-label="Author name"
        />
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading}
          aria-label="Author email"
        />
        <Button type="submit" disabled={loading}>
          {loading ? 'Adding…' : 'Add author'}
        </Button>
        {message && (
          <Message $error={message.error}>{message.text}</Message>
        )}
      </Form>
    </Section>
  );
}
