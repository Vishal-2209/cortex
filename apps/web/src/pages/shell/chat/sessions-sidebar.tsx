import { useLingui } from "@lingui/react/macro";
import { Button } from "@rakazo/ui-web";
import { Plus, Trash2, X } from "lucide-react";

export interface ThreadSessionItem {
  id: string;
  title: string;
  startSeq: number;
  endSeq: number;
  summary?: string | null;
  createdAt: string;
}

/** Clean, minimal per-bot/group sessions sidebar inside the chat window. */
export function SessionsSidebar({
  open,
  onClose,
  sessionStartSeq,
  nextMessageSeq,
  sessions,
  selectedSessionId,
  onSelectSession,
  onNewSession,
  onDeleteSession,
  creating,
  deletingSessionId,
}: {
  open: boolean;
  onClose: () => void;
  sessionStartSeq: number;
  nextMessageSeq: number;
  sessions: ThreadSessionItem[];
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string | null) => void;
  onNewSession: () => void;
  onDeleteSession: (sessionId: string) => void;
  creating: boolean;
  deletingSessionId?: string | null;
}) {
  const { t } = useLingui();
  if (!open) return null;

  const currentCount = Math.max(0, nextMessageSeq - sessionStartSeq);
  const pastSessions = [...sessions].reverse();

  return (
    <aside
      data-testid="sessions-sidebar"
      aria-label={t`Sessions`}
      className="flex w-56 shrink-0 select-none flex-col border-e border-border/50 bg-background"
    >
      <div className="flex items-center gap-2 border-b border-border/50 p-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onNewSession}
          disabled={creating}
          className="h-8 flex-1 justify-start gap-2 rounded-lg text-[13px] font-medium"
        >
          <Plus className="size-4 shrink-0" />
          <span>{t`New session`}</span>
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t`Close sessions`}
          onClick={onClose}
          className="size-8 shrink-0 text-muted-foreground md:hidden"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
        <div className="space-y-1">
          <div className="px-2 text-[11px] font-medium text-muted-foreground">
            {t`Active`}
          </div>
          <button
            type="button"
            onClick={() => onSelectSession(null)}
            className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
              selectedSessionId === null
                ? "bg-secondary text-foreground font-medium"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            }`}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2 shrink-0 rounded-full bg-emerald-500" />
              <span className="truncate text-[13px]">{t`Current session`}</span>
            </span>
            <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
              {currentCount}
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <div className="px-2 text-[11px] font-medium text-muted-foreground">
            {t`History`}
          </div>
          {pastSessions.length === 0 ? (
            <p className="px-2 py-1.5 text-[12px] text-muted-foreground/70">
              {t`No previous sessions yet.`}
            </p>
          ) : (
            pastSessions.map((session, index) => {
              const count = Math.max(0, session.endSeq - session.startSeq);
              const active = selectedSessionId === session.id;
              const title =
                session.title && session.title !== "Session"
                  ? session.title
                  : t`Session ${pastSessions.length - index}`;
              const deleting = deletingSessionId === session.id;
              return (
                <div
                  key={session.id}
                  className={`group flex items-center gap-1 rounded-lg px-2.5 py-2 transition-colors ${
                    active
                      ? "bg-secondary text-foreground font-medium"
                      : "text-foreground/85 hover:bg-muted/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSession(session.id)}
                    className="flex min-w-0 flex-1 flex-col gap-0.5 text-left"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-[13px]">{title}</span>
                      <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                        {count}
                      </span>
                    </div>
                    <span className="text-[11px] text-muted-foreground/75">
                      {formatSessionTime(session.createdAt)}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={t`Delete session`}
                    disabled={deleting}
                    onClick={(event) => {
                      event.stopPropagation();
                      onDeleteSession(session.id);
                    }}
                    className="shrink-0 rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/15 hover:text-destructive focus:opacity-100 group-hover:opacity-100 disabled:opacity-40"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}

function formatSessionTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
