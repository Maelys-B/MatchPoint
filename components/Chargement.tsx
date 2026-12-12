import TennisBall from "@/components/TennisBall";

export default function Chargement() {
  return (
    <div role="status" className="flex flex-col items-center gap-3 pt-10 pb-6">
      <span aria-hidden="true" className="block size-6 animate-rebond">
        <TennisBall />
      </span>
      <p>Service en cours…</p>
    </div>
  );
}
