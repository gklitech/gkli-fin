import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "Arquivo OFX não enviado." }, { status: 400 });
  }

  return NextResponse.json({
    ok: true,
    filename: file.name,
    pipeline: ["upload", "parse pendente", "normalização", "hash", "deduplicação", "regras", "conciliação"],
    preview: []
  });
}
