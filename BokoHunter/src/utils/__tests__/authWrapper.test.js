// ─── Mocks ───
const mockGetSession = jest.fn();

jest.mock('../../../supabase', () => ({
  supabase: {
    auth: {
      getSession: (...args) => mockGetSession(...args),
    },
  },
}));

import { getUserId } from '../authWrapper';

// ─── Helpers ───
const FAKE_UUID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';

beforeEach(() => {
  jest.clearAllMocks();
});

// ─────────────────────── Tests ───────────────────────
describe('authWrapper.getUserId', () => {
  // ─── 1. Valid Session ───
  it('returns the correct UUID when a mocked Supabase session is present', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: { user: { id: FAKE_UUID } } },
    });

    const result = await getUserId();

    expect(result).toBe(FAKE_UUID);
  });

  // ─── 2. No Session ───
  it('returns null when the session is empty or undefined', async () => {
    mockGetSession.mockResolvedValue({
      data: { session: null },
    });

    const result = await getUserId();

    expect(result).toBeNull();
  });
});
