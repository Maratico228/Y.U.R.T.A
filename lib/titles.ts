import { createClient } from '@supabase/supabase-js';

export async function checkAndAwardTitles(userId: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: posts } = await supabase
    .from('posts')
    .select('id, parent_id, board_slug, image_url, content, created_at')
    .eq('user_id', userId);

  if (!posts || posts.length === 0) return;

  const threads = posts.filter(p => !p.parent_id);
  const replies = posts.filter(p => p.parent_id);
  const boards = new Set(posts.map(p => p.board_slug));
  const images = posts.filter(p => p.image_url && /\.(jpg|jpeg|png|gif|webp)/i.test(p.image_url));
  const audios = posts.filter(p => p.image_url && /\.(mp3|wav|ogg|m4a)/i.test(p.image_url));
  const hasNightPost = posts.some(p => {
    const h = new Date(p.created_at).getHours();
    return h >= 0 && h < 5;
  });
  const hasLongPost = posts.some(p => p.content && p.content.length > 1000);

  const stats = {
    post_count: threads.length,
    reply_count: replies.length,
    boards_count: boards.size,
    night_post: hasNightPost ? 1 : 0,
    audio_count: audios.length,
    image_count: images.length,
    long_post: hasLongPost ? 1 : 0,
  };

  const { data: owned } = await supabase
    .from('user_titles')
    .select('title_id')
    .eq('user_id', userId);
  const ownedIds = new Set((owned || []).map((o: any) => o.title_id));

  const { data: allTitles } = await supabase.from('titles').select('*');
  if (!allTitles) return;

  const toAward = allTitles.filter((t: any) =>
    !ownedIds.has(t.id) && stats[t.condition_type as keyof typeof stats] >= t.condition_value
  );

  if (toAward.length > 0) {
    await supabase.from('user_titles').insert(
      toAward.map((t: any) => ({ user_id: userId, title_id: t.id }))
    );
  }

  return toAward;
}

export async function getUserTitles(userId: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  const { data } = await supabase
    .from('user_titles')
    .select('title_id, is_active, titles(*)')
    .eq('user_id', userId);
  return (data || []).map((d: any) => ({ ...d.titles, is_active: d.is_active })).filter((t: any) => t.id);
}

export async function activateTitle(userId: string, titleId: number) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: activeCount } = await supabase
    .from('user_titles')
    .select('id', { count: 'exact' })
    .eq('user_id', userId)
    .eq('is_active', true);

  if (activeCount && activeCount.length >= 3) {
    return { error: 'Максимум 3 активных титула' };
  }

  await supabase
    .from('user_titles')
    .update({ is_active: true })
    .eq('user_id', userId)
    .eq('title_id', titleId);

  return { success: true };
}

export async function deactivateTitle(userId: string, titleId: number) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  await supabase
    .from('user_titles')
    .update({ is_active: false })
    .eq('user_id', userId)
    .eq('title_id', titleId);

  return { success: true };
}
