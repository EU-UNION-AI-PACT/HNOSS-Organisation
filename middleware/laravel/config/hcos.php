<?php

return [
    /*
     | HCOS Glitch-Gateway // Bun Middleware HTTP Base
     */
    'kdb_host'    => env('HCOS_KDB_HOST', 'http://bun-gateway:3000'),
    'gateway_url' => env('HCOS_GATEWAY_URL', 'http://bun-gateway:3000'),
    'jwt_secret'  => env('JWT_SECRET', ''),
];
