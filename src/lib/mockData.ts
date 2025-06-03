
export interface Product {
  id: string;
  name: string;
  price: number;
  imageUrl: string;
  imageHint: string;
  type: 'beans' | 'grounds' | 'pods';
  roastLevel: 'light' | 'medium' | 'dark';
  description: string;
  popularity: number; // e.g., number of sales or views
}

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Morning Bliss Light Roast',
    price: 15.99,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'coffee beans',
    type: 'beans',
    roastLevel: 'light',
    description: 'A bright and zesty light roast with floral notes and a clean finish. Perfect for starting your day.',
    popularity: 150,
  },
  {
    id: '2',
    name: 'Velvet Smooth Medium Roast',
    price: 14.50,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'coffee grounds',
    type: 'grounds',
    roastLevel: 'medium',
    description: 'Balanced and smooth with notes of chocolate and caramel. An all-around crowd-pleaser.',
    popularity: 250,
  },
  {
    id: '3',
    name: 'Midnight Bold Dark Roast',
    price: 16.75,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'dark coffee',
    type: 'beans',
    roastLevel: 'dark',
    description: 'Rich and intense with a smoky flavor and a full body. For those who love a strong cup.',
    popularity: 180,
  },
  {
    id: '4',
    name: 'EasyGo Coffee Pods',
    price: 12.99,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'coffee pods',
    type: 'pods',
    roastLevel: 'medium',
    description: 'Convenient and quick medium roast coffee pods, delivering a consistent flavor every time.',
    popularity: 300,
  },
  {
    id: '5',
    name: 'Artisan Guatemala Single Origin',
    price: 18.25,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'coffee bag',
    type: 'beans',
    roastLevel: 'medium',
    description: 'Single origin beans from Guatemala with notes of citrus, nuts, and a hint of spice.',
    popularity: 120,
  },
  {
    id: '6',
    name: 'Decaf Delight Medium Roast',
    price: 15.00,
    imageUrl: 'https://placehold.co/400x400.png',
    imageHint: 'decaf coffee',
    type: 'grounds',
    roastLevel: 'medium',
    description: 'All the flavor, none of the caffeine. A smooth and satisfying decaf option.',
    popularity: 90,
  },
];

export const roastLevels: Product['roastLevel'][] = ['light', 'medium', 'dark'];
export const coffeeTypes: Product['type'][] = ['beans', 'grounds', 'pods'];
