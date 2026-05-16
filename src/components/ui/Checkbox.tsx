import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: ReactNode;
  containerClassName?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, containerClassName, className, id, ...rest },
  ref,
) {
  const inputId = id ?? rest.name;
  return (
    <label
      htmlFor={inputId}
      className={cn("inline-flex items-start gap-2 cursor-pointer select-none", containerClassName)}
    >
      <input
        ref={ref}
        id={inputId}
        type="checkbox"
        className={cn(
          "mt-0.5 w-4 h-4 rounded border-app-border text-primary-accent",
          "focus:ring-primary-accent focus:ring-offset-0",
          className,
        )}
        {...rest}
      />
      {label && <span className="text-body text-ink">{label}</span>}
    </label>
  );
});
