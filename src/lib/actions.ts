'use server';

import { revalidatePath } from 'next/cache';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { WishlistItem } from '@/lib/types';

export async function addWishlistItemAction(itemData: Omit<WishlistItem, 'id' | 'createdAt'>, userId: string) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }
  
  await addDoc(collection(db, 'users', userId, 'wishlistItems'), {
    ...itemData,
    userId: userId,
    createdAt: serverTimestamp(),
  });

  revalidatePath('/');
}

export async function updateWishlistItemAction(itemId: string, itemData: Partial<Omit<WishlistItem, 'id' | 'userId'>>, userId: string) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const docRef = doc(db, 'users', userId, 'wishlistItems', itemId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists() || docSnap.data().userId !== userId) {
    throw new Error('Permission denied or item not found.');
  }
  
  await updateDoc(docRef, itemData);

  revalidatePath('/');
}

export async function deleteWishlistItemAction(itemId: string, userId: string) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }
  
  const docRef = doc(db, 'users', userId, 'wishlistItems', itemId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists() || docSnap.data().userId !== userId) {
    throw new Error('Permission denied or item not found.');
  }

  await deleteDoc(docRef);

  revalidatePath('/');
}
