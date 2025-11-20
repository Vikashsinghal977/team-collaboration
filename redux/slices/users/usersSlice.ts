import { RootState } from '@/redux/store';
import { fetchApi } from '@/services/utlis/fetchApi';
import { BaseModel, BaseState, PaginationState } from '@/types/globals';
import { setNestedProperty } from '@/utils/SetNestedProperty';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ITeams } from '../teams/teamsSlice';

export type IUsers = BaseModel & {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  role?: "admin" | "manager" | "user";
  isDeactivated?: boolean;
  teamId?: ITeams;
};

const initialState = {
  usersList: {
    data: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      totalCount: 0
    }
  } as PaginationState<IUsers[]>,
  singleUsersState: {
    data: null,
    loading: null,
    error: null
  } as BaseState<IUsers | null>
};

export const addEditUsersList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'users/addEditList',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      const {
        users: {
          singleUsersState: { data }
        }
      } = getState();

      dispatch(addEditUsersListStart());

      if (!data) {
        return rejectWithValue('Please Provide Details');
      }

      const reqData: any = {
        name: data.name,
        email: data.email,
        password: data.password,
        confirmPassword: data.password,
        role: data.role,
        isDeactivated: data.isDeactivated,
        teamId: data.teamId?._id,
      };

      let response;
      if (!entityId) {
        response = await fetchApi('/users/register', {
          method: 'POST',
          body: reqData
        });
      } else {
        response = await fetchApi(`/users/update/${entityId}`, {
          method: 'PUT',
          body: reqData
        });
      }
      if (response?.success) {
        dispatch(addEditUsersListSuccess());
        dispatch(fetchUsersList());
        return response;
      } else {
        const errorMsg = response?.data?.message ?? 'Something Went Wrong!!';
        dispatch(addEditUsersListSuccess(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(addEditUsersListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchUsersList = createAsyncThunk<
  any,
  {
    page?: number;
    pageSize?: number;
    keyword?: string;
    field?: string;
    isDeactivated?: string;
    exportData?: boolean;
  } | void,
  { state: RootState }
>(
  'users/fetchusersList',
  async (input, { dispatch, rejectWithValue, getState }) => {
    try {
      const { page, pageSize, keyword, field, isDeactivated, exportData } =
        input || {};

      dispatch(fetchUsersListStart());

      const response = await fetchApi(
        `/users/get/all?page=${page || 1}&limit=${pageSize || 10}&field=${
          field || ''
        }&text=${keyword || ''}&isDeactivated=${isDeactivated || ''}&exportData=${
          exportData || false
        }`,
        { method: 'GET' }
      );
      if (response?.success) {
        if (!input?.exportData) {
          dispatch(
            fetchUsersListSuccess({
              data: response.users,
              totalCount: response.totalCount
            })
          );
        } else {
          dispatch(fetchUsersExportLoading(false));
        }
        // Always return the response data
        return response;
      } else {
        throw new Error('No isDeactivated or invalid response');
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(fetchUsersListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchSingleUsersList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'users/fetchSingle',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      dispatch(fetchSingleUsersListStart());
      const response = await fetchApi(`/users/get/single/${entityId}`, {
        method: 'GET'
      });
      if (response?.success) {
        dispatch(fetchSingleUsersListSuccess(response.users));
        return response;
      } else {
        let errorMsg = response?.data?.message || 'Something Went Wrong';
        dispatch(fetchSingleUsersListFailure(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      let errorMsg = error?.message || 'Something Went Wrong';
      dispatch(fetchSingleUsersListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    setUsersData(state, action) {
      state.singleUsersState.data = action.payload;
    },
    updateUsersData(state, action) {
      const oldData = state.singleUsersState.data;
      const keyFirst = Object.keys(action.payload)[0];

      if (keyFirst.includes('.')) {
        const newData = { ...oldData };
        setNestedProperty(newData, keyFirst, action.payload[keyFirst]);
        state.singleUsersState.data = newData;
      } else {
        state.singleUsersState.data = {
          ...oldData,
          ...action.payload
        };
      }
    },
    addEditUsersListStart(state) {
      state.singleUsersState.loading = true;
      state.singleUsersState.error = null;
    },
    addEditUsersListSuccess(state) {
      state.singleUsersState.loading = false;
      state.singleUsersState.error = null;
    },
    addEditUsersListFailure(state, action) {
      state.singleUsersState.loading = false;
      state.singleUsersState.error = action.payload;
    },

    fetchUsersListStart(state) {
      state.usersList.loading = true;
      state.usersList.error = null;
    },
    fetchUsersListSuccess(state, action) {
      state.usersList.loading = false;
      const { data, totalCount } = action.payload;
      state.usersList.data = data;
      state.usersList.pagination.totalCount = totalCount;
      state.usersList.error = null;
    },
    fetchUsersListFailure(state, action) {
      state.usersList.loading = false;
      state.usersList.error = action.payload;
    },
    fetchSingleUsersListStart(state) {
      state.singleUsersState.loading = true;
      state.singleUsersState.error = null;
    },
    fetchSingleUsersListSuccess(state, action) {
      state.singleUsersState.loading = false;
      state.singleUsersState.data = action.payload;
      state.singleUsersState.error = null;
    },
    fetchSingleUsersListFailure(state, action) {
      state.singleUsersState.loading = false;
      state.singleUsersState.error = action.payload;
    },
    fetchUsersExportLoading(state, action) {
      state.usersList.loading = action.payload;
    }
  }
});

export const {
  addEditUsersListStart,
  addEditUsersListSuccess,
  addEditUsersListFailure,
  setUsersData,
  updateUsersData,

  fetchUsersListStart,
  fetchUsersListSuccess,
  fetchUsersListFailure,
  fetchSingleUsersListStart,
  fetchSingleUsersListSuccess,
  fetchSingleUsersListFailure,
  fetchUsersExportLoading
} = usersSlice.actions;

export default usersSlice.reducer;
