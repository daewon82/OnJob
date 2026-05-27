import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// 인증 불필요 경로
const PUBLIC_PATHS = ['/login', '/api/auth']

// 정적 파일 경로 (인증 체크 제외)
const STATIC_PREFIXES = ['/_next/', '/favicon.ico']
const STATIC_EXTENSIONS = /\.(css|js|svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|otf|ico|json|map)$/

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 정적 파일은 즉시 통과
  if (
    STATIC_PREFIXES.some((p) => pathname.startsWith(p)) ||
    STATIC_EXTENSIONS.test(pathname)
  ) {
    return NextResponse.next({ request })
  }

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p))

  // 비인증 사용자 → 로그인 페이지로
  if (!user && !isPublic) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 인증된 사용자가 로그인 페이지 접근 → 홈으로
  if (user && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url))
  }

  return supabaseResponse
}

export const proxyConfig = {
  // 모든 경로에서 실행 (내부 코드에서 정적 파일 필터링)
  matcher: ['/(.*)',],
}
