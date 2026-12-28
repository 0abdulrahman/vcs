import React, { useState } from 'react';

// Product, SubCategory, Category.

function deleteProduct() {
  // 1. Delete Product.
}

function getDecimals(params: { one: number; two: number; three: number; four: number }) {
  return fetch(`/api/decimals/${params.one}`);
}

function sumDecimals(params: { one: number; two: number; three: number; four: number }) {
  return Object.values(params).reduce((acc, curr) => acc + curr, 0);
}

/**
 * reducer(state, action) {
 *  case 'LOADING':
 *    return { ...state, loading: true, error: null };
 *  case 'ERROR':
 *    return { ...state, error: action.payload };
 *  case 'DATA':
 *    return { ...state, data: action.payload };
 * }
 */
// Loading/Error/Data
/**'
 * try {
 * dispatch({ type: 'LOADING' })
 * ... fetch()
 *  // Code
 * } catch (error) {
 * setError(error);
 *  // Error
 * } finally {
 * setLoading(false);
 *  // Finally
 * }
 */

/**
 * Get the sum of the decimals of the parameters.
 * @param params - The parameters to get the sum of the decimals of.
 * @returns The sum of the decimals of the parameters.
 * @example
 * getDecimalsRateSum({ one: 1, two: 2, three: 3, four: 4 }) // 10
 */
function getDecimalsRateSum(params: { one: number; two: number; three: number; four: number }) {
  // 1. Delete SubCategory Products.
  // 2. Delete SubCategory.
  const decimals = getDecimals(params);

  /**
    Password must contain:
    - At least one uppercase letter
    - At least one lowercase letter
    - At least one number
    - At least one special character
    - At least 8 characters long
    - At most 32 characters long
    - No whitespace characters
  */
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,32}$/;

  // TODO: Separate the displayDecimals function into a separate file.
  function displayDecimals(decimals: number) {
    console.log(decimals);
  }

  // NO SIDE EFFECTS
  return sumDecimals(params);
}

async function deleteCategory() {
  try {
    // 1. Delete Category Products.
    deleteProduct();
  } catch (error) {}

  try {
    // 2. Delete Category SubCategories.
    deleteSubCategory();
  } catch (error) {
    return null;
  }

  try {
    // 3. Delete Category.
    const response: unknown = await fetch(`/api/categories/${1}`, {
      method: 'DELETE',
    })
      .then(res => res.json())
      .catch(err => console.error(err));

    (response as number) + 2;
  } catch (error) {}
}

//! WARNING: This will delete the category and all its subcategories and products.
deleteCategory();

const MAX_CATEGORY_COUNT = 10;

export default function CategoryFilter() {
  const [maxCategoryCount, setMaxCategoryCount] = useState(MAX_CATEGORY_COUNT);

  useEffect(() => {
    setMaxCategoryCount(MAX_CATEGORY_COUNT);
  }, [MAX_CATEGORY_COUNT]);

  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <p>Max category count {maxCategoryCount}</p>
      <button onClick={() => setMaxCategoryCount(maxCategoryCount + 1)}>Increment</button>
      <button onClick={() => setMaxCategoryCount(maxCategoryCount - 1)}>Decrement</button>
    </div>
  );
}
