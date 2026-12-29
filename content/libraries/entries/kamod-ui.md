---
entryType: library
name: kamod-ui
title: "kamod-ui"
slug: kamod-ui
description: "Preact UI component library from the Kamod ecosystem."
shortDescription: Preact UI component library from the Kamod ecosystem.
category: ui
compatibilityStatus: native
typescriptSupport: native
ssrSupport: supported
maintenanceStatus: active
tags:
  - ui
  - components
  - kamod
packageName: '@kamod-ch/ui'
repositoryUrl: 'https://github.com/kamod-ch/kamod-ui'
documentationUrl: 'https://kamod-ch.github.io/kamod-ui/'
npmUrl: 'https://www.npmjs.com/package/@kamod-ch/ui'
installCommand: npm install @kamod-ch/ui
islands: true
esm: true
---

## Introduction

Kamod UI provides composable Preact controls. PreactHub and Kamod UI share a maintainer.

## Installation

```bash
npm install @kamod-ch/ui
```

## Preact configuration

No `preact/compat` alias is required for the primary API.

## Example

```tsx
/** @jsxImportSource preact */
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@kamod-ch/ui/dialog";

export function Kamod({ onStart }: { onStart?: () => void }) {
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) onStart?.();
      }}
    >
      <DialogTrigger>Open Kamod dialog</DialogTrigger>
      <DialogContent class="ph-modal" showCloseButton={false}>
        <DialogTitle>Discard changes?</DialogTitle>
        <DialogDescription>This is a demo. No data will change.</DialogDescription>
        <DialogClose>Cancel</DialogClose>
      </DialogContent>
    </Dialog>
  );
}
```

## SSR notes

The library can participate in SSR-oriented workflows when browser-only APIs are guarded.

## Islands notes

kamod-ui can be used from interactive islands as long as initialization is scoped to the island root and cleaned up when necessary.

## Known limitations

PreactHub still needs project-specific verification notes for versions, bundle impact and edge cases.
