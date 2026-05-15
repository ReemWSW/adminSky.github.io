import { STATUS_BADGE, STATUS_LABELS, EMERGENCY_STATUS_BADGE, EMERGENCY_STATUS_LABELS, PARTS_STATUS_BADGE, PARTS_STATUS_LABELS } from '@/types'
import type { RecordStatus, EmergencyStatus, PartsStatus } from '@/types'

export function WalkStatusBadge({ status }: { status: RecordStatus }) {
  return (
    <span className={`badge ${STATUS_BADGE[status]}`}>
      <span className="badge-dot" />
      {STATUS_LABELS[status]}
    </span>
  )
}

export function EmergencyStatusBadge({ status }: { status: EmergencyStatus }) {
  return (
    <span className={`badge ${EMERGENCY_STATUS_BADGE[status]}`}>
      <span className="badge-dot" />
      {EMERGENCY_STATUS_LABELS[status]}
    </span>
  )
}

export function PartsStatusBadge({ status }: { status: PartsStatus }) {
  return (
    <span className={`badge ${PARTS_STATUS_BADGE[status]}`}>
      <span className="badge-dot" />
      {PARTS_STATUS_LABELS[status]}
    </span>
  )
}
