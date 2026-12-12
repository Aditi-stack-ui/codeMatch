import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';
import { clearUser } from './authSlice';

export const fetchAssignments = createAsyncThunk('assignments/fetch', async () => {
  const res = await api.get('/assignments');
  return res.data;
});

export const deleteAssignment = createAsyncThunk('assignments/delete', async (id) => {
  await api.delete(`/assignments/${id}`);
  return id;
});

const slice = createSlice({
  name: 'assignments',
  initialState: { list: null, loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAssignments.pending, (s) => { s.loading = true; })
      .addCase(fetchAssignments.fulfilled, (s, a) => { s.loading = false; s.list = a.payload; })
      .addCase(fetchAssignments.rejected, (s) => { s.loading = false; s.list = s.list || []; })
      .addCase(deleteAssignment.fulfilled, (s, a) => { s.list = s.list.filter((x) => x._id !== a.payload); })
      .addCase(clearUser, () => ({ list: null, loading: false }));
  },
});

export default slice.reducer;