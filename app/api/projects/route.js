import { getProjects } from "@/lib/content";

export const revalidate = 3600;

export async function GET() {
  return Response.json(await getProjects());
}
