
import { type Firestore, collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, type FieldValue } from 'firebase/firestore';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  imageHint?: string; // Added imageHint
}

// Interface for data as it's stored/read from Firestore
export interface StoredOrderData {
  userId: string;
  userEmail: string | null;
  items: OrderItem[];
  totalAmount: number;
  status: 'completed' | 'pending' | 'failed';
  createdAt: Timestamp; // Firestore Timestamp object on read
}

// Interface for data to be saved (createdAt will be handled by serverTimestamp)
export interface OrderToSave extends Omit<StoredOrderData, 'createdAt'> {}


export const saveOrder = async (db: Firestore, orderDataToSave: OrderToSave): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderDataToSave,
      createdAt: serverTimestamp(), 
    });
    return docRef.id;
  } catch (error: any) {
    console.error('Error saving order to Firestore: ', error);
    let detailedMessage = 'Could not save order.';
    if (error.message) {
      detailedMessage += ` Details: ${error.message}`;
    }
    if (error.code) { 
      detailedMessage += ` (Code: ${error.code})`;
    }
    throw new Error(detailedMessage);
  }
};

// Function to fetch a single order by its ID
export const getOrderById = async (db: Firestore, orderId: string): Promise<(StoredOrderData & { id: string }) | null> => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    const orderSnap = await getDoc(orderRef);

    if (orderSnap.exists()) {
      return { id: orderSnap.id, ...orderSnap.data() as StoredOrderData };
    } else {
      console.log('No such order!');
      return null;
    }
  } catch (error) {
    console.error('Error fetching order:', error);
    // Re-throwing the error or you can customize how you want to handle it
    throw error; 
  }
};
