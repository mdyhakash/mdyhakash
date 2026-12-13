import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAuthenticated } from "@/lib/adminAuth";
import { getPortfolio, savePortfolio } from "@/lib/getPortfolio";

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await getPortfolio();
  return NextResponse.json(data);
}

export async function PUT(req) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  await savePortfolio(body);
  revalidatePath("/");
  revalidatePath("/projects/[slug]", "page");
  return NextResponse.json({ ok: true });
}
