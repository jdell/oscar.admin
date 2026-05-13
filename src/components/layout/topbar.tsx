"use client";

import { useRouter } from "next/navigation";
import { LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { initials } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";
import { OrgSwitcher } from "./org-switcher";
import type { Organization } from "@/lib/types";

interface TopbarProps {
  userDisplayName: string;
  userEmail: string;
  organizations: Organization[];
  activeOrgId: string | null;
}

export function Topbar({
  userDisplayName,
  userEmail,
  organizations,
  activeOrgId,
}: TopbarProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b bg-background px-4">
      <MobileNav />
      <div className="flex items-center gap-2">
        <span className="hidden sm:inline text-sm font-semibold text-indigo-700">
          Oscar Portal
        </span>
        <Badge
          variant="secondary"
          className="hidden md:inline-flex bg-indigo-50 text-indigo-700 border-indigo-200"
        >
          Super Admin
        </Badge>
      </div>
      <div className="ml-2">
        <OrgSwitcher organizations={organizations} activeOrgId={activeOrgId} />
      </div>
      <div className="ml-auto">
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="User menu"
            render={<Button variant="ghost" className="h-9 gap-2 px-2" />}
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-indigo-600 text-white text-xs">
                {initials(userDisplayName)}
              </AvatarFallback>
            </Avatar>
            <span className="hidden md:inline text-sm">{userDisplayName}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col">
              <span>{userDisplayName}</span>
              <span className="text-xs font-normal text-muted-foreground">
                {userEmail}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>
              <User className="mr-2 h-4 w-4" /> Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
