
import { type Firestore, collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, orderBy, limit, getDocs, type FieldValue } from 'firebase/firestore';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  imageHint?: string;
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
export type StoredOrderWithId = StoredOrderData & { id: string };


// Interface for data to be saved (createdAt will be handled by serverTimestamp)
export interface OrderToSave extends Omit<StoredOrderData, 'createdAt'> {}


export const saveOrder = async (db: Firestore, orderDataToSave: OrderToSave): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderDataToSave,
      createdAt: serverTimestamp() as FieldValue, // Ensure FieldValue for serverTimestamp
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
export const getOrderById = async (db: Firestore, orderId: string): Promise<StoredOrderWithId | null> => {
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
    throw error;
  }
};

// Function to fetch recent orders for a user
export const getRecentOrdersByUser = async (db: Firestore, userId: string, limitCount: number = 2): Promise<StoredOrderWithId[]> => {
  try {
    const ordersRef = collection(db, 'orders');
    const q = query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(limitCount)
    );

    const querySnapshot = await getDocs(q);
    const orders: StoredOrderWithId[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() as StoredOrderData });
    });
    return orders;
  } catch (error) {
    console.error('Error fetching recent orders for user:', error);
    throw error; // Re-throw to be handled by the caller
  }
};

// Function to fetch all orders for a user
export const getAllOrdersByUser = async (db: Firestore, userId: string): Promise<StoredOrderWithId[]> => {
  try {
    const ordersRef = collection(db, 'orders');
    const q = query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const querySnapshot = await getDocs(q);
    const orders: StoredOrderWithId[] = [];
    querySnapshot.forEach((doc) => {
      orders.push({ id: doc.id, ...doc.data() as StoredOrderData });
    });
    return orders;
  } catch (error) {
    console.error('Error fetching all orders for user:', error);
    throw error; // Re-throw to be handled by the caller
  }
};

