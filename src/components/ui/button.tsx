type Props = React.ComponentProps<"button"> & {
  /** `cut` é a ação do usuário (um por tela); `dark` é secundária. */
  variant?: "cut" | "dark";
  /** Ação em andamento: o botão mantém a largura e o foco, mas não age (§4.1). */
  pending?: boolean;
};

export function Button({ variant = "cut", pending, className = "", onClick, ...props }: Props) {
  return (
    <button
      {...props}
      aria-disabled={pending || props["aria-disabled"] || undefined}
      onClick={pending ? (e) => e.preventDefault() : onClick}
      className={`${variant === "cut" ? "btn-cut" : "btn-dark"} ${className}`}
    />
  );
}
