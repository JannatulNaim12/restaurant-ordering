import { handleRouteError, ok } from "@/lib/api";
import { getPrisma } from "@/lib/prisma";
import { serializeSettings } from "@/lib/serializers";

export async function GET() {
  try {
    const prisma = getPrisma();
    const settings = await prisma.restaurantSettings.findFirst({
      orderBy: { createdAt: "asc" },
    });

    return ok({ settings: serializeSettings(settings) });
  } catch (error) {
    return handleRouteError(error);
  }
}
