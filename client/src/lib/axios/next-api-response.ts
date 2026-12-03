import type { AxiosError } from "axios";
import { NextResponse } from "next/server";
import type { z } from "zod";
import type { TApiError, TApiResponse } from "@/types";

export class NextApiError<
  T extends z.ZodTypeAny = z.ZodTypeAny,
> extends NextResponse {
  constructor(axiosError: AxiosError<TApiError<T>>) {
    const fallback = {
      statusCode: axiosError.response?.status ?? 500,
      message: axiosError.message || "Unknown error occurred",
      data: undefined,
    };

    const { statusCode, message, data } =
      axiosError.response?.data ?? fallback;
    const status = statusCode >= 200 && statusCode <= 599 ? statusCode : 500;

    const errorData = {
      statusCode: status,
      message,
      ...(data !== undefined ? { data } : {}),
    };

    super(JSON.stringify(errorData), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }

  override json() {
    return super.json() as Promise<{
      statusCode: number;
      message: string | string[];
      data?: z.infer<T>;
    }>;
  }
}

export class NextServerResponse<
  T extends z.ZodTypeAny = z.ZodTypeAny,
> extends NextResponse {
  constructor(response: TApiResponse<T>) {
    const { statusCode, message, data } = response;
    const body: { statusCode: number; message: string; data?: z.infer<T> } = {
      statusCode,
      message,
    };

    if (data !== undefined) {
      body.data = data;
    }

    super(JSON.stringify(body), {
      status: statusCode,
      headers: { "Content-Type": "application/json" },
    });
  }

  override json() {
    return super.json() as Promise<{
      statusCode: number;
      message: string;
      data?: z.infer<T>;
    }>;
  }
}
