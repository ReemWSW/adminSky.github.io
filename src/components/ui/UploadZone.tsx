'use client'
import { useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Props = {
  bucket?: string
  folder?: string
  value: string[]
  onChange: (urls: string[]) => void
  maxFiles?: number
}

export default function UploadZone({ bucket = 'photos', folder = 'uploads', value, onChange, maxFiles = 8 }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  async function uploadFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    const supabase = createClient()
    const newUrls: string[] = []

    for (const file of Array.from(files)) {
      if (value.length + newUrls.length >= maxFiles) break
      const path = `${folder}/${Date.now()}_${file.name}`
      const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false })
      if (!error) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path)
        newUrls.push(data.publicUrl)
      }
    }

    onChange([...value, ...newUrls])
    setUploading(false)
  }

  function removeImage(url: string) {
    onChange(value.filter(u => u !== url))
  }

  return (
    <div>
      <div
        className={`upload-zone ${dragging ? 'drag-over' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files) }}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple hidden onChange={e => uploadFiles(e.target.files)} />
        <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ marginBottom: 8, margin: '0 auto 8px' }}>
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <div>{uploading ? 'กำลังอัปโหลด...' : 'คลิกหรือลากไฟล์มาวางที่นี่'}</div>
        <div style={{ fontSize: 11, marginTop: 4, color: 'var(--ink-400)' }}>PNG, JPG ขนาดไม่เกิน 5MB</div>
      </div>
      {value.length > 0 && (
        <div className="upload-grid">
          {value.map(url => (
            <div key={url} style={{ position: 'relative' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="upload-thumb" style={{ width: '100%' }} />
              <button
                onClick={() => removeImage(url)}
                style={{ position: 'absolute', top: 4, right: 4, width: 20, height: 20, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12 }}
              >×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
