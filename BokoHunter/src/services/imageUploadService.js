import { supabase } from '../../supabase.js';

const BUCKET_NAME = 'post-images';

function generateFileName(extension = 'jpg') {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 10);
  return `${timestamp}_${random}.${extension}`;
}

export async function uploadImage(uri) {
  try {
    const response = await fetch(uri);
    if (!response.ok) {
      return { success: false, error: `Failed to read file (${response.status}).` };
    }
    const arrayBuffer = await response.arrayBuffer();

    const fileName = generateFileName('jpg');
    const filePath = `uploads/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, arrayBuffer, {
        contentType: 'image/jpeg',
        upsert: false,
      });

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);
    return { success: true, publicUrl: urlData.publicUrl };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
