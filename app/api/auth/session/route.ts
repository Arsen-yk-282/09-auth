import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { parseSetCookie } from 'cookie';
import { isAxiosError } from 'axios';
import { api } from '../../api';
import { logErrorResponse } from '../../_utils/utils';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('accessToken')?.value;
    const refreshToken = cookieStore.get('refreshToken')?.value;

    if (accessToken) return NextResponse.json({ success: true }, { status: 200 });
    if (!refreshToken) return NextResponse.json({ success: false }, { status: 200 });

    const apiResponse = await api.get('/auth/session', {
      headers: { Cookie: cookieStore.toString() },
    });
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

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    if (isAxiosError(error)) {
      logErrorResponse(error.response?.data);
      return NextResponse.json({ success: false }, { status: 200 });
    }
    logErrorResponse(error);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}
