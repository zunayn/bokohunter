import { supabase } from '../../supabase';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';

const BUCKET = 'chat-images';

function generateFileName(ext = 'jpg') {
  const ts = Date.now();
  const rand = Math.random().toString(36).substring(2, 10);
  return `${ts}_${rand}.${ext}`;
}

/**
 * Uploads a local image URI to the chat-images storage bucket.
 * Returns { success, publicUrl } or { success: false, error }.
 */
export async function uploadChatImage(uri) {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' });
    const filePath = `uploads/${generateFileName('jpg')}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, decode(base64), {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) return { success: false, error: uploadError.message };

    const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(filePath);
    return { success: true, publicUrl: urlData.publicUrl };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

/**
 * Opens the device image picker and uploads the selected image.
 * Returns { success, publicUrl, localUri } or { success: false, error/cancelled }.
 */
export async function pickAndUploadChatImage() {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    return { success: false, error: 'Photo library permission is required.' };
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: false,
  });

  if (result.canceled) return { success: false, cancelled: true };

  const asset = result.assets[0];
  const upload = await uploadChatImage(asset.uri);

  if (!upload.success) return upload;
  return { success: true, publicUrl: upload.publicUrl, localUri: asset.uri };
}
