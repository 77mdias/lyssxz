// Caixa nativa (teclado e leitor de tela de graça), 24 px, na cor de corte.
export function Checkbox({ className = "", ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return <input {...props} type="checkbox" className={`mt-px size-6 shrink-0 accent-cut ${className}`} />;
}
