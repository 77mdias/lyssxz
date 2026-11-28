// Campo de 48 px no app (ux §4.3); erro é contorno magenta, ligado por aria-invalid.
export function Input({ className = "", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={`h-12 w-full rounded-card bg-surface-2 px-4 text-text shadow-[var(--ring-line)] placeholder:text-text-fine aria-invalid:shadow-[inset_0_0_0_1px_var(--cut)] ${className}`}
    />
  );
}
