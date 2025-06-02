
import { type Firestore, collection, addDoc, serverTimestamp, type FieldValue } from 'firebase/firestore';

// Note: CartItem is not directly used here, but OrderItem is derived from a similar structure.
// If OrderItem needs to be exactly CartItem, ensure types are aligned or import CartItem.
interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface OrderData {
  userId: string;
  userEmail: string | null;
  items: OrderItem[];
  totalAmount: number;
  status: 'completed' | 'pending' | 'failed';
  createdAt: FieldValue; // Firestore ServerTimestamp will be of this type
}

// Changed input type from OrderData to Omit<OrderData, 'createdAt'>
export const saveOrder = async (db: Firestore, orderDataInput: Omit<OrderData, 'createdAt'>): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderDataInput,
      createdAt: serverTimestamp(), // Use Firestore server timestamp
    });
    return docRef.id; // Return the ID of the newly created order document
  } catch (error: any) {
    console.error('Error saving order to Firestore: ', error);
    // Create a more detailed error message
    let detailedMessage = 'Could not save order.';
    if (error.message) {
      detailedMessage += ` Details: ${error.message}`;
    }
    if (error.code) { // Firebase errors often have a 'code' property
      detailedMessage += ` (Code: ${error.code})`;
    }
    throw new Error(detailedMessage);
  }
};
