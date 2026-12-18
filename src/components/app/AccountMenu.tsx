"use client";

import { ChevronsUpDown, Cloud, CloudOff, Loader2, LogIn, LogOut, RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOut, type SyncStatus, useSync } from "@/lib/sync";
import { cn } from "@/lib/utils";

const STATUS: Record<SyncStatus, { text: string; cls: string; Icon: typeof Cloud }> = {
  off: { text: "Saved on this device", cls: "text-muted-foreground", Icon: CloudOff },
  "signed-out": { text: "Saved on this device", cls: "text-muted-foreground", Icon: CloudOff },
  loading: { text: "Connecting…", cls: "text-muted-foreground", Icon: Loader2 },
  synced: { text: "Synced", cls: "text-success", Icon: Cloud },
  saving: { text: "Saving…", cls: "text-muted-foreground", Icon: RefreshCw },
  offline: { text: "Offline, will sync later", cls: "text-warning", Icon: CloudOff },
  error: { text: "Sync error", cls: "text-destructive", Icon: TriangleAlert },
};

export function SyncStatusLine() {
  const { status, error } = useSync();
  const s = STATUS[status];
  return (
    <span className={cn("flex items-center gap-1.5 text-xs", s.cls)} title={error} aria-live="polite">
      <s.Icon className={cn("size-3.5", (status === "loading" || status === "saving") && "animate-spin")} />
      {s.text}
    </span>
  );
}

/** Account button: avatar + email with a menu for sign out, or a sign-in button. */
export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { user, status } = useSync();

  if (!user) {
    if (status === "loading" || status === "off") return null;
    return (
      <Button variant="outline" className={cn("justify-start", compact ? "px-2" : "w-full")} render={<Link href="/login" />} nativeButton={false}>
        <LogIn /> {compact ? <span className="sr-only">Sign in</span> : "Sign in to sync"}
      </Button>
    );
  }

  const email = user.email ?? "Account";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" aria-label={compact ? "Account settings" : undefined} className={cn("h-auto justify-start gap-2 px-2 py-1.5", !compact && "w-full")} />
        }
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-muted text-xs font-medium">{email.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        {!compact && (
          <>
            <span className="flex min-w-0 flex-1 flex-col items-start text-left">
              <span className="w-full truncate text-sm font-medium">{email}</span>
              <SyncStatusLine />
            </span>
            <ChevronsUpDown className="size-4 text-muted-foreground" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={compact ? "bottom" : "top"} className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{email}</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void signOut()}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
