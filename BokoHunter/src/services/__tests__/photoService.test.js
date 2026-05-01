// ─── Mocks ───
const mockInsert = jest.fn();
const mockSelect = jest.fn();
const mockSingle = jest.fn();

jest.mock('../../../supabase.js', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: mockInsert.mockReturnValue({
        select: mockSelect.mockReturnValue({
          single: mockSingle,
        }),
      }),
    })),
  },
}));

jest.mock('../imageUploadService.js', () => ({
  uploadImage: jest.fn(),
}));

import { submitPost } from '../photoService';
import { uploadImage } from '../imageUploadService.js';

// ─── Helpers ───
const FAKE_USER_ID = 'usr-1234-abcd';
const FAKE_LAT = 29.8884;
const FAKE_LNG = -97.9384;
const FAKE_URI = 'file:///photo.jpg';
const FAKE_PUBLIC_URL = 'https://example.supabase.co/storage/v1/photo.jpg';

const FAKE_PHOTO_ROW = {
  id: 'photo-001',
  user_id: FAKE_USER_ID,
  image_url: FAKE_PUBLIC_URL,
  latitude: FAKE_LAT,
  longitude: FAKE_LNG,
  timestamp: expect.any(String),
};

const FAKE_POST_ROW = {
  id: 'post-001',
  photo_id: 'photo-001',
  title: 'Test Post',
  description: null,
  tags: [],
};

beforeEach(() => {
  jest.clearAllMocks();

  uploadImage.mockResolvedValue({ success: true, publicUrl: FAKE_PUBLIC_URL });

  // First call → photos insert, second call → posts insert
  mockSingle
    .mockResolvedValueOnce({ data: FAKE_PHOTO_ROW, error: null })
    .mockResolvedValueOnce({ data: FAKE_POST_ROW, error: null });
});

// ─────────────────────── Tests ───────────────────────
describe('photoService.submitPost', () => {
  const metadata = {
    user_id: FAKE_USER_ID,
    title: 'Test Post',
    description: '',
    tags: [],
    latitude: FAKE_LAT,
    longitude: FAKE_LNG,
  };

  // ─── 1. Coordinate Persistence ───
  it('returns the same latitude and longitude provided in input', async () => {
    const result = await submitPost(FAKE_URI, metadata);

    expect(result.success).toBe(true);
    expect(result.data.photo.latitude).toBe(FAKE_LAT);
    expect(result.data.photo.longitude).toBe(FAKE_LNG);
  });

  // ─── 2. User ID Association ───
  it('associates user_id with the photo record in the return data', async () => {
    const result = await submitPost(FAKE_URI, metadata);

    expect(result.success).toBe(true);
    expect(result.data.photo.user_id).toBe(FAKE_USER_ID);
    expect(result.data.post.photo_id).toBe(FAKE_PHOTO_ROW.id);
  });
});
