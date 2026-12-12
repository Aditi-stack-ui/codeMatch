import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import assignments from './assignmentsSlice';
import ui from './uiSlice';
import config from './configSlice';

export const store = configureStore({ reducer: { auth, assignments, ui, config } });