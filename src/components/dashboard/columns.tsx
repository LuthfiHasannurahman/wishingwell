'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { WishlistItem, Status, PriorityLevel } from '@/lib/types';
import { RowActions } from './data-table-row-actions';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

const statusColors: Record<Status, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  'Pending': 'secondary',
  'Purchased': 'default',
  'On Hold': 'outline',
};

const priorityColors: Record<PriorityLevel, 'destructive' | 'default' | 'secondary'> = {
  'High': 'destructive',
  'Medium': 'default',
  'Low': 'secondary',
};

export const getColumns = (onEdit: (item: WishlistItem) => void): ColumnDef<WishlistItem>[] => [
  {
    accessorKey: 'itemName',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Item Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => <div className="font-medium">{row.getValue('itemName')}</div>
  },
  {
    accessorKey: 'estimatedPrice',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Price
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const amount = parseFloat(row.getValue('estimatedPrice'));
      const formatted = new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(amount);

      return <div className="text-right font-medium">{formatted}</div>;
    },
  },
  {
    accessorKey: 'category',
    header: 'Category',
    cell: ({ row }) => <Badge variant="outline">{row.getValue('category')}</Badge>
  },
  {
    accessorKey: 'priorityLevel',
    header: 'Priority',
    cell: ({ row }) => {
      const priority = row.getValue('priorityLevel') as PriorityLevel;
      return <Badge variant={priorityColors[priority]}>{priority}</Badge>;
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as Status;
      return <Badge variant={statusColors[status]}>{status}</Badge>;
    },
  },
  {
    accessorKey: 'description',
    header: () => <div className="text-center">Description</div>,
    cell: ({ row }) => {
      const description = row.getValue('description') as string;
      if (!description) return null;
      return (
         <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
               <Button variant="ghost" size="icon" className="h-8 w-8">
                <FileText className="h-4 w-4"/>
              </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              <p>{description}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const onEditItem = onEdit as (item: WishlistItem) => void;
      return <RowActions row={row} onEdit={onEditItem} />;
    },
  },
];
