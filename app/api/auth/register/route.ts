import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import { isAxiosError } from 'axios';
import { api } from '../../api';
import { logErrorResponse } from '../../_utils/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const apiResponse = await api.post('/auth/register', body);
    const cookieStore = await cookies();
    const setCookies = apiResponse.headers['set-cookie'] ?? [];

    for (const cookieString of setCookies) {
      const parsed = parseSetCookie(cookieString);
      if (parsed.value) {
        cookieStore.set(parsed.name, parsed.value, {
          httpOnly: parsed.httpOnly,
          secure: parsed.secure,
          sameSite: parsed.sameSite as 'lax' | 'strict' | 'none' | undefined,
          path: parsed.path ?? '/',
          domain: parsed.domain,
          expires: parsed.expires,
          maxAge: parsed.maxAge,
        });
      }
    }

    return NextResponse.json(apiResponse.data, { status: apiResponse.status });
  } catch (error) {
    if (isAxiosError(error)) {
      logErrorResponse(error.response?.data);
      return NextResponse.json(
        { error: error.message, response: error.response?.data },
        { status: error.response?.status ?? 500 },
      );
    }
    logErrorResponse(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
