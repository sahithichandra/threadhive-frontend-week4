import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {login,register} from "../services/authService";
const token = localStorage.getItem("token");
const localUser = localStorage.getItem("user");
const user = localUser ? JSON.parse(localUser) : null;

//Initial State
const initialState = {
  token,
  user,
  loading: false,
  error: null,
  registrationSuccess: false,
};

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (input, thunk) => {
    try {
        const data = await login(input);
        localStorage.setItem("token", data.token);
        const userjson =JSON.stringify(data.user);
        localStorage.setItem("user", userjson); 
        return data;
    } catch (err) {
        const message  = err.response?.data?.message || "Login failed";
      return thunk.rejectWithValue(message);
    }
  },
);

export const registerUser = createAsyncThunk(
  'auth/registerUser',
  async (input, thunk) => {
    try {
      const data = await register(input);
      return data
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Registration failed'
      return thunk.rejectWithValue(message)
    }
  }
)
// export const saveUser = () => () => {}
export function saveUser (user) {
  const userJson = JSON.stringify(user);
  localStorage.setItem('user', userJson);
  return function (dispatch) {
    const action = authSlice.actions.setUser(user)
    dispatch(action)
  }
}
export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return function (dispatch) {
    const action = authSlice.actions.logout()
    dispatch(action);
  }
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthState: (state) => {
      state.loading = false
      state.error = null
      state.registrationSuccess = false
    },
    logout: (state) => {
      state.token = null
      state.user = null
      state.loading = false
      state.error = null
      state.registrationSuccess = false
    },
    setUser: (state, action) => {
      state.user = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.token
        state.user = action.payload.user
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.loading = false
        state.registrationSuccess = true
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
  }
})
export default authSlice.reducer;
export const clearAuthState = authSlice.actions.clearAuthState;




