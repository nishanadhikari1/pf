import { getSiteData } from "@/lib/content";

// Aggregate endpoint — profile, skills, projects, stats and section config in
// one response. The home page reads the same data layer directly server-side.
export const revalidate = 3600;

export async function GET() {
  return Response.json(await getSiteData());
}
