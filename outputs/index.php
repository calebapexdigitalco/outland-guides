<?php
declare(strict_types=1);

// Only these clean addresses can read the HTML stored outside public_html.
// REQUEST_URI remains the guest's original address after an internal rewrite.
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$slug = trim(is_string($path) ? $path : '', '/');
$pages = [
    '' => 'index.html', 'about' => 'about.html', 'contact' => 'contact.html',
    'faq' => 'faq.html', 'gear-help' => 'gear-help.html',
    'kilimanjaro' => 'kilimanjaro.html', 'safari' => 'safari.html',
    'volcan-de-fuego' => 'volcan-de-fuego.html', 'payments' => 'payments.html',
    'account' => 'account.html', 'privacy-terms' => 'privacy-terms.html',
];
header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache');
if (!isset($pages[$slug])) {
    http_response_code(404);
    header('X-Robots-Tag: noindex');
    echo '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page Not Found | Outland Guides</title></head><body style="margin:0;background:#1a1a1a;color:#f5eee4;font:18px/1.6 system-ui;padding:12vh 8vw"><h1>That trail ends here.</h1><p>This address is not available. Use our clean page addresses to plan your expedition.</p><a style="color:#df986d" href="/">Return to Outland Guides</a></body></html>';
    exit;
}
if (in_array($slug, ['account', 'payments'], true)) header('X-Robots-Tag: noindex, follow');
$file = dirname(__DIR__) . '/private/outland-pages/' . $pages[$slug];
if (!is_file($file)) {
    http_response_code(503);
    header('Retry-After: 60');
    header('X-Robots-Tag: noindex');
    echo 'Outland Guides is briefly updating this page. Please try again shortly.';
    exit;
}
// Public WebMCP trial for https://outlandguides.com only. Review by May 24, 2027.
// https://developer.chrome.com/origintrials/#/registration/3655497930355245057
header('Origin-Trial: AgoiN1TWJ7+LfSaMbVGyLhUdbQIpweyEJBL77ykhSQh4w161BU96ygBb/d++8BWeqU9CdrusNd18rbMgeNXPKQoAAABReyJvcmlnaW4iOiJodHRwczovL291dGxhbmRndWlkZXMuY29tOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MTEyMDMyMDB9');
header('Link: </.well-known/ai-catalog.json>; rel="ai-catalog", </.well-known/ai-catalog.json>; rel="ard"');
// Render the current year even for visitors and crawlers without JavaScript.
$year = (new DateTimeImmutable('now', new DateTimeZone('America/Denver')))->format('Y');
$html = str_replace('<span data-copyright-year></span>', '<span data-copyright-year>'.$year.'</span>', file_get_contents($file));
// Serve the page's small stylesheets with the first response, preserving their cascade.
// The templates retain ordinary links so they also work on a static development server.
echo preg_replace_callback(
    '~<link rel="stylesheet" href="/assets/([a-z0-9-]+\.css)(?:\?v=[a-zA-Z0-9.-]+)?"\s*/?>~',
    static function (array $match): string {
        $path = __DIR__ . '/assets/' . $match[1];
        if (!is_file($path)) return $match[0];
        return '<style data-source="' . $match[1] . '">' . file_get_contents($path) . '</style>';
    },
    $html
);
