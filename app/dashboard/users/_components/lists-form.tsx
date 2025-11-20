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
  addEditUsersList,
  fetchSingleUsersList,
  IUsers,
  updateUsersData
} from '@/redux/slices/users/usersSlice';
import { useSession } from 'next-auth/react';
import CustomDropdown from '@/utils/CusomDropdown';
import CustomReactSelect from '@/utils/CustomReactSelect';
import { fetchTeamsList } from '@/redux/slices/teams/teamsSlice';

export default function ListForm() {
  const params = useSearchParams();
  const entityId = params.get('id');
  const dispatch = useAppDispatch();
  const { data: session } = useSession();
  const adminId = session?.user?.id ?? null;

  const router = useRouter();

  const {
    singleUsersState: {
      loading: usersLoading,
      addEditLoading,
      data: wData = []
    }
  } = useAppSelector((state) => state.users);

  const {
    teamsList: { loading: teamsListLoading, data: teamsData = [] }
  } = useAppSelector((state) => state.teams);

  const form = useForm();

  useEffect(() => {
    if (entityId) {
      dispatch(fetchSingleUsersList(entityId));
    }

    if(adminId){
      dispatch(updateUsersData({'adminId': adminId}))
    }
  }, [entityId, adminId, dispatch]);

  useEffect(() => {
    dispatch(fetchTeamsList());
  }, [dispatch]);

  const handleInputChange = (e: any) => {
    const { name, value, type, files, checked } = e.target;
    console.log("Name And Valuecaa", name, value)
    dispatch(
      updateUsersData({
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
    const requiredFields: (keyof IUsers)[] = ['name'];

    const missingFields = requiredFields.filter(
      (field) => !(wData as IUsers)?.[field]
    );

    if (missingFields.length > 0) {
      const fieldLabels: { [key in keyof IUsers]?: string } = {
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
      dispatch(addEditUsersList(entityId || null)).then((response: any) => {
        if (!response?.error) {
          router.push(`/dashboard/users`);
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
            Users Form
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <CustomTextField
                  name="name"
                  label="Name"
                  required={true}
                  placeholder="Enter Name"
                  value={(wData as IUsers)?.name}
                  onChange={handleInputChange}
                />
                <CustomTextField
                  name="email"
                  label="Email"
                  required={true}
                  placeholder="Enter Email"
                  value={(wData as IUsers)?.email}
                  onChange={handleInputChange}
                />
                {!entityId && <CustomTextField
                  name="password"
                  label="Password"
                  required={true}
                  placeholder="Enter Password"
                  value={(wData as IUsers)?.password}
                  onChange={handleInputChange}
                />}
                <CustomDropdown
                  label="Role Type"
                  name="role"
                  required={true}
                  placeholder="Select Role Type"
                  value={
                    (wData as IUsers)?.role
                  }
                  defaultValue={
                    (wData as IUsers)?.role || ''
                  }
                  data={[
                    { _id: 'admin', name: 'ADMIN' },
                    { _id: 'manager', name: 'MANAGER' },
                    { _id: 'user', name: 'MEMBER' }
                  ]}
                  onChange={(value) =>
                    handleInputChange({
                      target: {
                        name: 'role',
                        value: value.value
                      }
                    })
                  }
                />
                <CustomReactSelect
                  options={teamsData}
                  label="Teams"
                  getOptionLabel={(option) => option.name}
                  getOptionValue={(option) => option._id}
                  placeholder="Select Teams"
                  onChange={(e: any) =>
                    handleInputChange({
                      target: { name: 'teamId', value: e }
                    })
                  }
                  value={(wData as IUsers)?.teamId}
                />
              </div>
            </form>
          </Form>
        </CardContent>
        {!entityId && 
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
        </CardFooter>}
      </Card>
    </PageContainer>
  );
}
