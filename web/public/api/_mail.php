<?php
declare(strict_types=1);

/*
 * Sdílená knihovna poptávek (používají ji contact.php a health.php):
 * databáze data/leads.sqlite, e-mail s poptávkou pro mě a potvrzení pro zákazníka přes SMTP Google Workspace
 * (smtp.gmail.com, účet jan@webtitan.cz, heslo aplikace). Server sám poštu neposílá, jen se přihlásí ke Gmailu.
 * Při přímém otevření v prohlížeči vrací 404 – nic neodesílá a nic nevypisuje.
 */

if (basename((string) ($_SERVER['SCRIPT_FILENAME'] ?? '')) === '_mail.php') {
    http_response_code(404);
    exit;
}

// Na serveru vždy /var/www/webtitan/data. Proměnná prostředí WT_DATA_DIR je jen pro místní zkoušky (php -S).
define('WT_DATA_DIR', (string) (getenv('WT_DATA_DIR') ?: '/var/www/webtitan/data'));
const WT_SOURCES = [
    'poptavka' => 'Nová poptávka',
    'hovor'    => 'Žádost o 15min hovor',
    // „Zavolejte mi“ na podstránkách a v článcích – stačí jméno a telefon, e-mail nepovinný
    'zavolat'  => 'Žádost o zavolání',
    'kontrola' => 'Bezplatná kontrola / posouzení',
    'exit'     => 'Bezplatná kontrola (okno při odchodu)',
];
/** Kolik potvrzení smí za 24 h dostat jedna adresa (ochrana proti zneužití formuláře k obtěžování cizích adres). */
const WT_CONFIRM_PER_DAY = 2;

/**
 * Konfigurace z data/contact.env: SMTP_USER (účet Google Workspace), SMTP_PASS (heslo aplikace), MAIL_TO, MAIL_FROM;
 * volitelně SMTP_HOST, SMTP_PORT, CONFIRM_FROM, CONFIRM=0, CRM_TOKEN (token pro zápis z crm.webtitan.cz →
 * Můj účet → API tokeny) a CRM_URL.
 */
function wt_config(): array
{
    $cfg = [];
    $file = WT_DATA_DIR . '/contact.env';
    if (!is_readable($file)) {
        return $cfg;
    }
    foreach (file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if ($line === '' || $line[0] === '#' || !str_contains($line, '=')) {
            continue;
        }
        [$k, $v] = explode('=', $line, 2);
        $cfg[trim($k)] = trim(trim($v), "\"'");
    }
    return $cfg;
}

/** Verze schématu leads (PRAGMA user_version). Při změně tabulky, sloupců nebo indexů níž zvýšit o 1. */
const WT_LEADS_SCHEMA = 1;

/**
 * Databáze poptávek; založí tabulku a doplní sloupce, které přibyly později:
 * attempts / last_try = opakované doručení (health.php), confirm = stav potvrzení zákazníkovi.
 * Schéma se zakládá a kontroluje jen jednou na verzi (user_version), ne při každém požadavku.
 */
function wt_leads_db(): PDO
{
    $db = new PDO('sqlite:' . WT_DATA_DIR . '/leads.sqlite', null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
    // platí jen pro toto spojení → vždy
    $db->exec('PRAGMA busy_timeout = 3000');
    if ((int) $db->query('PRAGMA user_version')->fetchColumn() >= WT_LEADS_SCHEMA) {
        return $db;
    }
    // WAL se uloží do souboru databáze, stačí jednou (uvnitř transakce ho změnit nejde)
    $db->exec('PRAGMA journal_mode = WAL');
    // IMMEDIATE: dva souběžné první požadavky nemigrují zároveň – druhý počká a verzi už najde hotovou
    $db->exec('BEGIN IMMEDIATE');
    try {
        if ((int) $db->query('PRAGMA user_version')->fetchColumn() < WT_LEADS_SCHEMA) {
            $db->exec('CREATE TABLE IF NOT EXISTS leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created INTEGER NOT NULL,
                source TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
                message TEXT NOT NULL, page TEXT NOT NULL, ip TEXT NOT NULL, ua TEXT NOT NULL,
                spam INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT \'new\', info TEXT NOT NULL DEFAULT \'\'
            )');
            $have = array_column($db->query('PRAGMA table_info(leads)')->fetchAll(PDO::FETCH_ASSOC), 'name');
            $add = [
                'attempts' => 'INTEGER NOT NULL DEFAULT 0',
                'last_try' => 'INTEGER NOT NULL DEFAULT 0',
                'confirm'  => 'TEXT NOT NULL DEFAULT \'\'',
                // '' = CRM není nastavené, pending = čeká na odeslání, sent / failed
                'crm'      => 'TEXT NOT NULL DEFAULT \'\'',
                // odkud návštěvník přišel: srozumitelný kanál („Google (vyhledávání)“) a podrobnosti jako JSON
                'channel'     => 'TEXT NOT NULL DEFAULT \'\'',
                'attribution' => 'TEXT NOT NULL DEFAULT \'\'',
            ];
            foreach ($add as $col => $def) {
                if (!in_array($col, $have, true)) {
                    $db->exec("ALTER TABLE leads ADD COLUMN $col $def");
                }
            }
            // limity na IP (contact.php)
            $db->exec('CREATE INDEX IF NOT EXISTS leads_ip_created ON leads (ip, created)');
            // časová okna: denní limit, potvrzení, CRM v health.php
            $db->exec('CREATE INDEX IF NOT EXISTS leads_created ON leads (created)');
            // nedoručené poptávky v health.php (status = 'failed' AND created > ?)
            $db->exec('CREATE INDEX IF NOT EXISTS leads_status_created ON leads (status, created)');
            $db->exec('PRAGMA user_version = ' . WT_LEADS_SCHEMA);
        }
        $db->exec('COMMIT');
    } catch (Throwable $e) {
        try {
            $db->exec('ROLLBACK');
        } catch (Throwable) {
            // transakci už zrušilo samo SQLite
        }
        throw $e;
    }
    return $db;
}

/** Nejdelší doba jednoho odeslání v sekundách (health.php podle ní plánuje, kolik pokusů stihne). */
const WT_MAIL_MAX = 15;

/** Je odesílání nastavené? Přihlášení k SMTP a adresát poptávek. */
function wt_mail_configured(array $cfg): bool
{
    return filter_var((string) ($cfg['SMTP_USER'] ?? ''), FILTER_VALIDATE_EMAIL) !== false
        && ($cfg['SMTP_PASS'] ?? '') !== ''
        && filter_var((string) ($cfg['MAIL_TO'] ?? ''), FILTER_VALIDATE_EMAIL) !== false;
}

/** „Jméno <adresa>“ nebo „adresa“ → [hodnota hlavičky, holá adresa], nebo null, když adresa neplatí. */
function wt_mail_address(string $s): ?array
{
    $s = trim(str_replace(["\r", "\n"], '', $s));
    if (preg_match('/^(.*)<([^<>]+)>$/u', $s, $m)) {
        [$name, $addr] = [trim($m[1], " \t\"'"), trim($m[2])];
    } else {
        [$name, $addr] = ['', $s];
    }
    if (filter_var($addr, FILTER_VALIDATE_EMAIL) === false) {
        return null;
    }
    if ($name === '') {
        return [$addr, $addr];
    }
    // jméno s diakritikou jako kódované slovo (RFC 2047), čisté ASCII v uvozovkách (kvůli čárkám, tečkám apod.)
    $display = preg_match('/[^\x20-\x7E]/', $name)
        ? mb_encode_mimeheader($name, 'UTF-8', 'B', "\r\n")
        : '"' . addcslashes($name, '"\\') . '"';
    return [$display . ' <' . $addr . '>', $addr];
}

/**
 * Sestaví e-mail (text + HTML, base64) a pošle ho přes SMTP.
 * $msg: from („Jméno <adresa>“), to (adresa), subject, html, text; volitelně reply_to (adresa) a headers [název => hodnota].
 * Gmail odešle zprávu jen za přihlášený účet nebo jeho alias nastavený v „Odesílat poštu jako“, jinak From přepíše.
 * Vrací [bool ok, string info] – info je odpověď serveru (s id zprávy), nebo popis chyby. Heslo do info nikdy nejde.
 */
function wt_send_mail(array $msg, array $cfg): array
{
    if (!wt_mail_configured($cfg)) {
        return [false, 'not configured'];
    }
    $from = wt_mail_address((string) ($msg['from'] ?? ''));
    $to = wt_mail_address((string) ($msg['to'] ?? ''));
    if ($from === null || $to === null) {
        return [false, 'invalid address'];
    }
    $domain = substr((string) strrchr($from[1], '@'), 1) ?: 'webtitan.cz';
    $boundary = 'wt-' . bin2hex(random_bytes(12));
    $headers = [
        'Date: ' . date(DATE_RFC2822),
        'From: ' . $from[0],
        'To: ' . $to[0],
        'Subject: ' . mb_encode_mimeheader(str_replace(["\r", "\n"], ' ', (string) ($msg['subject'] ?? '')), 'UTF-8', 'B', "\r\n", 9),
        'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . $domain . '>',
        'MIME-Version: 1.0',
    ];
    $replyTo = wt_mail_address((string) ($msg['reply_to'] ?? ''));
    if ($replyTo !== null) {
        $headers[] = 'Reply-To: ' . $replyTo[1];
    }
    foreach ((array) ($msg['headers'] ?? []) as $k => $v) {
        if (preg_match('/^[A-Za-z][A-Za-z0-9-]*$/', (string) $k)) {
            $headers[] = $k . ': ' . str_replace(["\r", "\n"], ' ', (string) $v);
        }
    }
    $headers[] = 'Content-Type: multipart/alternative; boundary="' . $boundary . '"';
    $part = static fn (string $type, string $body): string => '--' . $boundary . "\r\n"
        . 'Content-Type: ' . $type . "; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
        . chunk_split(base64_encode($body), 76, "\r\n");
    $data = implode("\r\n", $headers) . "\r\n\r\n"
          . $part('text/plain', (string) ($msg['text'] ?? ''))
          . $part('text/html', (string) ($msg['html'] ?? ''))
          . '--' . $boundary . "--\r\n";
    // tečka na začátku řádku by ukončila zprávu (u base64 nenastane, pojistka pro hlavičky)
    $data = (string) preg_replace('/^\./m', '..', $data);
    return wt_smtp($cfg, $to[1], $data);
}

/**
 * SMTP rozhovor: implicitní TLS (port 465), AUTH PLAIN, jeden příjemce. Celé odeslání nejvýš WT_MAIL_MAX sekund.
 * Obálka (MAIL FROM) je vždy přihlášený účet. Vrací [bool ok, string info].
 */
function wt_smtp(array $cfg, string $rcpt, string $data): array
{
    $host = (string) ($cfg['SMTP_HOST'] ?? 'smtp.gmail.com');
    $port = (int) ($cfg['SMTP_PORT'] ?? 465);
    $user = (string) $cfg['SMTP_USER'];
    $pass = str_replace(' ', '', (string) $cfg['SMTP_PASS']); // heslo aplikace Google se ukazuje se mezerami
    $deadline = microtime(true) + WT_MAIL_MAX;

    $ctx = stream_context_create(['ssl' => ['verify_peer' => true, 'verify_peer_name' => true, 'peer_name' => $host]]);
    $fp = @stream_socket_client('ssl://' . $host . ':' . $port, $errno, $errstr, 6, STREAM_CLIENT_CONNECT, $ctx);
    if ($fp === false) {
        return [false, mb_substr('smtp connect: ' . $errstr . ' (' . $errno . ')', 0, 300)];
    }
    // Odpověď serveru, i víceřádková („250-…“ až „250 …“) → [kód, text]; 0 = vypršel čas nebo spojení skončilo.
    $read = static function () use ($fp, $deadline): array {
        $text = '';
        while (true) {
            $left = $deadline - microtime(true);
            if ($left <= 0) {
                return [0, 'timeout'];
            }
            stream_set_timeout($fp, max(1, (int) ceil($left)));
            $line = fgets($fp, 2048);
            if ($line === false) {
                return [0, trim($text . ' connection closed')];
            }
            $text .= $line;
            if (strlen($line) < 4 || $line[3] !== '-') {
                return [(int) substr($line, 0, 3), trim(str_replace(["\r", "\n"], ' ', $text))];
            }
        }
    };
    $steps = [
        ['spojení', null, [220]],
        ['EHLO', 'EHLO webtitan.cz', [250]],
        ['AUTH', 'AUTH PLAIN ' . base64_encode("\0" . $user . "\0" . $pass), [235]],
        ['MAIL FROM', 'MAIL FROM:<' . $user . '>', [250]],
        ['RCPT TO', 'RCPT TO:<' . $rcpt . '>', [250, 251]],
        ['DATA', 'DATA', [354]],
        ['zpráva', rtrim($data, "\r\n") . "\r\n.", [250]],
    ];
    try {
        $last = '';
        foreach ($steps as [$label, $line, $ok]) {
            if ($line !== null && fwrite($fp, $line . "\r\n") === false) {
                return [false, 'smtp ' . $label . ': zápis selhal'];
            }
            [$code, $last] = $read();
            if (!in_array($code, $ok, true)) {
                return [false, mb_substr('smtp ' . $label . ': ' . $code . ' ' . $last, 0, 300)];
            }
        }
        @fwrite($fp, "QUIT\r\n");
        return [true, mb_substr($last, 0, 200)];
    } finally {
        fclose($fp);
    }
}

function wt_h(string $s): string
{
    return htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * Odkud návštěvník přišel – posílá ho formulář (window.wtSrc z /assets/lead.js). Bere jen známé klíče:
 * source/medium/campaign/term/content (= utm_*), click (reklamní kliknutí: google|sklik|bing|facebook),
 * ref (doména, ze které přišel), land (první stránka návštěvy), pages (kolik stránek prošel).
 */
function wt_attribution(mixed $raw): array
{
    if (!is_array($raw)) {
        return [];
    }
    $out = [];
    foreach (['source', 'medium', 'campaign', 'term', 'content'] as $k) {
        if (is_string($raw[$k] ?? null)) {
            $v = trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $raw[$k]));
            if ($v !== '') {
                $out[$k] = mb_substr($v, 0, 100);
            }
        }
    }
    if (in_array($raw['click'] ?? null, ['google', 'sklik', 'bing', 'facebook'], true)) {
        $out['click'] = $raw['click'];
    }
    $ref = is_string($raw['ref'] ?? null) ? strtolower(trim($raw['ref'])) : '';
    if ($ref !== '' && preg_match('/^[a-z0-9.-]{1,100}$/', $ref)) {
        $out['ref'] = $ref;
    }
    $land = is_string($raw['land'] ?? null) ? $raw['land'] : '';
    if (preg_match('~^/[A-Za-z0-9_\-./%]{0,199}$~', $land)) {
        $out['land'] = $land;
    }
    $pages = $raw['pages'] ?? null;
    if ((is_int($pages) || (is_string($pages) && ctype_digit($pages))) && (int) $pages >= 1 && (int) $pages <= 999) {
        $out['pages'] = (int) $pages;
    }
    return $out;
}

/** Srozumitelný kanál pro e-mail a CRM: „Sklik“, „Google (vyhledávání)“, „Odkaz z firma.cz“, „Přímo (bez odkazu)“… */
function wt_channel(array $a): string
{
    $src = strtolower((string) ($a['source'] ?? ''));
    $med = strtolower((string) ($a['medium'] ?? ''));
    $camp = strtolower((string) ($a['campaign'] ?? ''));
    $ref = (string) ($a['ref'] ?? '');
    $click = (string) ($a['click'] ?? '');
    $paid = preg_match('/^(cpc|ppc|paid|cpm|display|banner|retargeting)/', $med) === 1;
    $from = static fn (string $re): bool => $ref !== '' && preg_match($re, $ref) === 1;

    if ($click === 'sklik' || str_starts_with($src, 'sklik') || ($paid && str_contains($src, 'seznam'))) {
        return 'Sklik';
    }
    if ($click === 'google' || ($paid && str_contains($src, 'google'))) {
        return 'Google Ads';
    }
    if ($click === 'bing') {
        return 'Microsoft Ads';
    }
    if (in_array($src, ['gbp', 'gmb', 'google-business', 'google_business'], true) || str_contains($camp, 'gbp')) {
        return 'Google profil firmy';
    }
    if ($src === 'firmy' || $src === 'firmy.cz' || $from('/(^|\.)firmy\.cz$/')) {
        return 'Firmy.cz';
    }
    if ($click === 'facebook' || preg_match('/^(facebook|fb|instagram|ig|meta)$/', $src) === 1
        || $from('/(^|\.)(facebook|instagram)\.com$/')) {
        return $paid ? 'Facebook / Instagram (reklama)' : 'Facebook / Instagram';
    }
    if ($src === 'linkedin' || $from('/(^|\.)linkedin\.com$|^lnkd\.in$/')) {
        return 'LinkedIn';
    }
    if (in_array($med, ['email', 'e-mail', 'newsletter'], true)) {
        return 'E-mail';
    }
    if ($src !== '') {
        return 'Kampaň: ' . mb_substr((string) $a['source'], 0, 40) . ($med !== '' ? ' / ' . mb_substr((string) $a['medium'], 0, 30) : '');
    }
    if ($from('/(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/')) {
        return 'AI asistent (ChatGPT apod.)';
    }
    if ($from('/(^|\.)google\.[a-z.]+$|googlequicksearchbox/')) {
        return 'Google (vyhledávání)';
    }
    if ($from('/(^|\.)mapy\.(cz|com)$/')) {
        return 'Mapy.com';
    }
    if ($from('/(^|\.)seznam\.cz$/')) {
        return 'Seznam (vyhledávání)';
    }
    if ($from('/(^|\.)(bing\.com|duckduckgo\.com|yahoo\.com|ecosia\.org|search\.brave\.com|startpage\.com)$|(^|\.)yandex\./')) {
        return 'Jiný vyhledávač';
    }
    if ($ref !== '') {
        return 'Odkaz z ' . $ref;
    }
    return 'Přímo (bez odkazu)';
}

/** Podrobnosti o původu uložené u poptávky (JSON v DB, nebo už pole). */
function wt_attr_of(array $lead): array
{
    $a = $lead['attribution'] ?? '';
    if (is_string($a)) {
        $a = $a !== '' ? json_decode($a, true) : [];
    }
    return is_array($a) ? $a : [];
}

/** Jeden řádek pro e-mail: „Google (vyhledávání) · kampaň … · vstup /clanky/… · 3 stránky“. */
function wt_origin_line(array $lead): string
{
    $channel = (string) ($lead['channel'] ?? '');
    if ($channel === '') {
        return '';
    }
    $a = wt_attr_of($lead);
    $parts = [$channel];
    if (($a['campaign'] ?? '') !== '') {
        $parts[] = 'kampaň ' . $a['campaign'];
    }
    if (($a['term'] ?? '') !== '') {
        $parts[] = 'klíčové slovo „' . $a['term'] . '“';
    }
    if (($a['land'] ?? '') !== '') {
        $parts[] = 'vstup ' . $a['land'];
    }
    if (isset($a['pages'])) {
        $n = (int) $a['pages'];
        $parts[] = $n . ' ' . ($n === 1 ? 'stránka' : ($n < 5 ? 'stránky' : 'stránek'));
    }
    return implode(' · ', $parts);
}

/**
 * E-mail s poptávkou pro mě. Odpověď na něj jde rovnou zákazníkovi (reply_to).
 * $lead: id, created, source, name, email (u „zavolat“ může chybět), phone, message, page, channel, attribution.
 * $retry = opakované doručení (značka v předmětu).
 */
function wt_send_lead(array $lead, array $cfg, bool $retry = false): array
{
    $to = (string) ($cfg['MAIL_TO'] ?? '');
    $from = (string) ($cfg['MAIL_FROM'] ?? 'WebTitan <jan@webtitan.cz>');
    if (!wt_mail_configured($cfg)) {
        return [false, 'not configured'];
    }

    $source = (string) ($lead['source'] ?? 'poptavka');
    $name = (string) ($lead['name'] ?? '');
    $email = (string) ($lead['email'] ?? '');
    $phone = (string) ($lead['phone'] ?? '');
    $message = (string) ($lead['message'] ?? '');
    $page = (string) ($lead['page'] ?? '');
    $label = WT_SOURCES[$source] ?? 'Poptávka z webu';

    $hasEmail = filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    $type = preg_match('/^Typ:\s*(.+)$/mu', $message, $m) ? mb_substr(trim($m[1]), 0, 60) : '';
    // bez e-mailu je telefon rovnou v předmětu – v upozornění na mobilu stačí ťuknout a volat
    $subject = ($retry ? '[opakované doručení] ' : '') . $label . ($type !== '' ? ' – ' . $type : '') . ' – ' . $name
             . (!$hasEmail && $phone !== '' ? ' – ' . $phone : '');
    $subject = mb_substr(str_replace(["\r", "\n"], ' ', $subject), 0, 250);
    $when = (new DateTimeImmutable('@' . (int) ($lead['created'] ?? time())))
        ->setTimezone(new DateTimeZone('Europe/Prague'))->format('j. n. Y H:i');

    $tel = (string) preg_replace('/[^0-9+]/', '', $phone);
    $origin = wt_origin_line($lead);
    $rows = [
        ['Formulář', wt_h($label)],
        ['Jméno', wt_h($name)],
        ['E-mail', $hasEmail ? '<a href="mailto:' . wt_h($email) . '">' . wt_h($email) . '</a>' : '— (nechal jen telefon)'],
    ];
    if ($phone !== '') {
        $rows[] = ['Telefon', '<a href="tel:' . wt_h($tel) . '">' . wt_h($phone) . '</a>'];
    }
    $rows[] = ['Odesláno', wt_h($when) . ' · ' . wt_h($page !== '' ? $page : '/')];
    if ($origin !== '') {
        $rows[] = ['Odkud', wt_h($origin)];
    }
    $tr = '';
    foreach ($rows as [$k, $v]) {
        $tr .= '<tr><td style="padding:6px 14px 6px 0;color:#4d5a52;white-space:nowrap;vertical-align:top">' . $k
             . '</td><td style="padding:6px 0;color:#1b342c;font-weight:600">' . $v . '</td></tr>';
    }
    $retryNote = $retry
        ? '<p style="margin:0 0 14px;padding:10px 12px;background:#ffe0d3;border-radius:8px;font-size:14px;color:#9c3008">'
          . 'Tuto poptávku se napoprvé nepodařilo doručit, posílám ji znovu. Zákazník viděl chybu, možná mezitím napsal i&nbsp;e-mailem.</p>'
        : '';
    $html = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;color:#1b342c">'
          . '<div style="height:6px;background:#ff6b3d;border-radius:6px 6px 0 0"></div>'
          . '<div style="background:#faf6ef;border:1px solid #e0d5c3;border-top:0;border-radius:0 0 12px 12px;padding:22px 24px">'
          . $retryNote
          . '<h2 style="margin:0 0 14px;font-size:20px;color:#1f3d34">' . wt_h($label) . '</h2>'
          . '<table style="border-collapse:collapse;font-size:15px">' . $tr . '</table>'
          . '<div style="margin-top:18px;padding:16px 18px;background:#ffffff;border:1px solid #e0d5c3;border-radius:10px;'
          . 'white-space:pre-wrap;font-size:15px;line-height:1.55">' . wt_h($message) . '</div>'
          . '<p style="margin:16px 0 0;font-size:13px;color:#4d5a52">'
          . ($hasEmail
              ? 'Odpovězte přímo na tento e-mail – odpověď půjde zákazníkovi (' . wt_h($email) . ').'
              : 'Zákazník nechal jen telefon – zavolejte mu na <a href="tel:' . wt_h($tel) . '">' . wt_h($phone) . '</a>.')
          . '</p></div></div>';
    $text = ($retry ? "[Opakované doručení – napoprvé se nepodařilo odeslat]\n\n" : '')
          . $label . "\n\nJméno: $name\nE-mail: " . ($hasEmail ? $email : '— (nechal jen telefon)') . "\n"
          . ($phone !== '' ? "Telefon: $phone\n" : '')
          . "Odesláno: $when · " . ($page !== '' ? $page : '/') . "\n"
          . ($origin !== '' ? "Odkud: $origin\n" : '') . "\n$message\n\n"
          . ($hasEmail ? "Odpovězte přímo na tento e-mail – odpověď půjde zákazníkovi.\n" : "Zákazník nechal jen telefon – zavolejte mu.\n");

    $msg = ['from' => $from, 'to' => $to, 'subject' => $subject, 'html' => $html, 'text' => $text];
    if ($hasEmail) {
        $msg['reply_to'] = $email;
    }
    return wt_send_mail($msg, $cfg);
}

function wt_crm_enabled(array $cfg): bool
{
    return ($cfg['CRM_TOKEN'] ?? '') !== '';
}

/**
 * Pošle poptávku do CRM (crm.webtitan.cz → Poptávky). externalId „webtitan.cz:<id>“ zajistí, že opakované
 * odeslání (health.php) nezaloží v CRM duplicitu. Vrací [bool ok, string info] – info je id v CRM, nebo chyba.
 */
function wt_push_crm(array $lead, array $cfg): array
{
    $token = (string) ($cfg['CRM_TOKEN'] ?? '');
    if ($token === '') {
        return [false, 'not configured'];
    }
    $page = (string) ($lead['page'] ?? '');
    // klíče podrobností v CRM: utm_*, click, referrer, landing, pages
    $keys = ['source' => 'utm_source', 'medium' => 'utm_medium', 'campaign' => 'utm_campaign', 'term' => 'utm_term',
             'content' => 'utm_content', 'click' => 'click', 'ref' => 'referrer', 'land' => 'landing', 'pages' => 'pages'];
    $attr = [];
    foreach (wt_attr_of($lead) as $k => $v) {
        if (isset($keys[$k]) && (string) $v !== '') {
            $attr[$keys[$k]] = (string) $v;
        }
    }
    $body = [
        'name'       => (string) ($lead['name'] ?? ''),
        'email'      => ($lead['email'] ?? '') !== '' ? (string) $lead['email'] : null,
        'phone'      => ($lead['phone'] ?? '') !== '' ? (string) $lead['phone'] : null,
        'message'    => (string) ($lead['message'] ?? ''),
        'source'     => WT_SOURCES[(string) ($lead['source'] ?? '')] ?? 'Poptávka z webu',
        'page'       => 'https://webtitan.cz' . (str_starts_with($page, '/') ? $page : '/'),
        'externalId' => 'webtitan.cz:' . (int) ($lead['id'] ?? 0),
        'receivedAt' => gmdate('Y-m-d\TH:i:s\Z', (int) ($lead['created'] ?? time())),
        'channel'    => ($lead['channel'] ?? '') !== '' ? (string) $lead['channel'] : null,
        'attribution' => $attr ?: null,
    ];
    $ch = curl_init((string) ($cfg['CRM_URL'] ?? 'https://crm.webtitan.cz/api/v1/leads'));
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($body, JSON_UNESCAPED_UNICODE),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT        => 8,
        CURLOPT_HTTPHEADER     => [
            'Authorization: Bearer ' . $token,
            'Content-Type: application/json',
            'User-Agent: webtitan-contact/1.1',
        ],
    ]);
    $resp = curl_exec($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err = curl_error($ch);
    if ($resp !== false && ($code === 200 || $code === 201)) {
        return [true, (string) (json_decode((string) $resp, true)['id'] ?? '')];
    }
    return [false, $err !== '' ? 'curl: ' . $err : 'crm ' . $code . ': ' . mb_substr((string) $resp, 0, 300)];
}

/** Smí adresa dostat potvrzení? (nejvýš WT_CONFIRM_PER_DAY za 24 h, CONFIRM=0 v contact.env potvrzení vypne) */
function wt_confirm_allowed(PDO $db, array $cfg, string $email, int $now): bool
{
    if (($cfg['CONFIRM'] ?? '1') === '0' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return false;
    }
    $q = $db->prepare('SELECT COUNT(*) FROM leads WHERE lower(email) = lower(?) AND confirm = \'sent\' AND created > ?');
    $q->execute([$email, $now - 86400]);
    return (int) $q->fetchColumn() < WT_CONFIRM_PER_DAY;
}

/**
 * Potvrzení pro zákazníka, že poptávka dorazila. Záměrně neopakuje nic z toho, co do formuláře napsal
 * (ani jméno, ani zprávu) – kdyby někdo vyplnil cizí adresu, nedá se formulář použít k rozesílání vlastního textu.
 * Odpověď na potvrzení jde na jan@webtitan.cz (od koho je e-mail) → rovnou do schránky v Google Workspace.
 */
function wt_send_confirmation(array $lead, array $cfg): array
{
    $email = (string) ($lead['email'] ?? '');
    $from = (string) ($cfg['CONFIRM_FROM'] ?? 'Jan Šporek – WebTitan <jan@webtitan.cz>');
    if (!wt_mail_configured($cfg) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return [false, 'not configured'];
    }
    $source = (string) ($lead['source'] ?? 'poptavka');
    [$subject, $lines] = match ($source) {
        'hovor' => [
            'Žádost o 15min hovor mám – termín potvrdím do 24 hodin',
            [
                'děkuji za zájem o 15minutový hovor, žádost mi dorazila v pořádku.',
                'Termín vám potvrdím e-mailem do 24 hodin (v pracovní dny). Kdyby vám vybraný čas přestal vyhovovat, stačí odpovědět na tento e-mail a domluvíme jiný.',
            ],
        ],
        // posouzení procesu (aplikace) vs. kontrola webu – obojí chodí jako kontrola / exit
        'kontrola', 'exit' => str_starts_with((string) ($lead['message'] ?? ''), 'Žádost o bezplatné posouzení')
            ? [
                'Děkuji – posouzení pošlu do 2 pracovních dnů',
                [
                    'děkuji, žádost o bezplatné posouzení mi dorazila v pořádku.',
                    'Do 2 pracovních dnů vám napíšu, jestli a jak se dá váš proces zjednodušit a kolik by to zhruba stálo. Je to zdarma a bez závazku, žádné obchodní telefonáty nečekejte.',
                ],
            ]
            : [
                'Děkuji – tipy pro váš web pošlu do 2 pracovních dnů',
                [
                    'děkuji, žádost o bezplatnou kontrolu mi dorazila v pořádku.',
                    'Do 2 pracovních dnů vám pošlu konkrétní tipy, co na webu zlepšit. Je to zdarma a bez závazku, žádné obchodní telefonáty nečekejte.',
                ],
            ],
        'zavolat' => [
            'Děkuji – zavolám vám do 24 hodin',
            [
                'děkuji, žádost o zavolání mi dorazila v pořádku.',
                'Zavolám vám do 24 hodin (v pracovní dny). Kdybyste chtěli něco poslat předem, stačí odpovědět na tento e-mail.',
            ],
        ],
        default => [
            'Děkuji za poptávku – ozvu se do 24 hodin',
            [
                'děkuji za vaši poptávku z webtitan.cz, dorazila mi v pořádku.',
                'Projdu ji a do 24 hodin (v pracovní dny) se vám ozvu osobně – e-mailem, nebo zavolám, pokud jste nechali telefon.',
                'Kdybyste chtěli něco doplnit (podklady, odkaz, představu o termínu), stačí odpovědět na tento e-mail.',
            ],
        ],
    };
    $ps = '';
    foreach ($lines as $l) {
        $ps .= '<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#1b342c">' . wt_h($l) . '</p>';
    }
    $html = '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#1b342c">'
          . '<div style="height:6px;background:#ff6b3d;border-radius:6px 6px 0 0"></div>'
          . '<div style="background:#faf6ef;border:1px solid #e0d5c3;border-top:0;border-radius:0 0 12px 12px;padding:24px 26px">'
          . '<p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#1b342c">Dobrý den,</p>'
          . $ps
          . '<p style="margin:18px 0 0;font-size:16px;line-height:1.6;color:#1b342c">S pozdravem<br><strong style="color:#1f3d34">Jan Šporek</strong><br>'
          . '<a href="https://webtitan.cz" style="color:#1f3d34">WebTitan</a> · vývoj aplikací, weby a e-shopy<br>'
          . '<a href="mailto:jan@webtitan.cz" style="color:#1f3d34">jan@webtitan.cz</a> · '
          . '<a href="tel:+420723793510" style="color:#1f3d34">723 793 510</a></p>'
          . '</div>'
          . '<p style="margin:14px 4px 0;font-size:12px;line-height:1.5;color:#4d5a52">Tento e-mail přišel, protože někdo s&nbsp;vaší adresou '
          . 'vyplnil formulář na webtitan.cz. Pokud jste to nebyli vy, e-mail prosím ignorujte – nic dalšího vám posílat nebudu.</p>'
          . '</div>';
    $text = "Dobrý den,\n\n" . implode("\n\n", $lines)
          . "\n\nS pozdravem\nJan Šporek\nWebTitan · https://webtitan.cz\njan@webtitan.cz · 723 793 510\n\n--\n"
          . "Tento e-mail přišel, protože někdo s vaší adresou vyplnil formulář na webtitan.cz. "
          . "Pokud jste to nebyli vy, e-mail prosím ignorujte.\n";

    return wt_send_mail([
        'from'    => $from,
        'to'      => $email,
        'subject' => $subject,
        'html'    => $html,
        'text'    => $text,
        // automatické odpovědi (dovolená apod.) na potvrzení neodpovídají → žádné smyčky
        'headers' => ['Auto-Submitted' => 'auto-generated'],
    ], $cfg);
}
