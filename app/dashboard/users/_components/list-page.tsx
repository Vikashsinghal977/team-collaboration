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
import UsersListTable from './list-tables/index';
import {
  fetchUsersList,
  IUsers,
  setUsersData
} from '@/redux/slices/users/usersSlice';


export default function UsersListPage() {

  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') ?? '1', 10);
  const pageSize = parseInt(searchParams.get('limit') ?? '10', 10);

  const {
    usersList: {
      loading: UsersUpcomingLoading,
      data: UsersData = [],
      pagination: { totalCount }
    }
  } = useAppSelector((state) => state.users);

  useEffect(() => {
    dispatch(fetchUsersList({ page, pageSize }));
    dispatch(setUsersData(null));
  }, [page, pageSize]);

  const usersList: IUsers[] = UsersData;

    return (
      <PageContainer scrollable>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <Heading title={`User's List (${totalCount})`} description="" />
            <div className="flex gap-5">
                <Link
                  href={`/dashboard/users/add`}
                  className={buttonVariants({ variant: 'default' })}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add New
                </Link>
            </div>
          </div>
          <Separator />
          <UsersListTable
            data={usersList}
            totalData={totalCount}
          />
        </div>
      </PageContainer>
    );
}
