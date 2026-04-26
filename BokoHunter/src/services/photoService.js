import { supabase } from '../../supabase.js';
import { uploadImage } from './imageUploadService.js';


export async function createPhotoRecord(photoData) {
  const { user_id, image_url, timestamp, event_id, latitude, longitude } = photoData;

  const row = { image_url, timestamp };
  if (user_id) row.user_id = user_id;
  if (event_id) row.event_id = event_id;
  if (latitude != null) row.latitude = latitude;
  if (longitude != null) row.longitude = longitude;

  const { data, error } = await supabase
    .from('photos')
    .insert([row])
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}


export async function createPostRecord(postData) {
  const { photo_id, title, description, tags } = postData;

  const { data, error } = await supabase
    .from('posts')
    .insert([{ photo_id, title, description: description || null, tags: tags || [] }])
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}


export async function submitPost(uri, metadata) {
  const uploadResult = await uploadImage(uri);
  if (!uploadResult.success) {
    return { success: false, error: uploadResult.error };
  }

  const photoResult = await createPhotoRecord({
    user_id: metadata.user_id,
    image_url: uploadResult.publicUrl,
    timestamp: new Date().toISOString(),
    event_id: metadata.event_id,
    latitude: metadata.latitude,
    longitude: metadata.longitude,
  });
  if (!photoResult.success) {
    return { success: false, error: photoResult.error };
  }

  const postResult = await createPostRecord({
    photo_id: photoResult.data.id,
    title: metadata.title,
    description: metadata.description,
    tags: metadata.tags,
  });
  if (!postResult.success) {
    return { success: false, error: postResult.error };
  }

  return { success: true, data: { photo: photoResult.data, post: postResult.data } };
}

const DEFAULT_PAGE_SIZE = 10;

export async function fetchPosts(page = 0, pageSize = DEFAULT_PAGE_SIZE) {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('posts')
    .select('id, title, description, tags, created_at, photos(image_url, user_id)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    return { success: false, error: error.message };
  }

  const userIds = [...new Set(data.map(p => p.photos?.user_id).filter(Boolean))];

  let profileMap = {};
  if (userIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, username, display_name')
      .in('id', userIds);
    if (profiles) {
      profileMap = Object.fromEntries(profiles.map(p => [p.id, p]));
    }
  }

  const posts = data.map(post => {
    const uid = post.photos?.user_id ?? null;
    const profile = uid ? profileMap[uid] : null;
    return {
      id: post.id,
      title: post.title,
      description: post.description,
      tags: post.tags,
      imageUri: post.photos?.image_url,
      userId: uid,
      username: profile?.username ?? null,
      displayName: profile?.display_name ?? null,
      createdAt: post.created_at,
    };
  });

  return { success: true, data: posts, hasMore: to < count - 1 };
}
