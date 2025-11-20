import { configureStore } from '@reduxjs/toolkit';
import projectManagementReducer from './slices/projectManagement/projectManagementSlice';
import teamsReducer from './slices/teams/teamsSlice';
import usersReducer from './slices/users/usersSlice';

export const makeStore = () => {
  return configureStore({
    reducer: {
      projectManagement: projectManagementReducer,
      teams: teamsReducer,
      users: usersReducer
    }
  });
};

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
