import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const { email, display_name, role } = await request.json()
  if (!email || !display_name || !role) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) {
    return NextResponse.json(
      { error: 'ยังไม่ได้ตั้งค่า SUPABASE_SERVICE_ROLE_KEY — กรุณาสร้าง user ผ่าน Supabase Dashboard แทน' },
      { status: 501 }
    )
  }

  const { createClient } = await import('@supabase/supabase-js')
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    serviceKey,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )

  const tempPassword = Math.random().toString(36).slice(-10) + 'Aa1!'
  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { display_name, role },
  })

  if (authError || !authData.user) {
    return NextResponse.json({ error: authError?.message ?? 'Failed to create user' }, { status: 500 })
  }

  const { error: profileError } = await supabase.from('profiles').insert({
    id: authData.user.id,
    email,
    display_name,
    role,
    active: true,
    created_at: new Date().toISOString(),
  })

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 })
  }

  return NextResponse.json({ success: true, userId: authData.user.id })
}
