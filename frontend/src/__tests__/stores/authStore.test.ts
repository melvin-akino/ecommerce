import { act } from 'react';

// Mock js-cookie before importing store
jest.mock('js-cookie', () => ({
  set: jest.fn(),
  remove: jest.fn(),
  get: jest.fn(),
}));

jest.mock('@/lib/api', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    me: jest.fn(),
  },
}));

import Cookies from 'js-cookie';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

const mockUser = {
  id: 'user-uuid-1',
  first_name: 'Maria',
  last_name: 'Santos',
  email: 'maria@example.com',
  role: 'customer' as const,
};

beforeEach(() => {
  // Reset zustand store state between tests
  useAuthStore.setState({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: false,
    _hasHydrated: false,
  });
  jest.clearAllMocks();
});

describe('authStore — login', () => {
  test('sets user, token, and isAuthenticated on successful login', async () => {
    (authApi.login as jest.Mock).mockResolvedValue({
      data: { token: 'test-token-abc', user: mockUser },
    });

    await act(async () => {
      await useAuthStore.getState().login('maria@example.com', 'Password@123');
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.token).toBe('test-token-abc');
    expect(state.user).toEqual(mockUser);
    expect(Cookies.set).toHaveBeenCalledWith('token', 'test-token-abc', expect.any(Object));
  });

  test('sets isLoading false after completion', async () => {
    (authApi.login as jest.Mock).mockResolvedValue({ data: { token: 'tok', user: mockUser } });

    await act(async () => {
      await useAuthStore.getState().login('maria@example.com', 'Password@123');
    });

    expect(useAuthStore.getState().isLoading).toBe(false);
  });

  test('sets isLoading false even when login throws', async () => {
    (authApi.login as jest.Mock).mockRejectedValue(new Error('Network error'));

    await act(async () => {
      try {
        await useAuthStore.getState().login('bad@email.com', 'wrongpass');
      } catch (_) {}
    });

    expect(useAuthStore.getState().isLoading).toBe(false);
  });
});

describe('authStore — logout', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: mockUser, token: 'existing-token', isAuthenticated: true });
    (authApi.logout as jest.Mock).mockResolvedValue({});
  });

  test('clears user, token, and isAuthenticated', async () => {
    await act(async () => {
      await useAuthStore.getState().logout();
    });

    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(Cookies.remove).toHaveBeenCalledWith('token');
  });

  test('succeeds even if API call throws', async () => {
    (authApi.logout as jest.Mock).mockRejectedValue(new Error('Network error'));

    await act(async () => {
      await useAuthStore.getState().logout();
    });

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});

describe('authStore — setUser / setToken', () => {
  test('setUser marks authenticated', () => {
    act(() => useAuthStore.getState().setUser(mockUser));
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user).toEqual(mockUser);
  });

  test('setToken persists cookie and sets token', () => {
    act(() => useAuthStore.getState().setToken('new-token-123'));
    expect(useAuthStore.getState().token).toBe('new-token-123');
    expect(Cookies.set).toHaveBeenCalled();
  });
});

describe('authStore — fetchMe', () => {
  test('updates user on success', async () => {
    (authApi.me as jest.Mock).mockResolvedValue({ data: { user: mockUser } });

    await act(async () => {
      await useAuthStore.getState().fetchMe();
    });

    expect(useAuthStore.getState().user).toEqual(mockUser);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  test('clears auth state on failure', async () => {
    useAuthStore.setState({ user: mockUser, token: 'tok', isAuthenticated: true });
    (authApi.me as jest.Mock).mockRejectedValue(new Error('Unauthorized'));

    await act(async () => {
      await useAuthStore.getState().fetchMe();
    });

    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(Cookies.remove).toHaveBeenCalledWith('token');
  });
});

describe('authStore — _hasHydrated', () => {
  test('setHasHydrated updates flag', () => {
    act(() => useAuthStore.getState().setHasHydrated(true));
    expect(useAuthStore.getState()._hasHydrated).toBe(true);
  });
});
