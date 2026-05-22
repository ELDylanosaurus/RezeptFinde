import type { Recipe, RecipeDetail } from '../types';

export const SAMPLE_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Caprese-Salat',
    description: 'Frischer italienischer Klassiker mit Tomaten und Mozzarella',
    time: '10 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=400&h=300&fit=crop',
  },
  {
    id: '2',
    title: 'Tomaten-Pasta',
    description: 'Schnelle Pasta mit frischer Tomatensauce',
    time: '20 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400&h=300&fit=crop',
  },
  {
    id: '3',
    title: 'Bruschetta',
    description: 'Geröstetes Brot mit Tomaten-Basilikum-Topping',
    time: '15 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400&h=300&fit=crop',
  },
];

export const RECIPE_DETAILS: Record<string, RecipeDetail> = {
  '1': {
    title: 'Caprese-Salat',
    time: '10 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=800&h=500&fit=crop',
    ingredients: [
      '3 große Tomaten',
      '250g Mozzarella',
      'Frisches Basilikum',
      'Olivenöl',
      'Balsamico',
      'Salz und Pfeffer',
    ],
    steps: [
      'Tomaten in Scheiben schneiden',
      'Mozzarella in Scheiben schneiden',
      'Abwechselnd Tomaten und Mozzarella auf einem Teller arrangieren',
      'Basilikumblätter dazwischen legen',
      'Mit Olivenöl und Balsamico beträufeln',
      'Mit Salz und Pfeffer würzen',
    ],
  },
  '2': {
    title: 'Tomaten-Pasta',
    time: '20 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&h=500&fit=crop',
    ingredients: [
      '400g Pasta',
      '500g Tomaten',
      '2 Knoblauchzehen',
      'Basilikum',
      'Olivenöl',
      'Salz und Pfeffer',
      'Parmesan',
    ],
    steps: [
      'Pasta nach Packungsanleitung kochen',
      'Tomaten würfeln, Knoblauch hacken',
      'Olivenöl in der Pfanne erhitzen',
      'Knoblauch kurz anbraten',
      'Tomaten hinzufügen und 10 Minuten köcheln lassen',
      'Pasta untermischen, mit Basilikum und Parmesan servieren',
    ],
  },
  '3': {
    title: 'Bruschetta',
    time: '15 Min',
    difficulty: 'Einfach',
    image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&h=500&fit=crop',
    ingredients: [
      'Baguette',
      '4 Tomaten',
      'Frisches Basilikum',
      '2 Knoblauchzehen',
      'Olivenöl',
      'Salz und Pfeffer',
    ],
    steps: [
      'Baguette in Scheiben schneiden',
      'Im Ofen oder Toaster rösten',
      'Tomaten klein würfeln',
      'Basilikum hacken, Knoblauch pressen',
      'Tomaten, Basilikum, Knoblauch und Olivenöl vermischen',
      'Mischung auf geröstetes Brot geben und servieren',
    ],
  },
};
