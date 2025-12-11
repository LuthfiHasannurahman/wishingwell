'use server';

import { revalidatePath } from 'next/cache';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { prioritizeWishlistItem, PrioritizeWishlistItemInput } from '@/ai/flows/ai-powered-prioritization';
import { generateWishlistItemDescription, GenerateWishlistItemDescriptionInput } from '@/ai/flows/wishlist-description-generator';
import type { WishlistItem } from '@/lib/types';

export async function addWishlistItemAction(itemData: Omit<WishlistItem, 'id' | 'userId' | 'createdAt'>, userId: string) {
  if (!userId) {
    throw new Error('User is not authenticated.');
  }
  
  await addDoc(collection(db, 'wishlist'), {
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

  const docRef = doc(db, 'wishlist', itemId);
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
  
  const docRef = doc(db, 'wishlist', itemId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists() || docSnap.data().userId !== userId) {
    throw new Error('Permission denied or item not found.');
  }

  await deleteDoc(docRef);

  revalidatePath('/');
}

export async function getAIPriority(data: PrioritizeWishlistItemInput) {
    try {
        const result = await prioritizeWishlistItem(data);
        return result;
    } catch (error) {
        console.error("AI prioritization failed:", error);
        return {
            priorityLevel: 'Low',
            reason: 'AI analysis could not be completed. Defaulting to Low priority.'
        };
    }
}

export async function getAIDescription(data: GenerateWishlistItemDescriptionInput) {
  try {
      const result = await generateWishlistItemDescription(data);
      return result;
  } catch (error) {
      console.error("AI description generation failed:", error);
      return {
          description: 'AI analysis could not be completed. Please try again.'
      };
  }
}
