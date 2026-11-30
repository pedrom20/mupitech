import React, { useContext, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FaCodeBranch } from 'react-icons/fa'
import { AuthContext } from '@/components/app'
import { users as usersApi } from '@/services/api'
import { changelog } from '../changelog'

// Flattened, newest-first list of every individual change ever made —
// not just version boundaries. Within a single entry, changeKeys get
// appended to the END of the array when added later without a version
// bump (see changelog.ts's own history), so reversing each entry's own
// list before concatenating puts the whole thing in true
// newest-change-first order.
interface FlatChange { version: string; date: string; key: string }
const flatChanges: FlatChange[] = changelog.flatMap((entry) =>
  [...entry.changeKeys].reverse().map((key) => ({ version: entry.version, date: entry.date, key })),
)

interface DisplayGroup { version: string; date: string; keys: string[] }

/** "What's new" popup shown once per user per individual change — not
 * per app version, since some improvements ship without a version
 * bump (appended to the current entry in changelog.ts) and still need
 * to surface here. Tracks the most recent changeKey each user has
 * been shown (access/models.py::UserAccessScope.last_seen_changelog_key),
 * not a version string. Re-derives what to show from the current user
 * on every render, same self-correcting pattern as onboarding/
 * onboarding-wizard.tsx: no local "done" state, it just unmounts once
 * AuthContext refreshes with the latest key stamped. */
const WhatsNewModal: React.FC = () => {
  const { t } = useTranslation()
  const { user, refresh } = useContext(AuthContext)
  const [closing, setClosing] = useState(false)

  const lastSeenKey = user?.last_seen_changelog_key ?? ''
  const seenIndex = flatChanges.findIndex((c) => c.key === lastSeenKey)
  // Never shown before, or the stored key has since scrolled out of
  // changelog.ts entirely — silently stamp the latest key instead of
  // dumping the whole history on someone who's never seen this before.
  const neverTracked = !lastSeenKey || seenIndex === -1
  const newChanges = neverTracked ? [] : flatChanges.slice(0, seenIndex)
  const hasSomethingToShow = !neverTracked && newChanges.length > 0

  const groups: DisplayGroup[] = []
  for (const change of newChanges) {
    const lastGroup = groups[groups.length - 1]
    if (lastGroup && lastGroup.version === change.version) {
      lastGroup.keys.push(change.key)
    } else {
      groups.push({ version: change.version, date: change.date, keys: [change.key] })
    }
  }

  const markSeen = () => {
    const latestKey = flatChanges[0]?.key
    if (!latestKey) return
    usersApi.updateMe({ changelog_seen_key: latestKey }).then(refresh).catch(() => {})
  }

  useEffect(() => {
    if (user && neverTracked) markSeen()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, neverTracked])

  if (!hasSomethingToShow || closing) return null

  const handleClose = () => {
    setClosing(true)
    markSeen()
  }

  return (
    <div className="modal d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} onClick={handleClose}>
      <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title d-flex align-items-center gap-2">
              <FaCodeBranch />
              {t('changelog.whatsNewTitle')}
            </h5>
            <button type="button" className="btn-close" onClick={handleClose} aria-label={t('common.close')} />
          </div>
          <div className="modal-body" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
            {groups.map((group, idx) => (
              <div key={`${group.version}-${idx}`} className={idx < groups.length - 1 ? 'border-bottom mb-2 pb-2' : ''}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <strong style={{ fontSize: '0.9rem' }}>v{group.version}</strong>
                  <span className="text-muted" style={{ fontSize: '0.78rem' }}>{group.date}</span>
                </div>
                <ul className="mb-0 ps-3">
                  {group.keys.map((key) => (
                    <li key={key} style={{ fontSize: '0.85rem' }}>
                      {t(`changelog.changes.${key}`)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="modal-footer">
            <button type="button" className="fm-btn-primary" onClick={handleClose}>
              {t('changelog.whatsNewClose')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default WhatsNewModal
