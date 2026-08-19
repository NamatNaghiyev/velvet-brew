import { listProducts } from "../../../db/catalog";

export async function GET() {
  try {
    const products = await listProducts(false);
    return Response.json({ products });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Menyu yüklənə bilmədi." },
      { status: 500 },
    );
  }
}
