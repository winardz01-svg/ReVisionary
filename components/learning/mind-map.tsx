"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Network, Plus, Save, Sparkles, Trash2 } from "lucide-react";
import type { MindMap, MindMapNode } from "@/types";
import { useAppData } from "@/lib/store";
import { callAiTask, useAiStatus } from "@/lib/ai/client";
import type { MindMapResult } from "@/lib/ai/types";
import { getSubject, getSubjectName, getTopic } from "@/lib/data/subjects";
import { cn, formatRelativeTime, uid } from "@/lib/utils";
import { AiSetupNotice } from "@/components/ui/ai-setup-notice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";

function cloneMap(map: MindMap): MindMap {
  if (typeof structuredClone === "function") return structuredClone(map);
  return JSON.parse(JSON.stringify(map)) as MindMap;
}

function findNode(node: MindMapNode, id: string): MindMapNode | null {
  if (node.id === id) return node;
  for (const child of node.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function findParent(node: MindMapNode, id: string): MindMapNode | null {
  if (node.children.some((c) => c.id === id)) return node;
  for (const child of node.children) {
    const found = findParent(child, id);
    if (found) return found;
  }
  return null;
}

function updateNode(node: MindMapNode, id: string, updater: (n: MindMapNode) => MindMapNode): MindMapNode {
  if (node.id === id) return updater(node);
  return { ...node, children: node.children.map((child) => updateNode(child, id, updater)) };
}

function addChild(node: MindMapNode, parentId: string, child: MindMapNode): MindMapNode {
  if (node.id === parentId) return { ...node, children: [...node.children, child] };
  return { ...node, children: node.children.map((c) => addChild(c, parentId, child)) };
}

function removeNode(node: MindMapNode, id: string): MindMapNode {
  return {
    ...node,
    children: node.children
      .filter((c) => c.id !== id)
      .map((c) => removeNode(c, id)),
  };
}

export function MindMapWorkspace({
  subjectId,
  topicId,
  initialMapId,
}: {
  subjectId: string;
  topicId: string;
  initialMapId?: string | null;
}) {
  const { data, saveMindMap, deleteMindMap } = useAppData();
  const { toast } = useToast();
  const { status: aiStatus } = useAiStatus();
  const subject = getSubject(subjectId);
  const topic = getTopic(topicId);

  const maps = [...data.mindmaps].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  const [draft, setDraft] = useState<MindMap | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [dirty, setDirty] = useState(false);
  const [aiTopic, setAiTopic] = useState(topic?.title ?? subject?.name ?? "");
  const [generating, setGenerating] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openedInitialRef = useRef(false);

  // Open the most recent saved map on first load.
  useEffect(() => {
    if (openedInitialRef.current) return;
    const first = maps[0];
    if (first) {
      openedInitialRef.current = true;
      setDraft(cloneMap(first));
      setSelectedId(first.root.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.mindmaps]);

  // Open a map linked from search.
  useEffect(() => {
    if (!initialMapId) return;
    const found = data.mindmaps.find((m) => m.id === initialMapId);
    if (found) {
      openedInitialRef.current = true;
      setDraft(cloneMap(found));
      setSelectedId(found.root.id);
      setDirty(false);
      setCollapsed({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialMapId]);

  // Update the AI prompt when the context changes.
  useEffect(() => {
    setAiTopic(topic?.title ?? subject?.name ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, topicId]);

  const mutate = (updater: (map: MindMap) => MindMap) => {
    setDraft((prev) => (prev ? updater(prev) : prev));
    setDirty(true);
  };

  const openMap = (map: MindMap) => {
    setDraft(cloneMap(map));
    setSelectedId(map.root.id);
    setDirty(false);
    setCollapsed({});
    setError(null);
  };

  const createNewMap = () => {
    const now = new Date().toISOString();
    const map: MindMap = {
      id: uid("map"),
      title: "Untitled mind map",
      subjectId,
      topicId: topicId || undefined,
      source: "manual",
      createdAt: now,
      updatedAt: now,
      root: {
        id: uid("node"),
        label: topic?.title ?? subject?.name ?? "Central idea",
        note: "",
        children: [],
      },
    };
    saveMindMap(map);
    setDraft(cloneMap(map));
    setSelectedId(map.root.id);
    setDirty(false);
    setCollapsed({});
    setError(null);
    toast({ title: "New mind map created", description: "Add branches and notes, then save.", variant: "success" });
  };

  const handleSave = () => {
    if (!draft) return;
    const saved: MindMap = { ...draft, updatedAt: new Date().toISOString() };
    saveMindMap(saved);
    setDraft(cloneMap(saved));
    setDirty(false);
    toast({ title: "Mind map saved", variant: "success" });
  };

  const handleDeleteMap = () => {
    if (!draft) return;
    const title = draft.title;
    deleteMindMap(draft.id);
    setDraft(null);
    setSelectedId(null);
    setDirty(false);
    toast({ title: "Mind map deleted", description: title, variant: "default" });
  };

  const selectedNode = draft && selectedId ? findNode(draft.root, selectedId) : null;

  const updateLabel = (value: string) => {
    if (!selectedId) return;
    mutate((map) => ({ ...map, root: updateNode(map.root, selectedId, (n) => ({ ...n, label: value })) }));
  };

  const updateNote = (value: string) => {
    if (!selectedId) return;
    mutate((map) => ({ ...map, root: updateNode(map.root, selectedId, (n) => ({ ...n, note: value })) }));
  };

  const addBranch = () => {
    if (!draft || !selectedId) return;
    const node: MindMapNode = { id: uid("node"), label: "New branch", note: "", children: [] };
    mutate((map) => ({ ...map, root: addChild(map.root, selectedId, node) }));
    setCollapsed((prev) => ({ ...prev, [selectedId]: false }));
    setSelectedId(node.id);
  };

  const deleteBranch = () => {
    if (!draft || !selectedId || selectedId === draft.root.id) return;
    const parent = findParent(draft.root, selectedId);
    mutate((map) => ({ ...map, root: removeNode(map.root, selectedId) }));
    setSelectedId(parent?.id ?? draft.root.id);
  };

  const handleGenerate = async () => {
    if (aiTopic.trim().length < 2) {
      toast({ title: "Enter a topic", description: "For example: Market failure, Waves or Cold War.", variant: "error" });
      return;
    }
    setGenerating(true);
    setError(null);
    setNotConfigured(false);
    const res = await callAiTask<MindMapResult>({
      task: "mindmap",
      subject: subject?.name ?? "General",
      topic: aiTopic.trim(),
    });
    setGenerating(false);
    if (res.ok) {
      const now = new Date().toISOString();
      const map: MindMap = {
        id: uid("map"),
        title: res.result.title || aiTopic.trim(),
        subjectId,
        topicId: topicId || undefined,
        root: res.result.root,
        source: "ai",
        createdAt: now,
        updatedAt: now,
      };
      saveMindMap(map);
      openedInitialRef.current = true;
      setDraft(cloneMap(map));
      setSelectedId(map.root.id);
      setDirty(false);
      setCollapsed({});
      toast({ title: "Mind map generated", description: "Expand branches, edit notes and save as needed.", variant: "success" });
    } else if (res.error === "not_configured") {
      setNotConfigured(true);
    } else {
      setError(res.message);
    }
  };

  const showSetup = notConfigured || (aiStatus !== null && !aiStatus.configured);

  const renderNode = (node: MindMapNode, depth: number): ReactNode => {
    const isSelected = selectedId === node.id;
    const isCollapsed = Boolean(collapsed[node.id]);
    const hasChildren = node.children.length > 0;
    const isRoot = depth === 0;
    return (
      <div className="flex items-center">
        <div
          className={cn(
            "relative rounded-lg border px-3 py-2 transition-all duration-150",
            isSelected
              ? "border-accent bg-accent-soft rev-shadow ring-2 ring-ring"
              : isRoot
                ? "border-accent/60 bg-accent text-accent-foreground rev-shadow"
                : "border-border bg-surface rev-shadow hover:border-border-strong",
          )}
        >
          <button
            type="button"
            onClick={() => setSelectedId(node.id)}
            aria-pressed={isSelected}
            className="block max-w-[190px] cursor-pointer text-left focus-visible:outline-none"
          >
            <span
              className={cn(
                "block whitespace-normal break-words text-[13px] font-semibold leading-snug",
                isSelected || !isRoot ? "text-foreground" : "text-accent-foreground",
              )}
            >
              {node.label || "Untitled"}
            </span>
            {node.note ? (
              <span
                className={cn(
                  "mt-0.5 block max-w-[190px] truncate text-[11px] leading-snug",
                  isSelected || !isRoot ? "text-muted" : "text-accent-foreground/80",
                )}
              >
                {node.note}
              </span>
            ) : null}
          </button>
          {hasChildren ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setCollapsed((prev) => ({ ...prev, [node.id]: !prev[node.id] }));
              }}
              aria-label={isCollapsed ? `Expand ${node.label}` : `Collapse ${node.label}`}
              aria-expanded={!isCollapsed}
              className="absolute -right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-muted shadow-sm transition-colors hover:border-accent hover:text-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          ) : null}
        </div>

        {hasChildren && !isCollapsed ? (
          <div className="ml-8 flex flex-col gap-2.5 border-l border-border-strong pl-6">
            {node.children.map((child) => (
              <div
                key={child.id}
                className="relative before:absolute before:-left-6 before:top-4 before:h-px before:w-6 before:bg-border-strong before:content-['']"
              >
                {renderNode(child, depth + 1)}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Saved maps */}
      <Card className="p-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Your maps</span>
          <div className="flex min-w-0 flex-wrap gap-1.5">
            {maps.map((map) => (
              <button
                key={map.id}
                type="button"
                onClick={() => openMap(map)}
                className={cn(
                  "inline-flex max-w-[220px] items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  draft?.id === map.id
                    ? "border-accent/50 bg-accent-soft text-accent"
                    : "border-border bg-surface text-muted hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <Network className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{map.title}</span>
                {map.source === "ai" ? (
                  <Badge variant="accent" className="ml-0.5 shrink-0">
                    AI
                  </Badge>
                ) : null}
              </button>
            ))}
            {maps.length === 0 ? <span className="py-1.5 text-[12px] text-muted">No saved maps yet.</span> : null}
          </div>
          <Button variant="secondary" size="sm" className="ml-auto" onClick={createNewMap}>
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            New map
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_252px]">
        {/* Canvas */}
        <Card className="min-w-0">
          <CardHeader className="flex-wrap gap-3 border-b border-border pb-3.5">
            <div className="min-w-0 flex-1">
              {draft ? (
                <Input
                  value={draft.title}
                  onChange={(e) => mutate((map) => ({ ...map, title: e.target.value }))}
                  aria-label="Mind map title"
                  maxLength={80}
                  className="h-9 max-w-sm font-medium"
                />
              ) : (
                <CardTitle>Mind map</CardTitle>
              )}
              {draft ? (
                <p className="mt-1.5 text-[12px] text-muted">
                  {getSubjectName(draft.subjectId)} ·{" "}
                  {draft.source === "ai" ? "AI generated" : draft.source === "demo" ? "Demo map" : "Your map"} · Updated{" "}
                  {formatRelativeTime(draft.updatedAt)}
                </p>
              ) : null}
            </div>
            {draft ? (
              <div className="flex items-center gap-2">
                {dirty ? <Badge variant="warning">Unsaved changes</Badge> : <Badge variant="neutral">Saved</Badge>}
                <Button size="sm" onClick={handleSave} disabled={!dirty}>
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save
                </Button>
              </div>
            ) : null}
          </CardHeader>
          <CardContent className="p-0">
            {generating ? (
              <div className="space-y-3 p-5" aria-busy="true" aria-label="Building mind map">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="h-5 w-2/5" />
                <Skeleton className="h-5 w-1/2" />
              </div>
            ) : !draft ? (
              <div className="p-5">
                <EmptyState
                  icon={Network}
                  title="No mind map open"
                  description="Create a new map, open a saved map, or generate one with AI."
                  action={
                    <Button size="sm" onClick={createNewMap}>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Create a mind map
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="rev-scroll overflow-x-auto p-5 sm:p-6">
                <div className="min-w-max py-1 pr-4">{renderNode(draft.root, 0)}</div>
                <p className="mt-5 text-[11px] leading-snug text-muted">
                  Click a node to edit it. Use the round button on a branch to fold or expand it.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Inspector */}
        <div className="space-y-4">
          {draft ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>Selected node</CardTitle>
                {selectedNode ? (
                  <Badge variant="neutral">
                    {selectedNode.id === draft.root.id ? "Root" : `${selectedNode.children.length} children`}
                  </Badge>
                ) : null}
              </CardHeader>
              <CardContent className="space-y-3">
                {selectedNode ? (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="mm-label">Label</Label>
                      <Input
                        id="mm-label"
                        value={selectedNode.label}
                        onChange={(e) => updateLabel(e.target.value)}
                        maxLength={80}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mm-note">Definition or note</Label>
                      <Textarea
                        id="mm-note"
                        value={selectedNode.note ?? ""}
                        onChange={(e) => updateNote(e.target.value)}
                        rows={4}
                        placeholder="A short definition or explanation…"
                        className="min-h-[96px]"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="secondary" size="sm" onClick={addBranch}>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add branch
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={deleteBranch}
                        disabled={selectedNode.id === draft.root.id}
                        aria-label="Delete branch"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="text-[13px] text-muted">Select a node on the canvas to edit it.</p>
                )}
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Generate with AI</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="mm-ai-topic">Topic</Label>
                <Input
                  id="mm-ai-topic"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  placeholder="e.g. Cell membrane transport"
                />
              </div>
              {showSetup ? <AiSetupNotice feature="AI mind maps" compact /> : null}
              {error ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] leading-snug text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </div>
              ) : null}
              <Button size="sm" className="w-full" onClick={handleGenerate} disabled={generating || aiTopic.trim().length < 2}>
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                {generating ? "Building map…" : "Generate mind map"}
              </Button>
              {draft ? (
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  onClick={handleDeleteMap}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Delete this map
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
