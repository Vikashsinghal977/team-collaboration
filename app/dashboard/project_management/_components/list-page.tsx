'use client';
import { useEffect } from 'react';
import PageContainer from '@/components/layout/page-container';
import { Button, buttonVariants } from '@/components/ui/button';
import { Heading } from '@/components/ui/heading';
import { Separator } from '@/components/ui/separator';
import { Plus } from 'lucide-react';
import Link from 'next/link';
import { useAppSelector, useAppDispatch } from '@/redux/hooks';
import { useSearchParams } from 'next/navigation';
import ProjectManagementListTable from './list-tables/index';
import {
  fetchProjectManagementList,
  IProjectManagement,
  setProjectManagementData
} from '@/redux/slices/projectManagement/projectManagementSlice';


export default function ProjectManagementListPage() {

  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') ?? '1', 10);
  const pageSize = parseInt(searchParams.get('limit') ?? '10', 10);

  const {
    projectManagementList: {
      loading: ProjectManagementUpcomingLoading,
      data: ProjectManagementData = [],
      pagination: { totalCount }
    }
  } = useAppSelector((state) => state.projectManagement);

  useEffect(() => {
    dispatch(fetchProjectManagementList({ page, pageSize }));
    dispatch(setProjectManagementData(null));
  }, [page, pageSize]);

  const projectManagementList: IProjectManagement[] = ProjectManagementData;

    return (
      <PageContainer scrollable>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <Heading title={`Project Management  (${totalCount})`} description="" />
            <div className="flex gap-5">
                <Link
                  href={`/dashboard/project_management/add`}
                  className={buttonVariants({ variant: 'default' })}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add New
                </Link>
            </div>
          </div>
          <Separator />
          <ProjectManagementListTable
            data={projectManagementList}
            totalData={totalCount}
          />
        </div>
      </PageContainer>
    );
}
