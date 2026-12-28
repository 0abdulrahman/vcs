import { cacheLife, cacheTag } from "next/cache";
import { cookies } from "next/headers";
import { cache } from "react";

// const revalidate = 60; // Stale While Revalidate
// revalidateTag() // Stale
// updateTag(); // Refresh

async function getProducts() {
  // cacheTag("products");
  // cacheLife("seconds");

  const res = await fetch(`https://rose-app.elevate-bootcamp.cloud/api/products?page=1&limit=20`);
  const json = await res.json();
  return json.payload.data;
}

export default async function ProductList() {
  const cookiesStore = await cookies();

  const dataOne = await fetch(`https://rose-app.elevate-bootcamp.cloud/api/products?page=1&limit=20`);
  const dataTwo = await fetch(`https://rose-app.elevate-bootcamp.cloud/api/products?page=1&limit=20`);

  // const dataThree = await cache(db.query.products.findMany());
  // const dataFour = await cache(db.query.products.findMany());

  const products = await getProducts();

  return <div>{products?.length}</div>;
}

// 1) Cache it ("use cache")
// 2) Suspend it (<Suspense>)
