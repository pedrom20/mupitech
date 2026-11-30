export interface Location {
  id: string
  name: string
  color: string
  description: string
  splash_logo: string | null
  standby_image: string | null
  created_at: string
}

export interface Group {
  id: string
  name: string
  color: string
  description: string
  location: string | null
  location_detail?: Location | null
  splash_logo: string | null
  standby_image: string | null
  created_at: string
}

export interface Player {
  id: string
  name: string
  url: string
  username: string
  group: Group | null
  group_detail?: Group | null
  location?: string | null
  location_detail?: Location | null
  effective_location_detail?: Location | null
  is_online: boolean
  last_seen: string | null
  last_status: Record<string, unknown>
  mac_address?: string
  device_type?: string
  screen_rotation?: number
  tailscale_ip: string | null
  tailscale_enabled: boolean
  splash_logo?: string | null
  standby_image?: string | null
  ssh_username?: string
  ssh_port?: number
  has_ssh_credentials?: boolean
  sso_enabled?: boolean
  exclude_from_sla?: boolean
  created_at: string
}

export interface PlayerInfo {
  viewlog: string
  loadavg: number
  free_space: string
  display_power: string | null
  up_to_date: boolean
  anthias_version?: string
  device_model?: string
  uptime?: { days: number; hours: number }
  memory?: { total: number; used: number; free: number; available: number }
  ip_addresses?: string[]
  mac_address?: string
  cpu_temp?: number | null
  cpu_usage?: number
  cpu_freq?: { current: number; max: number } | null
  throttle_state?: number | null
  disk_usage?: { total_gb: number; used_gb: number; free_gb: number; percent: number }
}

export interface MediaFolder {
  id: string
  name: string
  parent: string | null
  location: string | null
  location_name: string | null
  group: string | null
  group_name: string | null
  is_common: boolean
  // "Effective" = this folder's own location/group/is_common, or (if
  // unset) its nearest ancestor's — see content/models.py::MediaFolder.
  // Read-only; a subfolder inherits by leaving its own fields unset,
  // not by these being copied onto it.
  effective_location_name: string | null
  effective_group_name: string | null
  effective_is_common: boolean
  file_count: number
  created_at: string
}

export interface MediaFile {
  id: string
  name: string
  file: string | null
  source_url: string | null
  thumbnail_url: string | null
  thumbnail_file_url: string | null
  file_type: 'image' | 'video' | 'web' | 'cctv' | 'other'
  file_size: number
  processing_status: 'ready' | 'processing' | 'failed'
  url: string
  folder: string | null
  folder_name: string | null
  cctv_config?: CctvConfig | null
  // Pixel dimensions, extracted at upload time — null for webpage assets,
  // SVGs and anything Pillow/ffprobe couldn't read. Used to warn about
  // portrait/landscape mismatches before deploying to a device.
  width?: number | null
  height?: number | null
  is_deleted?: boolean
  deleted_at?: string | null
  created_at: string
}

export interface PlayerAsset {
  asset_id: string
  name: string
  uri: string
  start_date: string
  end_date: string
  duration: number
  mimetype: string
  is_enabled: number | boolean
  nocache: number | boolean
  play_order: number
  skip_asset_check: number | boolean
  is_active: boolean
  is_processing: boolean
  playlist?: { id: string; name: string } | null
  // Recurring weekly schedule (day-of-week + time-of-day window),
  // fields on the asset itself in official Anthias — not a separate
  // "schedule slot" resource. play_days: ISO weekday numbers, 1=Monday.
  // Empty/all-7 or missing time bounds both mean "always" (no filter).
  play_days?: number[]
  play_time_from?: string | null
  play_time_to?: string | null
}

export interface PlaybackLogEntry {
  id: number
  player: string
  player_name: string
  asset_id: string
  asset_name: string
  mimetype: string
  event: 'started' | 'stopped'
  timestamp: string
}

export interface PlaybackStatsResponse {
  stats: Record<string, number>
}

export interface PlaybackLogResponse {
  results: PlaybackLogEntry[]
  total: number
  page: number
  page_size: number
  tracking_info: Record<string, { name: string; tracking_since: string | null }>
  asset_names: string[]
}


export interface CctvCamera {
  id: string
  name: string
  rtsp_url: string
  source_type: 'rtsp' | 'web'
  sort_order: number
}

export interface CctvConfig {
  id: string
  name: string
  display_mode: 'mosaic' | 'rotation'
  rotation_interval: number
  resolution: string
  fps: number
  mosaic_layout?: unknown[] | null
  is_active: boolean
  cameras: CctvCamera[]
  media_file_id?: string | null
  created_at: string
}

export interface TailscaleSettings {
  tailscale_enabled: boolean
  has_authkey: boolean
  fm_tailscale_ip: string
  detected_ip: string
  status: 'connected' | 'disconnected' | 'not_installed'
}

export interface AlertSettings {
  enabled: boolean
  threshold_minutes: number
  mode: 'smtp' | 'graph'
  smtp_host: string
  smtp_port: number
  smtp_username: string
  has_password: boolean
  use_tls: boolean
  from_email: string
  graph_tenant_id: string
  graph_client_id: string
  has_graph_client_secret: boolean
  graph_sender: string
  offline_intro_html: string
  offline_subject_single: string
  offline_subject_multiple: string
}

export interface EditorCapabilities {
  manage_devices: boolean
  device_settings: boolean
  power_control: boolean
  screenshot: boolean
  branding: boolean
  image_management: boolean
  credentials: boolean
  sso: boolean
}

export interface RegistryMirrorSettings {
  enabled: boolean
  host: string
  last_sync: string | null
}

export interface RegistryMirrorImageStatus {
  name: string
  source: string
  target: string
  status: 'pulling' | 'pushing' | 'done' | 'failed'
  error?: string
}

export interface RegistryMirrorSyncStatus {
  state: 'idle' | 'running' | 'success' | 'failed'
  message: string
  images: RegistryMirrorImageStatus[]
}

export interface PlayerUpdateCheckResult {
  current_version: string
  current_sha: string
  latest_sha: string
  latest_version: string
  update_available: boolean
  error?: string
}

export interface CecStatus {
  cec_available: boolean
  tv_on: boolean
}

export interface IrStatus {
  ir_available: boolean
  ir_device: string | null
}

export interface DeployTask {
  id: string
  name: string
  asset_data: Record<string, unknown>
  target_players: string[]
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: Record<string, { status: string; name: string; error?: string }>
  created_at: string
}

export interface ProvisionStep {
  step: number
  name: string
  status: 'pending' | 'running' | 'success' | 'failed' | 'skipped'
  message: string
  timestamp: string
}

export type UserRole = 'viewer' | 'editor_simplificado' | 'editor_simplificado_full' | 'editor' | 'admin_viewer' | 'admin' | 'superadmin'

// Keep in sync with mfa/providers.py::PROVIDERS keys. 'authpoint' isn't
// offered by the backend yet (mfa.authpoint.authpoint_configured() is
// always False) but is listed here so the frontend already type-checks
// against it once that lands.
export type MFAMethod = 'totp' | 'duo' | 'privacyidea' | 'authpoint' | 'email'

// A non-secret field returns its current value (DB override or env
// var fallback); a secret field only reveals whether one is set, see
// mfa/provider_config.py::status_for_ui().
export interface DuoProviderConfig {
  configured: boolean
  ikey: string
  skey: { set: boolean }
  host: string
}

export interface PrivacyIDEAProviderConfig {
  configured: boolean
  url: string
  admin_user: string
  admin_password: { set: boolean }
  realm: string
  resolver: string
}

export interface AuthPointProviderConfig {
  configured: boolean
  client_id: string
  client_secret: { set: boolean }
}

// enforce_sso is the string 'true' or '' (empty), not a boolean — see
// mfa/provider_config.py's FIELDS comment for why.
export interface M365ProviderConfig {
  configured: boolean
  tenant_id: string
  client_id: string
  client_secret: { set: boolean }
  enforce_sso: string
}

export interface MFAProviderConfigStatus {
  duo: DuoProviderConfig
  privacyidea: PrivacyIDEAProviderConfig
  m365: M365ProviderConfig
  authpoint: AuthPointProviderConfig
}

export interface UserScope {
  location_ids: string[]
  group_ids: string[]
  player_ids: string[]
  admin_player_ids: string[]
}

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  role: UserRole | null
  scope: UserScope
  receive_offline_alerts?: boolean
  can_delete_content?: boolean
  mfa_enabled?: boolean
  must_change_password?: boolean
  force_mfa_enroll?: boolean
  // True only for a brand-new Microsoft 365 account with no local match
  // (fleet_manager/m365_backend.py::get_or_create_user) — authenticated
  // but with no role/access until an admin assigns one on the Users page.
  pending_approval?: boolean
  // Only ever set for an M365 account (fleet_manager/m365_backend.py) —
  // null/undefined for everyone else, meaning "show the generic icon".
  avatar_url?: string | null
  editor_capabilities?: EditorCapabilities
  // The most recent individual changelog.ts changeKey the user was
  // last shown in the "what's new" modal — '' means never (including
  // every account from before this field existed). Not an APP_VERSION:
  // some changes get added without a version bump, and still need to
  // show up individually. See static/src/components/whats-new-modal.tsx.
  last_seen_changelog_key?: string
  last_login: string | null
  date_joined: string
}

export interface AuditLogEntry {
  id: string
  timestamp: string
  user: number | null
  username: string | null
  action: string
  target_type: string
  target_id: string
  target_name: string
  details: Record<string, unknown>
  ip_address: string | null
}

export interface AuditLogResponse {
  results: AuditLogEntry[]
  total: number
  page: number
  page_size: number
}

export interface BulkProvisionTask {
  id: string
  created_at: string
  created_by: number | null
  created_by_username: string | null
  status: 'pending' | 'scanning' | 'provisioning' | 'completed' | 'failed'
  scan_method: string
  ip_range_start: string | null
  ip_range_end: string | null
  discovered_ips: string[]
  selected_ips: string[]
  results: Record<string, {
    status: string
    player_id?: string | null
    task_id?: string
    error?: string
  }>
}

export interface ServerTelemetry {
  cpu_percent: number
  cpu_count: number
  cpu_freq_mhz: number | null
  cpu_temp: number | null
  memory_total_gb: number
  memory_used_gb: number
  memory_percent: number
  disk_total_gb: number
  disk_used_gb: number
  disk_percent: number
  uptime_seconds: number
  version: string
  build_date: string
  hostname: string
}

export interface ProvisionTask {
  id: string
  ip_address: string
  ssh_user: string
  ssh_port: number
  player_name: string
  status: 'pending' | 'running' | 'success' | 'failed'
  current_step: number
  total_steps: number
  steps: ProvisionStep[]
  error_message: string
  log_output: string
  player_id: string | null
  player_name_result: string | null
  created_at: string
  updated_at: string
}

export interface PlaylistItem {
  id?: number
  media_file: string
  media_file_detail?: MediaFile
  order: number
  duration: number | null
}

export interface PlaylistDeployResult {
  name: string
  success: boolean
  items: { media_file: string; status: 'success' | 'failed'; error?: string }[]
}

export interface Playlist {
  id: string
  name: string
  description: string
  items: PlaylistItem[]
  target_players: string[]
  target_players_detail?: Player[]
  target_groups: string[]
  target_groups_detail?: Group[]
  target_locations: string[]
  target_locations_detail?: Location[]
  last_deploy_status: Record<string, PlaylistDeployResult>
  last_deployed_at: string | null
  created_at: string
}

export interface FooterMessage {
  id: string
  title: string
  message: string
  order: number
  is_active: boolean
  target_players: string[]
  target_players_detail?: Player[]
  target_groups: string[]
  target_groups_detail?: Group[]
  target_locations: string[]
  target_locations_detail?: Location[]
  created_at: string
}

export interface FooterSettings {
  cycle_interval_minutes: number
  has_logo: boolean
  logo_url: string | null
}

export interface ScheduledDeployment {
  id: string
  media_file: string | null
  media_file_detail?: MediaFile | null
  playlist: string | null
  playlist_detail?: { id: string; name: string } | null
  target_players: string[]
  target_players_detail?: Player[]
  target_groups: string[]
  target_groups_detail?: Group[]
  target_locations: string[]
  target_locations_detail?: Location[]
  duration: number | null
  start_date: string | null
  end_date: string | null
  last_deploy_status: Record<string, { name: string; success: boolean; error?: string }>
  created_at: string
}

export interface SlaDeviceReport {
  player_id: string
  player_name: string
  group_id: string | null
  group_name: string | null
  location_id: string | null
  location_name: string | null
  online_snapshots: number
  total_snapshots: number
  // null = no PlayerSnapshot rows at all in the period (not "0% uptime").
  uptime_pct: number | null
  // Mirrors Player.exclude_from_sla — still listed here, just left out of
  // SlaReport.fleet_uptime_pct server-side.
  excluded: boolean
}

export interface SlaReport {
  start: string
  end: string
  fleet_uptime_pct: number | null
  devices: SlaDeviceReport[]
}

export interface ContentReport {
  start: string
  end: string
  top_content: { name: string; seconds: number }[]
  uploads: number
  playlist_deploys: number
}

export interface UsersReport {
  start: string
  end: string
  logins_by_day: { date: string; count: number }[]
  top_users: { user_id: number; username: string; count: number }[]
  by_action: { action: string; count: number }[]
}
