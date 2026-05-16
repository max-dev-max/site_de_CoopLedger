import { cn } from "@/lib/utils";

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  width?: string;
  height?: string;
  circle?: boolean;
}

export function Skeleton({ width, height, circle, className, style, ...rest }: Props) {
  return (
    <div
      className={cn("skeleton rounded-md", circle && "rounded-full", className)}
      style={{ width, height, ...style }}
      {...rest}
    />
  );
}
