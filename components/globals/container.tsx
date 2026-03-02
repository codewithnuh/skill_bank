import { cn } from "@/lib/utils";
import { ReactNode } from "react";

export const Container = ({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) => <div className={cn(className, "container mx-auto px-2")}>{children}</div>;
