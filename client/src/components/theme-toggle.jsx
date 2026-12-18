"use client";
import { useTheme } from "@/components/theme-provider";
import { Check, Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger, } from "@/components/ui/dropdown-menu";
const themeOptions = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
];
export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    // "system" is the default and keeps the first server and client render identical.
    const activeTheme = theme;
    const ActiveIcon = activeTheme === "dark" ? Moon : activeTheme === "light" ? Sun : Monitor;
    return (<DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Change theme">
          <ActiveIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuLabel>Appearance</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {themeOptions.map((option) => (<DropdownMenuItem key={option.value} onClick={() => setTheme(option.value)}>
            <option.icon />
            <span>{option.label}</span>
            {activeTheme === option.value && <Check className="ml-auto"/>}
          </DropdownMenuItem>))}
      </DropdownMenuContent>
    </DropdownMenu>);
}
