import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: string;
  rightSlot?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, leftIcon, rightSlot, containerClassName, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <div className={cn("flex flex-col gap-1.5", containerClassName)}>
      {label && (
        <label htmlFor={inputId} className="text-label uppercase text-ink-muted">
          {label}
        </label>
      )}
      <div
        className={cn(
          "relative flex items-center bg-white border rounded-btn h-10 transition-shadow duration-hover",
          error
            ? "border-error focus-within:shadow-[0_0_0_3px_rgba(198,40,40,0.15)] focus-within:border-error"
            : "border-app-border focus-within:border-primary-accent focus-within:shadow-focus",
        )}
      >
        {leftIcon && (
          <Icon name={leftIcon} size={18} className="absolute left-3 text-ink-muted pointer-events-none" />
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full h-full bg-transparent text-body text-ink placeholder:text-ink-muted outline-none rounded-btn",
            leftIcon ? "pl-10 pr-3" : "px-3",
            rightSlot && "pr-12",
            className,
          )}
          {...rest}
        />
        {rightSlot && <div className="absolute right-2 flex items-center">{rightSlot}</div>}
      </div>
      {error ? (
        <p className="text-body-sm text-error">{error}</p>
      ) : hint ? (
        <p className="text-body-sm text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});
