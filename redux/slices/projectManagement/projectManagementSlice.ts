import { RootState } from '@/redux/store';
import { fetchApi } from '@/services/utlis/fetchApi';
import { BaseModel, BaseState, PaginationState } from '@/types/globals';
import { setNestedProperty } from '@/utils/SetNestedProperty';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type IProjectManagement = BaseModel & {
  name?: string;
  description?: string;
  active?: boolean;
};

const initialState = {
  projectManagementList: {
    data: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      totalCount: 0
    }
  } as PaginationState<IProjectManagement[]>,
  singleProjectManagementState: {
    data: null,
    loading: null,
    error: null
  } as BaseState<IProjectManagement | null>
};

export const addEditProjectManagementList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'projectManagement/addEditList',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      const {
        projectManagement: {
          singleProjectManagementState: { data }
        }
      } = getState();

      dispatch(addEditProjectManagementListStart());

      if (!data) {
        return rejectWithValue('Please Provide Details');
      }

      const formData = new FormData();
      const reqData: any = {
        name: data.name,
        description: data.description,
        active: data.active,
      };

      Object.entries(reqData).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as string | Blob);
        }
      });

      let response;
      if (!entityId) {
        response = await fetchApi('/projectManagement/create', {
          method: 'POST',
          body: formData
        });
      } else {
        response = await fetchApi(`/projectManagement/update/${entityId}`, {
          method: 'PUT',
          body: formData
        });
      }
      if (response?.success) {
        dispatch(addEditProjectManagementListSuccess());
        dispatch(fetchProjectManagementList());
        return response;
      } else {
        const errorMsg = response?.data?.message ?? 'Something Went Wrong!!';
        dispatch(addEditProjectManagementListSuccess(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(addEditProjectManagementListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchProjectManagementList = createAsyncThunk<
  any,
  {
    page?: number;
    pageSize?: number;
    keyword?: string;
    field?: string;
    active?: string;
    exportData?: boolean;
  } | void,
  { state: RootState }
>(
  'projectManagement/fetchprojectManagementList',
  async (input, { dispatch, rejectWithValue, getState }) => {
    try {
      const { page, pageSize, keyword, field, active, exportData } =
        input || {};

      dispatch(fetchProjectManagementListStart());

      const response = await fetchApi(
        `/projectManagement/all?page=${page || 1}&limit=${pageSize || 10}&field=${
          field || ''
        }&text=${keyword || ''}&active=${active || ''}&exportData=${
          exportData || false
        }`,
        { method: 'GET' }
      );
      if (response?.success) {
        if (!input?.exportData) {
          dispatch(
            fetchProjectManagementListSuccess({
              data: response.projectManagementList,
              totalCount: response.totalProjectManagement
            })
          );
        } else {
          dispatch(fetchProjectManagementExportLoading(false));
        }
        // Always return the response data
        return response;
      } else {
        throw new Error('No status or invalid response');
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(fetchProjectManagementListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchSingleProjectManagementList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'projectManagement/fetchSingle',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      dispatch(fetchSingleProjectManagementListStart());
      const response = await fetchApi(`/projectManagement/get/${entityId}`, {
        method: 'GET'
      });
      if (response?.success) {
        dispatch(fetchSingleProjectManagementListSuccess(response.projectManagementData));
        return response;
      } else {
        let errorMsg = response?.data?.message || 'Something Went Wrong';
        dispatch(fetchSingleProjectManagementListFailure(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      let errorMsg = error?.message || 'Something Went Wrong';
      dispatch(fetchSingleProjectManagementListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

const projectManagementSlice = createSlice({
  name: 'projectManagement',
  initialState,
  reducers: {
    setProjectManagementData(state, action) {
      state.singleProjectManagementState.data = action.payload;
    },
    updateProjectManagementData(state, action) {
      const oldData = state.singleProjectManagementState.data;
      const keyFirst = Object.keys(action.payload)[0];

      if (keyFirst.includes('.')) {
        const newData = { ...oldData };
        setNestedProperty(newData, keyFirst, action.payload[keyFirst]);
        state.singleProjectManagementState.data = newData;
      } else {
        state.singleProjectManagementState.data = {
          ...oldData,
          ...action.payload
        };
      }
    },
    addEditProjectManagementListStart(state) {
      state.singleProjectManagementState.loading = true;
      state.singleProjectManagementState.error = null;
    },
    addEditProjectManagementListSuccess(state) {
      state.singleProjectManagementState.loading = false;
      state.singleProjectManagementState.error = null;
    },
    addEditProjectManagementListFailure(state, action) {
      state.singleProjectManagementState.loading = false;
      state.singleProjectManagementState.error = action.payload;
    },

    fetchProjectManagementListStart(state) {
      state.projectManagementList.loading = true;
      state.projectManagementList.error = null;
    },
    fetchProjectManagementListSuccess(state, action) {
      state.projectManagementList.loading = false;
      const { data, totalCount } = action.payload;
      state.projectManagementList.data = data;
      state.projectManagementList.pagination.totalCount = totalCount;
      state.projectManagementList.error = null;
    },
    fetchProjectManagementListFailure(state, action) {
      state.projectManagementList.loading = false;
      state.projectManagementList.error = action.payload;
    },
    fetchSingleProjectManagementListStart(state) {
      state.singleProjectManagementState.loading = true;
      state.singleProjectManagementState.error = null;
    },
    fetchSingleProjectManagementListSuccess(state, action) {
      state.singleProjectManagementState.loading = false;
      state.singleProjectManagementState.data = action.payload;
      state.singleProjectManagementState.error = null;
    },
    fetchSingleProjectManagementListFailure(state, action) {
      state.singleProjectManagementState.loading = false;
      state.singleProjectManagementState.error = action.payload;
    },
    fetchProjectManagementExportLoading(state, action) {
      state.projectManagementList.loading = action.payload;
    }
  }
});

export const {
  addEditProjectManagementListStart,
  addEditProjectManagementListSuccess,
  addEditProjectManagementListFailure,
  setProjectManagementData,
  updateProjectManagementData,

  fetchProjectManagementListStart,
  fetchProjectManagementListSuccess,
  fetchProjectManagementListFailure,
  fetchSingleProjectManagementListStart,
  fetchSingleProjectManagementListSuccess,
  fetchSingleProjectManagementListFailure,
  fetchProjectManagementExportLoading
} = projectManagementSlice.actions;

export default projectManagementSlice.reducer;
