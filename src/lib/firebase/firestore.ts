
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
export interface OrderToSave extends Omit<StoredOrderData, 'createdAt' | 'items'> {
  items: Array<Omit<OrderItem, 'imageHint'> & { imageHint?: string }>; // Ensure imageHint is optional here too for consistency
}


export interface UserProfile {
  email?: string; // Added email field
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
      // Explicitly cast to ensure type safety, especially with Timestamp.
      const data = orderSnap.data() as DocumentData;
      return { 
        id: orderSnap.id,
        userId: data.userId,
        userEmail: data.userEmail,
        items: data.items as OrderItem[],
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt as Timestamp, // Ensure createdAt is cast to Timestamp
      } as StoredOrderWithId;
    } else {
      console.log('No such order!');
      return null;
    }
  } catch (error) {
    console.error('Error fetching order:', error);
    throw error; // Re-throw other errors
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
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as DocumentData;
      orders.push({ 
        id: docSnap.id,
        userId: data.userId,
        userEmail: data.userEmail,
        items: data.items as OrderItem[],
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt as Timestamp,
       } as StoredOrderWithId);
    });
    return orders;
  } catch (error) {
    console.error('Error fetching recent orders for user:', error);
    throw error; // Re-throw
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
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as DocumentData;
      orders.push({ 
        id: docSnap.id,
        userId: data.userId,
        userEmail: data.userEmail,
        items: data.items as OrderItem[],
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt as Timestamp,
       } as StoredOrderWithId);
    });
    return orders;
  } catch (error) {
    console.error('Error fetching all orders for user:', error);
    throw error; // Re-throw
  }
};

// Function to save or update a user's profile
export const saveUserProfile = async (db: Firestore, userId: string, profileData: Partial<UserProfile>): Promise<void> => {
  try {
    const userProfileRef = doc(db, 'users', userId);
    // Using Partial<UserProfile> as profileData might not contain all fields every time.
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
    // If document does not exist, it's not an error in this context, just no profile yet.
    return null; 
  } catch (error: any) {
    // Log the error for debugging purposes
    console.error(`Error fetching user profile for ${userId} from Firestore: `, error);
    
    // Construct a user-friendly error message and re-throw
    let message = "Failed to load profile information.";
    if ((error as any).code === 'permission-denied') {
      message = `Permission denied fetching user profile. Ensure Firestore rules allow reads for the current user on the 'users/${userId}' document. (Code: ${(error as any).code})`;
    } else if ((error as any).message) {
      message = `Failed to load profile information: ${(error as any).message} (Code: ${(error as any).code || 'N/A'})`;
    }
    // Re-throw the error so the calling component (ProfilePage) can catch it and update the UI.
    throw new Error(message);
  }
};
