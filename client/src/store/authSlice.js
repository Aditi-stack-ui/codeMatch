import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api';

const savedUser = () => {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
};

export const authenticate = createAsyncThunk('auth/authenticate', async ({ mode, form }, { rejectWithValue }) => {
  try {
    const res = await api.post(`/auth/${mode}`, form);
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Cannot reach the server');
  }
});

export const saveProfile = createAsyncThunk('auth/saveProfile', async (body, { rejectWithValue }) => {
  try {
    const res = await api.put('/auth/profile', body);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Could not save profile');
  }
});

const slice = createSlice({
  name: 'auth',
  initialState: { user: savedUser(), loading: false, error: '' },
  reducers: {
    clearUser(state) { state.user = null; },
    clearError(state) { state.error = ''; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(authenticate.pending, (s) => { s.loading = true; s.error = ''; })
      .addCase(authenticate.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(authenticate.rejected, (s, a) => { s.loading = false; s.error = a.payload || 'Something went wrong'; })
      .addCase(saveProfile.fulfilled, (s, a) => { s.user = a.payload; });
  },
});

export const { clearUser, clearError } = slice.actions;

export const logoutUser = () => (dispatch) => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  dispatch(clearUser());
};

export default slice.reducer;