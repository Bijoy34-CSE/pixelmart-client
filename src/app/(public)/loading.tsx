import PixelLoader from "@/components/shared/PixelLoader";

export default function Loading() {
  return (
    <div className="grid min-h-[60vh] place-items-center">
      <PixelLoader />
    </div>
  );
}