import { getBucket, getProductRow } from "../../../../db/catalog";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const product = await getProductRow(id);
  if (!product?.image_key) return new Response("Şəkil tapılmadı", { status: 404 });

  const object = await (await getBucket()).get(product.image_key);
  if (!object) return new Response("Şəkil tapılmadı", { status: 404 });

  const headers = new Headers();
  object.writeHttpMetadata(headers);
  headers.set("etag", object.httpEtag);
  headers.set("cache-control", "public, max-age=3600, stale-while-revalidate=86400");
  return new Response(object.body, { headers });
}
