import { useState, useMemo, useEffect } from 'react'
import { AppShell } from '@/components/AppShell';
import { ComposeMessageDialog } from '@/components/ComposeMessageDialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/stores/useAuthStore';
import { useMessageStore } from '@/stores/useMessageStore';
import { Mail, Lock, Plus, Send } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

function timeAgo(date: Date) {
  const now = new Date();
  const diff = now.getTime() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function MessagesPage() {
  // === auto fetch-on-mount (backend planner) ===
  const fetchMessages = useMessageStore((s) => s.fetchMessages);
  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);
  // === end auto fetch-on-mount ===

  const currentUser = useAuthStore((s) => s.currentUser);
  const messages = useMessageStore((s) => s.messages);
  const activeThreadId = useMessageStore((s) => s.activeThreadId);
  const sendMessage = useMessageStore((s) => s.sendMessage);
  const markThreadRead = useMessageStore((s) => s.markThreadRead);
  const setActiveThread = useMessageStore((s) => s.setActiveThread);

  const [composeOpen, setComposeOpen] = useState(false);
  const [reply, setReply] = useState('');
  const [replyError, setReplyError] = useState('');

  const userId = currentUser?.id ?? '';

  const unreadCount = useMemo(
    () => messages.filter((m) => !m.isRead && m.recipientId === userId).length,
    [messages, userId]
  );

  // Build thread list: unique threads with last message info
  const threads = useMemo(() => {
    const map = new Map<string, (typeof messages)[0]>();
    for (const m of messages) {
      const isParticipant = m.senderId === userId || m.recipientId === userId;
      if (!isParticipant) continue;
      const existing = map.get(m.threadId);
      if (!existing || new Date(m.createdAt) > new Date(existing.createdAt)) {
        map.set(m.threadId, m);
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [messages, userId]);

  const threadMessages = useMemo(() => {
    if (!activeThreadId) return [];
    return messages
      .filter((m) => m.threadId === activeThreadId)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }, [messages, activeThreadId]);

  const activeThread = useMemo(
    () => threads.find((t) => t.threadId === activeThreadId),
    [threads, activeThreadId]
  );

  const handleSelectThread = (threadId: string) => {
    setActiveThread(threadId);
    markThreadRead(threadId, userId);
  };

  const handleReply = () => {
    if (!reply.trim()) {
      setReplyError('Please type a message before sending.');
      return;
    }
    if (!currentUser || !activeThread) return;
    sendMessage({
      threadId: activeThread.threadId,
      senderId: userId,
      senderName: `${currentUser.firstName} ${currentUser.lastName}`,
      recipientId: activeThread.senderId === userId ? activeThread.recipientId : activeThread.senderId,
      subject: activeThread.subject,
      body: reply,
      isEncrypted: true,
    });
    setReply('');
    setReplyError('');
    toast.success('Reply sent securely.');
  };

  const isUnreadThread = (threadId: string) =>
    messages.some((m) => m.threadId === threadId && m.recipientId === userId && !m.isRead);

  return (
    <AppShell>
      <div className="flex h-full flex-col" style={{ minHeight: 'calc(100vh - 4rem)' }}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-card px-6 py-4">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-bold text-foreground">Messages</h1>
            {unreadCount > 0 && (
              <span
                className="flex h-6 items-center rounded-full px-2.5 text-xs font-bold"
                style={{ background: 'hsl(230, 50%, 55%)', color: 'hsl(0,0%,98%)' }}
              >
                {unreadCount} unread
              </span>
            )}
            <div
              className="flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium"
              style={{ background: 'var(--sage-100)', color: 'var(--sage-700)' }}
            >
              <Lock className="h-3 w-3" />
              End-to-end encrypted
            </div>
          </div>
          <Button size="sm" onClick={() => setComposeOpen(true)}>
            <Plus className="mr-1 h-3.5 w-3.5" />
            + New message
          </Button>
        </div>

        {/* Body */}
        {threads.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
            <Mail className="mx-auto mb-3 h-12 w-12 text-muted-foreground/30" />
            <h3 className="font-display text-lg font-semibold text-foreground">Your inbox is empty</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Send a secure message to your care team about anything on your mind — questions, concerns, or follow-ups.
            </p>
            <Button className="mt-5" onClick={() => setComposeOpen(true)}>
              <Plus className="mr-1 h-4 w-4" />
              + New message
            </Button>
          </div>
        ) : (
          <div className="flex flex-1 overflow-hidden">
            {/* Thread list */}
            <div
              className="w-72 flex-shrink-0 overflow-y-auto border-r border-border"
              style={{ background: 'hsl(var(--card))' }}
            >
              {threads.map((t) => {
                const unread = isUnreadThread(t.threadId);
                const isActive = t.threadId === activeThreadId;
                return (
                  <button
                    key={t.threadId}
                    onClick={() => handleSelectThread(t.threadId)}
                    className={cn(
                      'thread-row w-full text-left',
                      isActive && 'active',
                      unread && !isActive && 'unread'
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={cn(
                          'truncate text-sm',
                          unread ? 'font-bold text-foreground' : 'font-medium text-foreground'
                        )}
                      >
                        {t.subject}
                      </p>
                      <span className="flex-shrink-0 text-xs text-muted-foreground">{timeAgo(t.createdAt)}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{t.senderName}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{t.body}</p>
                    {unread && (
                      <div
                        className="mt-1.5 h-1.5 w-1.5 rounded-full"
                        style={{ background: 'hsl(155, 30%, 45%)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Thread view */}
            <div className="flex flex-1 flex-col overflow-hidden" style={{ background: 'var(--surface-tint)' }}>
              {!activeThreadId ? (
                <div className="flex flex-1 items-center justify-center">
                  <p className="text-sm text-muted-foreground">Select a conversation to read it</p>
                </div>
              ) : (
                <>
                  {/* Thread header */}
                  <div className="border-b border-border bg-card px-6 py-4">
                    <h2 className="font-display text-base font-semibold text-foreground">
                      {activeThread?.subject}
                    </h2>
                    <p className="text-xs text-muted-foreground">With {activeThread?.senderName}</p>
                  </div>
                  {/* Messages */}
                  <div className="flex-1 space-y-4 overflow-y-auto p-6">
                    {threadMessages.map((msg) => {
                      const isMine = msg.senderId === userId;
                      return (
                        <div
                          key={msg.id}
                          className={cn('flex', isMine ? 'justify-end' : 'justify-start')}
                        >
                          <div
                            className={cn(
                              'max-w-sm rounded-2xl px-4 py-3',
                              isMine
                                ? 'rounded-tr-sm text-card-foreground'
                                : 'bg-card rounded-tl-sm text-foreground'
                            )}
                            style={isMine ? { background: 'hsl(155, 30%, 45%)', color: 'hsl(0,0%,98%)' } : {}}
                          >
                            <p className="text-sm leading-relaxed">{msg.body}</p>
                            <p
                              className="mt-1.5 text-xs"
                              style={{ opacity: 0.7 }}
                            >
                              {msg.senderName} &bull; {timeAgo(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {/* Reply */}
                  <div className="border-t border-border bg-card p-4">
                    <Textarea
                      className="mb-2 resize-none"
                      placeholder="Type your reply…"
                      rows={3}
                      value={reply}
                      onChange={(e) => { setReply(e.target.value); setReplyError(''); }}
                    />
                    {replyError && <p className="mb-2 text-xs text-destructive">{replyError}</p>}
                    <div className="flex justify-end">
                      <Button size="sm" onClick={handleReply}>
                        <Send className="mr-1.5 h-3.5 w-3.5" />
                        Send reply
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
      <ComposeMessageDialog open={composeOpen} onOpenChange={setComposeOpen} />
    </AppShell>
  );
}