import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { categories } from '../data/lobbies.js'
import { useAppState } from '../context/AppStateContext.jsx'

const SCALLOP_COUNT = 7

function ScallopEdge({ side }) {
  return (
    <div className={side === 'left' ? 'fm-scallop-left' : 'fm-scallop-right'} aria-hidden="true">
      {Array.from({ length: SCALLOP_COUNT }).map((_, i) => (
        <span key={i} className="fm-scallop-dot" />
      ))}
    </div>
  )
}

function VerifiedDotIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="8" cy="8" r="7" fill="var(--verified)" />
      <path d="M5 8.2L7.1 10.3L11.2 5.9" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function TicketMarkSmall() {
  return (
    <svg width="20" height="20" viewBox="0 0 28 28" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <g transform="rotate(-38 14 14)">
        <path
          d="M4 8.5C4 7.67 4.67 7 5.5 7H22.5C23.33 7 24 7.67 24 8.5V11.4C22.65 11.64 21.65 12.71 21.65 14C21.65 15.29 22.65 16.36 24 16.6V19.5C24 20.33 23.33 21 22.5 21H5.5C4.67 21 4 20.33 4 19.5V16.6C5.35 16.36 6.35 15.29 6.35 14C6.35 12.71 5.35 11.64 4 11.4V8.5Z"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <line x1="15.5" y1="8.5" x2="15.5" y2="19.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" />
      </g>
    </svg>
  )
}

export default function LandingPage(props = {}) {
  const navigate = useNavigate()
  const appState = useAppState()
  const lobbies = props.lobbies ?? appState.lobbiesList ?? []
  const theme = props.theme ?? appState.theme ?? 'light'
  const onToggleTheme = props.onToggleTheme ?? appState.toggleTheme
  const onAuth = props.onAuth ?? (() => appState.openAuth('signin'))
  const onNav =
    props.onNav ??
    ((to) => navigate(to === 'feed' || to === 'discover' ? '/feed' : `/${to}`))
  const onSelectLobby =
    props.onSelectLobby ?? ((lobby) => navigate(`/lobby/${lobby.id}`))
  const [activeCategory, setActiveCategory] = useState('All')
  const [demoAdmitted, setDemoAdmitted] = useState(false)

  useEffect(() => {
    if (window.location.hash === '#how-it-works') {
      const el = document.getElementById('how-it-works')
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 80)
      }
    }
  }, [])

  const liveLobbies = Array.isArray(lobbies)
    ? lobbies.filter((l) => l.status !== 'Closed' && l.status !== 'Completed')
    : []

  const filteredLobbies = liveLobbies
    .filter((l) => activeCategory === 'All' || l.category === activeCategory)
    .slice(0, 6)

  return (
    <main
      style={{
        minHeight: 'calc(100vh - 63px)',
        width: '100%',
        backgroundColor: 'var(--bg-canvas)',
        backgroundImage: 'var(--paper-texture)',
        backgroundRepeat: 'repeat',
        backgroundSize: '224px 224px',
        color: 'var(--text-primary)',
        overflowX: 'hidden',
      }}
    >
      {/* ── FIRST VIEWPORT: ADMIT-ONE PASS HERO + LIVE LEDGER START ── */}
      <section
        style={{
          width: '100%',
          padding: 'clamp(28px, 3.85vw, 58px) 24px 0',
        }}
      >
        <div className="fm-container">
        {/* Headline + Subcopy */}
        <div style={{ textAlign: 'center', maxWidth: 680, margin: '0 auto' }}>
          <h1
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontWeight: 400,
              fontSize: 'clamp(34px, 3.65vw, 53px)',
              lineHeight: 1.12,
              letterSpacing: '0.008em',
              textTransform: 'uppercase',
              color: 'var(--text-primary)',
            }}
          >
            ZERO GHOSTING.
            <br />
            VETTED CAMPUS SQUADS.
          </h1>

          <p
            style={{
              margin: 'clamp(12px, 1.3vw, 20px) auto 0',
              maxWidth: 'clamp(320px, 40vw, 570px)',
              fontFamily: 'var(--font-sans)',
              fontWeight: 400,
              fontSize: 'clamp(14.5px, 1.24vw, 18px)',
              lineHeight: 1.5,
              color: 'var(--text-secondary)',
            }}
          >
            Form anti-ghosting study, lab, coding, and fitness squads via instant pitch notes, visible reliability %, and instant squad chat.
          </p>
        </div>

        {/* Centerpiece: Interactive Notched Admission-Pass Ticket */}
        <div
          className="fm-ticket-notched"
          style={{
            marginTop: 'clamp(20px, 2.7vw, 42px)',
            width: '100%',
            minHeight: 'clamp(208px, 16.2vw, 238px)',
          }}
        >
          <ScallopEdge side="left" />
          <ScallopEdge side="right" />

          <div className="fm-tear-notch-top" style={{ left: '71.5%' }} aria-hidden="true">
            <div className="fm-tear-notch-circle" />
          </div>
          <div className="fm-tear-notch-bottom" style={{ left: '71.5%' }} aria-hidden="true">
            <div className="fm-tear-notch-circle" />
          </div>

          <div
            className="fm-hero-pass-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '14% minmax(0, 1fr) 28.5%',
              minHeight: 211,
              alignItems: 'stretch',
            }}
          >
            {/* Col 1: Punched Slot Capacity Meter */}
            <div
              className="fm-hero-slots-col"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px 14px 20px 22px',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: 28,
                  bottom: 28,
                  width: 1,
                  background: 'var(--border-ink)',
                }}
                aria-hidden="true"
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      background: 'var(--text-primary)',
                      display: 'inline-block',
                    }}
                  />
                ))}
                <span
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    border: '2px solid var(--verified)',
                    background: demoAdmitted ? 'var(--verified)' : 'transparent',
                    display: 'inline-block',
                    transition: 'background-color 0.2s ease, transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    transform: demoAdmitted ? 'scale(1.12)' : 'scale(1)',
                  }}
                />
              </div>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  color: 'var(--verified-ink)',
                  textTransform: 'uppercase',
                }}
              >
                {demoAdmitted ? 'SQUAD LOCKED' : '1 SLOT OPEN'}
              </span>
            </div>

            {/* Col 2: Main Campus Lobby Pass Details */}
            <div
              style={{
                padding: '28px 26px 20px 18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
              }}
            >
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: '0.055em',
                  textTransform: 'uppercase',
                  color: 'var(--primary-text)',
                }}
              >
                SAMPLE CAMPUS PASS
              </div>

              <div
                style={{
                  marginTop: 6,
                  fontFamily: 'var(--font-display)',
                  fontWeight: 400,
                  fontSize: 'clamp(22px, 2.4vw, 27px)',
                  lineHeight: 1.12,
                  letterSpacing: '0.002em',
                  color: 'var(--text-primary)',
                }}
              >
                #CSE416 COMPILER LAB REPORT
              </div>

              <div
                className="tabular-nums"
                style={{
                  marginTop: 8,
                  fontSize: 14,
                  fontWeight: 400,
                  color: 'var(--text-secondary)',
                }}
              >
                {demoAdmitted ? '4/4 SLOTS' : '3/4 SLOTS'} &nbsp;·&nbsp; Campus Lab 402 &nbsp;·&nbsp; Tonight 8:00 PM
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14, marginLeft: 3 }}>
                {['#cse416', '#labreport', '#coding'].map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: 11.5,
                      fontWeight: 500,
                      letterSpacing: '-0.015em',
                      color: 'var(--text-secondary)',
                      border: '1px solid var(--text-faint)',
                      borderRadius: 5,
                      padding: '2px 9px',
                      lineHeight: 1.45,
                      background: 'transparent',
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div
                className="tabular-nums"
                style={{
                  marginTop: 11,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 500,
                  color: 'var(--text-secondary)',
                }}
              >
                <span>Host: @rimon21</span>
                <span aria-hidden="true">·</span>
                <VerifiedDotIcon />
                <span style={{ fontWeight: 600 }}>99% Reliable (sample)</span>
              </div>
            </div>

            {/* Col 3: Perforated Tear-Off Incoming Pitch Stub */}
            <div
              className="fm-hero-stub-col"
              style={{
                position: 'relative',
                borderLeft: '1.5px dashed var(--border-ink)',
                padding: '17px 22px 14px 20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-start',
              }}
            >
              <img
                src="/assets/plates/reliability-stamp.png"
                alt="98% Reliable sample witness stamp"
                className={demoAdmitted ? 'fm-stamp-settled' : undefined}
                style={{
                  position: 'absolute',
                  top: 4,
                  right: 12,
                  width: 'clamp(70px, 5.8vw, 84px)',
                  height: 'clamp(66px, 5.5vw, 79px)',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />

              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  textTransform: 'uppercase',
                  color: 'var(--text-secondary)',
                }}
              >
                INCOMING PITCH SLIP
              </div>

              <div
                style={{
                  marginTop: 7,
                  fontSize: 14.5,
                  fontWeight: 700,
                  letterSpacing: '-0.01em',
                  color: 'var(--text-primary)',
                }}
              >
                @tariq_cse
              </div>

              <p
                style={{
                  margin: '7px 0 0',
                  fontSize: 13,
                  lineHeight: 1.42,
                  color: 'var(--text-secondary)',
                  maxWidth: 236,
                }}
              >
                Finished parser AST, ready to write test cases and figures tonight
              </p>

              <button
                type="button"
                onClick={() => setDemoAdmitted((prev) => !prev)}
                style={{
                  marginTop: 15,
                  width: '100%',
                  height: 36,
                  borderRadius: 6,
                  border: 'none',
                  background: demoAdmitted ? 'var(--verified)' : 'var(--primary)',
                  color: '#FFFFFF',
                  fontSize: 12.5,
                  fontWeight: 700,
                  letterSpacing: '0.03em',
                  cursor: 'pointer',
                  transition: 'background-color 0.16s ease, transform 0.12s ease',
                }}
              >
                {demoAdmitted ? 'ADMITTED — CHAT OPEN' : 'ADMIT TO SQUAD'}
              </button>

              <div
                style={{
                  marginTop: 6,
                  textAlign: 'center',
                  fontSize: 10.5,
                  fontWeight: 600,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: demoAdmitted ? 'var(--verified-ink)' : 'var(--text-muted)',
                }}
              >
                {demoAdmitted ? 'SQUAD CHAT UNLOCKED · CLICK TO RESET' : 'UNLOCKS SQUAD CHAT'}
              </div>
            </div>
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div
          style={{
            marginTop: 'clamp(14px, 1.45vw, 22px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            className="fm-cta-primary"
            onClick={() => onNav('feed')}
            style={{
              height: 'clamp(44px, 3.4vw, 50px)',
              minWidth: 'clamp(196px, 15.6vw, 224px)',
              padding: '0 22px',
              borderRadius: 7,
              border: 'none',
              background: 'var(--primary)',
              color: '#FFFFFF',
              fontSize: 'clamp(14px, 1.1vw, 16px)',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--primary-hover)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--primary)'
            }}
          >
            <span>Browse Live Lobbies</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            onClick={onAuth}
            style={{
              height: 'clamp(44px, 3.4vw, 50px)',
              minWidth: 'clamp(144px, 11.4vw, 164px)',
              padding: '0 20px',
              borderRadius: 7,
              border: '1.5px solid var(--border-ink)',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontSize: 'clamp(14px, 1.1vw, 16px)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'background-color 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-surface-alt)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent'
            }}
          >
            Create a Lobby
          </button>
        </div>

        {/* Category Filter Strip */}
        <div
          role="tablist"
          aria-label="Campus lobby categories"
          style={{
            marginTop: 'clamp(28px, 3.2vw, 48px)',
            border: '1.5px solid var(--border-ink)',
            borderRadius: 8,
            padding: '3px 6px',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            overflowX: 'auto',
            background: 'transparent',
          }}
        >
          {categories.map((cat) => {
            const active = activeCategory === cat
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setActiveCategory(cat)}
                style={{
                  border: 'none',
                  borderRadius: 5,
                  padding: '5px 14px',
                  fontSize: 13.5,
                  fontWeight: active ? 700 : 500,
                  background: active ? 'var(--bg-surface-alt)' : 'transparent',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background-color 0.14s ease',
                }}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* ── LIVE CAMPUS LOBBIES LEDGER ── */}
        <div
          style={{
            marginTop: 10,
            border: '1.5px solid var(--border-ink)',
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: 'var(--bg-canvas)',
            backgroundImage: 'var(--paper-texture)',
            backgroundRepeat: 'repeat',
            backgroundSize: '224px 224px',
          }}
        >
          <div
            className="tabular-nums"
            style={{
              padding: '10px 16px',
              background: 'var(--bg-surface-alt)',
              borderBottom: '1px solid var(--border-ink)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'var(--text-primary)',
              }}
            >
              LIVE LOBBIES ({liveLobbies.length} ACTIVE)
            </span>
            <button
              type="button"
              onClick={() => onNav('feed')}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--primary-text)',
                cursor: 'pointer',
              }}
            >
              Open Full Feed →
            </button>
          </div>

          {filteredLobbies.length > 0 ? (
            <div style={{ overflowX: 'auto' }}>
              <div style={{ minWidth: 680 }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '2.2fr 0.85fr 1.55fr 1.4fr 0.85fr',
                    padding: '10px 16px',
                    borderBottom: '1px solid var(--border-subtle)',
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>LOBBY / COURSE</span>
                  <span>SLOTS</span>
                  <span>MEETING TIME &amp; PLACE</span>
                  <span>HOST &amp; RELIABILITY</span>
                  <span>STATUS</span>
                </div>

                {filteredLobbies.map((lobby) => {
                  const joined = Number(lobby.joined || 1)
                  const max = Math.max(Number(lobby.max || 4), 1)
                  const isFull = joined >= max || lobby.status === 'Full'
                  return (
                    <div
                      key={lobby.id}
                      onClick={() => (onSelectLobby ? onSelectLobby(lobby) : onNav('feed'))}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          if (onSelectLobby) onSelectLobby(lobby)
                          else onNav('feed')
                        }
                      }}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '2.2fr 0.85fr 1.55fr 1.4fr 0.85fr',
                        alignItems: 'center',
                        padding: '14px 16px',
                        borderBottom: '1px solid var(--border-subtle)',
                        cursor: 'pointer',
                        transition: 'background-color 0.14s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-surface-alt)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent'
                      }}
                    >
                      <div style={{ paddingRight: 12 }}>
                        <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--text-primary)' }}>
                          {lobby.title}
                        </div>
                        <div style={{ marginTop: 4, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {lobby.category && (
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 700,
                                color: 'var(--primary-text)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                              }}
                            >
                              {lobby.category}
                            </span>
                          )}
                          {(lobby.tags || []).slice(0, 3).map((t) => (
                            <span key={t} style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                              {t.startsWith('#') ? t : `#${t}`}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="tabular-nums" style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600 }}>
                        {joined}/{max}
                      </div>

                      <div style={{ fontSize: 13, color: 'var(--text-secondary)', paddingRight: 10 }}>
                        {lobby.location || lobby.mode || 'Campus / Online'}
                        {lobby.time ? ` · ${lobby.time}` : ''}
                      </div>

                      <div className="tabular-nums" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                        <span style={{ fontWeight: 600 }}>@{lobby.handle || lobby.host || 'host'}</span>
                        <VerifiedDotIcon />
                        <span style={{ color: 'var(--text-secondary)' }}>{lobby.reliability ?? 98}%</span>
                      </div>

                      <div>
                        <span
                          style={{
                            display: 'inline-block',
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.04em',
                            textTransform: 'uppercase',
                            padding: '4px 9px',
                            borderRadius: 5,
                            border: `1px solid ${isFull ? 'var(--border-subtle)' : 'var(--verified-border)'}`,
                            background: isFull ? 'var(--bg-surface-alt)' : 'var(--verified-bg)',
                            color: isFull ? 'var(--text-muted)' : 'var(--verified-ink)',
                          }}
                        >
                          {isFull ? 'Full' : 'Open Pass'}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            <div
              style={{
                padding: '32px 20px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>
                No live {activeCategory === 'All' ? 'campus' : activeCategory} lobbies posted right now
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--text-muted)', maxWidth: 440, lineHeight: 1.5 }}>
                FindMate shows real live lobbies only — no filler posts. Open a pass for your next assignment, lab report, study session, or match.
              </p>
              <button
                type="button"
                onClick={onAuth}
                style={{
                  marginTop: 6,
                  padding: '8px 18px',
                  borderRadius: 6,
                  border: '1.5px solid var(--border-ink)',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Post the First Lobby
              </button>
            </div>
          )}
        </div>
        </div>
      </section>

      {/* ── HOW IT WORKS: 3-STUB PERFORATED PASS WORKFLOW ── */}
      <section
        id="how-it-works"
        style={{
          width: '100%',
          marginTop: 76,
          padding: '0 24px',
        }}
      >
        <div className="fm-container">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            marginBottom: 22,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 'clamp(28px, 3vw, 36px)',
                letterSpacing: '0.01em',
                textTransform: 'uppercase',
                color: 'var(--text-primary)',
              }}
            >
              HOW EVERY SQUAD LOCKS IN
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 15, color: 'var(--text-secondary)' }}>
              Three steps from open slot to committed squad chat — built for coursework deadlines and campus sessions.
            </p>
          </div>
        </div>

        <div
          className="fm-ticket fm-steps-grid"
          style={{
            borderRadius: 8,
          }}
        >
          {[
            {
              title: '01 · POST THE MICRO-LOBBY',
              body: 'Pick a category (Assignment, Lab Report, Study, Coding, Gaming, Sports, or Fitness), tag your course or game, set exact slot capacity, and choose campus room or online link.',
              foot: 'ATOMIC SLOT COUNTER · REAL CAPACITY',
            },
            {
              title: '02 · VET PITCH & RELIABILITY',
              body: 'Seekers apply with a focused 5–300 character pitch note alongside their verified Reliability % and past team-ups. Hosts approve with one click — or seekers cancel cleanly anytime.',
              foot: 'ZERO RANDOM JOINERS · ZERO GHOSTING',
            },
            {
              title: '03 · UNLOCK SQUAD CHAT & RATE',
              body: 'Approval locks the slot and automatically provisions a scoped Squad group chat plus 1-on-1 DMs. After the session wraps, teammate ratings update everyone’s Reliability %.',
              foot: 'REAL-TIME SYNC · ISOLATED NOTIFICATIONS',
            },
          ].map((step) => (
            <div
              key={step.title}
              className="fm-step-col"
              style={{
                padding: '28px 26px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 16,
              }}
            >
              <div>
                <h3
                  style={{
                    margin: '0 0 10px',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 400,
                    fontSize: 23,
                    letterSpacing: '0.01em',
                    color: 'var(--text-primary)',
                  }}
                >
                  {step.title}
                </h3>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                  {step.body}
                </p>
              </div>
              <div
                style={{
                  paddingTop: 12,
                  borderTop: '1px solid var(--border-subtle)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  color: 'var(--text-muted)',
                }}
              >
                {step.foot}
              </div>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* ── HONEST COMPARISON LEDGER ── */}
      <section
        style={{
          width: '100%',
          marginTop: 68,
          padding: '0 24px',
        }}
      >
        <div
          className="fm-container fm-compare-grid"
          style={{
            border: '1.5px solid var(--border-ink)',
            borderRadius: 8,
            overflow: 'hidden',
          }}
        >
          <div className="fm-compare-col-left" style={{ padding: '28px 26px' }}>
            <h3
              style={{
                margin: '0 0 14px',
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 24,
                color: 'var(--text-primary)',
              }}
            >
              NOISY GROUP CHATS &amp; FLAKY SIGN-UPS
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              <li>Posting “anyone need a lab partner?” and losing replies under 80 unrelated messages.</li>
              <li>Teammates saying “I’m in” and disappearing two hours before submission or match time.</li>
              <li>Spinning up throwaway Discord servers or calendar invites just for one evening session.</li>
            </ul>
          </div>

          <div style={{ padding: '28px 26px', background: 'var(--bg-surface-alt)' }}>
            <h3
              style={{
                margin: '0 0 14px',
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 24,
                color: 'var(--text-primary)',
              }}
            >
              FINDMATE ACCOUNTABLE MICRO-LOBBIES
            </h3>
            <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14, lineHeight: 1.55, color: 'var(--text-secondary)' }}>
              <li>Coursework (Assignment, Lab Report, Study) and play (Coding, Gaming, Sports, Fitness) indexed cleanly by tags.</li>
              <li>Every slot is earned via a concise Pitch and visible Reliability % history backed by post-lobby ratings.</li>
              <li>Approved teammates land straight in a dedicated Squad chat with zero message/notification clutter.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── CLOSING CALLOUT + FOOTER ── */}
      <section
        style={{
          width: '100%',
          marginTop: 68,
          padding: '0 24px 64px',
        }}
      >
        <div className="fm-container">
        <div
          className="fm-ticket"
          style={{
            borderRadius: 8,
            padding: '32px 28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 400,
                fontSize: 'clamp(26px, 3vw, 34px)',
                letterSpacing: '0.01em',
                color: 'var(--text-primary)',
              }}
            >
              NEED A RELIABLE TEAMMATE TONIGHT?
            </h2>
            <p style={{ margin: '6px 0 0', fontSize: 14.5, color: 'var(--text-secondary)' }}>
              Browse open campus passes or post yours in under thirty seconds.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onNav('feed')}
              style={{
                height: 44,
                padding: '0 22px',
                borderRadius: 7,
                border: 'none',
                background: 'var(--primary)',
                color: '#FFFFFF',
                fontSize: 14.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Browse Live Lobbies →
            </button>
            <button
              type="button"
              onClick={onAuth}
              style={{
                height: 44,
                padding: '0 20px',
                borderRadius: 7,
                border: '1.5px solid var(--border-ink)',
                background: 'transparent',
                color: 'var(--text-primary)',
                fontSize: 14.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Create a Lobby
            </button>
          </div>
        </div>

        <footer
          style={{
            marginTop: 40,
            paddingTop: 22,
            borderTop: '1px solid var(--border-ink)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            fontSize: 13,
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontWeight: 700 }}>
            <TicketMarkSmall />
            <span>FindMate</span>
            <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>· Campus Micro-Lobby Matchmaking</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => onNav('feed')}
              style={{ background: 'none', border: 'none', padding: 0, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
            >
              Explore Lobbies
            </button>
            <button
              type="button"
              onClick={onAuth}
              style={{ background: 'none', border: 'none', padding: 0, color: 'var(--text-secondary)', cursor: 'pointer', fontSize: 13, fontWeight: 500 }}
            >
              Sign In
            </button>
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 5,
                  padding: '4px 10px',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {theme === 'light' ? 'Switch to Dark Ink' : 'Switch to Ticket Stock'}
              </button>
            )}
          </div>
        </footer>
        </div>
      </section>
    </main>
  )
}
