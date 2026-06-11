import { NextResponse } from 'next/server'
import { createClient as createServerClient } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: Request) {
  // Verify caller is admin
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { email, password, full_name, phone, bio } = await req.json()

  // Use service role to create user
  const adminSupabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const { data: newUser, error: authError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { full_name, phone, role: 'master' },
    email_confirm: true,
  })

  if (authError) return NextResponse.json({ error: authError.message }, { status: 400 })

  // Update profile role
  await adminSupabase.from('profiles').update({ role: 'master', full_name, phone }).eq('id', newUser.user.id)

  // Create master record
  const { error: masterError } = await adminSupabase.from('masters').insert({
    user_id: newUser.user.id,
    bio: bio || null,
  })

  if (masterError) return NextResponse.json({ error: masterError.message }, { status: 400 })

  return NextResponse.json({ success: true })
}
