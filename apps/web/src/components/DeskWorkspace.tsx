'use client'

import { useGameStore, type DeskTab } from '@/lib/game-store'
import { availableSteps, type QuestStepInput } from '@productsim/sim'
import { PixelBtn, PixelIcon, PixelPanel, PixelTab } from '@/components/ui/PixelChrome'
import { deskTabIcon, ui } from '@/lib/uiAssets'

const TABS: { id: DeskTab; key: string; label: string }[] = [
  { id: 'tasks', key: '1', label: 'Tasks' },
  { id: 'email', key: '2', label: 'Email' },
  { id: 'slack', key: '3', label: 'Slack' },
  { id: 'research', key: '4', label: 'Research' },
]

function stepHint(step: QuestStepInput): string {
  switch (step.kind) {
    case 'read_email':
      return 'Open Email tab'
    case 'reply_slack':
    case 'send_email':
      return 'Open Slack / Email and reply'
    case 'research':
      return 'Open Research tab'
    case 'talk_npc':
      return 'Walk to the person · E'
    case 'visit':
      return 'Walk there · E'
    case 'desk_decision':
      return 'Decide here'
    default:
      return step.kind
  }
}

export function DeskWorkspace() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const deskTab = useGameStore((s) => s.deskTab)
  const setDeskTab = useGameStore((s) => s.setDeskTab)
  const closeDesk = useGameStore((s) => s.closeDesk)
  const completeDeskStep = useGameStore((s) => s.completeDeskStep)

  if (!pack) return null

  const quests = pack.quests ?? []
  const openSteps = availableSteps(state, quests)
  const emails = (pack.emails ?? []).filter((e) => state.emails[e.id])
  const threads = (pack.slackThreads ?? []).filter((t) => state.slackThreads[t.id])
  const docs = (pack.researchDocs ?? []).filter((d) => state.researchDocs[d.id])

  const findQuestForStep = (stepId: string) =>
    quests.find((q) => q.steps.some((s) => s.id === stepId))

  const doStep = (step: QuestStepInput, replyOptionId?: string) => {
    const quest = findQuestForStep(step.id)
    if (!quest) return
    completeDeskStep(quest.id, step.id, replyOptionId)
  }

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-black/70 p-3 backdrop-blur-[2px]"
      role="dialog"
      aria-label="Desk workspace"
    >
      <PixelPanel className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden shadow-[8px_8px_0_#000]">
        <div className="flex items-center justify-between gap-2 border-b-2 border-slate-600/80 bg-slate-950/50 px-3 py-2">
          <div className="flex items-center gap-2">
            <PixelIcon src={ui.iconNotebook} size={24} />
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-teal-300/90">
                Deskide OS · v0.4
              </p>
              <h2 className="font-mono text-sm text-slate-100">Laptop — workplace tools</h2>
            </div>
          </div>
          <PixelBtn variant="alert" onClick={closeDesk} className="font-mono">
            Esc · Close
          </PixelBtn>
        </div>

        <div className="flex gap-1 border-b-2 border-slate-600/80 bg-slate-950/40 p-1">
          {TABS.map((tab) => (
            <PixelTab
              key={tab.id}
              active={deskTab === tab.id}
              onClick={() => setDeskTab(tab.id)}
            >
              <PixelIcon src={deskTabIcon[tab.id]} size={16} />
              <span>
                <span className="text-rose-300">{tab.key}</span> {tab.label}
              </span>
            </PixelTab>
          ))}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-3 font-mono text-sm text-slate-100">
          {deskTab === 'tasks' && (
            <div className="space-y-3">
              <p className="text-xs text-[#7fdbca]">
                Chain quests — complete steps in order. Micro-rewards fire each step.
              </p>
              {quests
                .filter((q) => typeof q.day !== 'number' || q.day <= state.dayIndex)
                .map((q) => {
                  const done = state.completedQuestIds.includes(q.id)
                  return (
                    <section
                      key={q.id}
                      className="border-2 border-[#1a1a2e] bg-[#16213e] p-3"
                    >
                      <h3 className="text-[#7fdbca]">
                        {done ? '✓ ' : ''}
                        {q.title}
                      </h3>
                      <ul className="mt-2 space-y-2">
                        {q.steps.map((step) => {
                          const completed = state.completedSteps.includes(step.id)
                          const available = openSteps.some((s) => s.id === step.id)
                          return (
                            <li
                              key={step.id}
                              className={`flex flex-wrap items-center justify-between gap-2 border border-[#0d1117] px-2 py-2 ${
                                completed
                                  ? 'text-[#718096]'
                                  : available
                                    ? 'bg-[#0d1117] text-white'
                                    : 'text-[#4a5568]'
                              }`}
                            >
                              <div>
                                <p>
                                  {completed ? '✓ ' : available ? '→ ' : '· '}
                                  {step.label}
                                </p>
                                <p className="text-[10px] uppercase tracking-wide text-[#a0aec0]">
                                  {stepHint(step)}
                                  {typeof step.xp === 'number' ? ` · +${step.xp} XP` : ''}
                                </p>
                              </div>
                              {available &&
                                (step.kind === 'talk_npc' ||
                                  step.kind === 'visit' ||
                                  step.kind === 'desk_decision' ||
                                  step.kind === 'read_email' ||
                                  step.kind === 'research') && (
                                  <PixelBtn
                                    variant="primary"
                                    onClick={() => {
                                      if (step.kind === 'talk_npc' || step.kind === 'visit')
                                        closeDesk()
                                      else if (step.kind === 'read_email') setDeskTab('email')
                                      else if (step.kind === 'research') setDeskTab('research')
                                      else doStep(step)
                                    }}
                                    className="!min-w-0 px-2 py-1 text-xs"
                                  >
                                    {step.kind === 'talk_npc'
                                      ? 'Go talk'
                                      : step.kind === 'visit'
                                        ? 'Go there'
                                        : step.kind === 'desk_decision'
                                          ? 'Decide'
                                          : 'Open'}
                                  </PixelBtn>
                                )}
                            </li>
                          )
                        })}
                      </ul>
                    </section>
                  )
                })}
              {!openSteps.length && (
                <p className="text-[#a0aec0]">No open tasks — explore or leave via the Lobby exit.</p>
              )}
            </div>
          )}

          {deskTab === 'email' && (
            <div className="relative space-y-3">
              <div className="ps-crt-scanlines rounded-sm opacity-40" />
              {!emails.length && (
                <p className="text-[#a0aec0]">Inbox empty for now. Mail arrives through the day.</p>
              )}
              {emails.map((mail) => {
                const st = state.emails[mail.id]
                if (!st) return null
                const step = openSteps.find(
                  (s) => s.kind === 'read_email' && s.refId === mail.id,
                )
                const replyStep = openSteps.find(
                  (s) =>
                    (s.kind === 'send_email' || s.kind === 'read_email') &&
                    s.refId === mail.id &&
                    mail.replyOptions?.length,
                )
                return (
                  <article
                    key={mail.id}
                    className="border-2 border-[#1a1a2e] bg-[#16213e] p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase text-[#e94560]">
                          {mail.priority ?? 'normal'}
                          {!st.read ? ' · unread' : ''}
                        </p>
                        <h3 className="text-[#7fdbca]">{mail.subject}</h3>
                        <p className="text-xs text-[#a0aec0]">From {mail.from}</p>
                      </div>
                      {step && (
                        <button
                          type="button"
                          onClick={() => doStep(step)}
                          className="border-2 border-[#7fdbca] px-2 py-1 text-xs text-[#7fdbca]"
                        >
                          Mark read · complete
                        </button>
                      )}
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-[#eaeaea]">
                      {mail.body}
                    </pre>
                    {mail.replyOptions && (replyStep || st.read) && !st.repliedOptionId && (
                      <div className="mt-3 space-y-2">
                        <p className="text-[10px] uppercase text-[#a0aec0]">Reply</p>
                        {mail.replyOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              const s =
                                replyStep ??
                                openSteps.find((x) => x.refId === mail.id) ??
                                step
                              if (s) doStep(s, opt.id)
                            }}
                            className="block w-full border-2 border-[#0f3460] bg-[#0d1117] px-2 py-2 text-left text-xs hover:border-[#7fdbca]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {deskTab === 'slack' && (
            <div className="space-y-3">
              {!threads.length && (
                <p className="text-[#a0aec0]">No threads yet. Check back after morning mail.</p>
              )}
              {threads.map((thread) => {
                const st = state.slackThreads[thread.id]
                if (!st) return null
                const step = openSteps.find(
                  (s) => s.kind === 'reply_slack' && s.refId === thread.id,
                )
                return (
                  <article
                    key={thread.id}
                    className="border-2 border-[#1a1a2e] bg-[#16213e] p-3"
                  >
                    <p className="text-[10px] text-[#e94560]">
                      {thread.channel}
                      {!st.read ? ' · unread' : ''}
                    </p>
                    <h3 className="text-[#7fdbca]">{thread.title}</h3>
                    <ul className="mt-2 space-y-2">
                      {thread.messages.map((m) => (
                        <li key={m.id} className="border-l-2 border-[#0f3460] pl-2 text-xs">
                          <span className="text-[#7fdbca]">{m.speaker}</span>
                          <p className="text-[#eaeaea]">{m.text}</p>
                        </li>
                      ))}
                    </ul>
                    {thread.replyOptions && step && !st.repliedOptionId && (
                      <div className="mt-3 space-y-2">
                        <p className="text-[10px] uppercase text-[#a0aec0]">Your reply</p>
                        {thread.replyOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => doStep(step, opt.id)}
                            className="block w-full border-2 border-[#0f3460] bg-[#0d1117] px-2 py-2 text-left text-xs hover:border-[#7fdbca]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                    {step && !thread.replyOptions && (
                      <button
                        type="button"
                        onClick={() => doStep(step)}
                        className="mt-3 border-2 border-[#7fdbca] px-2 py-1 text-xs text-[#7fdbca]"
                      >
                        Mark read · complete
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          )}

          {deskTab === 'research' && (
            <div className="space-y-3">
              {!docs.length && (
                <p className="text-[#a0aec0]">Research folder empty until quests unlock docs.</p>
              )}
              {docs.map((doc) => {
                const st = state.researchDocs[doc.id]
                if (!st) return null
                const step = openSteps.find(
                  (s) => s.kind === 'research' && s.refId === doc.id,
                )
                return (
                  <article
                    key={doc.id}
                    className="border-2 border-[#1a1a2e] bg-[#16213e] p-3"
                  >
                    <p className="text-[10px] uppercase text-[#e94560]">
                      {doc.kind}
                      {!st.read ? ' · unread' : ''}
                    </p>
                    <h3 className="text-[#7fdbca]">{doc.title}</h3>
                    <p className="mt-1 text-xs text-[#a0aec0]">{doc.summary}</p>
                    <pre className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">
                      {doc.body}
                    </pre>
                    {step && (
                      <button
                        type="button"
                        onClick={() => doStep(step)}
                        className="mt-3 border-2 border-[#7fdbca] px-2 py-1 text-xs text-[#7fdbca]"
                      >
                        Log notes · +XP
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </PixelPanel>
    </div>
  )
}
