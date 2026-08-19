import { createProduct, listProducts } from "../../../../db/catalog";
import { getAdminApiUser } from "../../../../lib/admin-auth";
import { parseProductForm } from "../../../../lib/product-form";

export async function GET() {
  const admin = await getAdminApiUser();
  if (!admin) return Response.json({ error: "İcazə yoxdur." }, { status: 401 });

  try {
    return Response.json({ products: await listProducts(true) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Məhsullar yüklənə bilmədi." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const admin = await getAdminApiUser();
  if (!admin) return Response.json({ error: "İcazə yoxdur." }, { status: 401 });

  try {
    const { input, image } = parseProductForm(await request.formData());
    const product = await createProduct(input, image);
    return Response.json({ product }, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Məhsul əlavə edilə bilmədi." },
      { status: 400 },
    );
  }
}
