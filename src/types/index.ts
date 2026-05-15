export type Role = 'admin' | 'supervisor' | 'officer' | 'viewer'

export type Profile = {
  id: string
  email: string
  display_name: string
  role: Role
  active: boolean
  created_at: string
  last_login_at: string | null
}

// ─── Detail Walk ───
export type Zone =
  | 'balance_bike_park'
  | 'balance_bike_adventure_park'
  | 'skybridge'
  | 'kids_bike_park'
  | 'small_track_jogging'

export type RecordStatus = 'pending' | 'in_progress' | 'done'

export type DetailWalk = {
  id: string
  zone: Zone
  date: string
  issue: string
  pictures: string[]
  status: RecordStatus
  fixed_at: string | null
  fixed_by: string | null
  note: string | null
  created_by: string
  created_at: string
  updated_at: string
  // joined
  creator?: Pick<Profile, 'display_name'>
  fixer?: Pick<Profile, 'display_name'>
}

// ─── Emergency ───
export type CaseType = 'crack_track' | 'accident_main' | 'accident_kids'
export type EmergencyStatus = 'open' | 'in_progress' | 'closed'

export type Lane = 'normal_1' | 'normal_2' | 'normal_3' | 'normal_4' | 'fast_1' | 'fast_2'

export type Victim = {
  name: string
  age: number | null
  gender: 'male' | 'female' | 'other' | null
  parent_name: string | null
  parent_phone: string | null
  id_card: string | null
}

export type EmergencyCase = {
  id: string
  case_type: CaseType
  case_no: string
  date: string
  status: EmergencyStatus
  remark: string | null
  pictures: string[]
  created_by: string
  created_at: string
  updated_at: string
  // crack_track fields
  pole_no: string | null
  lanes: Lane[] | null
  inspector: string | null
  fix_date: string | null
  fix_details: string | null
  // accident fields
  arrival_time: string | null
  rescue_duration_min: number | null
  location_km: string | null
  location_pump: string | null
  location_other: string | null
  injury_type: string | null
  case_type_detail: string | null
  operation: string | null
  credit: string | null
  victim: Victim | null
  // joined
  creator?: Pick<Profile, 'display_name'>
}

// ─── Parts Replacement ───
export type IssueCategory =
  | 'handle'
  | 'tire'
  | 'brake'
  | 'chain'
  | 'seat'
  | 'pedal'
  | 'frame'
  | 'other'

export type RepairType = 'general' | 'replace' | 'other'
export type PartsStatus = 'pending' | 'repairing' | 'done'

export type PartsReplacement = {
  id: string
  bike_code: string
  date: string
  issue_category: IssueCategory
  problem_detail: string
  repair_type: RepairType
  sent_for_repair_at: string | null
  status: PartsStatus
  note: string | null
  created_by: string
  created_at: string
  updated_at: string
  creator?: Pick<Profile, 'display_name'>
}

// ─── Audit Log ───
export type AuditLog = {
  id: string
  action: 'create' | 'update' | 'delete'
  table_name: string
  record_id: string
  user_id: string
  before: Record<string, unknown> | null
  after: Record<string, unknown> | null
  created_at: string
  actor?: Pick<Profile, 'display_name'>
}

// ─── UI helpers ───
export const ZONE_LABELS: Record<Zone, string> = {
  balance_bike_park: 'Balance Bike Park',
  balance_bike_adventure_park: 'Balance Bike Adventure Park',
  skybridge: 'Skybridge',
  kids_bike_park: 'Kids Bike Park',
  small_track_jogging: 'Small Track & Jogging Track',
}

export const ZONE_CLASS: Record<Zone, string> = {
  balance_bike_park: 'zone-bbp',
  balance_bike_adventure_park: 'zone-bbap',
  skybridge: 'zone-sky',
  kids_bike_park: 'zone-kids',
  small_track_jogging: 'zone-small',
}

export const STATUS_LABELS: Record<RecordStatus, string> = {
  pending: 'รอดำเนินการ',
  in_progress: 'กำลังดำเนินการ',
  done: 'เสร็จสิ้น',
}

export const STATUS_BADGE: Record<RecordStatus, string> = {
  pending: 'badge-warning',
  in_progress: 'badge-info',
  done: 'badge-success',
}

export const EMERGENCY_STATUS_BADGE: Record<EmergencyStatus, string> = {
  open: 'badge-danger',
  in_progress: 'badge-warning',
  closed: 'badge-success',
}

export const EMERGENCY_STATUS_LABELS: Record<EmergencyStatus, string> = {
  open: 'เปิดเคส',
  in_progress: 'กำลังดำเนินการ',
  closed: 'ปิดเคสแล้ว',
}

export const PARTS_STATUS_BADGE: Record<PartsStatus, string> = {
  pending: 'badge-warning',
  repairing: 'badge-info',
  done: 'badge-success',
}

export const PARTS_STATUS_LABELS: Record<PartsStatus, string> = {
  pending: 'รอซ่อม',
  repairing: 'กำลังซ่อม',
  done: 'ซ่อมเสร็จ',
}

export const ISSUE_CATEGORY_LABELS: Record<IssueCategory, string> = {
  handle: 'แฮนด์',
  tire: 'ยาง',
  brake: 'เบรก',
  chain: 'โซ่',
  seat: 'อาน',
  pedal: 'บันได',
  frame: 'เฟรม',
  other: 'อื่นๆ',
}

export const REPAIR_TYPE_LABELS: Record<RepairType, string> = {
  general: 'ซ่อมทั่วไป',
  replace: 'เปลี่ยนอะไหล่',
  other: 'อื่นๆ',
}

export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  supervisor: 'Supervisor',
  officer: 'Officer',
  viewer: 'Viewer',
}

export const CASE_TYPE_LABELS: Record<CaseType, string> = {
  crack_track: 'แทร็กแตกร้าว',
  accident_main: 'อุบัติเหตุ (Main Track)',
  accident_kids: 'อุบัติเหตุ (Kids Bike Park)',
}
