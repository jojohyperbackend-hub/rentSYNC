'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

const AVAILABLE_ROOMS = [
  { room_number: 'A1', description: 'Kamar standar, lantai 1' },
  { room_number: 'A2', description: 'Kamar standar, lantai 1' },
  { room_number: 'A3', description: 'Kamar luas, lantai 1' },
  { room_number: 'B1', description: 'Kamar standar, lantai 2' },
  { room_number: 'B2', description: 'Kamar standar, lantai 2' },
  { room_number: 'B3', description: 'Kamar luas, lantai 2' },
]

export default function RoomPage() {
  const { session, isTenant, isLoading } = useAuth()
  const router = useRouter()

  const [selected, setSelected] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  // ══════════════════════════════════════
  //              GUARD
  // ══════════════════════════════════════

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm font-bold text-black">Memuat...</p>
      </div>
    )
  }

  if (!session || !isTenant) {
    router.push('/login')
    return null
  }

  // ══════════════════════════════════════
  //              SUBMIT
  // ══════════════════════════════════════

  const handleBooking = async () => {
    if (!selected) return
    setSubmitting(true)
    setError('')

    const res = await fetch('/api/core', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'room',
        tenant_name: session.user?.name ?? '',
        room_number: selected,
        status: 'booked',
        description: null,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error ?? 'Gagal memesan kamar.')
      setSubmitting(false)
      return
    }

    setSuccess(true)
    setSubmitting(false)
  }

  // ══════════════════════════════════════
  //              SUCCESS STATE
  // ══════════════════════════════════════

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center space-y-4 max-w-sm">
          <div className="text-4xl">✓</div>
          <h2 className="text-xl font-black text-black">Kamar Berhasil Dipesan!</h2>
          <p className="text-sm font-bold text-black">
            Kamar <span className="underline">{selected}</span> sudah dipesan atas nama{' '}
            <span className="underline">{session.user?.name}</span>.
          </p>
          <p className="text-xs font-bold text-gray-500">
            Hubungi owner untuk konfirmasi lebih lanjut.
          </p>
          <button
            onClick={() => router.push('/dashboard')}
            className="bg-black text-white text-sm font-black px-6 py-2 rounded hover:bg-gray-800 transition"
          >
            Kembali ke Dashboard
          </button>
        </div>
      </div>
    )
  }

  // ══════════════════════════════════════
  //              MAIN VIEW
  // ══════════════════════════════════════

  return (
    <div className="min-h-screen bg-white p-6 max-w-2xl mx-auto">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black text-black">RentSync</h1>
          <p className="text-sm font-bold text-black">Pesan Kamar</p>
        </div>
        <button
          onClick={() => router.push('/dashboard')}
          className="text-sm font-black text-white bg-black px-4 py-2 rounded hover:bg-gray-800 transition"
        >
          Kembali
        </button>
      </div>

      {/* PILIH KAMAR */}
      <section className="mb-8">
        <h2 className="text-base font-black text-black mb-4">Pilih Kamar Tersedia</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {AVAILABLE_ROOMS.map((room) => (
            <button
              key={room.room_number}
              onClick={() => setSelected(room.room_number)}
              className={`border rounded-lg p-4 text-left transition ${
                selected === room.room_number
                  ? 'border-black bg-black text-white'
                  : 'border-gray-200 bg-white hover:border-black'
              }`}
            >
              <p className={`text-lg font-black ${selected === room.room_number ? 'text-white' : 'text-black'}`}>
                {room.room_number}
              </p>
              <p className={`text-xs font-bold mt-1 ${selected === room.room_number ? 'text-gray-300' : 'text-gray-500'}`}>
                {room.description}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* DETAIL PILIHAN */}
      {selected && (
        <section className="mb-8 border rounded-lg p-4 bg-gray-50">
          <h2 className="text-base font-black text-black mb-2">Detail Pemesanan</h2>
          <div className="space-y-1 text-sm">
            <p className="font-bold text-black">Nama Pemesan : <span className="font-black">{session.user?.name}</span></p>
            <p className="font-bold text-black">Kamar dipilih : <span className="font-black">{selected}</span></p>
            <p className="font-bold text-black">Status : <span className="font-black">booked</span></p>
          </div>
        </section>
      )}

      {/* ERROR */}
      {error && (
        <p className="text-sm font-bold text-red-500 mb-4">{error}</p>
      )}

      {/* TOMBOL PESAN */}
      <button
        onClick={handleBooking}
        disabled={!selected || submitting}
        className="w-full bg-black text-white text-sm font-black py-3 rounded hover:bg-gray-800 disabled:opacity-40 transition"
      >
        {submitting ? 'Memproses...' : 'Pesan Sekarang'}
      </button>

    </div>
  )
}