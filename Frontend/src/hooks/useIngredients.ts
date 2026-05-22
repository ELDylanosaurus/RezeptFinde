import { useState, useCallback, type FormEvent } from 'react';

export function useIngredients() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [input, setInput] = useState('');

  const add = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed) return;
      setIngredients((prev) => [...prev, trimmed]);
      setInput('');
    },
    [input]
  );

  const remove = useCallback((index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return { ingredients, input, setInput, add, remove };
}
