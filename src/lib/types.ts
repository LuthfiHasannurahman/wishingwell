export type PriorityLevel = 'High' | 'Medium' | 'Low';
export type Status = 'Pending' | 'Purchased' | 'On Hold';

export interface WishlistItem {
  id: string;
  userId: string;
  itemName: string;
  estimatedPrice: number;
  category: string;
  priorityLevel: PriorityLevel;
  description: string;
  status: Status;
  createdAt: any;
}
