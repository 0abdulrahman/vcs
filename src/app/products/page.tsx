import ProductList from "./_components/product-list";
import { Suspense } from "react";
import { Metadata } from "next";
import ToggleFilters from "./_components/toggle-filters";
import { CategoryColumn } from "@/product/components/list";

interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
}

interface ApiResponse {
  payload: {
    data: Product[];
  };
}

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export const metadata: Metadata = {
  title: "Products",
};

// [Server-Side: Route Handlers, Server Actions, Server Component] & Will clear client cache
// revalidatePath('/'): Clears a Full Route Cache
// revalidateTag('categories', 'max'): Clears a Data Cache with the specified tag
// updateTag('products', 'max'): Clears a Data Cache with the specified tag

export default async function ProductsPage() {
  console.log("ProductsPage API: ", process.env.NEXT_PUBLIC_API);
  console.log("ProductsPage JWT_SECRET: ", process.env.JWT_SECRET);
  // revalidatePath("/products", "page");
  // revalidateTag("products", "max"); // Stale While Revalidate
  // updateTag("products"); // Read-Your-Own-Writes
  // const headersList = await headers();
  // const searchParamsResult = await searchParams;
  // await new Promise((resolve) => setTimeout(resolve, 1000));

  // const resTwo = await fetch(`https://rose-app.elevate-bootcamp.cloud/api/categories?page=1&limit=20`, {
  //   cache: "force-cache",
  //   next: { tags: ["categories"] },
  // });
  // const resThree = await fetch(`https://rose-app.elevate-bootcamp.cloud/api/occasions?page=1&limit=20`, {
  //   cache: "force-cache",
  //   next: { tags: ["occasions"] },
  // });
  // AbortSignal;
  // const json: ApiResponse = await res.json();

  // console.log(json.payload.data?.length);

  return (
    <div>
      {/* <img src="/bg.jpg" alt="Background" /> */}
      <div className="size-100 relative">
        {/* <Image src={bg} alt="Background" placeholder="blur" fill sizes="(max-width: 768px) 100vw, 400px" className="object-cover" /> */}
      </div>
      {/* <Image
        src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR9m12OJP2Y2xAB9D4TZe-l_B6_h6mVHmwcUCvkxW2oJH1tTi2tppoPHcc&s=10"
        alt="Background"
        sizes="(max-width: 768px) 600px, 100vw"
        width={600}
        height={0}
        priority
      /> */}
      <ToggleFilters />
      <Suspense>
        <ProductList />
      </Suspense>

      <CategoryColumn />
    </div>
  );
}
