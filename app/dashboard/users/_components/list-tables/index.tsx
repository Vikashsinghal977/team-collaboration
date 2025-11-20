import { DataTable } from '@/components/ui/table/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { useAppDispatch } from '@/redux/hooks';
import { toast } from 'sonner';
import { CellAction } from './cell-action';
import { Switch } from '@/components/ui/switch';
import {
  IUsers,
  updateUsersData,
  addEditUsersList
} from '@/redux/slices/users/usersSlice';

export default function UsersListTable({
  data,
  totalData,
}: {
  data: IUsers[];
  totalData: number;
}) {
  const dispatch = useAppDispatch();

  const columns: ColumnDef<IUsers>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      size: 500,
      maxSize: 700
    },
    {
      accessorKey: 'teamId.name',
      header: 'Team Name',
      size: 300
    },
    {
      accessorKey: 'role',
      header: 'Role',
      size: 300
    },
    {
      accessorKey: 'isDeactivated',
      header: 'ACTIVE',
      cell: ({ row }) => {
        const handleToggle = async (checked: boolean) => {
          const updatedData = { ...row.original, isDeactivated: checked };
          try {
            dispatch(updateUsersData(updatedData));
            const result = await dispatch(
              addEditUsersList(row.original._id || null)
            ).unwrap();
            toast.success('Active Updated Successfully!');
          } catch (error: any) {
            console.error('Error updating active:', error);
            toast.error('Failed to Update Active');
          }
        };

        return (
          <Switch
            checked={!row.original.isDeactivated}
            onCheckedChange={handleToggle}
            aria-label="Toggle Active Status"
          />
        )


      }
    },
    {
      header: 'ACTIONS',
      id: 'actions',
      cell: ({ row }) => (
        <CellAction data={row.original} />
      )
    }
  ];

  return (
    <div className="space-y-4">
      <div className="w-full">
        <DataTable columns={columns} data={data} totalItems={totalData} />
      </div>
    </div>
  );
}
