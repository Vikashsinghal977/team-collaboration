import { RootState } from '@/redux/store';
import { fetchApi } from '@/services/utlis/fetchApi';
import { BaseModel, BaseState, PaginationState } from '@/types/globals';
import { setNestedProperty } from '@/utils/SetNestedProperty';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export type ITeams = BaseModel & {
  name?: string;
  description?: string;
  active?: boolean;
  adminId?: string;
};

const initialState = {
  teamsList: {
    data: [],
    loading: false,
    error: null,
    pagination: {
      page: 1,
      pageSize: 10,
      totalCount: 0
    }
  } as PaginationState<ITeams[]>,
  singleTeamsState: {
    data: null,
    loading: null,
    error: null
  } as BaseState<ITeams | null>
};

export const addEditTeamsList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'teams/addEditList',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      const {
        teams: {
          singleTeamsState: { data }
        }
      } = getState();

      dispatch(addEditTeamsListStart());

      if (!data) {
        return rejectWithValue('Please Provide Details');
      }

      const reqData: any = {
        name: data.name,
        description: data.description,
        active: data.active,
        adminId: data.adminId,
      };

      let response;
      if (!entityId) {
        response = await fetchApi('/teams/create', {
          method: 'POST',
          body: reqData
        });
      } else {
        response = await fetchApi(`/teams/update/${entityId}`, {
          method: 'PUT',
          body: reqData
        });
      }
      if (response?.success) {
        dispatch(addEditTeamsListSuccess());
        dispatch(fetchTeamsList());
        return response;
      } else {
        const errorMsg = response?.data?.message ?? 'Something Went Wrong!!';
        dispatch(addEditTeamsListSuccess(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(addEditTeamsListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchTeamsList = createAsyncThunk<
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
  'teams/fetchteamsList',
  async (input, { dispatch, rejectWithValue, getState }) => {
    try {
      const { page, pageSize, keyword, field, active, exportData } =
        input || {};

      dispatch(fetchTeamsListStart());

      const response = await fetchApi(
        `/teams/get/all?page=${page || 1}&limit=${pageSize || 10}&field=${
          field || ''
        }&text=${keyword || ''}&active=${active || ''}&exportData=${
          exportData || false
        }`,
        { method: 'GET' }
      );
      if (response?.success) {
        if (!input?.exportData) {
          dispatch(
            fetchTeamsListSuccess({
              data: response.teams,
              totalCount: response.totalCount
            })
          );
        } else {
          dispatch(fetchTeamsExportLoading(false));
        }
        // Always return the response data
        return response;
      } else {
        throw new Error('No active or invalid response');
      }
    } catch (error: any) {
      const errorMsg = error?.message ?? 'Something Went Wrong!!';
      dispatch(fetchTeamsListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchSingleTeamsList = createAsyncThunk<
  any,
  string | null,
  { state: RootState }
>(
  'teams/fetchSingle',
  async (entityId, { dispatch, rejectWithValue, getState }) => {
    try {
      dispatch(fetchSingleTeamsListStart());
      const response = await fetchApi(`/teams/get/single/${entityId}`, {
        method: 'GET'
      });
      if (response?.success) {
        dispatch(fetchSingleTeamsListSuccess(response.teams));
        return response;
      } else {
        let errorMsg = response?.data?.message || 'Something Went Wrong';
        dispatch(fetchSingleTeamsListFailure(errorMsg));
        return rejectWithValue(errorMsg);
      }
    } catch (error: any) {
      let errorMsg = error?.message || 'Something Went Wrong';
      dispatch(fetchSingleTeamsListFailure(errorMsg));
      return rejectWithValue(errorMsg);
    }
  }
);

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    setTeamsData(state, action) {
      state.singleTeamsState.data = action.payload;
    },
    updateTeamsData(state, action) {
      const oldData = state.singleTeamsState.data;
      const keyFirst = Object.keys(action.payload)[0];

      if (keyFirst.includes('.')) {
        const newData = { ...oldData };
        setNestedProperty(newData, keyFirst, action.payload[keyFirst]);
        state.singleTeamsState.data = newData;
      } else {
        state.singleTeamsState.data = {
          ...oldData,
          ...action.payload
        };
      }
    },
    addEditTeamsListStart(state) {
      state.singleTeamsState.loading = true;
      state.singleTeamsState.error = null;
    },
    addEditTeamsListSuccess(state) {
      state.singleTeamsState.loading = false;
      state.singleTeamsState.error = null;
    },
    addEditTeamsListFailure(state, action) {
      state.singleTeamsState.loading = false;
      state.singleTeamsState.error = action.payload;
    },

    fetchTeamsListStart(state) {
      state.teamsList.loading = true;
      state.teamsList.error = null;
    },
    fetchTeamsListSuccess(state, action) {
      state.teamsList.loading = false;
      const { data, totalCount } = action.payload;
      state.teamsList.data = data;
      state.teamsList.pagination.totalCount = totalCount;
      state.teamsList.error = null;
    },
    fetchTeamsListFailure(state, action) {
      state.teamsList.loading = false;
      state.teamsList.error = action.payload;
    },
    fetchSingleTeamsListStart(state) {
      state.singleTeamsState.loading = true;
      state.singleTeamsState.error = null;
    },
    fetchSingleTeamsListSuccess(state, action) {
      state.singleTeamsState.loading = false;
      state.singleTeamsState.data = action.payload;
      state.singleTeamsState.error = null;
    },
    fetchSingleTeamsListFailure(state, action) {
      state.singleTeamsState.loading = false;
      state.singleTeamsState.error = action.payload;
    },
    fetchTeamsExportLoading(state, action) {
      state.teamsList.loading = action.payload;
    }
  }
});

export const {
  addEditTeamsListStart,
  addEditTeamsListSuccess,
  addEditTeamsListFailure,
  setTeamsData,
  updateTeamsData,

  fetchTeamsListStart,
  fetchTeamsListSuccess,
  fetchTeamsListFailure,
  fetchSingleTeamsListStart,
  fetchSingleTeamsListSuccess,
  fetchSingleTeamsListFailure,
  fetchTeamsExportLoading
} = teamsSlice.actions;

export default teamsSlice.reducer;
