import { supabase } from '../../supabase';

export const fetchSearchResults = async (searchTerm) => {
  // Guard clause: Don't query the database for empty or 1-character strings
  if (!searchTerm || searchTerm.length < 2) {
    return { data: [], error: null };
  }

  try {
    const { data, error } = await supabase.rpc('search_boko_hunter', {
      search_term: searchTerm
    });

    if (error) {
      console.error('Supabase Search Error:', error);
      return { data: null, error };
    }

    return { data: data || [], error: null };
  } catch (err) {
    console.error('Unexpected Search Error:', err);
    return { data: null, error: err };
  }
};