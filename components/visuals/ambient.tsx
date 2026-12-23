/**
 * Subtle ambient background for the revision workspace.
 * Lightweight CSS only (no WebGL) so students can focus on learning.
 */
export function WorkspaceAmbient() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute -left-48 -top-56 h-[560px] w-[560px] rounded-full bg-accent/10 blur-[140px] animate-aurora" />
      <div className="absolute -right-44 -top-32 h-[520px] w-[520px] rounded-full bg-iris/10 blur-[150px] animate-aurora [animation-delay:-9s]" />
      <div className="absolute inset-0 rev-grid-bg opacity-40 [mask-image:radial-gradient(ellipse_80%_55%_at_50%_0%,black,transparent_75%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent" />
    </div>
  );
}
