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
import TeamsListTable from './list-tables/index';
import {
  fetchTeamsList,
  ITeams,
  setTeamsData
} from '@/redux/slices/teams/teamsSlice';


export default function TeamsListPage() {

  const dispatch = useAppDispatch();
  const searchParams = useSearchParams();
  const page = parseInt(searchParams.get('page') ?? '1', 10);
  const pageSize = parseInt(searchParams.get('limit') ?? '10', 10);

  const {
    teamsList: {
      loading: TeamsUpcomingLoading,
      data: TeamsData = [],
      pagination: { totalCount }
    }
  } = useAppSelector((state) => state.teams);

  useEffect(() => {
    dispatch(fetchTeamsList({ page, pageSize }));
    dispatch(setTeamsData(null));
  }, [page, pageSize]);

  const teamsList: ITeams[] = TeamsData;

    return (
      <PageContainer scrollable>
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <Heading title={`Team's List (${totalCount})`} description="" />
            <div className="flex gap-5">
                <Link
                  href={`/dashboard/teams/add`}
                  className={buttonVariants({ variant: 'default' })}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add New
                </Link>
            </div>
          </div>
          <Separator />
          <TeamsListTable
            data={teamsList}
            totalData={totalCount}
          />
        </div>
      </PageContainer>
    );
}
