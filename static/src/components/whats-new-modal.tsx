import React, { useContext, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { FaCodeBranch } from 'react-icons/fa'
import { AuthContext } from '@/components/app'
import { users as usersApi } from '@/services/api'
import { changelog } from '../changelog'

/** "What's new" popup shown once per user per app version — entries
 * added since the APP_VERSION they were last shown this for (access/
 * models.py::UserAccessScope.last_seen_changelog_version). Re-derives
 * what to show from the current user on every render, same self-
 * correcting pattern as onboarding/onboarding-wizard.tsx: no local
 * "done" state, it just unmounts once AuthContext refreshes with the
 * version stamped.
 *
 * Doesn't try to track individual changelog entries added without a
 * version bump (an occasional shortcut this project's own commits take
 * — see changelog.ts's own history) — only whole-version boundaries,
 * which is the normal case. */
const WhatsNewModal: React.FC = () => {
  const { t } = useTranslation()
  const { user, refresh } = useContext(AuthContext)
  const [closing, setClosing] = useState(false)

  const lastSeen = user?.last_seen_changelog_version ?? ''
  const seenIndex = changelog.findIndex((entry) => entry.version === lastSeen)
  // Never shown before, or the stored version has since scrolled out of
  // changelog.ts entirely — silently stamp the current version instead
  // of dumping the whole history on someone who's never seen this before.
  const neverTracked = !lastSeen || seenIndex === -1
  const newEntries = neverTracked ? [] : changelog.slice(0, seenIndex)
  const hasSomethingToShow = !neverTracked && newEntries.length > 0

  const markSeen = () => {
    usersApi.updateMe({ changelog_seen: true }).then(refresh).catch(() => {})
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
            {newEntries.map((entry, idx) => (
              <div key={entry.version} className={idx < newEntries.length - 1 ? 'border-bottom mb-2 pb-2' : ''}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <strong style={{ fontSize: '0.9rem' }}>v{entry.version}</strong>
                  <span className="text-muted" style={{ fontSize: '0.78rem' }}>{entry.date}</span>
                </div>
                <ul className="mb-0 ps-3">
                  {entry.changeKeys.map((key) => (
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
