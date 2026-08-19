import {
  deleteProduct,
  setProductActive,
  updateProduct,
} from "../../../../../db/catalog";
import { getAdminApiUser } from "../../../../../lib/admin-auth";
import { parseProductForm } from "../../../../../lib/product-form";

type RouteContext = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: RouteContext) {
  const admin = await getAdminApiUser();
  if (!admin) return Response.json({ error: "İcazə yoxdur." }, { status: 401 });

  try {
    const { id } = await params;
    const { input, image } = parseProductForm(await request.formData());
    const product = await updateProduct(id, input, image);
    if (!product) return Response.json({ error: "Məhsul tapılmadı." }, { status: 404 });
    return Response.json({ product });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Məhsul yenilənə bilmədi." },
      { status: 400 },
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const admin = await getAdminApiUser();
  if (!admin) return Response.json({ error: "İcazə yoxdur." }, { status: 401 });

  try {
    const { id } = await params;
    const payload = (await request.json()) as { active?: unknown };
    if (typeof payload.active !== "boolean") {
      return Response.json({ error: "Status düzgün deyil." }, { status: 400 });
    }
    const product = await setProductActive(id, payload.active);
    if (!product) return Response.json({ error: "Məhsul tapılmadı." }, { status: 404 });
    return Response.json({ product });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Status dəyişdirilə bilmədi." },
      { status: 400 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const admin = await getAdminApiUser();
  if (!admin) return Response.json({ error: "İcazə yoxdur." }, { status: 401 });
  const { id } = await params;
  const deleted = await deleteProduct(id);
  return deleted
    ? new Response(null, { status: 204 })
    : Response.json({ error: "Məhsul tapılmadı." }, { status: 404 });
}
