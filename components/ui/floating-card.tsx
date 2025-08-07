import { cn } from "@/lib/utils";
import React from "react";
import "./styles/floating-card.css";

interface FloatingCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glow?: boolean;
}

const FloatingCard: React.FC<FloatingCardProps> = ({
  children,
  className,
  hover = true,
  glow = false,
}) => {
  return (
    <div
      className={cn(
        "floating-card relative p-6 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 shadow-xl",
        hover && "floating-card-hover",
        glow && "floating-card-glow",
        className
      )}
    >
      {children}
    </div>
  );
};

export { FloatingCard };
export default FloatingCard;
