import { cache } from "react";
import { headers } from "next/headers";
import { auth } from "./auth";

// one session lookup per request, shared by every layout and page that asks
export const getServerSession = cache(async () =>
  auth.api.getSession({ headers: await headers() })
);