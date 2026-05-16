import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, containerClassName, className, id, children, ...rest },
  ref,
) {
  const selectId = id ?? rest.name;
  return (
    <div className={cn("flex flex-col gap-1.5", containerClassName)}>
      {label && (
        <label htmlFor={selectId} className="text-label uppercase text-ink-muted">
          {label}
        </label>
      )}
      <div
        className={cn(
          "relative flex items-center bg-white border rounded-btn h-10",
          error
            ? "border-error"
            : "border-app-border focus-within:border-primary-accent focus-within:shadow-focus",
        )}
      >
        <select
          ref={ref}
          id={selectId}
          className={cn(
            "w-full h-full bg-transparent appearance-none text-body text-ink pl-3 pr-9 outline-none rounded-btn",
            className,
          )}
          {...rest}
        >
          {children}
        </select>
        <Icon name="expand_more" size={18} className="absolute right-2 text-ink-muted pointer-events-none" />
      </div>
      {error ? (
        <p className="text-body-sm text-error">{error}</p>
      ) : hint ? (
        <p className="text-body-sm text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
});
