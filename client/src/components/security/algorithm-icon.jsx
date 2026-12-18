import { ArrowLeftRight, KeyRound, KeySquare, Lock, } from "lucide-react";
import { cn } from "@/lib/utils";
const algorithmStyles = {
    "password-hashing": {
        icon: KeyRound,
        iconClassName: "text-indigo-600 dark:text-indigo-300",
        backgroundClassName: "bg-indigo-500/10",
    },
    "file-encryption": {
        icon: Lock,
        iconClassName: "text-emerald-600 dark:text-emerald-300",
        backgroundClassName: "bg-emerald-500/10",
    },
    "key-protection": {
        icon: KeySquare,
        iconClassName: "text-violet-600 dark:text-violet-300",
        backgroundClassName: "bg-violet-500/10",
    },
    "key-exchange": {
        icon: ArrowLeftRight,
        iconClassName: "text-rose-600 dark:text-rose-300",
        backgroundClassName: "bg-rose-500/10",
    },
};
export function AlgorithmIcon({ id, className, }) {
    const style = algorithmStyles[id];
    return (<span className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", style.backgroundClassName, className)}>
      <style.icon className={cn("size-5", style.iconClassName)}/>
    </span>);
}
