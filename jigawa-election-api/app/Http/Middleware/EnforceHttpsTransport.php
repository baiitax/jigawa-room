<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnforceHttpsTransport
{
    public function handle(Request $request, Closure $next): Response
    {
        if (app()->environment(['local', 'testing'])) {
            return $next($request);
        }

        $forwardedProto = strtolower((string) $request->header('x-forwarded-proto'));
        $isSecureRequest = $request->isSecure() || $forwardedProto === 'https';

        if (!$isSecureRequest) {
            return response()->json([
                'status' => 'error',
                'message' => 'HTTPS is required for all API traffic.',
            ], 426);
        }

        return $next($request);
    }
}