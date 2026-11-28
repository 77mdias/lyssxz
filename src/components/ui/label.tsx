export function Label({ className = "", ...props }: React.ComponentProps<"label">) {
  return <label {...props} className={`text-small text-text-muted ${className}`} />;
}
