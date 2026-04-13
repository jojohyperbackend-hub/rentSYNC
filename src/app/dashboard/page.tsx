'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

type Record = {
  id: string
  type: string
  tenant_name: string
  room_number: string
  status: string
  description: string | null
  created_at: string
  updated_at: string
}

const STATUS_PAYMENT = ['paid', 'pending', 'late']
const STATUS_REPORT = ['pending', 'progress', 'done']

const BADGE_PAYMENT: Record<string, string> = {
  paid: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  late: 'bg-red-100 text-red-700',
}

const BADGE_REPORT: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  progress: 'bg-blue-100 text-blue-700',
  done: 'bg-green-100 text-green-700',
}

const BADGE_ROOM: Record<string, string> = {
  booked: 'bg-blue-100 text-blue-700',
}

export default function DashboardPage() {
  const { session, isOwner, isTenant, isLoading, logout } = useAuth()
  const router = useRouter()

  const [payments, setPayments] = useState<Record[]>([])
  const [reports, setReports] = useState<Record[]>([])
  const [rooms, setRooms] = useState<Record[]>([])
  const [reportForm, setReportForm] = useState({ description: '' })
  const [fetching, setFetching] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // ══════════════════════════════════════
  //              FETCH DATA
  // ══════════════════════════════════════

  const fetchData = async () => {
    setFetching(true)

    if (isOwner) {
      const [payRes, repRes, roomRes] = await Promise.all([
        fetch('/api/core?type=payment'),
        fetch('/api/core?type=report'),
        fetch('/api/core?type=room'),
      ])
      const payData = await payRes.json()
      const repData = await repRes.json()
      const roomData = await roomRes.json()
      setPayments(payData.data ?? [])
      setReports(repData.data ?? [])
      setRooms(roomData.data ?? [])
    }

    if (isTenant) {
      const name = session?.user?.name ?? ''
      const [payRes, repRes, roomRes] = await Promise.all([
        fetch(`/api/core?type=payment&tenant_name=${name}`),
        fetch(`/api/core?type=report&tenant_name=${name}`),
        fetch(`/api/core?type=room&tenant_name=${name}`),
      ])
      const payData = await payRes.json()
      const repData = await repRes.json()
      const roomData = await roomRes.json()
      setPayments(payData.data ?? [])
      setReports(repData.data ?? [])
      setRooms(roomData.data ?? [])
    }

    setFetching(false)
  }

  useEffect(() => {
    if (!isLoading) fetchData()
  }, [isLoading])

  // ══════════════════════════════════════
  //         OWNER - PATCH STATUS
  // ══════════════════════════════════════

  const handleStatusChange = async (id: string, status: string) => {
    await fetch('/api/core', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    fetchData()
  }

  // ══════════════════════════════════════
  //         TENANT - KIRIM LAPORAN
  // ══════════════════════════════════════

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    const name = session?.user?.name ?? ''

    await fetch('/api/core', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'report',
        tenant_name: name,
        room_number: payments[0]?.room_number ?? rooms[0]?.room_number ?? '-',
        status: 'pending',
        description: reportForm.description,
      }),
    })

    setReportForm({ description: '' })
    setSubmitting(false)
    fetchData()
  }

  // ══════════════════════════════════════
  //              GUARD
  // ══════════════════════════════════════

  if (isLoading || fetching) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <p className="text-sm font-bold text-black">Memuat data...</p>
      </div>
    )
  }

  if (!session) {
    router.push('/login')
    return null
  }

  // ══════════════════════════════════════
  //              NAVBAR OWNER
  // ══════════════════════════════════════

  const NavbarOwner = () => (
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-2xl font-black text-black">RentSync</h1>
        <p className="text-sm font-bold text-black">Dashboard Owner</p>
      </div>
      <button
        onClick={logout}
        className="text-sm font-black text-white bg-black px-4 py-2 rounded hover:bg-gray-800 transition"
      >
        Logout
      </button>
    </div>
  )

  // ══════════════════════════════════════
  //              NAVBAR TENANT
  // ══════════════════════════════════════

  const NavbarTenant = () => (
    <div className="flex justify-between items-center mb-8">
      <div>
        <h1 className="text-2xl font-black text-black">RentSync</h1>
        <p className="text-sm font-bold text-black">Dashboard Tenant</p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => router.push('/room')}
          className="text-sm font-black text-black bg-white border border-black px-4 py-2 rounded hover:bg-gray-100 transition"
        >
          Pesan Kamar
        </button>
        <button
          onClick={logout}
          className="text-sm font-black text-white bg-black px-4 py-2 rounded hover:bg-gray-800 transition"
        >
          Logout
        </button>
      </div>
    </div>
  )

  // ══════════════════════════════════════
  //           OWNER VIEW
  // ══════════════════════════════════════

  if (isOwner) {
    return (
      <div className="min-h-screen bg-white p-6 max-w-5xl mx-auto">
        <NavbarOwner />

        {/* KAMAR DIPESAN */}
        <section className="mb-10">
          <h2 className="text-base font-black text-black mb-4">Kamar Dipesan</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Tenant</th>
                  <th className="p-3 text-left font-black text-black">Kamar</th>
                  <th className="p-3 text-left font-black text-black">Status</th>
                  <th className="p-3 text-left font-black text-black">Tanggal Pesan</th>
                </tr>
              </thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center font-bold text-black">
                      Belum ada pemesanan kamar.
                    </td>
                  </tr>
                ) : (
                  rooms.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black">{r.tenant_name}</td>
                      <td className="p-3 font-bold text-black">{r.room_number}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_ROOM[r.status] ?? 'bg-gray-100 text-black'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-black">
                        {new Date(r.created_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* PAYMENTS */}
        <section className="mb-10">
          <h2 className="text-base font-black text-black mb-4">Status Pembayaran</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Tenant</th>
                  <th className="p-3 text-left font-black text-black">Kamar</th>
                  <th className="p-3 text-left font-black text-black">Status</th>
                  <th className="p-3 text-left font-black text-black">Ubah Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center font-bold text-black">
                      Belum ada data pembayaran.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black">{p.tenant_name}</td>
                      <td className="p-3 font-bold text-black">{p.room_number}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_PAYMENT[p.status] ?? 'bg-gray-100 text-black'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          defaultValue={p.status}
                          onChange={(e) => handleStatusChange(p.id, e.target.value)}
                          className="border rounded px-2 py-1 text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          {STATUS_PAYMENT.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* REPORTS */}
        <section>
          <h2 className="text-base font-black text-black mb-4">Laporan Maintenance</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Tenant</th>
                  <th className="p-3 text-left font-black text-black">Kamar</th>
                  <th className="p-3 text-left font-black text-black">Deskripsi</th>
                  <th className="p-3 text-left font-black text-black">Status</th>
                  <th className="p-3 text-left font-black text-black">Ubah Status</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-4 text-center font-bold text-black">
                      Belum ada laporan masuk.
                    </td>
                  </tr>
                ) : (
                  reports.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black">{r.tenant_name}</td>
                      <td className="p-3 font-bold text-black">{r.room_number}</td>
                      <td className="p-3 font-bold text-black max-w-xs">{r.description ?? '-'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_REPORT[r.status] ?? 'bg-gray-100 text-black'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3">
                        <select
                          defaultValue={r.status}
                          onChange={(e) => handleStatusChange(r.id, e.target.value)}
                          className="border rounded px-2 py-1 text-sm font-bold text-black focus:outline-none focus:ring-2 focus:ring-black"
                        >
                          {STATUS_REPORT.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    )
  }

  // ══════════════════════════════════════
  //           TENANT VIEW
  // ══════════════════════════════════════

  if (isTenant) {
    return (
      <div className="min-h-screen bg-white p-6 max-w-3xl mx-auto">
        <NavbarTenant />

        {/* KAMAR DIPESAN */}
        <section className="mb-10">
          <h2 className="text-base font-black text-black mb-4">Kamar Dipesan</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Kamar</th>
                  <th className="p-3 text-left font-black text-black">Status</th>
                  <th className="p-3 text-left font-black text-black">Tanggal Pesan</th>
                </tr>
              </thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center font-bold text-black">
                      Belum ada kamar yang dipesan.
                    </td>
                  </tr>
                ) : (
                  rooms.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black">{r.room_number}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_ROOM[r.status] ?? 'bg-gray-100 text-black'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-black">
                        {new Date(r.created_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* INFO KAMAR & PEMBAYARAN */}
        <section className="mb-10">
          <h2 className="text-base font-black text-black mb-4">Info Kamar</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Kamar</th>
                  <th className="p-3 text-left font-black text-black">Status Bayar</th>
                  <th className="p-3 text-left font-black text-black">Terakhir Update</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center font-bold text-black">
                      Belum ada data pembayaran.
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black">{p.room_number}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_PAYMENT[p.status] ?? 'bg-gray-100 text-black'}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-black">
                        {new Date(p.updated_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* FORM LAPORAN */}
        <section className="mb-10">
          <h2 className="text-base font-black text-black mb-4">Kirim Laporan</h2>
          <div className="border rounded-lg p-4">
            <form onSubmit={handleSubmitReport} className="space-y-3">
              <textarea
                value={reportForm.description}
                onChange={(e) => setReportForm({ description: e.target.value })}
                placeholder="Deskripsikan masalah yang kamu alami..."
                required
                className="w-full border rounded p-3 text-sm font-bold text-black placeholder:font-normal placeholder:text-gray-400 h-28 resize-none focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-black text-white text-sm font-black px-5 py-2 rounded hover:bg-gray-800 disabled:opacity-50 transition"
              >
                {submitting ? 'Mengirim...' : 'Kirim Laporan'}
              </button>
            </form>
          </div>
        </section>

        {/* HISTORI LAPORAN */}
        <section>
          <h2 className="text-base font-black text-black mb-4">Histori Laporan</h2>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="p-3 text-left font-black text-black">Deskripsi</th>
                  <th className="p-3 text-left font-black text-black">Status</th>
                  <th className="p-3 text-left font-black text-black">Tanggal</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-4 text-center font-bold text-black">
                      Belum ada laporan.
                    </td>
                  </tr>
                ) : (
                  reports.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-gray-50 transition">
                      <td className="p-3 font-bold text-black max-w-xs">{r.description ?? '-'}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-black ${BADGE_REPORT[r.status] ?? 'bg-gray-100 text-black'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td className="p-3 font-bold text-black">
                        {new Date(r.created_at).toLocaleDateString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    )
  }
}