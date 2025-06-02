
import { type Firestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import type { CartItem } from '@/context/CartContext';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string; // Optional, if you want to store it
}

export interface OrderData {
  userId: string;
  userEmail: string | null;
  items: OrderItem[];
  totalAmount: number;
  status: 'completed' | 'pending' | 'failed'; // Add more statuses as needed
  createdAt: any; // Will be Firestore ServerTimestamp
  // You can add more fields like shippingAddress, billingAddress, etc. later
}

export const saveOrder = async (db: Firestore, orderData: OrderData): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      createdAt: serverTimestamp(), // Use Firestore server timestamp
    });
    return docRef.id; // Return the ID of the newly created order document
  } catch (error) {
    console.error('Error saving order to Firestore: ', error);
    throw new Error('Could not save order.');
  }
};
