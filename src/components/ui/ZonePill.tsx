import { ZONE_LABELS, ZONE_CLASS } from '@/types'
import type { Zone } from '@/types'

export default function ZonePill({ zone }: { zone: Zone }) {
  return (
    <span className={`zone-pill ${ZONE_CLASS[zone]}`}>
      <span className="zone-dot" />
      {ZONE_LABELS[zone]}
    </span>
  )
}
