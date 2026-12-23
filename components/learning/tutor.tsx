"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GraduationCap, Plus, Send, Trash2, Unplug } from "lucide-react";
import { useAppData } from "@/lib/store";
import { callAiChat, useAiStatus } from "@/lib/ai/client";
import { getSubject, getTopic, getTopicTitle } from "@/lib/data/subjects";
import { cn, formatRelativeTime, todayISO, uid } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";

const STARTERS = [
  "Explain this topic from the beginning.",
  "Give me a worked example.",
  "What do examiners look for in this topic?",
  "Test me with one short question.",
];

const FOLLOW_UPS = ["Explain that more simply", "Give me another example", "Show me the steps"];

export function Tutor({
  subjectId,
  topicId,
  initialConversationId,
}: {
  subjectId: string;
  topicId: string;
  initialConversationId?: string | null;
}) {
  const {
    data,
    hydrated,
    createConversation,
    appendMessage,
    deleteConversation,
    setActiveConversation,
    addSession,
  } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const conversations = useMemo(
    () => [...data.conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [data.conversations],
  );

  const activeId =
    data.activeConversationId && conversations.some((c) => c.id === data.activeConversationId)
      ? data.activeConversationId
      : undefined;
  const active = conversations.find((c) => c.id === activeId);

  // Open a conversation linked from the dashboard or search.
  useEffect(() => {
    if (!hydrated || !initialConversationId) return;
    if (data.conversations.some((c) => c.id === initialConversationId)) {
      setActiveConversation(initialConversationId);
    }
  }, [hydrated, initialConversationId, data.conversations, setActiveConversation]);

  // Scroll to the latest message.
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.messages.length, sending]);

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || sending) return;
    setDraft("");

    let convId = active?.id;
    let history: { role: "user" | "assistant"; content: string }[] = [];

    if (!convId) {
      const conv = createConversation({
        subjectId,
        topicId: topicId || undefined,
        topicLabel: topic?.title,
        title: content.slice(0, 64),
      });
      convId = conv.id;
    } else {
      history = (active?.messages ?? [])
        .filter((m) => m.role === "user" || m.role === "assistant")
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));
    }

    appendMessage(convId, { id: uid("msg"), role: "user", content, createdAt: new Date().toISOString() });
    setSending(true);

    const res = await callAiChat({
      messages: [...history, { role: "user", content }],
      subject: subject?.name,
      topic: topic ? getTopicTitle(topic.id) : undefined,
    });
    setSending(false);

    if (res.ok) {
      appendMessage(convId, {
        id: uid("msg"),
        role: "assistant",
        content: res.result,
        createdAt: new Date().toISOString(),
      });
      addSession({
        subjectId,
        topicId: topicId || undefined,
        tool: "tutor",
        title: `Tutor: ${topic?.title ?? subject?.name ?? "Study chat"}`,
        minutes: 10,
        date: todayISO(),
        completed: true,
        source: "live",
      });
    } else if (res.error === "not_configured") {
      appendMessage(convId, {
        id: uid("msg"),
        role: "notice",
        content:
          "The AI tutor is not connected yet. Your question is saved. To get replies, add OPENROUTER_API_KEY to .env.local and restart the server.",
        createdAt: new Date().toISOString(),
      });
    } else {
      appendMessage(convId, {
        id: uid("msg"),
        role: "notice",
        content: `The tutor could not reply: ${res.message}`,
        createdAt: new Date().toISOString(),
      });
      toast({ title: "Tutor request failed", description: res.message, variant: "error" });
    }
  };

  const startNewChat = () => {
    setActiveConversation(undefined);
    setDraft("");
  };

  const handleDelete = (id: string) => {
    deleteConversation(id);
    toast({ title: "Conversation deleted", variant: "default" });
  };

  const hasAssistantReply = Boolean(active?.messages.some((m) => m.role === "assistant"));

  return (
    <div className="flex flex-col gap-4 md:flex-row">
      {/* Conversation list (desktop) */}
      <Card className="hidden h-fit w-52 shrink-0 p-2 md:block">
        <div className="flex items-center justify-between px-1.5 py-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Conversations</p>
        </div>
        <Button variant="secondary" size="sm" className="w-full" onClick={startNewChat}>
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New chat
        </Button>
        <div className="mt-2 space-y-1">
          {conversations.length === 0 ? (
            <p className="px-1.5 py-3 text-[12px] leading-snug text-muted">
              No conversations yet. Your chats are saved here on this device.
            </p>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-start gap-1 rounded-lg transition-colors",
                  conv.id === activeId ? "bg-accent-soft" : "hover:bg-surface-2",
                )}
              >
                <button
                  type="button"
                  onClick={() => setActiveConversation(conv.id)}
                  className="min-w-0 flex-1 px-2 py-2 text-left cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={cn(
                      "block truncate text-[12px] font-medium",
                      conv.id === activeId ? "text-accent" : "text-foreground",
                    )}
                  >
                    {conv.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-muted">
                    {getSubject(conv.subjectId)?.shortName ?? "Subject"} · {formatRelativeTime(conv.updatedAt)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(conv.id)}
                  aria-label={`Delete conversation "${conv.title}"`}
                  className="mr-1 mt-2 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted opacity-0 transition-opacity hover:bg-surface hover:text-rose-600 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Thread */}
      <Card className="flex min-w-0 flex-1 flex-col">
        <CardHeader className="flex-wrap gap-2 border-b border-border pb-3.5">
          <div className="min-w-0">
            <CardTitle className="truncate">{active ? active.title : "New tutor conversation"}</CardTitle>
            <p className="mt-1 text-[12px] text-muted">
              {active
                ? `${getSubject(active.subjectId)?.name ?? "Subject"}${active.topicLabel ? ` · ${active.topicLabel}` : ""}`
                : `${subject?.name ?? "Subject"}${topic ? ` · ${topic.title}` : " · All topics"}`}
            </p>
          </div>
          <Badge variant="accent">Educational guidance</Badge>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-4 sm:px-5">
          {/* Mobile conversation selector */}
          <div className="md:hidden">
            <Select
              aria-label="Conversation"
              value={activeId ?? ""}
              onChange={(e) => setActiveConversation(e.target.value || undefined)}
            >
              <option value="">New conversation</option>
              {conversations.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </Select>
          </div>

          <div ref={threadRef} className="rev-scroll flex max-h-[430px] min-h-[260px] flex-1 flex-col gap-3 overflow-y-auto pr-1">
            {!active || active.messages.length === 0 ? (
              <div className="flex flex-1 items-center">
                <EmptyState
                  icon={GraduationCap}
                  title="Ask your IB tutor"
                  description={`Get a step-by-step explanation for ${subject?.name ?? "any subject"}${topic ? ` · ${topic.title}` : ""}. The tutor teaches the idea, checks your understanding and adapts to your level.`}
                  className="w-full border-0 bg-transparent py-6"
                />
              </div>
            ) : (
              active.messages.map((message) => {
                if (message.role === "notice") {
                  return (
                    <div
                      key={message.id}
                      className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[13px] leading-snug text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200"
                    >
                      <Unplug className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <p>{message.content}</p>
                    </div>
                  );
                }
                if (message.role === "user") {
                  return (
                    <div
                      key={message.id}
                      className="ml-auto max-w-[88%] rounded-xl rounded-br-sm bg-accent px-3.5 py-2.5 text-[13px] leading-relaxed text-accent-foreground"
                    >
                      <p className="whitespace-pre-line">{message.content}</p>
                    </div>
                  );
                }
                return (
                  <div
                    key={message.id}
                    className="max-w-[92%] rounded-xl rounded-bl-sm border border-border bg-surface-2/80 px-3.5 py-2.5"
                  >
                    <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-accent">Revisionary tutor</p>
                    <p className="whitespace-pre-line text-[13px] leading-relaxed text-foreground">{message.content}</p>
                  </div>
                );
              })
            )}
            {sending ? (
              <div className="flex items-center gap-2 rounded-xl rounded-bl-sm border border-border bg-surface-2/80 px-3.5 py-2.5 text-[13px] text-muted">
                <span className="flex gap-1" aria-hidden="true">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:0ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:120ms]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:240ms]" />
                </span>
                Tutor is thinking…
              </div>
            ) : null}
          </div>

          {/* Suggestions */}
          {!active || active.messages.length === 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => setDraft(starter)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent cursor-pointer"
                >
                  {starter}
                </button>
              ))}
            </div>
          ) : hasAssistantReply && !sending ? (
            <div className="flex flex-wrap gap-1.5">
              {FOLLOW_UPS.map((followUp) => (
                <button
                  key={followUp}
                  type="button"
                  onClick={() => void send(followUp)}
                  className="rounded-full border border-border bg-surface px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-accent/40 hover:bg-accent-soft hover:text-accent cursor-pointer"
                >
                  {followUp}
                </button>
              ))}
            </div>
          ) : null}

          {aiStatus !== null && !aiStatus.configured ? <AiSetupNotice feature="the AI tutor" compact /> : null}

          {/* Composer */}
          <form
            className="flex items-end gap-2 border-t border-border pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              void send(draft);
            }}
          >
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void send(draft);
                }
              }}
              rows={2}
              placeholder="Ask a question about this subject or topic…"
              aria-label="Message the tutor"
              className="min-h-[60px] flex-1 resize-none"
              disabled={sending}
            />
            <Button type="submit" size="icon" disabled={sending || draft.trim().length === 0} aria-label="Send message">
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>
          <p className="text-[11px] leading-snug text-muted">
            Enter to send · Shift + Enter for a new line. Tutor answers are study help, not official IB guidance.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
