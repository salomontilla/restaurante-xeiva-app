import { NextResponse, type NextRequest } from "next/server";

import { getPublicMenuSnapshot } from "@/modules/menu/queries";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS, HEAD",
  "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
};

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      ...CORS_HEADERS,
      "Access-Control-Max-Age": "86400",
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    const data = await getPublicMenuSnapshot();
    const etag = `W/"${data.version}"`;

    const responseHeaders = {
      ...CORS_HEADERS,
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      ETag: etag,
    };

    const ifNoneMatch = request.headers.get("if-none-match");
    if (ifNoneMatch && (ifNoneMatch === etag || ifNoneMatch.split(",").map((s) => s.trim()).includes(etag))) {
      return new NextResponse(null, {
        status: 304,
        headers: responseHeaders,
      });
    }

    return NextResponse.json(data, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Error al obtener la carta en API pública:", error);
    return NextResponse.json(
      { error: "Error al obtener la carta" },
      {
        status: 500,
        headers: CORS_HEADERS,
      },
    );
  }
}
