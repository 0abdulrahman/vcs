"use client";

export default function Filters() {
  console.log("Filters API: ", process.env.NEXT_PUBLIC_API);
  console.log("Filters JWT_SECRET: ", process.env.JWT_SECRET);
  return <div className="bg-blue-500 size-100">Filters</div>;
}
