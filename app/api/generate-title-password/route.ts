import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { createHash } from 'crypto';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'Нет user_id' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Проверяем, есть ли уже пароль
    const { data: existing } = await supabase
      .from('title_passwords')
      .select('id')
      .eq('user_id', userId)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'Пароль уже существует' }, { status: 400 });
    }

    // Генерируем случайный пароль
    const password = Math.random().toString(36).substring(2, 15) + 
                     Math.random().toString(36).substring(2, 15);
    const hash = createHash('sha256').update(password).digest('hex');

    await supabase
      .from('title_passwords')
      .insert({ user_id: userId, password_hash: hash });

    return NextResponse.json({ password });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Ошибка' }, { status: 500 });
  }
}
