export interface Recipe {
  id: string;
  title: string;
  time: string;
  difficulty: string;
  image: string;
  description: string;
}

export interface RecipeDetail {
  title: string;
  time: string;
  difficulty: string;
  image: string;
  ingredients: string[];
  steps: string[];
}

export interface RecipeResult {
  id: string;
  title: string;
  description: string;
  time: string;
  difficulty: string;
  emoji: string;
  ingredients: string[];
  steps: string[];
}

export interface User {
  name: string;
  email: string;
}
