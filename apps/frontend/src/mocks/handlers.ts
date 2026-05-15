import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("*/v1/health", () => {
    return HttpResponse.json({
      status: 200,
      message: "Service is healthy",
      data: { uptime: 12345 },
    });
  }),
];
