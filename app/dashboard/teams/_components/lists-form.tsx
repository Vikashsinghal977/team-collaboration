'use client';
import PageContainer from '@/components/layout/page-container';
import { Button } from '@/components/ui/button';
import { Form, FormItem, FormLabel } from '@/components/ui/form';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';

import CustomTextField from '@/utils/CustomTextField';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import {
  addEditTeamsList,
  fetchSingleTeamsList,
  ITeams,
  updateTeamsData
} from '@/redux/slices/teams/teamsSlice';
import { useSession } from 'next-auth/react';

export default function ListForm() {
  const params = useSearchParams();
  const entityId = params.get('id');
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const adminId = session?.user?.id ?? null;

  const router = useRouter();

  const {
    singleTeamsState: {
      loading: teamsLoading,
      addEditLoading,
      data: wData = []
    }
  } = useAppSelector((state) => state.teams);

  const form = useForm();

  useEffect(() => {
    if (entityId) {
      dispatch(fetchSingleTeamsList(entityId));
    }

    if(adminId){
      dispatch(updateTeamsData({'adminId': adminId}))
    }
  }, [entityId, adminId, dispatch]);

  const handleInputChange = (e: any) => {
    const { name, value, type, files, checked } = e.target;
    dispatch(
      updateTeamsData({
        [name]:
          type === 'file'
            ? files[0]
            : type === 'checkbox'
            ? checked
            : type === 'number'
            ? Number(value)
            : value
      })
    );
  };

  const handleSubmit = () => {
    const requiredFields: (keyof ITeams)[] = ['name'];

    const missingFields = requiredFields.filter(
      (field) => !(wData as ITeams)?.[field]
    );

    if (missingFields.length > 0) {
      const fieldLabels: { [key in keyof ITeams]?: string } = {
        name: 'name'
      };

      const missingFieldLabels = missingFields.map(
        (field) => fieldLabels[field] || field
      );
      toast.error(
        `Please fill the required fields: ${missingFieldLabels.join(', ')}`
      );
      return;
    }

    try {
      dispatch(addEditTeamsList(entityId || null)).then((response: any) => {
        if (!response?.error) {
          router.push(`/dashboard/teams`);
          toast.success(response?.payload?.message);
        } else {
          toast.error(response.payload);
        }
      });
    } catch (error) {
      toast.error('Something Went Wrong');
    }
  };


  console.log('The wData value is:', wData);

  return (
    <PageContainer scrollable>
      <Card className="mx-auto mb-16 w-full">
        <CardHeader>
          <CardTitle className="text-left text-2xl font-bold">
            Teams Form
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-8"
            >
              <CustomTextField
                name="name"
                label="Name"
                required={true}
                placeholder="Enter Name"
                value={(wData as ITeams)?.name}
                onChange={handleInputChange}
              />
              <CustomTextField
                name="description"
                label="Description"
                required={true}
                placeholder="Enter Description Name"
                value={(wData as ITeams)?.description}
                onChange={handleInputChange}
              />
            </form>
          </Form>
        </CardContent>
        <CardFooter
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: '1rem'
          }}
        >
          <Button
            type="submit"
            onClick={() => handleSubmit()}
            disabled={!!addEditLoading}
          >
            {addEditLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submit...
              </>
            ) : (
              'Submit'
            )}
          </Button>
        </CardFooter>
      </Card>
    </PageContainer>
  );
}
