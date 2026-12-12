import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

export const fetchConfig = createAsyncThunk('config/fetch', async () => {
  const res = await api.get('/config');
  return res.data;
});

const slice = createSlice({
  name: 'config',
  initialState: { k: 8, w: 4, flagAt: 60, reviewAt: 20 }, // fallback until the server answers
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(fetchConfig.fulfilled, (state, action) => ({ ...state, ...action.payload }));
  },
});

export default slice.reducer;