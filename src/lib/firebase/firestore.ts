
import { type Firestore, collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, orderBy, limit, getDocs, type FieldValue, setDoc, type DocumentData } from 'firebase/firestore';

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

export interface UserProfile {
  phoneNumber?: string;
  address?: string; // A simple string for address for now
  // You can add other fields like displayName, photoURL if needed
}


export const saveOrder = async (db: Firestore, orderDataToSave: OrderToSave): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderDataToSave,
      createdAt: serverTimestamp() as FieldValue,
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
    throw error;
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
    throw error;
  }
};

// Function to save or update a user's profile
export const saveUserProfile = async (db: Firestore, userId: string, profileData: UserProfile): Promise<void> => {
  try {
    const userProfileRef = doc(db, 'users', userId);
    await setDoc(userProfileRef, profileData, { merge: true });
  } catch (error: any) {
    console.error('Error saving user profile to Firestore: ', error);
    throw new Error(`Could not save user profile. Details: ${error.message} (Code: ${error.code})`);
  }
};

// Function to fetch a user's profile
export const getUserProfile = async (db: Firestore, userId: string): Promise<UserProfile | null> => {
  try {
    const userProfileRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userProfileRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null; // No profile found means it might be a new user or profile not yet created
  } catch (error: any) {
    console.error('Error fetching user profile from Firestore: ', error);
    // Don't throw an error if profile is not found, just return null. Throw for other errors.
    if (error.code === 'permission-denied') {
        throw new Error(`Permission denied fetching user profile. Details: ${error.message} (Code: ${error.code})`);
    }
    // For other types of errors, you might still want to throw or log differently
    console.error(`Unexpected error fetching profile: ${error.message} (Code: ${error.code})`);
    return null; // Or re-throw based on how you want to handle unexpected errors
  }
};
