
import { type Firestore, collection, addDoc, serverTimestamp, doc, getDoc, Timestamp, query, where, orderBy, limit, getDocs, type FieldValue, setDoc, type DocumentData, updateDoc, deleteDoc } from 'firebase/firestore';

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
  isCompleted: boolean; // Tracks if the order fulfillment is complete
}
export type StoredOrderWithId = StoredOrderData & { id: string };


// Interface for data to be saved (createdAt will be handled by serverTimestamp)
export interface OrderToSave extends Omit<StoredOrderData, 'createdAt' | 'items'> {
  items: Array<Omit<OrderItem, 'imageHint'> & { imageHint?: string }>; // Ensure imageHint is optional here too for consistency
}


export interface UserProfile {
  email?: string;
  phoneNumber?: string;
  address?: string;
  isAdmin?: boolean;
  createdAt?: Timestamp; // Added for potential user listing sorting
  updatedAt?: Timestamp;
}

export type UserProfileWithId = UserProfile & { id: string };


// Product data structure for saving/updating to Firestore (without id, popularity defaults to 0)
export interface ProductDataForFirestore {
  name: string;
  price: number;
  imageUrl: string;
  imageHint: string;
  type: 'beans' | 'grounds' | 'pods';
  roastLevel: 'light' | 'medium' | 'dark';
  description: string;
  // popularity will be handled separately or during creation
  // createdAt/updatedAt will be handled by serverTimestamp or specific update logic
}

// Product data structure when retrieved from Firestore (includes id and other potential fields)
export interface ProductWithId extends ProductDataForFirestore {
  id: string;
  popularity: number;
  createdAt: Timestamp;
  updatedAt?: Timestamp; // Optional: if you track updates
}

export interface StoreSettings {
  storeName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  ourLocation?: string;
  openingHours?: string;
  googleMapEmbed?: string;
  updatedAt?: Timestamp;
}


export const saveOrder = async (db: Firestore, orderDataToSave: OrderToSave): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderDataToSave, // isCompleted will be part of orderDataToSave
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
      const data = orderSnap.data() as DocumentData;
      return {
        id: orderSnap.id,
        userId: data.userId,
        userEmail: data.userEmail,
        items: data.items as OrderItem[],
        totalAmount: data.totalAmount,
        status: data.status,
        createdAt: data.createdAt as Timestamp,
        isCompleted: data.isCompleted ?? false, // Default to false if not present
      } as StoredOrderWithId;
    } else {
      console.log('No such order!');
      return null;
    }
  } catch (error: any) {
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
        isCompleted: data.isCompleted ?? false, // Default to false if not present
       } as StoredOrderWithId);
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
        isCompleted: data.isCompleted ?? false, // Default to false if not present
       } as StoredOrderWithId);
    });
    return orders;
  } catch (error) {
    console.error('Error fetching all orders for user:', error);
    throw error;
  }
};

// Function to fetch all orders for admin view
export const getAllOrdersAdmin = async (db: Firestore): Promise<StoredOrderWithId[]> => {
  try {
    const ordersRef = collection(db, 'orders');
    const q = query(ordersRef, orderBy('createdAt', 'desc'));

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
        isCompleted: data.isCompleted ?? false, // Default to false if not present
      } as StoredOrderWithId);
    });
    return orders;
  } catch (error: any) {
    console.error('Error fetching all orders for admin:', error);
    throw new Error(`Could not fetch all orders. Details: ${(error as Error).message}`);
  }
};

// Function to mark an order as completed
export const markOrderAsCompleted = async (db: Firestore, orderId: string): Promise<void> => {
  try {
    const orderRef = doc(db, 'orders', orderId);
    await updateDoc(orderRef, {
      isCompleted: true,
      updatedAt: serverTimestamp() as FieldValue, // Optional: track when it was marked completed
    });
  } catch (error: any) {
    console.error('Error marking order as completed in Firestore: ', error);
    throw new Error(`Could not mark order ${orderId} as completed. Details: ${error.message}`);
  }
};


// Function to save or update a user's profile
export const saveUserProfile = async (db: Firestore, userId: string, profileData: Partial<UserProfile>): Promise<void> => {
  try {
    const userProfileRef = doc(db, 'users', userId);
    const dataToSave: Partial<UserProfile> & { email?: string; updatedAt?: FieldValue; createdAt?: FieldValue } = {
       ...profileData,
       updatedAt: serverTimestamp()
    };
    if (profileData.email) {
      dataToSave.email = profileData.email;
    }
    
    const docSnap = await getDoc(userProfileRef);
    if (!docSnap.exists()) {
        dataToSave.createdAt = serverTimestamp();
        if (typeof dataToSave.isAdmin === 'undefined') {
            dataToSave.isAdmin = false; 
        }
    }

    await setDoc(userProfileRef, dataToSave, { merge: true });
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
      const data = docSnap.data() as UserProfile;
      return {
        ...data,
        isAdmin: data.isAdmin ?? false 
      };
    }
    return null;
  } catch (error: any) {
    console.error(`Error fetching user profile for ${userId} from Firestore: `, error);
    throw error;
  }
};

// Function to fetch all users for admin view
export const getAllUsersAdmin = async (db: Firestore): Promise<UserProfileWithId[]> => {
  try {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('email', 'asc')); 
    const querySnapshot = await getDocs(q);
    const users: UserProfileWithId[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data() as UserProfile;
      users.push({
        id: docSnap.id,
        email: data.email,
        phoneNumber: data.phoneNumber,
        address: data.address,
        isAdmin: data.isAdmin ?? false, 
        createdAt: data.createdAt,
      });
    });
    return users;
  } catch (error: any) {
    console.error('Error fetching all users for admin:', error);
    throw new Error(`Could not fetch all users. Details: ${(error as Error).message}`);
  }
};

// Function to toggle a user's admin status
export const toggleUserAdminStatus = async (db: Firestore, userId: string, currentIsAdmin: boolean): Promise<void> => {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      isAdmin: !currentIsAdmin,
      updatedAt: serverTimestamp() as FieldValue,
    });
  } catch (error: any) {
    console.error('Error toggling admin status in Firestore: ', error);
    throw new Error(`Could not toggle admin status for user ${userId}. Details: ${error.message}`);
  }
};


// Function to add a new product
export const addProduct = async (db: Firestore, productData: ProductDataForFirestore): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'products'), {
      ...productData,
      popularity: 0, // Initialize popularity
      createdAt: serverTimestamp() as FieldValue,
      updatedAt: serverTimestamp() as FieldValue,
    });
    return docRef.id;
  } catch (error: any) {
    console.error('Error adding product to Firestore: ', error);
    throw new Error(`Could not add product. Details: ${error.message} (Code: ${error.code})`);
  }
};

// Function to fetch all products
export const getAllProducts = async (db: Firestore): Promise<ProductWithId[]> => {
  try {
    const productsRef = collection(db, 'products');
    const q = query(productsRef, orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const products: ProductWithId[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      products.push({
        id: docSnap.id,
        name: data.name,
        price: data.price,
        imageUrl: data.imageUrl,
        imageHint: data.imageHint,
        type: data.type,
        roastLevel: data.roastLevel,
        description: data.description,
        popularity: data.popularity || 0,
        createdAt: data.createdAt as Timestamp, 
        updatedAt: data.updatedAt as Timestamp, 
      });
    });
    return products;
  } catch (error: any) {
    console.error('Error fetching all products:', error);
    throw new Error(`Could not fetch products. Details: ${error.message} (Code: ${error.code})`);
  }
};

// Function to fetch a single product by its ID
export const getProductById = async (db: Firestore, productId: string): Promise<ProductWithId | null> => {
  try {
    const productRef = doc(db, 'products', productId);
    const productSnap = await getDoc(productRef);

    if (productSnap.exists()) {
      const data = productSnap.data() as DocumentData;
      return {
        id: productSnap.id,
        name: data.name,
        price: data.price,
        imageUrl: data.imageUrl,
        imageHint: data.imageHint,
        type: data.type,
        roastLevel: data.roastLevel,
        description: data.description,
        popularity: data.popularity || 0,
        createdAt: data.createdAt as Timestamp,
        updatedAt: data.updatedAt as Timestamp,
      } as ProductWithId;
    } else {
      console.log('No such product!');
      return null;
    }
  } catch (error: any) {
    console.error('Error fetching product by ID:', error);
    throw new Error(`Could not fetch product ${productId}. Details: ${error.message}`);
  }
};

// Function to update an existing product
export const updateProduct = async (db: Firestore, productId: string, productData: Partial<ProductDataForFirestore>): Promise<void> => {
  try {
    const productRef = doc(db, 'products', productId);
    await updateDoc(productRef, {
      ...productData,
      updatedAt: serverTimestamp() as FieldValue,
    });
  } catch (error: any) {
    console.error('Error updating product in Firestore: ', error);
    throw new Error(`Could not update product ${productId}. Details: ${error.message}`);
  }
};

// Function to delete a product
export const deleteProduct = async (db: Firestore, productId: string): Promise<void> => {
  try {
    const productRef = doc(db, 'products', productId);
    await deleteDoc(productRef);
  } catch (error: any) {
    console.error('Error deleting product from Firestore: ', error);
    throw new Error(`Could not delete product ${productId}. Details: ${error.message}`);
  }
};

// Store Settings
const STORE_SETTINGS_DOC_ID = 'storeConfiguration';

export const getStoreSettings = async (db: Firestore): Promise<StoreSettings | null> => {
  try {
    const settingsRef = doc(db, 'settings', STORE_SETTINGS_DOC_ID);
    const docSnap = await getDoc(settingsRef);
    if (docSnap.exists()) {
      const data = docSnap.data() as Partial<StoreSettings>; // Get as partial to handle potentially missing new fields
      return {
        storeName: data.storeName || '',
        contactEmail: data.contactEmail || '',
        contactPhone: data.contactPhone || '',
        address: data.address || '',
        ourLocation: data.ourLocation || '',
        openingHours: data.openingHours || '',
        googleMapEmbed: data.googleMapEmbed || '',
        updatedAt: data.updatedAt,
      };
    }
    return null; 
  } catch (error: any) {
    console.error('Error fetching store settings:', error);
    throw new Error(`Could not fetch store settings. Details: ${error.message}`);
  }
};

export const saveStoreSettings = async (db: Firestore, settings: StoreSettings): Promise<void> => {
  try {
    const settingsRef = doc(db, 'settings', STORE_SETTINGS_DOC_ID);
    await setDoc(settingsRef, {
      ...settings,
      updatedAt: serverTimestamp() as FieldValue,
    }, { merge: true });
  } catch (error: any) {
    console.error('Error saving store settings:', error);
    throw new Error(`Could not save store settings. Details: ${error.message}`);
  }
};


export const coffeeTypes = Object.freeze(['beans', 'grounds', 'pods'] as const);
export const roastLevels = Object.freeze(['light', 'medium', 'dark'] as const);
export type CoffeeType = typeof coffeeTypes[number];
export type RoastLevel = typeof roastLevels[number];
