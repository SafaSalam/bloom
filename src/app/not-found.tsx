import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl">🌷</p>
      <h1 className="mt-4 text-2xl font-semibold">This path hasn&apos;t bloomed yet</h1>
      <Link href="/" className="mt-4 inline-block font-bold text-plum-deep underline">Back home</Link>
    </div>
  );
}
