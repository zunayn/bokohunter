import { fetchSearchResults } from '../src/services/SearchService';
import { supabase } from '../supabase';

// Utilize the global Supabase mock
jest.mock('../supabase', () => ({
  supabase: {
    rpc: jest.fn()
  }
}));

describe('SearchService.fetchSearchResults', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('Returns a properly structured array when the RPC call succeeds', async () => {
    const mockData = [
      { id: '1', title_or_name: 'Impromptu Volleyball', search_type: 'event', extra_info: 'sports' }
    ];
    // Simulate a successful database hit
    supabase.rpc.mockResolvedValueOnce({ data: mockData, error: null });

    const result = await fetchSearchResults('Volleyball');
    
    expect(supabase.rpc).toHaveBeenCalledWith('search_boko_hunter', { search_term: 'Volleyball' });
    expect(result.data).toEqual(mockData);
    expect(result.data[0]).toHaveProperty('id');
    expect(result.data[0]).toHaveProperty('title_or_name');
    expect(result.data[0]).toHaveProperty('search_type');
    expect(result.data[0]).toHaveProperty('extra_info');
  });

  it('Returns an empty array [] when search_term is under 2 characters or undefined', async () => {
    const resultUndefined = await fetchSearchResults();
    const resultShort = await fetchSearchResults('A');

    expect(resultUndefined.data).toEqual([]);
    expect(resultShort.data).toEqual([]);
    // Ensure we are saving compute by NOT calling Supabase
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it('Catches and returns a defined error object when the Supabase network request fails', async () => {
    const mockError = { message: 'Network Timeout', code: '500' };
    // Simulate a database failure
    supabase.rpc.mockResolvedValueOnce({ data: null, error: mockError });

    const result = await fetchSearchResults('Volleyball');
    
    expect(result.error).toEqual(mockError);
    expect(result.data).toBeNull();
  });
});