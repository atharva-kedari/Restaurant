"use client";
import Image from "next/image";

/** Cloudinary resizes and picks the format, so phones never download the full-size photo. */
export function FoodImage({ src, alt }: { src: string; alt: string }) {
  return (
    <Image src={src} alt={alt} fill className="object-cover" sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
      loader={({ src: url, width }) => url.replace("/upload/", `/upload/f_auto,q_auto,c_limit,w_${width}/`)} />
  );
}
