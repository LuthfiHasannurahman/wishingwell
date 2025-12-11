'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2, Sparkles } from 'lucide-react';
import {
  addWishlistItemAction,
  updateWishlistItemAction,
  getAIPriority,
  getAIDescription,
} from '@/lib/actions';
import { useAuth } from '@/app/auth';
import { useToast } from '@/hooks/use-toast';
import { WishlistItem, PriorityLevel, Status } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '../ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

const formSchema = z.object({
  itemName: z.string().min(2, 'Item name must be at least 2 characters.'),
  estimatedPrice: z.coerce.number().min(0, 'Price must be a positive number.'),
  category: z.string().min(2, 'Category is required.'),
  description: z.string().optional(),
  status: z.enum(['Pending', 'Purchased', 'On Hold']),
  priorityLevel: z.enum(['High', 'Medium', 'Low']).nullable(),
  aiReason: z.string().nullable(),
});

type WishlistFormValues = z.infer<typeof formSchema>;

interface WishlistFormProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  item?: WishlistItem | null;
}

export function WishlistForm({ isOpen, onOpenChange, item }: WishlistFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isAiDescriptionLoading, setIsAiDescriptionLoading] = useState(false);

  const form = useForm<WishlistFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      itemName: '',
      estimatedPrice: 0,
      category: '',
      description: '',
      status: 'Pending',
      priorityLevel: null,
      aiReason: null,
    },
  });

  useEffect(() => {
    if (item) {
      form.reset({
        itemName: item.itemName,
        estimatedPrice: item.estimatedPrice,
        category: item.category,
        description: item.description,
        status: item.status,
        priorityLevel: item.priorityLevel,
        aiReason: item.aiReason,
      });
    } else {
      form.reset({
        itemName: '',
        estimatedPrice: 0,
        category: '',
        description: '',
        status: 'Pending',
        priorityLevel: null,
        aiReason: null,
      });
    }
  }, [item, form, isOpen]);

  const handleClose = () => {
    if (isSubmitting) return;
    onOpenChange(false);
  };

  const handleAiPrioritize = async () => {
    const { itemName, category, description } = form.getValues();
    if (!itemName || !category) {
      toast({
        title: 'Missing information',
        description: 'Please provide an item name and category for AI prioritization.',
        variant: 'destructive',
      });
      return;
    }
    setIsAiLoading(true);
    try {
      const result = await getAIPriority({ itemName, category, description: description || '' });
      form.setValue('priorityLevel', result.priorityLevel);
      form.setValue('aiReason', result.reason);
      toast({
        title: 'AI Suggestion Applied!',
        description: `Priority set to ${result.priorityLevel}.`,
      });
    } catch (error) {
      toast({
        title: 'AI Error',
        description: 'Could not get AI suggestion.',
        variant: 'destructive',
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAiDescription = async () => {
    const { itemName, category } = form.getValues();
    if (!itemName || !category) {
      toast({
        title: 'Missing information',
        description: 'Please provide an item name and category to generate a description.',
        variant: 'destructive',
      });
      return;
    }
    setIsAiDescriptionLoading(true);
    try {
      const result = await getAIDescription({ itemName, category });
      form.setValue('description', result.description);
      toast({
        title: 'AI Description Generated!',
        description: 'The description has been filled in for you.',
      });
    } catch (error) {
      toast({
        title: 'AI Error',
        description: 'Could not generate AI description.',
        variant: 'destructive',
      });
    } finally {
      setIsAiDescriptionLoading(false);
    }
  };

  const onSubmit = async (values: WishlistFormValues) => {
    if (!user) {
      toast({ title: 'Error', description: 'You must be logged in.', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (item) {
        // Update existing item
        await updateWishlistItemAction(item.id, values, user.uid);
        toast({ title: 'Success', description: 'Wishlist item updated.' });
      } else {
        // Add new item
        await addWishlistItemAction(values as any, user.uid);
        toast({ title: 'Success', description: 'Wishlist item added.' });
      }
      handleClose();
    } catch (error) {
      toast({ title: 'Error', description: 'An error occurred. Please try again.', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorityLevel = form.watch('priorityLevel');
  const aiReason = form.watch('aiReason');
  
  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{item ? 'Edit Item' : 'Add New Item'}</DialogTitle>
          <DialogDescription>
            {item ? 'Update the details of your wish.' : 'Add a new wish to your list. Click save when you\'re done.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="itemName"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Item Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., A new book" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="estimatedPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Price</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Hobbies" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <div className="flex items-center justify-between mb-2">
                      <FormLabel>Description</FormLabel>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAiDescription}
                        disabled={isAiDescriptionLoading}
                        className="h-7 px-2 text-xs"
                      >
                        {isAiDescriptionLoading ? <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> : <Sparkles className="mr-1.5 h-3 w-3" />}
                        Generate
                      </Button>
                    </div>
                    <FormControl>
                      <Textarea placeholder="Any specific details..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Purchased">Purchased</SelectItem>
                        <SelectItem value="On Hold">On Hold</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <div className="col-span-2 space-y-2">
                  <FormLabel>Priority</FormLabel>
                  <div className="flex items-center gap-2">
                     <Button type="button" variant="outline" size="sm" onClick={handleAiPrioritize} disabled={isAiLoading}>
                        {isAiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Sparkles className="mr-2 h-4 w-4"/>}
                        Suggest Priority
                     </Button>
                     {priorityLevel && (
                       <TooltipProvider>
                         <Tooltip>
                           <TooltipTrigger>
                              <Badge variant={priorityLevel === 'High' ? 'destructive' : priorityLevel === 'Medium' ? 'default' : 'outline'}>{priorityLevel}</Badge>
                           </TooltipTrigger>
                           {aiReason && (
                             <TooltipContent>
                               <p className='font-bold mb-1'>AI Reasoning:</p>
                               <p>{aiReason}</p>
                             </TooltipContent>
                           )}
                         </Tooltip>
                       </TooltipProvider>
                     )}
                  </div>
               </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
