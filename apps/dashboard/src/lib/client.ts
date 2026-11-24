"use client";

import { Configuration } from "@omnibase/core-js";

export const omnibaseConfig = new Configuration({
  basePath: process.env.NEXT_PUBLIC_OMNIBASE_API_URL,
  credentials: "include",
  //   headers: {},
});
