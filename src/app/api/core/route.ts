import { supabase } from '@/lib/supabase'
import { NextRequest, NextResponse } from 'next/server'

// ══════════════════════════════════════
//              GET
// ══════════════════════════════════════

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const tenant_name = searchParams.get('tenant_name')

  let query = supabase.from('rentsy').select('*')

  if (type) query = query.eq('type', type)
  if (tenant_name) query = query.eq('tenant_name', tenant_name)

  const { data, error } = await query.order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data }, { status: 200 })
}

// ══════════════════════════════════════
//              POST
// ══════════════════════════════════════

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { type, tenant_name, room_number, status, description } = body

  if (!type || !tenant_name || !room_number || !status) {
    return NextResponse.json({ error: 'Field wajib tidak lengkap' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('rentsy')
    .insert([
      {
        type,
        tenant_name,
        room_number,
        status,
        description: description ?? null,
      },
    ])
    .select()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data }, { status: 201 })
}

// ══════════════════════════════════════
//              PATCH
// ══════════════════════════════════════

export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { id, status } = body

  if (!id || !status) {
    return NextResponse.json({ error: 'ID dan status wajib diisi' }, { status: 400 })
  }

  const VALID_STATUS = ['paid', 'pending', 'late', 'progress', 'done']

  if (!VALID_STATUS.includes(status)) {
    return NextResponse.json({ error: 'Status tidak valid' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('rentsy')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ data }, { status: 200 })
}