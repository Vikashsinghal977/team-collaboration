import { DataTable } from '@/components/ui/table/data-table';
import { ColumnDef } from '@tanstack/react-table';
import { useAppDispatch } from '@/redux/hooks';
import { toast } from 'sonner';
import { CellAction } from './cell-action';
import { Switch } from '@/components/ui/switch';
import {
  IProjectManagement,
  updateProjectManagementData,
  addEditProjectManagementList
} from '@/redux/slices/projectManagement/projectManagementSlice';

export default function ProjectManagementListTable({
  data,
  totalData,
}: {
  data: IProjectManagement[];
  totalData: number;
}) {
  const dispatch = useAppDispatch();

  const columns: ColumnDef<IProjectManagement>[] = [
    {
      accessorKey: 'name',
      header: 'Name',
      size: 500,
      maxSize: 700
    },
    {
      accessorKey: 'description',
      header: 'Description',
      size: 300
    },
    {
      accessorKey: 'active',
      header: 'ACTIVE',
      cell: ({ row }) => {
        const handleToggle = async (checked: boolean) => {
          const updatedData = { ...row.original, active: checked };
          try {
            dispatch(updateProjectManagementData(updatedData));
            const result = await dispatch(
              addEditProjectManagementList(row.original._id || null)
            ).unwrap();
            toast.success('Active Updated Successfully!');
          } catch (error: any) {
            console.error('Error updating active:', error);
            toast.error('Failed to Update Active');
          }
        };

        return (
          <Switch
            checked={row.original.active}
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
