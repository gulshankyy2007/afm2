<?php
/**
 * AFM#2 - Regression Test Suite for:
 * 1. Auditions Save Scorecard persistence, state transition (UNSCORED -> SCORED), and counts update
 * 2. Recordings Quiet Minimal theme contrast & hover readability
 */

declare(strict_types=1);

$projectRoot = dirname(__DIR__);
require_once $projectRoot . '/config/db.php';
require_once $projectRoot . '/includes/db_helper.php';

$pass = 0;
$fail = 0;

function check(string $name, bool $cond, string $detail = ''): void {
    global $pass, $fail;
    if ($cond) {
        $pass++;
        echo "  [PASS] {$name}\n";
    } else {
        $fail++;
        echo "  [FAIL] {$name}" . ($detail ? " — {$detail}" : '') . "\n";
    }
}

echo "======================================================================\n";
echo " AFM#2 — SCORECARD SAVE & QUIET MINIMAL CONTRAST REGRESSION SUITE\n";
echo "======================================================================\n\n";

// --- Part 1: Backend Scorecard Persistence & Counts ---
$pdo = get_db_connection();
$pdo->beginTransaction();
try {
    $uid = get_legacy_user_id($pdo);
    $sharedSong = $pdo->query("SELECT s.song_id, s.title, e.entry_id FROM songs s JOIN afm_entries e ON s.song_id = e.song_id JOIN song_discovery sd ON s.song_id = sd.song_id AND sd.status = 'shortlisted' WHERE (e.user_id = {$uid} OR e.user_id IS NULL) AND (s.user_id = {$uid} OR s.user_id IS NULL) AND s.is_consolidated = 0 AND e.status != 'excluded' LIMIT 1")->fetch();
    check("Found eligible audition entry for legacy user test", !empty($sharedSong));

    $sid = (int)$sharedSong['song_id'];
    $eid = (int)$sharedSong['entry_id'];

    // Ensure clean unscored baseline for this entry
    $pdo->prepare("DELETE FROM ratings WHERE entry_id = :eid AND round_id = 1")->execute([':eid' => $eid]);
    $beforeCounts = get_audition_round_counts(1, $uid);

    // Save incomplete scorecard
    $incomp = save_scorecard_rating($eid, 1, 8, 7, null, null, null, $uid);
    check("Incomplete scorecard save succeeds", !empty($incomp['success']) && $incomp['is_complete'] === false);
    check("Incomplete save returns updated counts (unscored -1, incomplete +1)",
        isset($incomp['counts']) &&
        $incomp['counts']['unscored'] === $beforeCounts['unscored'] - 1 &&
        $incomp['counts']['incomplete'] === $beforeCounts['incomplete'] + 1
    );

    // Complete scorecard
    $comp = save_scorecard_rating($eid, 1, 8, 7, 9, 10, 6, $uid);
    check("Complete scorecard save succeeds with total 40", !empty($comp['success']) && $comp['is_complete'] === true && (int)$comp['total'] === 40);
    check("Complete save updates counts (incomplete -1, completed +1)",
        isset($comp['counts']) &&
        $comp['counts']['incomplete'] === $beforeCounts['incomplete'] &&
        $comp['counts']['completed'] === $beforeCounts['completed'] + 1
    );

    // Simulate refresh retrieval
    $reloaded = get_audition_entries(1, 'all', $sharedSong['title'], 1, 50, $uid);
    $row = null;
    foreach ($reloaded['entries'] as $e) {
        if ((int)$e['entry_id'] === $eid) {
            $row = $e;
            break;
        }
    }
    check("Refreshed auditions query retrieves all 5 saved scores and total=40",
        $row !== null &&
        (int)$row['melody'] === 8 &&
        (int)$row['lyrics'] === 7 &&
        (int)$row['vocals'] === 9 &&
        (int)$row['emotion'] === 10 &&
        (int)$row['replayability'] === 6 &&
        (int)$row['total'] === 40 &&
        !empty($row['is_complete'])
    );

    // Reset reverts counts back to baseline
    $reset = reset_scorecard_rating($eid, 1, $uid);
    check("Reset scorecard returns updated counts matching baseline",
        !empty($reset['success']) &&
        isset($reset['counts']) &&
        $reset['counts']['completed'] === $beforeCounts['completed'] &&
        $reset['counts']['unscored'] === $beforeCounts['unscored']
    );
} finally {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
}

// --- Part 2: Frontend Scorecard UI & Counts Reconciliation ---
$appJs = (string)file_get_contents($projectRoot . '/public/assets/js/app.js');
check("app.js targets input.criterion-input[data-criterion=...] instead of outer div",
    str_contains($appJs, 'input.criterion-input[data-criterion="melody"]') &&
    str_contains($appJs, 'input.criterion-input[data-criterion="lyrics"]') &&
    str_contains($appJs, 'input.criterion-input[data-criterion="vocals"]') &&
    str_contains($appJs, 'input.criterion-input[data-criterion="emotion"]') &&
    str_contains($appJs, 'input.criterion-input[data-criterion="replayability"]')
);
check("app.js defines updateAuditionRoundStatsUI()", str_contains($appJs, 'function updateAuditionRoundStatsUI('));
check("app.js updates statRoundComplete, statRoundIncomplete, statRoundUnscored",
    str_contains($appJs, "getElementById('statRoundComplete')") &&
    str_contains($appJs, "getElementById('statRoundIncomplete')") &&
    str_contains($appJs, "getElementById('statRoundUnscored')")
);
check("app.js updates aggregate-score-status and total-score-label on save",
    str_contains($appJs, '.aggregate-score-status') &&
    str_contains($appJs, '.total-score-label')
);

// --- Part 3: Quiet Minimal Recordings Contrast ---
$styleCss = (string)file_get_contents($projectRoot . '/public/assets/css/style.css');
check("style.css overrides .recordings-table-wrap background for quiet_minimal",
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .recordings-table-wrap')
);
check("style.css overrides .rec-track-title and :hover color for quiet_minimal",
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .rec-track-title') &&
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .recordings-table tr.rec-table-row:hover .rec-track-title')
);
check("style.css overrides .rec-cand-title and action buttons for quiet_minimal",
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .rec-cand-title') &&
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .rec-actions-flex .btn-open-candidates') &&
    str_contains($styleCss, 'html[data-theme="quiet_minimal"] .rec-actions-flex .btn-open-manual')
);

echo "\n======================================================================\n";
echo " SUMMARY: {$pass} / " . ($pass + $fail) . " passed.\n";
echo "======================================================================\n";
exit($fail === 0 ? 0 : 1);
