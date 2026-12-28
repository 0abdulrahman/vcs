"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";

const Filters = dynamic(() => import("./filters"), { loading: () => <div>Loading...</div> });

export default function ToggleFilters() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button className="bg-blue-500 text-white p-2 rounded-md" onClick={() => setIsOpen((prev) => !prev)}>
        ToggleFilters
      </button>

      {isOpen && <Filters />}
    </>
  );
}
