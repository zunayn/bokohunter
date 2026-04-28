import { supabase } from '../../supabase.js';
import { uploadImage } from './imageUploadService.js';


export async function createPhotoRecord(photoData) {
  const { photo_id, title, description, tags, user_id, coords, event_id } = postData;

  const row = { image_url, timestamp };
  if (user_id) row.user_id = user_id;
  if (event_id) row.event_id = event_id;
  if (coords) row.coords = coords;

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
  const { photo_id, title, description, tags, user_id, coords } = postData;

  const row = { 
    photo_id, 
    title, 
    description: description || null, 
    tags: tags || [],
    user_id,
    coords,
    event_id: event_id || null
  };
  if (user_id) row.user_id = user_id;
  if (coords) row.coords = coords;

  const { data, error } = await supabase
    .from('posts')
    .insert([row])
    .select()
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data };
}


export async function submitPost(uri, metadata) {
  const uploadResult = await uploadImage(uri);

  const coordsString = (metadata.longitude && metadata.latitude) 
  ? `POINT(${metadata.longitude} ${metadata.latitude})` 
  : null;

  if (!uploadResult.success) {
    return { success: false, error: uploadResult.error };
  }

  const photoResult = await createPhotoRecord({
    user_id: metadata.user_id,
    image_url: uploadResult.publicUrl,
    timestamp: new Date().toISOString(),
    event_id: metadata.event_id,
    coords: coordsString,
  });
  if (!photoResult.success) {
    return { success: false, error: photoResult.error };
  }

  const postResult = await createPostRecord({
    photo_id: photoResult.data.id,
    user_id: metadata.user_id,
    title: metadata.title,
    description: metadata.description,
    tags: metadata.tags,
    coords: coordsString,
    event_id: metadata.event_id,
  });
  if (!postResult.success) {
    return { success: false, error: postResult.error };
  }

  return { success: true, data: { photo: photoResult.data, post: postResult.data } };
}

export const DEFAULT_PAGE_SIZE = 10;

export async function fetchPosts(page = 0, pageSize = DEFAULT_PAGE_SIZE, currentUserId = null) {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  const { data, error, count } = await supabase
    .from('posts')
    .select(
      'id, title, description, tags, created_at, user_id, profiles(username, display_name), photos(image_url, user_id), likes(count)',
      { count: 'exact' }
    )
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) {
    return { success: false, error: error.message };
  }

  const postIds = [];
  const posts = [];

  for (let i = 0; i < data.length; i++) {
    const post = data[i];
    postIds.push(post.id);
    
    const uid = post.user_id ?? post.photos?.user_id ?? null;
    const likeCount = post.likes?.[0]?.count ?? 0;
    
    posts.push({
      id: post.id,
      title: post.title,
      description: post.description,
      tags: post.tags,
      imageUri: post.photos?.image_url,
      userId: uid,
      username: post.profiles?.username ?? null,
      displayName: post.profiles?.display_name ?? null,
      createdAt: post.created_at,
      likeCount,
      userLiked: false // Default to false
    });
  }

  if (currentUserId && postIds.length > 0) {
    const { data: likesData, error: likesError } = await supabase
      .from('likes')
      .select('post_id')
      .eq('user_id', currentUserId)
      .in('post_id', postIds);

    if (!likesError && likesData) {
      const userLikedSet = new Set(likesData.map(l => l.post_id));
      for (let i = 0; i < posts.length; i++) {
        if (userLikedSet.has(posts[i].id)) {
          posts[i].userLiked = true;
        }
      }
    }
  }

  return { success: true, data: posts, hasMore: to < count - 1 };
}
