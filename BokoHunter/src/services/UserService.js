import { supabase } from '../../supabase.js';

export const savePushToken = async (userId, token) => {
  if (!userId || typeof userId !== 'string' || !token) {
    console.warn("Missing or invalid userId/token. Skipping Supabase sync.");
    return null;
  }

  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ expo_push_token: token })
      .eq('id', userId);

    if (error) throw error;

    console.log('✅ Token saved to Supabase for user:', userId);
    return data;
  } catch (error) {
    console.error('❌ Error saving push token to Supabase:', error.message);
    return null;
  }
};