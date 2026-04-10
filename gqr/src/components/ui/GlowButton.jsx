export default function GlowButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        w-full h-14
        rounded-xl
        bg-red-600
        text-lg font-semibold
        shadow-lg shadow-red-500/40
        hover:bg-red-500
        active:scale-95
        transition
      "
    >
      {children}
    </button>
  );
}