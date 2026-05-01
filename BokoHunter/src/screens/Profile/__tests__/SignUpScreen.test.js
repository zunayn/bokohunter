// ─── Mocks ───
const mockSignUp = jest.fn();
const mockInsert = jest.fn();

jest.mock('../../../../supabase', () => ({
  supabase: {
    auth: {
      signUp: (...args) => mockSignUp(...args),
    },
    from: jest.fn(() => ({
      insert: mockInsert.mockResolvedValue({ error: null }),
    })),
  },
  isValidTxStateEmail: (email) =>
    email.endsWith('@txstate.edu') || email.endsWith('@students.txstate.edu'),
}));

jest.mock('@expo/vector-icons', () => {
  const { View } = require('react-native');
  return { Ionicons: (props) => <View {...props} /> };
});

jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return { SafeAreaView: ({ children, ...props }) => <View {...props}>{children}</View> };
});

jest.mock('../FloatingInput', () => {
  const { TextInput, Text, View } = require('react-native');
  return ({ label, value, onChangeText, ...rest }) => (
    <View>
      <Text>{label}</Text>
      <TextInput testID={`input-${label}`} value={value} onChangeText={onChangeText} {...rest} />
    </View>
  );
});

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import SignUpScreen from '../SignUpScreen';

// ─── Helpers ───
const FAKE_USER_ID = 'aaa-bbb-ccc-ddd';

beforeEach(() => {
  jest.clearAllMocks();
});

// ─────────────────────── Tests ───────────────────────
describe('SignUpScreen.handleSignUp', () => {
  // ─── 1. Profile Synchronization ───
  it('triggers a profiles table insertion after a successful auth.signUp', async () => {
    mockSignUp.mockResolvedValue({
      data: { user: { id: FAKE_USER_ID } },
      error: null,
    });

    const { getByTestId, getByText } = render(<SignUpScreen />);

    fireEvent.changeText(getByTestId('input-Full Name'), 'Test User');
    fireEvent.changeText(getByTestId('input-Texas State University Email'), 'testuser@txstate.edu');
    fireEvent.changeText(getByTestId('input-Password'), 'Password123');
    fireEvent.changeText(getByTestId('input-Confirm Password'), 'Password123');

    fireEvent.press(getByText('Create Account'));

    await waitFor(() => {
      expect(mockSignUp).toHaveBeenCalledTimes(1);
      expect(mockInsert).toHaveBeenCalledWith({
        id: FAKE_USER_ID,
        username: 'testuser',
        display_name: 'Test User',
      });
    });
  });

  // ─── 2. Email Validation Error ───
  it('shows an error when a non-TxState email is entered', async () => {
    const { getByTestId, getByText } = render(<SignUpScreen />);

    fireEvent.changeText(getByTestId('input-Full Name'), 'Test User');
    fireEvent.changeText(getByTestId('input-Texas State University Email'), 'user@gmail.com');
    fireEvent.changeText(getByTestId('input-Password'), 'Password123');
    fireEvent.changeText(getByTestId('input-Confirm Password'), 'Password123');

    fireEvent.press(getByText('Create Account'));

    await waitFor(() => {
      expect(getByText('Must be a @txstate.edu or @students.txstate.edu email.')).toBeTruthy();
    });

    expect(mockSignUp).not.toHaveBeenCalled();
  });
});
