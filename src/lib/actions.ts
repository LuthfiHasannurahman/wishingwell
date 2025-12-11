'use client';

import {
  collection,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { WishlistItem } from '@/lib/types';
import { 
  addDocumentNonBlocking,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase/non-blocking-updates';

export function addWishlistItemAction(
  itemData: Omit<WishlistItem, 'id' | 'createdAt' | 'userId'>,
  userId: string
) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const colRef = collection(db, 'users', userId, 'wishlistItems');
  const data = {
    ...itemData,
    userId: userId,
    createdAt: serverTimestamp(),
  };

  addDocumentNonBlocking(colRef, data);
}

export function updateWishlistItemAction(
  itemId: string,
  itemData: Partial<Omit<WishlistItem, 'id' | 'userId'>>,
  userId: string
) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const docRef = doc(db, 'users', userId, 'wishlistItems', itemId);
  updateDocumentNonBlocking(docRef, itemData);
}

export function deleteWishlistItemAction(itemId: string, userId: string) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }

  const docRef = doc(db, 'users', userId, 'wishlistItems', itemId);
  deleteDocumentNonBlocking(docRef);
}
