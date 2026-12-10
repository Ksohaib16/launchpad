"use client";

import "@puckeditor/core/puck.css";
import { Puck, createUsePuck } from "@puckeditor/core";
import { useState } from "react";
import { BuilderHeader } from "@/components/landing/builder-header";
import { landingConfig } from "@/components/landing/landing-config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { OrgEvent } from "@/types/event";
import type { PageDraft } from "@/types/landing";

const usePuck = createUsePuck<typeof landingConfig>();

interface PageEditorProps {
  event: OrgEvent;
  initial: PageDraft;
  saving: boolean;
  onSave: (page: PageDraft) => void;
  onBack: () => void;
}

export function PageEditor({ event, initial, ...props }: PageEditorProps) {
  return (
    <Puck config={landingConfig} data={initial.content} metadata={{ event }}>
      <EditorLayout initialName={initial.name} {...props} />
    </Puck>
  );
}

function EditorLayout({
  initialName,
  saving,
  onSave,
  onBack,
}: Omit<PageEditorProps, "event" | "initial"> & { initialName: string }) {
  const [name, setName] = useState(initialName);
  const content = usePuck((puck) => puck.appState.data);

  return (
    <div className="flex h-svh flex-col">
      <BuilderHeader onBack={onBack}>
        <Input
          aria-label="Page name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mr-auto h-8 max-w-60"
        />
        <Button
          disabled={saving || !name.trim()}
          onClick={() => onSave({ name, content })}
        >
          {saving && <Spinner data-icon="inline-start" />}
          Save
        </Button>
      </BuilderHeader>
      <div className="flex min-h-0 flex-1">
        <BlocksPanel />
        <main className="min-w-0 flex-1 bg-muted">
          <Puck.Preview />
        </main>
        <FieldsPanel />
      </div>
    </div>
  );
}

function BlocksPanel() {
  return (
    <Tabs
      defaultValue="blocks"
      className="w-64 shrink-0 gap-0 border-r bg-background"
    >
      <div className="border-b px-3 py-2.5">
        <TabsList className="w-full">
          <TabsTrigger value="blocks">Add blocks</TabsTrigger>
          <TabsTrigger value="layout">Layout</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="blocks" className="min-h-0 overflow-y-auto">
        <Puck.Components />
      </TabsContent>
      <TabsContent
        value="layout"
        className="min-h-0 overflow-x-hidden overflow-y-auto p-2"
      >
        <Puck.Outline />
      </TabsContent>
    </Tabs>
  );
}

function FieldsPanel() {
  const selected = usePuck((puck) => puck.selectedItem);
  const title = selected
    ? (landingConfig.components[selected.type].label ?? selected.type)
    : "Page settings";

  return (
    <Panel
      title={title}
      description={
        selected
          ? "Click the page to pick another block."
          : "Click a block on the page to edit it."
      }
      className="w-80 border-l"
    >
      <Puck.Fields />
    </Panel>
  );
}

function Panel({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <aside className={`flex shrink-0 flex-col bg-background ${className}`}>
      <div className="border-b px-4 py-3">
        <h2 className="text-sm font-medium">{title}</h2>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </aside>
  );
}
