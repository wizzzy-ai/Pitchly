export const AUTH_COOKIE = 'pitchly_auth';

export function setAuthCookie(res, token, req) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: req.secure || process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie(AUTH_COOKIE, { httpOnly: true, sameSite: 'lax', path: '/' });
}
