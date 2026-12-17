/**
 * AFM#2 - Client-Side Interactivity & Dynamic Controls
 * Personal Music Journal & Tournament 2026
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavToggle();
    initHeaderMusicVisualizer();
    initDiscoveryActions();
    initScorecards();
    initModals();
    initTournamentAdvancement();
    initTournamentStageReopening();
    initAuditionMediaAndLyrics();
    initGlobalQuickLyricsModal();
    initAppearanceModal();
    initArtworkPickerModal();
    initSongManagement();
    initLibraryViewToggle();
    initAccessiblePagination();
    initArchiveStageNavigation();
});

/**
 * Mobile Navigation Toggle
 */

function initNavToggle() {
    const bindToggle = (toggleId, navId) => {
        const toggle = document.getElementById(toggleId);
        const nav = document.getElementById(navId);
        if (!toggle || !nav) return;

        const openMenu = () => {
            nav.classList.add('open');
            toggle.classList.add('active');
            toggle.setAttribute('aria-expanded', 'true');
            document.body.classList.add('mobile-nav-active');
        };

        const closeMenu = () => {
            if (nav.classList.contains('open')) {
                nav.classList.remove('open');
                toggle.classList.remove('active');
                toggle.setAttribute('aria-expanded', 'false');
                document.body.classList.remove('mobile-nav-active');
            }
        };

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            if (nav.classList.contains('open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        // Close when clicking anywhere outside the drawer and toggle button
        document.addEventListener('click', (e) => {
            if (nav.classList.contains('open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
                closeMenu();
            }
        });

        // Close when pressing Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && nav.classList.contains('open')) {
                closeMenu();
                toggle.focus();
            }
        });

        // Close on link click inside mobile nav
        nav.querySelectorAll('a, button:not(.btn-nav-appearance)').forEach(el => {
            el.addEventListener('click', () => {
                closeMenu();
            });
        });
    };

    bindToggle('navToggle', 'appNav');
    bindToggle('navToggleGuest', 'guestNav');

    // Bind Mobile Bottom Dock "More" Trigger & Sheet
    const btnOpenMore = document.getElementById('btnOpenMobileMore');
    const moreModal = document.getElementById('mobileMoreModal');
    const btnMoreAppearance = document.getElementById('btnMoreOpenAppearance');
    const appModal = document.getElementById('appearanceModal');

    if (btnOpenMore && moreModal) {
        btnOpenMore.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            moreModal.classList.add('active');
            moreModal.setAttribute('aria-hidden', 'false');
            btnOpenMore.setAttribute('aria-expanded', 'true');
            document.body.classList.add('modal-open');
        });

        moreModal.addEventListener('modal:close', () => {
            moreModal.setAttribute('aria-hidden', 'true');
            btnOpenMore.setAttribute('aria-expanded', 'false');
            if (!document.querySelector('.modal-overlay.active')) {
                document.body.classList.remove('modal-open');
            }
        });

        if (btnMoreAppearance && appModal) {
            btnMoreAppearance.addEventListener('click', (e) => {
                e.preventDefault();
                moreModal.classList.remove('active');
                moreModal.setAttribute('aria-hidden', 'true');
                btnOpenMore.setAttribute('aria-expanded', 'false');
                appModal.classList.add('active');
                appModal.setAttribute('aria-hidden', 'false');
            });
        }
    }
}

/**
 * Header Music Visualizer & Cinematic Music Strip: Playback-Aware & Ambient State Synchronizer
 */
function initHeaderMusicVisualizer() {
    const viz = document.getElementById('headerMusicVisualizer');
    const strip = document.getElementById('headerMusicStrip');

    window.setVisualizerPlaybackState = function(state) {
        if (viz) {
            viz.classList.remove('state-idle', 'state-playing', 'state-paused');
            if (state === 'playing') {
                viz.classList.add('state-playing');
                viz.setAttribute('title', 'AFM#2 Acoustic Visualizer: Playing');
            } else if (state === 'paused') {
                viz.classList.add('state-paused');
                viz.setAttribute('title', 'AFM#2 Acoustic Visualizer: Paused');
            } else {
                viz.classList.add('state-idle');
                viz.setAttribute('title', 'AFM#2 Acoustic Visualizer: Ready');
            }
        }
        if (strip) {
            strip.classList.remove('state-idle', 'state-playing', 'state-paused');
            if (state === 'playing') {
                strip.classList.add('state-playing');
                strip.setAttribute('title', 'AFM#2 Grand Piano: Playing');
            } else if (state === 'paused') {
                strip.classList.add('state-paused');
                strip.setAttribute('title', 'AFM#2 Grand Piano: Paused');
            } else {
                strip.classList.add('state-idle');
                strip.setAttribute('title', 'AFM#2 Grand Piano (Live)');
            }
        }
    };

    // Pause animations when document is hidden (conserves CPU/battery)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (strip) strip.classList.add('animation-paused');
            if (viz) viz.classList.add('animation-paused');
        } else {
            if (strip) strip.classList.remove('animation-paused');
            if (viz) viz.classList.remove('animation-paused');
        }
    });

    // Track HTML5 audio/video elements across application if present
    document.addEventListener('play', () => window.setVisualizerPlaybackState && window.setVisualizerPlaybackState('playing'), true);
    document.addEventListener('pause', () => window.setVisualizerPlaybackState && window.setVisualizerPlaybackState('paused'), true);
    document.addEventListener('ended', () => window.setVisualizerPlaybackState && window.setVisualizerPlaybackState('idle'), true);
}

/**
 * Toast Notification System
 */
function showToast(message, type = 'info', duration = 3500) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    // Icon based on type
    let icon = 'ℹ️';
    if (type === 'success') icon = '✓';
    if (type === 'danger')  icon = '✕';

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-msg">${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px) scale(0.95)';
        setTimeout(() => toast.remove(), 250);
    }, duration);
}

/**
 * Retrieve CSRF token from meta tag
 */
function getCsrfToken() {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : '';
}

/**
 * Safe HTML escaping
 */
function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Global Image Error Fallback Handler (captures non-bubbling error events on images)
window.addEventListener('error', (e) => {
    if (e.target && e.target.tagName === 'IMG' && !e.target.dataset.fallbackApplied) {
        e.target.dataset.fallbackApplied = 'true';
        e.target.src = 'assets/img/artwork-fallback.svg';
    }
}, true);

/**
 * One-Tap Discovery Actions (Shortlist & Pass)
 */
function initDiscoveryActions() {
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.btn-action-shortlist, .btn-action-pass');
        if (!btn) return;

        e.preventDefault();
        const row = btn.closest('[data-song-id]');
        if (!row) return;

        const songId = row.getAttribute('data-song-id');
        const isShortlist = btn.classList.contains('btn-action-shortlist');
        
        // Determine intended status
        // If already active, clicking again resets to unreviewed
        let newStatus = isShortlist ? 'shortlisted' : 'passed';
        if (btn.classList.contains('active')) {
            newStatus = 'unreviewed';
        }

        // Optimistic UI state
        btn.disabled = true;

        try {
            const res = await fetch('api.php?action=update_discovery', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': getCsrfToken()
                },
                body: JSON.stringify({
                    song_id: parseInt(songId, 10),
                    status: newStatus
                })
            });

            const data = await res.json();
            btn.disabled = false;

            if (!data.success) {
                showToast(data.error || 'Failed to update discovery status.', 'danger');
                return;
            }

            // Update UI row elements
            updateRowDiscoveryState(row, newStatus);

            // Update dashboard counters if on page
            updateDiscoveryCounters(data);

            const songTitle = row.getAttribute('data-song-title') || 'Song';
            if (newStatus === 'shortlisted') {
                showToast(`"${songTitle}" shortlisted for auditions!`, 'success');
            } else if (newStatus === 'passed') {
                showToast(`"${songTitle}" marked as passed.`, 'info');
            } else {
                showToast(`"${songTitle}" review reset to unreviewed.`, 'info');
            }

        } catch (err) {
            btn.disabled = false;
            console.error('AFM2 Discovery Action Error:', err);
            showToast('Network error while saving discovery decision.', 'danger');
        }
    });
}

function updateRowDiscoveryState(row, status) {
    const sBtn = row.querySelector('.btn-action-shortlist');
    const pBtn = row.querySelector('.btn-action-pass');
    const badge = row.querySelector('.status-badge-container');

    if (sBtn) sBtn.classList.toggle('active', status === 'shortlisted');
    if (pBtn) pBtn.classList.toggle('active', status === 'passed');

    if (badge) {
        if (status === 'shortlisted') {
            badge.innerHTML = '<span class="badge badge-shortlisted">Shortlisted</span>';
        } else if (status === 'passed') {
            badge.innerHTML = '<span class="badge badge-passed">Passed</span>';
        } else {
            badge.innerHTML = '<span class="badge badge-unreviewed">Not Reviewed</span>';
        }
    }
}

function updateDiscoveryCounters(data) {
    const elShort = document.getElementById('statShortlisted');
    const elPassed = document.getElementById('statPassed');
    const elUnrev = document.getElementById('statUnreviewed');

    if (elShort && data.shortlisted_count !== undefined) elShort.textContent = data.shortlisted_count;
    if (elPassed && data.passed_count !== undefined) elPassed.textContent = data.passed_count;
    if (elUnrev && data.unreviewed_count !== undefined) elUnrev.textContent = data.unreviewed_count;
}

/**
 * Scorecard Inputs & Live Calculation (Formal Auditions)
 */
function initScorecards() {
    const cards = document.querySelectorAll('.scorecard-card');
    cards.forEach(card => {
        // Enforce genuine immutability for finalized/frozen historical scorecards
        if (card.getAttribute('data-finalized') === '1' || card.classList.contains('is-finalized') || card.classList.contains('is-frozen')) {
            return;
        }

        const inputs = card.querySelectorAll('.criterion-input');
        // Synchronize inputs and range sliders
        const fields = card.querySelectorAll('.criterion-field');
        fields.forEach(field => {
            const input = field.querySelector('.criterion-input');
            const range = field.querySelector('.criterion-range');

            if (input && range) {
                // If input has initial value, sync range
                if (input.value.trim() !== '') {
                    range.value = input.value.trim();
                }

                // Range slider input -> update number input & total
                range.addEventListener('input', () => {
                    input.value = range.value;
                    calculateCardTotal(card);
                });

                // Number input -> update range slider & total
                input.addEventListener('input', () => {
                    let val = input.value.trim();
                    if (val !== '') {
                        let num = parseInt(val, 10);
                        if (isNaN(num)) num = 0;
                        if (num < 0) num = 0;
                        if (num > 10) num = 10;
                        input.value = num;
                        range.value = num;
                    }
                    calculateCardTotal(card);
                });

                // Pressing Enter saves scorecard
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        saveScorecard(card);
                    }
                });
            }

            // Increment / Decrement Steppers
            const btnDown = field.querySelector('.btn-step-down');
            const btnUp = field.querySelector('.btn-step-up');
            if (btnDown && input) {
                btnDown.addEventListener('click', (e) => {
                    e.preventDefault();
                    let cur = input.value.trim() === '' ? 5 : parseInt(input.value, 10);
                    if (isNaN(cur)) cur = 5;
                    cur = Math.max(0, cur - 1);
                    input.value = cur;
                    if (range) range.value = cur;
                    calculateCardTotal(card);
                });
            }
            if (btnUp && input) {
                btnUp.addEventListener('click', (e) => {
                    e.preventDefault();
                    let cur = input.value.trim() === '' ? 5 : parseInt(input.value, 10);
                    if (isNaN(cur)) cur = 5;
                    cur = Math.min(10, cur + 1);
                    input.value = cur;
                    if (range) range.value = cur;
                    calculateCardTotal(card);
                });
            }
        });

        // Save on button click
        const saveBtn = card.querySelector('.btn-save-scorecard');
        if (saveBtn) {
            saveBtn.addEventListener('click', (e) => {
                e.preventDefault();
                saveScorecard(card);
            });
        }

        // Reset Score on button click
        const resetBtn = card.querySelector('.btn-reset-scorecard');
        if (resetBtn) {
            resetBtn.addEventListener('click', (e) => {
                e.preventDefault();
                resetScorecard(card);
            });
        }

        // Remove from Shortlist on button click
        const removeShortlistBtn = card.querySelector('.btn-remove-shortlist');
        if (removeShortlistBtn) {
            removeShortlistBtn.addEventListener('click', (e) => {
                e.preventDefault();
                removeShortlistFromCard(card);
            });
        }
    });
}

function calculateCardTotal(card) {
    if (!card || card.getAttribute('data-finalized') === '1' || card.classList.contains('is-finalized') || card.classList.contains('is-frozen')) {
        return;
    }

    const inputs = card.querySelectorAll('.criterion-input');
    const totalBadge = card.querySelector('.total-score-badge');
    const meterFill = card.querySelector('.total-score-fill');
    const critAggregateBox = card.querySelector('.criterion-aggregate-box');
    const critAggregateVal = card.querySelector('.aggregate-score-val');
    const critAggregateStatus = card.querySelector('.aggregate-score-status');
    if (!totalBadge) return;

    let sum = 0;
    let complete = true;
    let anyFilled = false;

    inputs.forEach(inp => {
        const val = inp.value.trim();
        if (val === '') {
            complete = false;
        } else {
            anyFilled = true;
            sum += parseInt(val, 10);
        }
    });

    // Update gauge meter
    if (meterFill) {
        const pct = Math.min(100, Math.round((sum / 50) * 100));
        meterFill.style.width = `${pct}%`;
        if (complete) {
            meterFill.style.background = 'linear-gradient(90deg, #6366f1, #10b981)';
        } else {
            meterFill.style.background = 'linear-gradient(90deg, #6366f1, #f59e0b)';
        }
    }

    const scoreDisplay = complete ? `${sum} / 50` : (anyFilled ? `${sum}* / 50` : '— / 50');

    if (complete) {
        totalBadge.textContent = scoreDisplay;
        totalBadge.classList.add('complete');
        card.classList.add('complete');
        card.classList.remove('incomplete');

        if (critAggregateBox) {
            critAggregateBox.classList.add('complete');
            critAggregateBox.classList.remove('incomplete');
        }
        if (critAggregateVal) {
            critAggregateVal.textContent = scoreDisplay;
        }
        if (critAggregateStatus) {
            critAggregateStatus.textContent = '✓ Complete';
            critAggregateStatus.className = 'aggregate-score-status text-xs text-success font-bold';
        }
    } else {
        totalBadge.textContent = scoreDisplay;
        totalBadge.classList.remove('complete');
        card.classList.remove('complete');
        if (anyFilled) {
            card.classList.add('incomplete');
        } else {
            card.classList.remove('incomplete');
        }

        if (critAggregateBox) {
            critAggregateBox.classList.remove('complete');
            if (anyFilled) {
                critAggregateBox.classList.add('incomplete');
            } else {
                critAggregateBox.classList.remove('incomplete');
            }
        }
        if (critAggregateVal) {
            critAggregateVal.textContent = scoreDisplay;
        }
        if (critAggregateStatus) {
            critAggregateStatus.textContent = anyFilled ? '⏳ Incomplete' : '○ Unscored';
            critAggregateStatus.className = anyFilled ? 'aggregate-score-status text-xs text-gold' : 'aggregate-score-status text-xs text-muted';
        }
    }
}


const RECORDING_VERSION_LABELS = {
    original: '💿 Studio Original',
    live: '🎤 Live Performance',
    acoustic: '🎸 Acoustic Version',
    cover: '👥 Cover Recording',
    remaster: '✨ Remastered',
    other: '🏷️ Other'
};

function applyConfirmedMediaToPanel(panel, m) {
    if (!panel || !m || !m.video_id) return;

    const songId = parseInt(panel.dataset.songId, 10);
    const songTitle = panel.dataset.songTitle || '';
    const songArtist = panel.dataset.songArtist || '';
    const card = panel.closest('.scorecard-card') || document.getElementById(`entry-${panel.dataset.entryId}`);

    panel.dataset.videoId = m.video_id;
    panel.dataset.userUrl = m.user_url || '';
    panel.dataset.versionType = m.version_type || 'original';
    panel.dataset.versionNotes = m.version_notes || '';
    panel.dataset.embedStatus = m.embed_status || 'allowed';

    // Update UI indicator in toolbar
    const indicator = panel.querySelector('.audio-match-indicator');
    const vLabel = RECORDING_VERSION_LABELS[m.version_type] || '💿 Recording';
    if (indicator) {
        indicator.innerHTML = `
            <span class="media-badge media-badge-confirmed" title="${escapeHtml(m.version_notes ? 'Notes: ' + m.version_notes : vLabel)}">
                ${escapeHtml(vLabel)}
            </span>
            <button type="button" class="btn-xs btn-primary-subtle btn-toggle-player active" title="Play or hide embedded player">
                <span class="btn-icon">▶</span> <span class="player-toggle-label">Hide Player</span>
            </button>
            <button type="button" class="btn-xs btn-secondary btn-edit-media" title="Change recording version or video ID">
                <span class="btn-icon">🔁</span> Change Recording
            </button>
        `;
    }

    // Update direct external links in toolbar (no search redirects)
    const extToolbar = panel.querySelector('.media-toolbar-left');
    if (extToolbar) {
        extToolbar.querySelectorAll('.link-external').forEach(el => el.remove());
        const ytLink = document.createElement('a');
        ytLink.href = `https://www.youtube.com/watch?v=${encodeURIComponent(m.video_id)}`;
        ytLink.target = '_blank';
        ytLink.rel = 'noopener noreferrer';
        ytLink.className = 'link-external';
        ytLink.title = 'Direct link to confirmed recording on YouTube';
        ytLink.textContent = 'YouTube ↗';
        extToolbar.appendChild(ytLink);

        const ytmLink = document.createElement('a');
        ytmLink.href = `https://music.youtube.com/watch?v=${encodeURIComponent(m.video_id)}`;
        ytmLink.target = '_blank';
        ytmLink.rel = 'noopener noreferrer';
        ytmLink.className = 'link-external';
        ytmLink.title = 'Direct link to confirmed recording on YouTube Music';
        ytmLink.textContent = 'YT Music ↗';
        extToolbar.appendChild(ytmLink);
    }

    // Update Player Container with strict origin and enablejsapi=1
    const playerContainer = panel.querySelector('.player-container');
    if (playerContainer) {
        const appOrigin = window.location.origin || (window.location.protocol + '//' + window.location.host);
        const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(m.video_id)}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(appOrigin)}`;
        playerContainer.innerHTML = `
            <div class="player-wrapper">
                <iframe 
                    class="yt-embed-frame" 
                    id="yt-player-${songId}" 
                    data-video-id="${escapeHtml(m.video_id)}"
                    data-src="${embedSrc}" 
                    src="${embedSrc}" 
                    referrerpolicy="strict-origin-when-cross-origin"
                    loading="lazy" 
                    title="AFM#2 Audio Player: ${escapeHtml(songTitle)}" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" 
                    allowfullscreen
                ></iframe>
                <div class="player-footer">
                    <div class="player-footer-left">
                        <a href="https://www.youtube.com/watch?v=${encodeURIComponent(m.video_id)}" target="_blank" rel="noopener noreferrer" class="link-external" title="Direct link to confirmed recording on YouTube">
                            YouTube ↗
                        </a>
                        <a href="https://music.youtube.com/watch?v=${encodeURIComponent(m.video_id)}" target="_blank" rel="noopener noreferrer" class="link-external" title="Direct link to confirmed recording on YouTube Music">
                            YT Music ↗
                        </a>
                    </div>
                    <div class="player-footer-right">
                        <button type="button" class="btn-xs btn-secondary btn-edit-media" title="Change recording version or select different link">
                            <span class="btn-icon">🔁</span> Change Recording
                        </button>
                        <button type="button" class="btn-xs btn-danger-subtle btn-mark-embed-blocked" title="Mark if YouTube player displays an embedding error">
                            Embedding Blocked?
                        </button>
                    </div>
                </div>
            </div>
        `;
        playerContainer.style.display = 'block';
    }

    // Close matcher box & unconfirmed box
    const matcherBox = panel.querySelector('.media-matcher-box');
    if (matcherBox) {
        matcherBox.style.display = 'none';
        const prevBox = matcherBox.querySelector('.candidate-preview-container');
        if (prevBox) prevBox.innerHTML = '';
        const curRef = matcherBox.querySelector('.matcher-current-ref');
        if (curRef) {
            curRef.innerHTML = `Currently: <strong>${escapeHtml(m.video_id)}</strong> (${escapeHtml(vLabel)})`;
        }
        const inp = matcherBox.querySelector('.input-video-url');
        if (inp) inp.value = m.user_url || m.video_id;
    }
    const unconfBox = panel.querySelector('.player-unconfirmed-box');
    if (unconfBox) {
        unconfBox.style.display = 'none';
    }

    // Update artwork thumbnail if present on the card
    if (card) {
        const artImg = card.querySelector('.tactile-artwork-img');
        if (artImg && (!artImg.src || artImg.src.includes('artwork-fallback.svg'))) {
            artImg.src = `https://img.youtube.com/vi/${encodeURIComponent(m.video_id)}/hqdefault.jpg`;
        }
    }

    // Ensure drawer is open
    const drawer = panel.querySelector('.audition-drawer');
    if (drawer) {
        drawer.style.display = 'grid';
    }

    // Re-initialize YouTube Player API instance with forceReinit = true
    if (typeof attachYouTubePlayerToPanel === 'function') {
        attachYouTubePlayerToPanel(panel, songId, true);
    }

    // Automatically refresh lyrics for confirmed recording
    if (typeof loadLyricsForCard === 'function') {
        loadLyricsForCard(panel, songId, songTitle, songArtist, true);
    }
}

function updateAuditionRoundStatsUI(counts) {
    if (!counts) return;
    const fmt = (n) => Number(n || 0).toLocaleString();
    const elComp = document.getElementById('statRoundComplete');
    const elIncomp = document.getElementById('statRoundIncomplete');
    const elUnscored = document.getElementById('statRoundUnscored');
    if (elComp && counts.completed !== undefined) elComp.textContent = fmt(counts.completed);
    if (elIncomp && counts.incomplete !== undefined) elIncomp.textContent = fmt(counts.incomplete);
    if (elUnscored && counts.unscored !== undefined) elUnscored.textContent = fmt(counts.unscored);

    document.querySelectorAll('.filter-pills .filter-pill').forEach(pill => {
        const href = pill.getAttribute('href') || '';
        if (href.includes('filter=all') && counts.total !== undefined) {
            pill.textContent = `All (${fmt(counts.total)})`;
        } else if (href.includes('filter=incomplete') && counts.incomplete !== undefined) {
            pill.textContent = `Incomplete (${fmt(counts.incomplete)})`;
        } else if (href.includes('filter=unscored') && counts.unscored !== undefined) {
            pill.textContent = `Unscored (${fmt(counts.unscored)})`;
        } else if (href.includes('filter=completed') && counts.completed !== undefined) {
            pill.textContent = `Completed (${fmt(counts.completed)})`;
        }
    });
}

async function saveScorecard(card) {
    if (!card || card.getAttribute('data-finalized') === '1' || card.classList.contains('is-finalized') || card.classList.contains('is-frozen')) {
        return;
    }

    const entryId = card.getAttribute('data-entry-id');
    const songId = card.getAttribute('data-song-id');
    const roundId = card.getAttribute('data-round-id') || 1;
    const saveBtn = card.querySelector('.btn-save-scorecard');
    const feedback = card.querySelector('.save-feedback');

    if (!entryId) return;

    // Check if user entered or modified a video recording link in the card's media panel
    const panel = card.querySelector('.scorecard-media-panel');
    let videoVal = '';
    let versionTypeVal = 'original';
    let versionNotesVal = '';

    if (panel) {
        const activeInput = panel.querySelector('.player-unconfirmed-box .input-video-url, .media-matcher-box .input-video-url');
        if (activeInput && activeInput.value.trim()) {
            videoVal = (activeInput.dataset.resolvedVideoId) ? activeInput.dataset.resolvedVideoId : activeInput.value.trim();
            const activeSelect = panel.querySelector('.select-version-type');
            if (activeSelect) versionTypeVal = activeSelect.value;
            const activeNotes = panel.querySelector('.input-version-notes');
            if (activeNotes) versionNotesVal = activeNotes.value.trim();
        }
    }

    const payload = {
        entry_id: parseInt(entryId, 10),
        song_id: songId ? parseInt(songId, 10) : undefined,
        round_id: parseInt(roundId, 10),
        melody: card.querySelector('input.criterion-input[data-criterion="melody"]')?.value?.trim() ?? '',
        lyrics: card.querySelector('input.criterion-input[data-criterion="lyrics"]')?.value?.trim() ?? '',
        vocals: card.querySelector('input.criterion-input[data-criterion="vocals"]')?.value?.trim() ?? '',
        emotion: card.querySelector('input.criterion-input[data-criterion="emotion"]')?.value?.trim() ?? '',
        replayability: card.querySelector('input.criterion-input[data-criterion="replayability"]')?.value?.trim() ?? '',
        video_id_or_url: videoVal,
        user_url: videoVal,
        version_type: versionTypeVal,
        version_notes: versionNotesVal
    };

    if (saveBtn) saveBtn.disabled = true;
    if (feedback) feedback.textContent = 'Saving...';

    try {
        const res = await fetch('api.php?action=save_rating', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': getCsrfToken()
            },
            body: JSON.stringify(payload)
        });

        let data = null;
        try {
            data = await res.json();
        } catch (parseErr) {
            data = null;
        }
        if (saveBtn) saveBtn.disabled = false;

        if (!res.ok || !data || !data.success || !data.rating) {
            if (feedback) feedback.textContent = 'Save failed.';
            const errMsg = (data && data.error) ? data.error : `Failed to save scorecard (HTTP ${res.status}).`;
            showToast(errMsg, 'danger');
            return;
        }

        // If recording was saved/confirmed as part of scorecard, apply immediately to media panel
        if (data.media && panel) {
            applyConfirmedMediaToPanel(panel, data.media);
        }

        // Update card total, status labels, and meter from server-verified rating
        const r = data.rating;
        const partialSum = ['melody', 'lyrics', 'vocals', 'emotion', 'replayability']
            .reduce((acc, k) => acc + (r[k] !== null && r[k] !== undefined && r[k] !== '' ? parseInt(r[k], 10) : 0), 0);
        const hasAnyScore = ['melody', 'lyrics', 'vocals', 'emotion', 'replayability']
            .some(k => r[k] !== null && r[k] !== undefined && r[k] !== '');

        const totalBadge = card.querySelector('.total-score-badge');
        const totalLabel = card.querySelector('.total-score-label');
        const meterFill  = card.querySelector('.total-score-fill');
        const aggBox     = card.querySelector('.criterion-aggregate-box');
        const aggVal     = card.querySelector('.aggregate-score-val');
        const aggStatus  = card.querySelector('.aggregate-score-status');

        if (data.is_complete && data.total !== null) {
            if (totalBadge) {
                totalBadge.textContent = `${data.total} / 50`;
                totalBadge.classList.add('complete');
            }
            if (totalLabel) totalLabel.textContent = 'Complete';
            if (meterFill) meterFill.style.width = `${Math.min(100, Math.round((data.total / 50) * 100))}%`;
            if (aggBox) {
                aggBox.classList.add('complete');
                aggBox.classList.remove('incomplete');
            }
            if (aggVal) aggVal.textContent = `${data.total} / 50`;
            if (aggStatus) {
                aggStatus.className = 'aggregate-score-status text-xs text-success font-bold';
                aggStatus.textContent = '✓ Complete';
            }
            card.classList.add('complete');
            card.classList.remove('incomplete');
        } else if (hasAnyScore) {
            if (totalBadge) {
                totalBadge.textContent = `${partialSum}* / 50`;
                totalBadge.classList.remove('complete');
            }
            if (totalLabel) totalLabel.textContent = 'Incomplete';
            if (meterFill) meterFill.style.width = `${Math.min(100, Math.round((partialSum / 50) * 100))}%`;
            if (aggBox) {
                aggBox.classList.add('incomplete');
                aggBox.classList.remove('complete');
            }
            if (aggVal) aggVal.textContent = `${partialSum}* / 50`;
            if (aggStatus) {
                aggStatus.className = 'aggregate-score-status text-xs text-gold';
                aggStatus.textContent = '⏳ Incomplete';
            }
            card.classList.add('incomplete');
            card.classList.remove('complete');
        }

        if (data.counts) {
            updateAuditionRoundStatsUI(data.counts);
        }

        if (feedback) {
            feedback.textContent = data.is_complete ? '✓ Saved (Complete)' : '✓ Saved (Incomplete)';
            feedback.style.color = data.is_complete ? 'var(--success)' : 'var(--gold)';
        }

        // Reveal the Reset Score button once active scores exist
        const resetBtn = card.querySelector('.btn-reset-scorecard');
        if (resetBtn) {
            resetBtn.style.display = '';
        }

        showToast(data.message, data.is_complete ? 'success' : 'info');

    } catch (err) {
        if (saveBtn) saveBtn.disabled = false;
        if (feedback) feedback.textContent = 'Save error.';
        console.error('AFM2 Save Scorecard Error:', err);
        showToast('Network error while saving scorecard.', 'danger');
    }
}

/**
 * Reset / Unscore scorecard rating
 */
async function resetScorecard(card) {
    if (!card || card.getAttribute('data-finalized') === '1' || card.classList.contains('is-finalized') || card.classList.contains('is-frozen')) {
        return;
    }

    const entryId = card.getAttribute('data-entry-id');
    const songId = card.getAttribute('data-song-id');
    const roundId = card.getAttribute('data-round-id') || 1;
    const songTitle = card.getAttribute('data-song-title') || 'this song';
    const resetBtn = card.querySelector('.btn-reset-scorecard');
    const feedback = card.querySelector('.save-feedback');

    if (!entryId) return;

    if (!confirm(`Are you sure you want to reset your score for "${songTitle}"?\n\nThis will remove your active audition score and return the scorecard to an unscored state.`)) {
        return;
    }

    if (resetBtn) resetBtn.disabled = true;
    if (feedback) feedback.textContent = 'Resetting score...';

    try {
        const res = await fetch('api.php?action=reset_score', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': getCsrfToken()
            },
            body: JSON.stringify({
                entry_id: parseInt(entryId, 10),
                round_id: parseInt(roundId, 10)
            })
        });

        let data = null;
        try {
            data = await res.json();
        } catch (parseErr) {
            data = null;
        }
        if (resetBtn) resetBtn.disabled = false;

        if (!res.ok || !data || !data.success) {
            if (feedback) feedback.textContent = 'Reset failed.';
            const errMsg = (data && data.error) ? data.error : `Failed to reset score (HTTP ${res.status}).`;
            showToast(errMsg, 'danger');
            return;
        }

        // Clear 5 inputs and reset range sliders
        const inputs = card.querySelectorAll('.criterion-input');
        const ranges = card.querySelectorAll('.criterion-range');
        inputs.forEach(inp => { inp.value = ''; });
        ranges.forEach(rng => { rng.value = 5; });

        // Reset badge, label, aggregate box, and meter
        const totalBadge = card.querySelector('.total-score-badge');
        const totalLabel = card.querySelector('.total-score-label');
        const meterFill  = card.querySelector('.total-score-fill');
        const aggBox     = card.querySelector('.criterion-aggregate-box');
        const aggVal     = card.querySelector('.aggregate-score-val');
        const aggStatus  = card.querySelector('.aggregate-score-status');

        if (totalBadge) {
            totalBadge.textContent = '— / 50';
            totalBadge.classList.remove('complete');
        }
        if (totalLabel) {
            totalLabel.textContent = 'Unscored';
        }
        if (meterFill) {
            meterFill.style.width = '0%';
        }
        if (aggBox) {
            aggBox.classList.remove('complete', 'incomplete');
        }
        if (aggVal) {
            aggVal.textContent = '— / 50';
        }
        if (aggStatus) {
            aggStatus.className = 'aggregate-score-status text-xs text-muted';
            aggStatus.textContent = '○ Unscored';
        }

        card.classList.remove('complete');
        card.classList.remove('incomplete');

        if (data.counts) {
            updateAuditionRoundStatsUI(data.counts);
        }

        if (feedback) {
            feedback.textContent = 'Fill all 5 fields for total score';
            feedback.style.color = '';
        }

        // Hide reset button
        if (resetBtn) {
            resetBtn.style.display = 'none';
        }

        showToast(`Scorecard for "${songTitle}" reset to unscored.`, 'info');

    } catch (err) {
        if (resetBtn) resetBtn.disabled = false;
        console.error('AFM2 Reset Score Error:', err);
        showToast('Network error while resetting score.', 'danger');
    }
}

/**
 * Remove song from shortlist directly from scorecard in auditions
 */
async function removeShortlistFromCard(card) {
    const songId = card.getAttribute('data-song-id');
    const songTitle = card.getAttribute('data-song-title') || 'this song';
    const removeBtn = card.querySelector('.btn-remove-shortlist');

    if (!songId) return;

    if (!confirm(`Remove "${songTitle}" from your audition shortlist?\n\nThe song will remain safely in your personal catalogue.`)) {
        return;
    }

    if (removeBtn) removeBtn.disabled = true;

    try {
        const res = await fetch('api.php?action=update_discovery', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': getCsrfToken()
            },
            body: JSON.stringify({
                song_id: parseInt(songId, 10),
                status: 'unreviewed'
            })
        });

        const data = await res.json();
        if (removeBtn) removeBtn.disabled = false;

        if (!data.success) {
            showToast(data.error || 'Failed to remove from shortlist.', 'danger');
            return;
        }

        showToast(`"${songTitle}" removed from shortlist.`, 'success');

        // Smoothly animate removal of scorecard wrapper
        const wrapper = card.closest('.scorecard-wrapper') || card;
        wrapper.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        wrapper.style.opacity = '0';
        wrapper.style.transform = 'scale(0.95)';
        setTimeout(() => {
            wrapper.remove();
            const container = document.getElementById('scorecardsContainer');
            if (container && container.querySelectorAll('.scorecard-wrapper').length === 0) {
                location.reload();
            }
        }, 300);

    } catch (err) {
        if (removeBtn) removeBtn.disabled = false;
        console.error('AFM2 Remove Shortlist Error:', err);
        showToast('Network error while removing from shortlist.', 'danger');
    }
}

/**
 * Generic Modal Dialogs (Confirmation for Tournament Advancement & Dynamic Modals)
 */
function initModals() {
    // Delegated click handling for modal close triggers (supports static & dynamically rendered elements)
    document.addEventListener('click', (e) => {
        const closer = e.target.closest('[data-modal-close]');
        if (closer) {
            e.preventDefault();
            const modal = closer.closest('.modal-overlay');
            if (modal) {
                modal.classList.remove('active');
                modal.setAttribute('aria-hidden', 'true');
                if (!document.querySelector('.modal-overlay.active')) {
                    document.body.classList.remove('modal-open');
                }
                modal.dispatchEvent(new CustomEvent('modal:close', { bubbles: true, detail: { closer } }));
            }
            return;
        }

        const opener = e.target.closest('[data-modal-open]');
        if (opener) {
            e.preventDefault();
            const targetId = opener.getAttribute('data-modal-open');
            const modal = document.getElementById(targetId);
            if (modal) {
                modal.classList.add('active');
                modal.setAttribute('aria-hidden', 'false');
                document.body.classList.add('modal-open');
                modal.dispatchEvent(new CustomEvent('modal:open', { bubbles: true, detail: { opener } }));
            }
            return;
        }

        // Close when clicking directly on the backdrop overlay
        if (e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
            e.target.classList.remove('active');
            e.target.setAttribute('aria-hidden', 'true');
            if (!document.querySelector('.modal-overlay.active')) {
                document.body.classList.remove('modal-open');
            }
            e.target.dispatchEvent(new CustomEvent('modal:close', { bubbles: true, detail: { backdrop: true } }));
        }
    });

    // Close active modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal) {
                activeModal.classList.remove('active');
                activeModal.setAttribute('aria-hidden', 'true');
                if (!document.querySelector('.modal-overlay.active')) {
                    document.body.classList.remove('modal-open');
                }
                activeModal.dispatchEvent(new CustomEvent('modal:close', { bubbles: true, detail: { key: 'Escape' } }));
            }
        }
    });
}


/**
 * Tournament Stage Advancement Modal & Execution (Multi-step Manual Qualification & Reordering)
 */
function initTournamentAdvancement() {
    const advBtn = document.getElementById('btnPreviewAdvancement');
    const modal = document.getElementById('advancementModal');
    const modalBody = document.getElementById('advancementModalBody');
    const modalFooter = document.getElementById('advancementModalFooter');
    const modalTitle = document.getElementById('modalTitle');

    if (!advBtn || !modal || !modalBody || !modalFooter) return;

    let state = {
        fromRound: null,
        nextRound: null,
        rules: null,
        candidates: [],
        selectedIds: new Set(),
        orderedQualifiers: [],
        currentStep: 1,
        activeFilter: 'all',
        searchQuery: '',
        sortBy: 'rank',
        draggedIdx: null
    };

    advBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        const fromRoundId = advBtn.getAttribute('data-from-round-id');
        if (!fromRoundId) return;

        advBtn.disabled = true;
        modalBody.innerHTML = '<div class="text-center p-4">Loading qualification candidates & tournament rules...</div>';
        modalFooter.innerHTML = '<button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>';
        modal.classList.add('active');

        try {
            const res = await fetch(`api.php?action=get_qualification_data&from_round_id=${fromRoundId}`);
            const data = await res.json();
            advBtn.disabled = false;

            if (!data.success || !data.data) {
                modalBody.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error || 'Failed to load qualification candidates.')}</div>`;
                return;
            }

            const qData = data.data;
            state.fromRound = qData.from_round;
            state.nextRound = qData.next_round;
            state.rules = qData.rules;
            state.candidates = qData.candidates || [];
            state.currentStep = 1;
            state.activeFilter = 'all';
            state.searchQuery = '';
            state.sortBy = 'rank';
            state.selectedIds = new Set();

            const defaultTarget = qData.target_count || 1;
            const completedCandidates = state.candidates.filter(c => c.is_eval_complete);
            completedCandidates.slice(0, defaultTarget).forEach(c => {
                state.selectedIds.add(c.entry_id);
            });

            state.orderedQualifiers = completedCandidates.slice(0, defaultTarget);

            renderAdvancementModal();

        } catch (err) {
            advBtn.disabled = false;
            console.error('Qualification Data Fetch Error:', err);
            modalBody.innerHTML = '<div class="alert alert-danger">Network error loading tournament qualification candidates.</div>';
        }
    });

    function closeWizard() {
        modal.classList.remove('active');
        // Cleanly reset wizard state so no uncommitted selections or steps persist
        state.currentStep = 1;
        state.selectedIds.clear();
        state.orderedQualifiers = [];
        state.searchQuery = '';
        state.activeFilter = 'all';
        state.sortBy = 'rank';
        advBtn.disabled = false;
    }

    modal.addEventListener('modal:close', () => {
        closeWizard();
    });

    function renderAdvancementModal() {
        if (state.currentStep === 1) {
            renderSelectionStep();
        } else if (state.currentStep === 2) {
            renderPreviewAndOrderStep();
        } else if (state.currentStep === 3) {
            renderChecklistStep();
        }
    }

    function renderSelectionStep() {
        if (!modalTitle || !modalBody || !modalFooter) return;
        modalTitle.textContent = `Manual Qualification — ${state.fromRound.round_name} → ${state.nextRound.round_name}`;

        const targetCount = state.rules ? state.rules.target_count : (state.nextRound.target_count || 1);
        const minEligible = state.rules ? state.rules.min_eligible_participants : (targetCount + 1);
        const totalEligible = state.candidates.length;
        const completedCount = state.candidates.filter(c => c.is_eval_complete).length;
        const incompleteCount = totalEligible - completedCount;
        const selectedCount = state.selectedIds.size;
        const remainingNeeded = targetCount - selectedCount;

        const isExactMatch = (selectedCount === targetCount);
        const isMinMet = (totalEligible >= minEligible);
        const areEvalsComplete = (incompleteCount === 0);
        const canProceed = isExactMatch && isMinMet && areEvalsComplete;

        let warningHtml = '';
        if (!isMinMet) {
            warningHtml += `
                <div class="adv-eligibility-warning alert alert-danger mb-3">
                    <span class="warning-icon">⚠️</span>
                    <div>
                        <strong>Eligibility Requirement Not Met:</strong> A minimum of <strong>${minEligible}</strong> eligible participants is required in ${escapeHtml(state.fromRound.round_name)} before selecting ${escapeHtml(state.nextRound.round_name)} (Target: ${targetCount}). Currently only <strong>${totalEligible}</strong> eligible participants exist.
                    </div>
                </div>
            `;
        }
        if (!areEvalsComplete) {
            warningHtml += `
                <div class="alert alert-warning mb-3" style="display: flex; align-items: flex-start; gap: 0.65rem;">
                    <span class="warning-icon" style="font-size: 1.25rem; line-height: 1;">⚠️</span>
                    <div>
                        <strong>Evaluations Incomplete:</strong> All eligible candidates must be fully scored across all 5 criteria before finalizing advancement. <strong>${incompleteCount}</strong> candidate(s) are incomplete or untouched.
                    </div>
                </div>
            `;
        }

        let displayed = state.candidates.slice();
        if (state.searchQuery.trim() !== '') {
            const q = state.searchQuery.toLowerCase();
            displayed = displayed.filter(c => 
                (c.title && c.title.toLowerCase().includes(q)) || 
                (c.artist && c.artist.toLowerCase().includes(q))
            );
        }

        if (state.activeFilter === 'selected') {
            displayed = displayed.filter(c => state.selectedIds.has(c.entry_id));
        } else if (state.activeFilter === 'unselected') {
            displayed = displayed.filter(c => !state.selectedIds.has(c.entry_id));
        } else if (state.activeFilter === 'completed') {
            displayed = displayed.filter(c => c.is_eval_complete);
        } else if (state.activeFilter === 'incomplete') {
            displayed = displayed.filter(c => !c.is_eval_complete);
        }

        displayed.sort((a, b) => {
            if (state.sortBy === 'rank') return a.calculated_rank - b.calculated_rank;
            if (state.sortBy === 'total_desc') return b.total - a.total;
            if (state.sortBy === 'emotion') return b.emotion - a.emotion;
            if (state.sortBy === 'replay') return b.replayability - a.replayability;
            if (state.sortBy === 'melody') return b.melody - a.melody;
            if (state.sortBy === 'vocals') return b.vocals - a.vocals;
            if (state.sortBy === 'lyrics') return b.lyrics - a.lyrics;
            if (state.sortBy === 'title') return a.title.localeCompare(b.title);
            return 0;
        });

        modalBody.innerHTML = `
            <div class="advancement-steps-bar">
                <div class="step-indicator-item active">
                    <span class="step-indicator-num">1</span>
                    <span>1. Manual Qualification</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item">
                    <span class="step-indicator-num">2</span>
                    <span>2. Preview & Manual Ordering</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item">
                    <span class="step-indicator-num">3</span>
                    <span>3. Review & Confirmation</span>
                </div>
            </div>

            <div class="advancement-target-banner">
                <div class="target-banner-title">
                    <span>🎯 ${escapeHtml(state.nextRound.round_name)} Target:</span>
                    <span>Select exactly <strong>${targetCount}</strong> participants to advance</span>
                </div>
                <div class="target-banner-counter ${isExactMatch ? 'exact-match' : 'mismatch'}">
                    <span>${selectedCount} / ${targetCount} Selected</span>
                    ${isExactMatch ? '✓ Ready' : (selectedCount > targetCount ? `(${selectedCount - targetCount} over limit)` : `(${remainingNeeded} remaining)`)}
                </div>
            </div>

            <div class="advancement-stats-strip">
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Total Eligible</span>
                    <span class="adv-stat-val text-accent">${totalEligible}</span>
                </div>
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Completed Scores</span>
                    <span class="adv-stat-val text-success">${completedCount}</span>
                </div>
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Incomplete</span>
                    <span class="adv-stat-val ${incompleteCount > 0 ? 'text-danger' : 'text-muted'}">${incompleteCount}</span>
                </div>
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Min Required</span>
                    <span class="adv-stat-val text-muted">${minEligible}</span>
                </div>
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Advancement Target</span>
                    <span class="adv-stat-val text-gold">${targetCount}</span>
                </div>
                <div class="adv-stat-box">
                    <span class="adv-stat-label">Selected Qualifiers</span>
                    <span class="adv-stat-val ${isExactMatch ? 'text-success' : 'text-accent'}">${selectedCount}</span>
                </div>
            </div>

            ${warningHtml}

            <div class="advancement-toolbar">
                <div class="adv-filter-tabs">
                    <button type="button" class="adv-filter-tab ${state.activeFilter === 'all' ? 'active' : ''}" data-filter="all">All (${totalEligible})</button>
                    <button type="button" class="adv-filter-tab ${state.activeFilter === 'selected' ? 'active' : ''}" data-filter="selected">Selected (${selectedCount})</button>
                    <button type="button" class="adv-filter-tab ${state.activeFilter === 'unselected' ? 'active' : ''}" data-filter="unselected">Unselected (${totalEligible - selectedCount})</button>
                    <button type="button" class="adv-filter-tab ${state.activeFilter === 'completed' ? 'active' : ''}" data-filter="completed">Completed (${completedCount})</button>
                    <button type="button" class="adv-filter-tab ${state.activeFilter === 'incomplete' ? 'active' : ''}" data-filter="incomplete">Incomplete (${incompleteCount})</button>
                </div>
                <div class="adv-tools-right">
                    <input type="text" id="advSearchInput" class="form-input adv-search-input" placeholder="Search songs..." value="${escapeHtml(state.searchQuery)}">
                    <select id="advSortSelect" class="form-select adv-sort-select">
                        <option value="rank" ${state.sortBy === 'rank' ? 'selected' : ''}>Sort: Advisory Rank</option>
                        <option value="total_desc" ${state.sortBy === 'total_desc' ? 'selected' : ''}>Sort: Total Score (/50)</option>
                        <option value="emotion" ${state.sortBy === 'emotion' ? 'selected' : ''}>Sort: Emotion</option>
                        <option value="replay" ${state.sortBy === 'replay' ? 'selected' : ''}>Sort: Replayability</option>
                        <option value="melody" ${state.sortBy === 'melody' ? 'selected' : ''}>Sort: Melody</option>
                        <option value="vocals" ${state.sortBy === 'vocals' ? 'selected' : ''}>Sort: Vocals</option>
                        <option value="lyrics" ${state.sortBy === 'lyrics' ? 'selected' : ''}>Sort: Lyrics</option>
                        <option value="title" ${state.sortBy === 'title' ? 'selected' : ''}>Sort: Song Title (A-Z)</option>
                    </select>
                    <button type="button" class="btn btn-secondary btn-sm" id="btnSelectTopSuggested" title="Select highest ranked completed songs up to target">
                        ⚡ Select Top ${targetCount} (Suggested)
                    </button>
                    <button type="button" class="btn btn-secondary btn-sm" id="btnClearSelections">
                        Deselect All
                    </button>
                </div>
            </div>

            <div class="candidates-table-wrap">
                <table class="candidates-table">
                    <thead>
                        <tr>
                            <th style="width: 45px; text-align: center;">Select</th>
                            <th style="width: 55px; text-align: center;">Rank</th>
                            <th class="col-title-artist">Song Title & Artist</th>
                            <th style="width: 65px; text-align: center;">Total</th>
                            <th style="width: 45px; text-align: center;">Emo</th>
                            <th style="width: 45px; text-align: center;">Rep</th>
                            <th style="width: 45px; text-align: center;">Mel</th>
                            <th style="width: 45px; text-align: center;">Voc</th>
                            <th style="width: 45px; text-align: center;">Lyr</th>
                            <th style="width: 100px; text-align: center;">Evaluation</th>
                            <th style="width: 90px; text-align: center;">Decision</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${displayed.length === 0 ? `
                            <tr><td colspan="11" class="text-center p-4 text-muted">No candidates matching current filter.</td></tr>
                        ` : displayed.map(c => {
                            const isSelected = state.selectedIds.has(c.entry_id);
                            return `
                                <tr class="candidate-row ${isSelected ? 'selected-advancing' : ''} ${!c.is_eval_complete ? 'incomplete-eval' : ''}">
                                    <td class="checkbox-wrap">
                                        <input 
                                            type="checkbox" 
                                            class="custom-adv-checkbox candidate-checkbox" 
                                            data-entry-id="${c.entry_id}"
                                            ${isSelected ? 'checked' : ''}
                                            ${!c.is_eval_complete ? 'disabled title="Cannot advance an incomplete evaluation"' : ''}
                                        >
                                    </td>
                                    <td class="text-center font-mono font-bold text-gold">
                                        #${c.calculated_rank}
                                    </td>
                                    <td class="col-title-artist">
                                        <div class="candidate-title">${escapeHtml(c.title)}</div>
                                        <div class="candidate-artist">${escapeHtml(c.artist)}</div>
                                    </td>
                                    <td class="text-center font-mono font-bold text-accent">
                                        ${c.is_eval_complete ? `${c.total}/50` : '<span class="text-muted">—</span>'}
                                    </td>
                                    <td class="text-center font-mono text-xs">${c.is_eval_complete ? c.emotion : '—'}</td>
                                    <td class="text-center font-mono text-xs">${c.is_eval_complete ? c.replayability : '—'}</td>
                                    <td class="text-center font-mono text-xs">${c.is_eval_complete ? c.melody : '—'}</td>
                                    <td class="text-center font-mono text-xs">${c.is_eval_complete ? c.vocals : '—'}</td>
                                    <td class="text-center font-mono text-xs">${c.is_eval_complete ? c.lyrics : '—'}</td>
                                    <td class="text-center">
                                        ${c.status === 'completed' ? '<span class="badge badge-success text-xs">✓ Complete</span>' : (c.status === 'incomplete' ? '<span class="badge badge-warning text-xs">⚠ Incomplete</span>' : '<span class="badge badge-neutral text-xs">○ Untouched</span>')}
                                    </td>
                                    <td class="text-center">
                                        ${isSelected ? '<span class="badge badge-accent text-xs">Advancing</span>' : '<span class="badge badge-neutral text-xs">Eliminated</span>'}
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            <p class="text-xs text-muted mt-2">
                Scores and rankings are advisory suggestions to aid your decision. You have full discretion to advance lower-scoring favourites or eliminate higher-scoring songs.
            </p>
        `;

        modalFooter.innerHTML = `
            <button type="button" class="btn btn-secondary" data-modal-close id="btnCancelAdvancementStep1">Cancel</button>
            <button type="button" class="btn btn-accent" id="btnGoToPreview" ${!canProceed ? 'disabled' : ''}>
                Next: Preview & Order Selection (${selectedCount}/${targetCount}) &rarr;
            </button>
        `;

        bindSelectionStepEvents();
    }

    function bindSelectionStepEvents() {
        const btnCancel1 = document.getElementById('btnCancelAdvancementStep1');
        if (btnCancel1) {
            btnCancel1.addEventListener('click', (e) => {
                e.preventDefault();
                closeWizard();
            });
        }

        modalBody.querySelectorAll('.adv-filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                state.activeFilter = tab.getAttribute('data-filter') || 'all';
                renderSelectionStep();
            });
        });

        const searchInput = document.getElementById('advSearchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value;
                renderSelectionStep();
                const newInput = document.getElementById('advSearchInput');
                if (newInput) {
                    newInput.focus();
                    newInput.setSelectionRange(newInput.value.length, newInput.value.length);
                }
            });
        }

        const sortSelect = document.getElementById('advSortSelect');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                state.sortBy = e.target.value;
                renderSelectionStep();
            });
        }

        modalBody.querySelectorAll('.candidate-checkbox').forEach(cb => {
            cb.addEventListener('change', () => {
                const entryId = parseInt(cb.getAttribute('data-entry-id'), 10);
                if (cb.checked) {
                    state.selectedIds.add(entryId);
                } else {
                    state.selectedIds.delete(entryId);
                }
                renderSelectionStep();
            });
        });

        const btnSelectTop = document.getElementById('btnSelectTopSuggested');
        if (btnSelectTop) {
            btnSelectTop.addEventListener('click', () => {
                const targetCount = state.rules ? state.rules.target_count : (state.nextRound.target_count || 1);
                state.selectedIds.clear();
                const completedCandidates = state.candidates.filter(c => c.is_eval_complete);
                completedCandidates.slice(0, targetCount).forEach(c => {
                    state.selectedIds.add(c.entry_id);
                });
                renderSelectionStep();
                showToast(`Selected top ${Math.min(targetCount, completedCandidates.length)} suggested candidates.`, 'info');
            });
        }

        const btnClear = document.getElementById('btnClearSelections');
        if (btnClear) {
            btnClear.addEventListener('click', () => {
                state.selectedIds.clear();
                renderSelectionStep();
            });
        }

        const btnNext = document.getElementById('btnGoToPreview');
        if (btnNext) {
            btnNext.addEventListener('click', () => {
                const selectedSet = state.selectedIds;
                const newOrdered = [];
                state.orderedQualifiers.forEach(q => {
                    if (selectedSet.has(q.entry_id)) {
                        newOrdered.push(q);
                    }
                });
                state.candidates.forEach(c => {
                    if (selectedSet.has(c.entry_id) && !newOrdered.some(x => x.entry_id === c.entry_id)) {
                        newOrdered.push(c);
                    }
                });
                state.orderedQualifiers = newOrdered;
                state.currentStep = 2;
                renderAdvancementModal();
            });
        }
    }

    function renderPreviewAndOrderStep() {
        if (!modalTitle || !modalBody || !modalFooter) return;
        modalTitle.textContent = `Selection Preview & Manual Ordering — ${state.nextRound.round_name}`;

        const targetCount = state.rules ? state.rules.target_count : (state.nextRound.target_count || 1);
        const selectedCount = state.orderedQualifiers.length;
        const isExactMatch = (selectedCount === targetCount);

        modalBody.innerHTML = `
            <div class="advancement-steps-bar">
                <div class="step-indicator-item completed">
                    <span class="step-indicator-num">✓</span>
                    <span>1. Qualification Selected</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item active">
                    <span class="step-indicator-num">2</span>
                    <span>2. Preview & Manual Ordering</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item">
                    <span class="step-indicator-num">3</span>
                    <span>3. Review & Confirmation</span>
                </div>
            </div>

            <div class="advancement-target-banner">
                <div class="target-banner-title">
                    <span>📋 Stage Seeding Order:</span>
                    <span>Arrange exact position rankings for <strong>${escapeHtml(state.nextRound.round_name)}</strong></span>
                </div>
                <div class="target-banner-counter ${isExactMatch ? 'exact-match' : 'mismatch'}">
                    <span>${selectedCount} / ${targetCount} Songs</span>
                    ${isExactMatch ? '✓ All Slots Filled' : `(${Math.abs(targetCount - selectedCount)} ${selectedCount < targetCount ? 'remaining slots' : 'slots over target'})`}
                </div>
            </div>

            <p class="text-sm text-secondary mb-3">
                Drag songs using the handle (<span class="drag-handle" style="font-size: 0.9rem;">⋮⋮</span>) or use the <strong>Move Up (▲)</strong> and <strong>Move Down (▼)</strong> buttons to set their explicit seeding order for the next stage.
                You can remove a song with <strong>✕</strong> and return to selection to pick a replacement.
            </p>

            <div class="reorderable-preview-container" id="reorderableListContainer">
                ${state.orderedQualifiers.length === 0 ? `
                    <div class="text-center p-4 text-muted">No songs selected. Return to step 1 to select candidates.</div>
                ` : state.orderedQualifiers.map((q, idx) => `
                    <div class="reorderable-item" draggable="true" data-index="${idx}" data-entry-id="${q.entry_id}">
                        <div class="drag-handle" title="Drag to reorder">⋮⋮</div>
                        <div class="pos-badge" title="Position in ${escapeHtml(state.nextRound.round_name)}">#${idx + 1}</div>
                        <div class="order-actions-col">
                            <button type="button" class="btn-move-order btn-move-up" data-index="${idx}" ${idx === 0 ? 'disabled' : ''} title="Move Up">▲</button>
                            <button type="button" class="btn-move-order btn-move-down" data-index="${idx}" ${idx === state.orderedQualifiers.length - 1 ? 'disabled' : ''} title="Move Down">▼</button>
                        </div>
                        <div style="flex: 1; min-width: 0;">
                            <div class="font-bold text-truncate">${escapeHtml(q.title)}</div>
                            <div class="text-xs text-muted text-truncate">${escapeHtml(q.artist)}</div>
                        </div>
                        <div class="text-right" style="margin-right: 0.75rem;">
                            <div class="text-xs font-mono font-bold text-accent">${q.total}/50 Total</div>
                            <div class="text-xs text-muted">Advisory #${q.calculated_rank}</div>
                        </div>
                        <button type="button" class="btn-remove-qualifier" data-entry-id="${q.entry_id}" title="Remove from advancement list">&times;</button>
                    </div>
                `).join('')}
            </div>

            <p class="text-xs text-muted mt-3">
                * Note: Your manual ordering is authoritative and will be preserved as the official starting sequence and seed in ${escapeHtml(state.nextRound.round_name)}.
            </p>
        `;

        modalFooter.innerHTML = `
            <div class="wizard-footer-nav" style="display: flex; gap: 0.5rem; align-items: center;">
                <button type="button" class="btn btn-secondary" id="btnBackToSelection">&larr; Back to Selection</button>
                <button type="button" class="btn btn-secondary" data-modal-close id="btnCancelAdvancementStep2">Cancel</button>
            </div>
            <button type="button" class="btn btn-accent" id="btnGoToChecklist" ${!isExactMatch ? 'disabled' : ''}>
                Next: Review Confirmation Checklist (${selectedCount}/${targetCount}) &rarr;
            </button>
        `;

        bindPreviewStepEvents();
    }

    function bindPreviewStepEvents() {
        const btnCancel2 = document.getElementById('btnCancelAdvancementStep2');
        if (btnCancel2) {
            btnCancel2.addEventListener('click', (e) => {
                e.preventDefault();
                closeWizard();
            });
        }

        const btnBack = document.getElementById('btnBackToSelection');
        if (btnBack) {
            btnBack.addEventListener('click', () => {
                state.currentStep = 1;
                renderAdvancementModal();
            });
        }

        const btnGoToChecklist = document.getElementById('btnGoToChecklist');
        if (btnGoToChecklist) {
            btnGoToChecklist.addEventListener('click', () => {
                state.currentStep = 3;
                state.checklistReviewTab = 'qualifiers';
                renderAdvancementModal();
            });
        }

        modalBody.querySelectorAll('.btn-move-up').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                if (idx > 0) {
                    const temp = state.orderedQualifiers[idx];
                    state.orderedQualifiers[idx] = state.orderedQualifiers[idx - 1];
                    state.orderedQualifiers[idx - 1] = temp;
                    renderPreviewAndOrderStep();
                }
            });
        });

        modalBody.querySelectorAll('.btn-move-down').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.getAttribute('data-index'), 10);
                if (idx < state.orderedQualifiers.length - 1) {
                    const temp = state.orderedQualifiers[idx];
                    state.orderedQualifiers[idx] = state.orderedQualifiers[idx + 1];
                    state.orderedQualifiers[idx + 1] = temp;
                    renderPreviewAndOrderStep();
                }
            });
        });

        modalBody.querySelectorAll('.btn-remove-qualifier').forEach(btn => {
            btn.addEventListener('click', () => {
                const entryId = parseInt(btn.getAttribute('data-entry-id'), 10);
                state.selectedIds.delete(entryId);
                state.orderedQualifiers = state.orderedQualifiers.filter(q => q.entry_id !== entryId);
                renderPreviewAndOrderStep();
            });
        });

        const listContainer = document.getElementById('reorderableListContainer');
        if (listContainer) {
            let dragSrcIdx = null;

            listContainer.querySelectorAll('.reorderable-item').forEach(item => {
                item.addEventListener('dragstart', (e) => {
                    dragSrcIdx = parseInt(item.getAttribute('data-index'), 10);
                    item.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                });

                item.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    item.classList.add('drag-over');
                });

                item.addEventListener('dragleave', () => {
                    item.classList.remove('drag-over');
                });

                item.addEventListener('drop', (e) => {
                    e.preventDefault();
                    item.classList.remove('drag-over');
                    const dropTargetIdx = parseInt(item.getAttribute('data-index'), 10);
                    if (dragSrcIdx !== null && dragSrcIdx !== dropTargetIdx) {
                        const dragged = state.orderedQualifiers.splice(dragSrcIdx, 1)[0];
                        state.orderedQualifiers.splice(dropTargetIdx, 0, dragged);
                        renderPreviewAndOrderStep();
                    }
                });

                item.addEventListener('dragend', () => {
                    item.classList.remove('dragging');
                    listContainer.querySelectorAll('.reorderable-item').forEach(it => it.classList.remove('drag-over'));
                });
            });
        }
    }

    function renderChecklistStep() {
        if (!modalTitle || !modalBody || !modalFooter) return;
        modalTitle.textContent = `Pre-Finalization Checklist & Review — ${state.fromRound.round_name}`;

        const targetCount = state.rules ? state.rules.target_count : (state.nextRound.target_count || 1);
        const minEligible = state.rules ? state.rules.min_eligible_participants : (targetCount + 1);
        const totalEligible = state.candidates.length;
        const completedCount = state.candidates.filter(c => c.is_eval_complete).length;
        const selectedCount = state.orderedQualifiers.length;

        const selectedSet = new Set(state.orderedQualifiers.map(q => q.entry_id));
        const eliminatedCandidates = state.candidates.filter(c => !selectedSet.has(c.entry_id));

        const activeReviewTab = state.checklistReviewTab || 'qualifiers';

        modalBody.innerHTML = `
            <div class="advancement-steps-bar">
                <div class="step-indicator-item completed">
                    <span class="step-indicator-num">✓</span>
                    <span>1. Qualification Selected</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item completed">
                    <span class="step-indicator-num">✓</span>
                    <span>2. Order & Seeding</span>
                </div>
                <div class="step-indicator-sep"></div>
                <div class="step-indicator-item active">
                    <span class="step-indicator-num">3</span>
                    <span>3. Review & Confirmation</span>
                </div>
            </div>

            <!-- Mandatory Confirmation Checklist -->
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.1); border-radius: 8px; padding: 1rem 1.25rem; margin-bottom: 1.25rem;">
                <h4 style="margin: 0 0 0.75rem 0; font-size: 0.92rem; font-weight: 700; color: var(--text-primary, #fff); display: flex; align-items: center; gap: 0.5rem;">
                    <span>✓ Final Confirmation Checklist</span>
                </h4>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 0.75rem; font-size: 0.82rem;">
                    <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 6px; padding: 0.6rem 0.85rem;">
                        <span style="color: #10b981; font-weight: 700;">✓ Participant Count:</span>
                        <div style="color: var(--text-secondary, #a1a1aa); margin-top: 0.15rem;">
                            ${totalEligible} participants (min required: ${minEligible})
                        </div>
                    </div>
                    <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 6px; padding: 0.6rem 0.85rem;">
                        <span style="color: #10b981; font-weight: 700;">✓ Evaluation Completion:</span>
                        <div style="color: var(--text-secondary, #a1a1aa); margin-top: 0.15rem;">
                            100% complete (${completedCount}/${totalEligible} candidates evaluated)
                        </div>
                    </div>
                    <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 6px; padding: 0.6rem 0.85rem;">
                        <span style="color: #10b981; font-weight: 700;">✓ Advancement Target:</span>
                        <div style="color: var(--text-secondary, #a1a1aa); margin-top: 0.15rem;">
                            Exact match (${selectedCount} of ${targetCount} selected to advance)
                        </div>
                    </div>
                    <div style="background: rgba(16, 185, 129, 0.08); border: 1px solid rgba(16, 185, 129, 0.25); border-radius: 6px; padding: 0.6rem 0.85rem;">
                        <span style="color: #10b981; font-weight: 700;">✓ Seeding Sequence:</span>
                        <div style="color: var(--text-secondary, #a1a1aa); margin-top: 0.15rem;">
                            Custom manual order arranged (#1 to #${selectedCount})
                        </div>
                    </div>
                </div>
            </div>

            <!-- Immutability Notice -->
            <div class="alert alert-warning mb-3" style="font-size: 0.82rem; line-height: 1.45;">
                <strong>🔒 STAGE FINALIZATION &amp; IMMUTABILITY:</strong>
                <p style="margin: 0.25rem 0 0 0;">
                    Once confirmed, <strong>${escapeHtml(state.fromRound.round_name)}</strong> will be permanently finalized and locked into tournament history.
                    Scorecards, participant selections, and advancement order become immutable historical records. Routine reopening, undoing, score resets, and song deletions are strictly prohibited.
                    Subsequent stage <strong>${escapeHtml(state.nextRound.round_name)}</strong> will contain exactly these ${selectedCount} confirmed participants.
                </p>
            </div>

            <!-- Review Tabs: Qualifiers vs Eliminated -->
            <div class="advancement-toolbar" style="margin-bottom: 0.75rem;">
                <div class="adv-filter-tabs">
                    <button type="button" class="adv-filter-tab ${activeReviewTab === 'qualifiers' ? 'active' : ''}" id="tabReviewQualifiers">
                        Advancing Qualifiers (${selectedCount})
                    </button>
                    <button type="button" class="adv-filter-tab ${activeReviewTab === 'eliminated' ? 'active' : ''}" id="tabReviewEliminated">
                        Eliminated Participants (${eliminatedCandidates.length})
                    </button>
                </div>
            </div>

            <!-- Table of Qualifiers or Eliminated -->
            <div class="candidates-table-wrap" style="max-height: 240px; overflow-y: auto;">
                ${activeReviewTab === 'qualifiers' ? `
                    <table class="candidates-table">
                        <thead>
                            <tr>
                                <th style="width: 50px; text-align: center;">Seed</th>
                                <th class="col-title-artist">Song Title &amp; Artist</th>
                                <th style="width: 60px; text-align: center;">Adv Rank</th>
                                <th style="width: 70px; text-align: center;">Total</th>
                                <th style="width: 45px; text-align: center;">Emo</th>
                                <th style="width: 45px; text-align: center;">Rep</th>
                                <th style="width: 45px; text-align: center;">Mel</th>
                                <th style="width: 45px; text-align: center;">Voc</th>
                                <th style="width: 45px; text-align: center;">Lyr</th>
                                <th style="width: 100px; text-align: center;">Decision</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${state.orderedQualifiers.map((q, idx) => `
                                <tr class="candidate-row selected-advancing">
                                    <td class="text-center font-mono font-bold text-accent">#${idx + 1}</td>
                                    <td class="col-title-artist">
                                        <div class="candidate-title">${escapeHtml(q.title)}</div>
                                        <div class="candidate-artist">${escapeHtml(q.artist)}</div>
                                    </td>
                                    <td class="text-center font-mono text-xs text-gold">#${q.calculated_rank}</td>
                                    <td class="text-center font-mono font-bold text-accent">${q.total}/50</td>
                                    <td class="text-center font-mono text-xs">${q.emotion}</td>
                                    <td class="text-center font-mono text-xs">${q.replayability}</td>
                                    <td class="text-center font-mono text-xs">${q.melody}</td>
                                    <td class="text-center font-mono text-xs">${q.vocals}</td>
                                    <td class="text-center font-mono text-xs">${q.lyrics}</td>
                                    <td class="text-center"><span class="badge badge-accent text-xs">Advancing</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                ` : `
                    <table class="candidates-table">
                        <thead>
                            <tr>
                                <th style="width: 60px; text-align: center;">Adv Rank</th>
                                <th class="col-title-artist">Song Title &amp; Artist</th>
                                <th style="width: 70px; text-align: center;">Total</th>
                                <th style="width: 45px; text-align: center;">Emo</th>
                                <th style="width: 45px; text-align: center;">Rep</th>
                                <th style="width: 45px; text-align: center;">Mel</th>
                                <th style="width: 45px; text-align: center;">Voc</th>
                                <th style="width: 45px; text-align: center;">Lyr</th>
                                <th style="width: 120px; text-align: center;">Historical Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${eliminatedCandidates.length === 0 ? `
                                <tr><td colspan="9" class="text-center p-3 text-muted">No candidates were eliminated.</td></tr>
                            ` : eliminatedCandidates.map(c => `
                                <tr class="candidate-row">
                                    <td class="text-center font-mono text-xs text-gold">#${c.calculated_rank}</td>
                                    <td class="col-title-artist">
                                        <div class="candidate-title">${escapeHtml(c.title)}</div>
                                        <div class="candidate-artist">${escapeHtml(c.artist)}</div>
                                    </td>
                                    <td class="text-center font-mono font-bold text-muted">${c.total}/50</td>
                                    <td class="text-center font-mono text-xs">${c.emotion}</td>
                                    <td class="text-center font-mono text-xs">${c.replayability}</td>
                                    <td class="text-center font-mono text-xs">${c.melody}</td>
                                    <td class="text-center font-mono text-xs">${c.vocals}</td>
                                    <td class="text-center font-mono text-xs">${c.lyrics}</td>
                                    <td class="text-center"><span class="badge badge-neutral text-xs">Eliminated (Archived)</span></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `}
            </div>
        `;

        modalFooter.innerHTML = `
            <div class="wizard-footer-nav" style="display: flex; gap: 0.5rem; align-items: center;">
                <button type="button" class="btn btn-secondary" id="btnBackToOrdering">&larr; Back to Order &amp; Seeding</button>
                <button type="button" class="btn btn-secondary" data-modal-close id="btnCancelAdvancementStep3">Cancel</button>
            </div>
            <button type="button" class="btn btn-accent" id="btnConfirmFinalAdvancement">
                🔒 Confirm &amp; Permanently Finalize Stage
            </button>
        `;

        bindChecklistStepEvents();
    }

    function bindChecklistStepEvents() {
        const btnCancel3 = document.getElementById('btnCancelAdvancementStep3');
        if (btnCancel3) {
            btnCancel3.addEventListener('click', (e) => {
                e.preventDefault();
                closeWizard();
            });
        }

        const btnBack = document.getElementById('btnBackToOrdering');
        if (btnBack) {
            btnBack.addEventListener('click', () => {
                state.currentStep = 2;
                renderAdvancementModal();
            });
        }

        const tabQualifiers = document.getElementById('tabReviewQualifiers');
        if (tabQualifiers) {
            tabQualifiers.addEventListener('click', () => {
                state.checklistReviewTab = 'qualifiers';
                renderChecklistStep();
            });
        }

        const tabEliminated = document.getElementById('tabReviewEliminated');
        if (tabEliminated) {
            tabEliminated.addEventListener('click', () => {
                state.checklistReviewTab = 'eliminated';
                renderChecklistStep();
            });
        }

        const btnConfirm = document.getElementById('btnConfirmFinalAdvancement');
        if (btnConfirm) {
            btnConfirm.addEventListener('click', async () => {
                const targetCount = state.rules ? state.rules.target_count : (state.nextRound.target_count || 1);
                if (state.orderedQualifiers.length !== targetCount) {
                    showToast(`You must advance exactly ${targetCount} songs. Currently ${state.orderedQualifiers.length} are selected.`, 'danger');
                    return;
                }

                const confirmed = window.confirm(
                    `Are you sure you want to permanently finalize and lock ${state.fromRound.round_name}?\n\n` +
                    `• Exactly ${state.orderedQualifiers.length} songs will advance to ${state.nextRound.round_name} in your custom manual sequence.\n` +
                    `• Completed evaluations, scorecards, and qualification records will become immutable historical records.\n` +
                    `• Ordinary users cannot reopen, undo, edit, or reset scores for this stage.\n\n` +
                    `Click OK to finalize.`
                );
                if (!confirmed) return;

                btnConfirm.disabled = true;
                btnConfirm.textContent = 'Finalizing Stage...';

                const qualifierIds = state.orderedQualifiers.map(q => q.entry_id);
                const manualOrderMap = {};
                state.orderedQualifiers.forEach((q, idx) => {
                    manualOrderMap[q.entry_id] = idx + 1;
                });

                try {
                    const res = await fetch('api.php?action=commit_advancement', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-Token': getCsrfToken()
                        },
                        body: JSON.stringify({
                            from_round_id: state.fromRound.round_id,
                            qualifier_ids: qualifierIds,
                            manual_order_map: manualOrderMap
                        })
                    });

                    const data = await res.json();
                    btnConfirm.disabled = false;
                    btnConfirm.textContent = '🔒 Confirm & Permanently Finalize Stage';

                    if (!data.success) {
                        showToast(data.error || 'Failed to finalize stage.', 'danger', 5000);
                        return;
                    }

                    modal.classList.remove('active');
                    showToast(data.message || 'Tournament stage permanently finalized!', 'success', 4000);

                    setTimeout(() => {
                        window.location.reload();
                    }, 1200);

                } catch (err) {
                    btnConfirm.disabled = false;
                    btnConfirm.textContent = '🔒 Confirm & Permanently Finalize Stage';
                    console.error('Commit Advancement Error:', err);
                    showToast('Network error while finalizing stage.', 'danger');
                }
            });
        }
    }
}

/**
 * Restricted Exceptional Administrative Stage Correction
 * Only available to authorized administrators with a mandatory documented reason.
 */
function initTournamentStageReopening() {
    const adminBtn = document.getElementById('btnAdminCorrectStage') || document.getElementById('btnReopenStage');
    const modal = document.getElementById('adminCorrectionModal') || document.getElementById('reopenStageModal');
    const modalBody = document.getElementById('adminCorrectionModalBody') || document.getElementById('reopenStageModalBody');
    const confirmBtn = document.getElementById('btnConfirmAdminCorrection') || document.getElementById('btnConfirmReopenStage');

    if (!adminBtn || !modal || !modalBody || !confirmBtn) return;

    let targetRoundId = null;

    adminBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        targetRoundId = parseInt(adminBtn.getAttribute('data-round-id'), 10);
        if (!targetRoundId) return;

        modalBody.innerHTML = '<div class="text-center p-4">Loading stage details & administrative impact analysis...</div>';
        confirmBtn.disabled = true;
        modal.classList.add('active');

        try {
            const res = await fetch(`api.php?action=get_stage_reopen_info&round_id=${targetRoundId}`);
            const data = await res.json();

            if (!data.success) {
                modalBody.innerHTML = `<div class="alert alert-danger">${escapeHtml(data.error || 'Failed to load stage info.')}</div>`;
                return;
            }

            confirmBtn.disabled = false;
            const round = data.round;
            const subsequent = data.affected_stages || data.subsequent_rounds || [];
            const qualifiedCount = data.qualified_count || 0;
            const eliminatedCount = data.eliminated_count || 0;

            modalBody.innerHTML = `
                <div class="mb-3">
                    <p style="margin: 0; font-size: 0.9rem;">
                        Target Stage: <strong>${escapeHtml(round.round_name)}</strong>
                    </p>
                </div>

                <div class="alert alert-warning mb-3" style="font-size: 0.82rem; line-height: 1.45;">
                    <strong>⚠️ RESTRICTED ADMINISTRATIVE CORRECTION:</strong>
                    <ul class="text-sm mt-1" style="padding-left: 1.25rem;">
                        <li>This is an exceptional administrative mechanism, not a routine reopening feature.</li>
                        <li>Past qualification decisions (${qualifiedCount} advanced, ${eliminatedCount} eliminated) will be archived into an auditable revision trail.</li>
                        ${subsequent.length > 0 ? `<li>Subsequent stages (${subsequent.join(', ')}) will be reset to <strong>Upcoming</strong> to maintain consistency.</li>` : ''}
                        <li><strong>Historical Audit Log:</strong> Your admin user ID, timestamp, and technical reason will be recorded in <code>tournament_admin_corrections</code>.</li>
                        <li>Original scorecard evaluations remain preserved.</li>
                    </ul>
                </div>

                <div class="form-group mb-2">
                    <label for="adminCorrectionReason" class="form-label font-bold text-danger" style="display: block; margin-bottom: 0.35rem; font-size: 0.85rem;">
                        Documented Technical Reason (Required, min 10 characters):
                    </label>
                    <textarea 
                        id="adminCorrectionReason" 
                        class="form-input" 
                        rows="3" 
                        placeholder="Detail the technical or data-integrity issue requiring correction (e.g. Correcting corrupted evaluation criteria for Entry #14)..." 
                        style="width: 100%; font-size: 0.85rem; padding: 0.5rem;"
                    ></textarea>
                </div>
            `;

        } catch (err) {
            console.error('Fetch Admin Correction Info Error:', err);
            modalBody.innerHTML = '<div class="alert alert-danger">Network error loading stage information.</div>';
        }
    });

    confirmBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!targetRoundId) return;

        const reasonEl = document.getElementById('adminCorrectionReason');
        const reason = reasonEl ? reasonEl.value.trim() : '';

        if (reason.length < 10) {
            showToast('A documented technical reason of at least 10 characters is mandatory for administrative corrections.', 'danger', 5000);
            if (reasonEl) reasonEl.focus();
            return;
        }

        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Authorizing Correction...';

        try {
            const res = await fetch('api.php?action=admin_stage_correction', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': getCsrfToken()
                },
                body: JSON.stringify({ 
                    round_id: targetRoundId,
                    reason: reason
                })
            });

            const data = await res.json();
            confirmBtn.disabled = false;
            confirmBtn.textContent = '⚠️ Authorize Exceptional Correction';

            if (!data.success) {
                showToast(data.error || 'Failed to execute administrative correction.', 'danger', 5000);
                return;
            }

            modal.classList.remove('active');
            showToast(data.message || 'Administrative correction executed successfully!', 'success', 4000);

            setTimeout(() => {
                window.location.reload();
            }, 1000);

        } catch (err) {
            confirmBtn.disabled = false;
            confirmBtn.textContent = '⚠️ Authorize Exceptional Correction';
            console.error('Admin Correction Error:', err);
            showToast('Network error while executing administrative correction.', 'danger');
        }
    });
}

/**
 * ==============================================================================
 * Audio Playback & LRCLIB Lyrics Experience Integration
 * ==============================================================================
 */

// In-memory cache for loaded lyrics per song to avoid duplicate API calls
const cardLyricsCache = new Map();

// Map of songId -> YT.Player instance
const ytPlayerMap = new Map();
// Map of songId -> active interval tracking playback position
const activePlaybackIntervals = new Map();

/**
 * Dynamically load YouTube IFrame API if not already present
 */
function ensureYouTubeIframeApi() {
    if (window.YT && window.YT.Player) return;
    if (document.getElementById('yt-iframe-api-tag')) return;
    const tag = document.createElement('script');
    tag.id = 'yt-iframe-api-tag';
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
}

// Playback status updater
function setPlaybackStatus(songId, stateClass, stateText) {
    const pill = document.getElementById(`status-pill-${songId}`);
    if (!pill) return;
    pill.className = `playback-status-pill ${stateClass}`;
    const textEl = pill.querySelector('.status-text');
    if (textEl) textEl.textContent = stateText;
}

// Global callback fired when YouTube IFrame API finishes loading
window.onYouTubeIframeAPIReady = function() {
    document.querySelectorAll('.scorecard-media-panel').forEach(panel => {
        const songId = parseInt(panel.dataset.songId, 10);
        const iframe = panel.querySelector('.yt-embed-frame');
        if (iframe && iframe.getAttribute('src')) {
            attachYouTubePlayerToPanel(panel, songId);
        }
    });
};

/**
 * Attach YT.Player to the iframe of an audition panel to track playback & sync lyrics
 */
function attachYouTubePlayerToPanel(panel, songId, forceReinit = false, retryCount = 0) {
    const iframe = panel.querySelector('.yt-embed-frame');
    if (!iframe) return;
    if (!iframe.id) iframe.id = `yt-player-${songId}`;

    if (!window.YT || !window.YT.Player) {
        ensureYouTubeIframeApi();
        if (retryCount < 10) {
            setTimeout(() => attachYouTubePlayerToPanel(panel, songId, forceReinit, retryCount + 1), 500);
        }
        return;
    }

    if (ytPlayerMap.has(songId)) {
        if (forceReinit) {
            try {
                const old = ytPlayerMap.get(songId);
                if (old && typeof old.destroy === 'function') {
                    old.destroy();
                }
            } catch (e) {}
            ytPlayerMap.delete(songId);
        } else {
            return;
        }
    }

    try {
        const player = new YT.Player(iframe.id, {
            events: {
                'onReady': () => {
                    setPlaybackStatus(songId, 'status-ready', 'Ready to Play');
                },
                'onStateChange': (event) => {
                    // 1: PLAYING, 2: PAUSED, 3: BUFFERING, 0: ENDED, 5: CUED
                    if (event.data === 1) {
                        setPlaybackStatus(songId, 'status-playing', 'Playing');
                        startSyncedLyricsTracker(panel, songId, player);
                        if (typeof window.setVisualizerPlaybackState === 'function') {
                            window.setVisualizerPlaybackState('playing');
                        }
                    } else if (event.data === 2) {
                        setPlaybackStatus(songId, 'status-paused', 'Paused');
                        stopSyncedLyricsTracker(songId);
                        if (typeof window.setVisualizerPlaybackState === 'function') {
                            window.setVisualizerPlaybackState('paused');
                        }
                    } else if (event.data === 3) {
                        setPlaybackStatus(songId, 'status-buffering', 'Buffering...');
                    } else if (event.data === 0) {
                        setPlaybackStatus(songId, 'status-ended', 'Ended');
                        stopSyncedLyricsTracker(songId);
                        if (typeof window.setVisualizerPlaybackState === 'function') {
                            window.setVisualizerPlaybackState('idle');
                        }
                    } else if (event.data === 5) {
                        setPlaybackStatus(songId, 'status-ready', 'Ready to Play');
                        stopSyncedLyricsTracker(songId);
                    }
                },
                'onError': (event) => {
                    // 101/150: The owner does not allow embedding
                    // 100: Video not found/removed, 2: Invalid video ID
                    console.warn(`YouTube Player error (${event.data}) on song ${songId}`);
                    setPlaybackStatus(songId, 'status-restricted', 'Restricted');
                }
            }
        });
        ytPlayerMap.set(songId, player);
    } catch (e) {
        console.warn('YT Player init fallback:', e);
    }
}

// Cross-origin HTML5 postMessage listener for YouTube IFrame player events
// Captures playback state and timestamps directly from iframe postMessage stream as a resilient fallback
if (typeof window !== 'undefined' && !window._hasYouTubeMessageListener) {
    window._hasYouTubeMessageListener = true;
    window.addEventListener('message', (event) => {
        if (!event.origin || (event.origin !== 'https://www.youtube.com' && event.origin !== 'https://www.youtube-nocookie.com')) {
            return;
        }
        try {
            const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
            if (!data) return;
            if (data.event === 'infoDelivery' && data.info) {
                const info = data.info;
                const currentTime = typeof info.currentTime === 'number' ? info.currentTime : null;
                const playerState = typeof info.playerState === 'number' ? info.playerState : null;

                document.querySelectorAll('.yt-embed-frame').forEach((iframe) => {
                    if (iframe.contentWindow === event.source) {
                        const panel = iframe.closest('.scorecard-media-panel');
                        if (panel) {
                            const songId = parseInt(panel.dataset.songId, 10);
                            if (playerState === 1) {
                                setPlaybackStatus(songId, 'status-playing', 'Playing');
                            } else if (playerState === 2) {
                                setPlaybackStatus(songId, 'status-paused', 'Paused');
                            } else if (playerState === 0) {
                                setPlaybackStatus(songId, 'status-ended', 'Ended');
                            }
                            if (currentTime !== null && currentTime >= 0) {
                                panel._lastKnownPlaybackTime = currentTime;
                                updateActiveSyncedLyricLine(panel, currentTime);
                            }
                        }
                    }
                });
            }
        } catch (e) {}
    }, { passive: true });
}

/**
 * Handle YouTube embed restriction or playback errors gracefully
 */
function handleEmbedErrorFallback(panel, songId, errorCode = 150) {
    const playerContainer = panel.querySelector('.player-container');
    if (!playerContainer) return;
    const vId = panel.dataset.videoId || '';

    let reason = 'The copyright owner or uploader does not permit third-party embedded playback outside YouTube.';
    if (errorCode === 100) {
        reason = 'The selected YouTube recording could not be found or has been removed.';
    } else if (errorCode === 2) {
        reason = 'The YouTube recording identifier or parameters are invalid.';
    }

    playerContainer.innerHTML = `
        <div class="embed-blocked-alert">
            <div class="embed-blocked-title">⚠️ Video Embedding Restricted</div>
            <div class="embed-blocked-desc">
                ${escapeHtml(reason)} You can listen directly in an official player tab, or change to another official or live recording:
            </div>
            <div style="margin-top: 0.5rem; display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <a href="https://www.youtube.com/watch?v=${encodeURIComponent(vId)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-accent">
                    Open on YouTube ↗
                </a>
                <a href="https://music.youtube.com/watch?v=${encodeURIComponent(vId)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">
                    YT Music ↗
                </a>
                <button type="button" class="btn btn-sm btn-primary-subtle btn-edit-media">
                    🔁 Change Recording
                </button>
                <button type="button" class="btn btn-sm btn-secondary btn-retest-embed">
                    Retry Embed
                </button>
            </div>
        </div>
    `;

    // Persist blocked status to backend
    try {
        fetch('api.php?action=update_embed_status', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': getCsrfToken()
            },
            body: JSON.stringify({ song_id: songId, embed_status: 'blocked' })
        });
    } catch (e) {}
}

/**
 * Start 250ms polling interval to track current playback seconds and update active lyric line
 */
function startSyncedLyricsTracker(panel, songId, player) {
    stopSyncedLyricsTracker(songId);

    const intervalId = setInterval(() => {
        if (!player || typeof player.getCurrentTime !== 'function') return;
        try {
            const currentTime = player.getCurrentTime();
            if (typeof currentTime === 'number' && !isNaN(currentTime)) {
                panel._lastKnownPlaybackTime = currentTime;
                updateActiveSyncedLyricLine(panel, currentTime);
            }
        } catch (e) {}
    }, 250);

    activePlaybackIntervals.set(songId, intervalId);
}

function stopSyncedLyricsTracker(songId) {
    if (activePlaybackIntervals.has(songId)) {
        clearInterval(activePlaybackIntervals.get(songId));
        activePlaybackIntervals.delete(songId);
    }
}

/**
 * Helper: Get element offsetTop relative to a specific ancestor container.
 * Uses getBoundingClientRect() + container.scrollTop to guarantee exact viewport subpixel
 * coordinate accuracy across flexbox, CSS transforms, and mobile browsers.
 */
function getElementOffsetTopRelativeTo(element, container) {
    if (!element || !container) return 0;
    try {
        const elemRect = element.getBoundingClientRect();
        const contRect = container.getBoundingClientRect();
        return (elemRect.top - contRect.top) + container.scrollTop;
    } catch (e) {
        let top = 0;
        let curr = element;
        while (curr && curr !== container) {
            top += curr.offsetTop;
            curr = curr.offsetParent;
        }
        return top;
    }
}

/**
 * Highlight active lyric line and smoothly auto-scroll within lyrics panel (Echo Music inspired follower)
 */
function updateActiveSyncedLyricLine(panel, currentTime, forceScroll = false) {
    const box = panel.querySelector('.lyrics-box');
    if (!box) return;

    // Check if synced tab is currently visible
    const syncedTab = box.querySelector('.lyrics-tab[data-view="synced"]');
    if (!syncedTab || !syncedTab.classList.contains('active')) return;

    const list = box.querySelector('.lyrics-synced-list');
    if (!list) return;

    const lines = Array.from(list.querySelectorAll('.lyrics-synced-line'));
    if (!lines.length) return;

    // Active line is the last line whose seconds <= currentTime
    let activeIndex = -1;
    for (let i = 0; i < lines.length; i++) {
        const sec = parseFloat(lines[i].dataset.seconds);
        if (currentTime >= sec) {
            activeIndex = i;
        } else {
            break;
        }
    }

    if (activeIndex === -1) return;

    const body = box.querySelector('.lyrics-body');
    if (!body) return;

    // Non-intrusive listener to detect when user manually scrolls the lyrics container.
    // Listens to 'wheel' (mouse wheel) and 'touchmove' (touch drag). Omits 'pointerdown'
    // so ordinary taps, clicks on lines, or seeking do not accidentally freeze auto-scroll.
    if (!body._hasManualScrollListener) {
        body._hasManualScrollListener = true;
        body._lastUserScrollTime = 0;
        const onUserManualScroll = () => {
            body._lastUserScrollTime = Date.now();
        };
        body.addEventListener('wheel', onUserManualScroll, { passive: true });
        body.addEventListener('touchmove', onUserManualScroll, { passive: true });
    }

    const activeLine = lines[activeIndex];
    const isAlreadyActive = activeLine.classList.contains('active');

    if (!isAlreadyActive) {
        lines.forEach(l => l.classList.remove('active'));
        activeLine.classList.add('active');
    }

    // Only scroll when active line changes, when resuming after manual-scroll pause, OR when explicitly forced
    if (!isAlreadyActive || forceScroll || body._needsResyncAfterPause) {
        const autoScrollBtn = box.querySelector('.btn-autoscroll-toggle');
        const isAutoScroll = !autoScrollBtn || autoScrollBtn.classList.contains('active');
        if (!isAutoScroll) return;

        // Do not fight manual user scrolling: pause auto-scroll for 4s after user touch/wheel interaction
        const timeSinceUserScroll = Date.now() - (body._lastUserScrollTime || 0);
        if (!forceScroll && timeSinceUserScroll < 4000) {
            body._needsResyncAfterPause = true;
            return;
        }
        body._needsResyncAfterPause = false;

        // Calculate container-relative target scrollTop to center the active line in lyrics-body
        const containerHeight = body.clientHeight;
        if (containerHeight <= 0) return;

        const lineTop = getElementOffsetTopRelativeTo(activeLine, body);
        const lineHeight = activeLine.offsetHeight || 24;
        const targetScrollTop = Math.max(0, lineTop - (containerHeight / 2) + (lineHeight / 2));

        // Avoid micro-jitter: only scroll if difference exceeds 6px
        if (Math.abs(body.scrollTop - targetScrollTop) > 6) {
            if (typeof body.scrollTo === 'function') {
                try {
                    body.scrollTo({ top: targetScrollTop, behavior: forceScroll ? 'auto' : 'smooth' });
                } catch (e) {
                    body.scrollTop = targetScrollTop;
                }
            } else {
                body.scrollTop = targetScrollTop;
            }
        }
    }
}

/**
 * Seek YouTube player to exact seconds when user clicks a timestamped line
 */
function seekYouTubePlayer(panel, songId, seconds) {
    const player = ytPlayerMap.get(songId);
    if (player && typeof player.seekTo === 'function') {
        player.seekTo(seconds, true);
        if (typeof player.playVideo === 'function') {
            player.playVideo();
        }
    } else {
        // Fallback using HTML5 postMessage
        const iframe = panel.querySelector('.yt-embed-frame');
        if (iframe && iframe.contentWindow) {
            iframe.contentWindow.postMessage(JSON.stringify({
                event: 'command',
                func: 'seekTo',
                args: [seconds, true]
            }), '*');
        }
    }
}

function initAuditionMediaAndLyrics() {
    const container = document.getElementById('scorecardsContainer');
    if (!container) return;

    // Ensure YouTube API is preloaded for interactive sync
    ensureYouTubeIframeApi();

    // Version label mapping
    const versionLabels = {
        original: '💿 Studio Original',
        live: '🎤 Live Performance',
        acoustic: '🎸 Acoustic Version',
        cover: '👥 Cover Recording',
        remaster: '✨ Remastered',
        other: '🏷️ Other'
    };

    // Auto-initialize players and lyrics for cards that have confirmed recordings
    container.querySelectorAll('.scorecard-media-panel').forEach(panel => {
        const songId = parseInt(panel.dataset.songId, 10);
        const songTitle = panel.dataset.songTitle || '';
        const songArtist = panel.dataset.songArtist || '';
        const drawer = panel.querySelector('.audition-drawer');
        const iframe = panel.querySelector('.yt-embed-frame');

        // Ensure embedded player container is visible across mobile and desktop
        const playerContainer = panel.querySelector('.player-container');
        if (playerContainer) {
            playerContainer.style.display = 'block';
        }
        if (drawer) {
            drawer.classList.add('player-expanded');
        }

        if (iframe && iframe.getAttribute('src')) {
            attachYouTubePlayerToPanel(panel, songId);
        }

        if (drawer && drawer.style.display !== 'none') {
            loadLyricsForCard(panel, songId, songTitle, songArtist, false);
        }
    });

    // Change listener for provider dropdown selection
    container.addEventListener('change', async (e) => {
        const providerSelect = e.target.closest('.lyrics-provider-select');
        if (providerSelect) {
            const panel = e.target.closest('.scorecard-media-panel');
            if (!panel) return;
            const songId = parseInt(panel.dataset.songId, 10);
            const songTitle = panel.dataset.songTitle || '';
            const songArtist = panel.dataset.songArtist || '';
            const box = panel.querySelector('.lyrics-box');
            const val = providerSelect.value;
            if (val === 'manual') {
                const manualTab = box ? box.querySelector('.lyrics-tab[data-view="manual"]') : null;
                if (manualTab) manualTab.click();
            } else {
                const body = box ? box.querySelector('.lyrics-body') : null;
                const manualPanel = box ? box.querySelector('.manual-lyrics-panel') : null;
                if (manualPanel) manualPanel.style.display = 'none';
                if (body) body.style.display = 'block';
                if (box) {
                    box.querySelectorAll('.lyrics-tab[data-view]').forEach(t => t.classList.toggle('active', t.dataset.view === 'plain'));
                }
                loadLyricsForCard(panel, songId, songTitle, songArtist, true, val);
            }
        }
    });

    container.addEventListener('click', async (e) => {
        const panel = e.target.closest('.scorecard-media-panel');
        if (!panel) return;

        const songId = parseInt(panel.dataset.songId, 10);
        const songTitle = panel.dataset.songTitle || '';
        const songArtist = panel.dataset.songArtist || '';
        const drawer = panel.querySelector('.audition-drawer');
        const playerContainer = panel.querySelector('.player-container');
        const matcherBox = panel.querySelector('.media-matcher-box');
        const iframe = panel.querySelector('.yt-embed-frame');

        // 1. Toggle Audio Player Visibility
        const togglePlayerBtn = e.target.closest('.btn-toggle-player');
        if (togglePlayerBtn) {
            e.preventDefault();
            const isOpen = playerContainer && playerContainer.style.display !== 'none';

            if (isOpen) {
                if (playerContainer) playerContainer.style.display = 'none';
                if (matcherBox) matcherBox.style.display = 'none';
                if (drawer) drawer.classList.remove('player-expanded');
                togglePlayerBtn.classList.remove('active');
                const lbl = togglePlayerBtn.querySelector('.player-toggle-label');
                if (lbl) lbl.textContent = 'Show Player';
            } else {
                if (playerContainer) playerContainer.style.display = 'block';
                if (matcherBox) matcherBox.style.display = 'none';
                if (drawer) {
                    drawer.classList.add('player-expanded');
                    if (window.innerWidth > 768) drawer.style.display = 'grid';
                }

                // Lazy load iframe src if needed
                if (iframe && !iframe.getAttribute('src') && iframe.dataset.src) {
                    iframe.setAttribute('src', iframe.dataset.src);
                }

                // Attach YouTube IFrame API player instance
                attachYouTubePlayerToPanel(panel, songId);

                togglePlayerBtn.classList.add('active');
                const lbl = togglePlayerBtn.querySelector('.player-toggle-label');
                if (lbl) lbl.textContent = 'Hide Player';
            }
            return;
        }

        // 2. Open / Toggle Audio Matcher (Change Recording)
        const openMatcherBtn = e.target.closest('.btn-match-media, .btn-edit-media');
        if (openMatcherBtn) {
            e.preventDefault();
            drawer.style.display = 'grid';
            if (matcherBox) {
                const isCurrentlyOpen = matcherBox.style.display === 'block';
                matcherBox.style.display = isCurrentlyOpen ? 'none' : 'block';
                if (!isCurrentlyOpen) {
                    const input = matcherBox.querySelector('.input-video-url');
                    if (input) {
                        input.focus();
                        input.select();
                    }
                }
            }
            return;
        }

        // 3. Cancel Matcher
        const cancelMatcherBtn = e.target.closest('.btn-cancel-matcher');
        if (cancelMatcherBtn) {
            e.preventDefault();
            if (matcherBox) {
                matcherBox.style.display = 'none';
                const prevBox = matcherBox.querySelector('.candidate-preview-container');
                if (prevBox) prevBox.innerHTML = '';
            }
            return;
        }

        // 4. Preview Candidate Recording (Before Saving)
        const previewBtn = e.target.closest('.btn-preview-candidate');
        if (previewBtn) {
            e.preventDefault();
            const box = e.target.closest('.player-unconfirmed-box, .media-matcher-box');
            if (!box) return;

            const input = box.querySelector('.input-video-url');
            const previewContainer = box.querySelector('.candidate-preview-container');
            const saveBtn = box.querySelector('.btn-save-match');
            if (!input || !previewContainer) return;

            const rawInput = input.value.trim();
            if (!rawInput) {
                showToast('Please paste a YouTube or YouTube Music link or video ID.', 'danger');
                input.focus();
                return;
            }

            const origText = previewBtn.innerHTML;
            previewBtn.disabled = true;
            previewBtn.innerHTML = '<span class="lyrics-spinner"></span> Resolving...';
            previewContainer.style.display = 'block';
            previewContainer.innerHTML = `
                <div class="candidate-preview-box">
                    <div class="preview-header">
                        <span class="lyrics-spinner"></span>
                        <span class="text-xs text-muted">Validating recording link...</span>
                    </div>
                </div>
            `;

            try {
                const res = await fetch(`api.php?action=resolve_recording&url=${encodeURIComponent(rawInput)}&url_or_video_id=${encodeURIComponent(rawInput)}&song_id=${songId}`);
                const data = await res.json();
                previewBtn.disabled = false;
                previewBtn.innerHTML = origText;

                if (!data.success) {
                    previewContainer.innerHTML = `
                        <div class="candidate-preview-box" style="border-color: rgba(239, 68, 68, 0.5);">
                            <div class="preview-header">
                                <span class="badge" style="background: rgba(239, 68, 68, 0.2); color: #f87171;">✕ Invalid Link</span>
                            </div>
                            <p style="font-size: 0.8rem; color: #fca5a5; margin: 0.4rem 0;">
                                ${escapeHtml(data.error || 'Could not resolve a playable video from this link.')}
                            </p>
                            <p style="font-size: 0.75rem; color: var(--text-muted); margin: 0;">
                                Please provide a YouTube watch link (youtube.com/watch?v=...), short link (youtu.be/...), or YouTube Music link.
                            </p>
                        </div>
                    `;
                    showToast(data.error || 'Invalid link or video ID.', 'danger');
                    return;
                }

                const r = data.recording || data;
                input.dataset.resolvedVideoId = r.video_id;

                const previewSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(r.video_id)}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}&rel=0&autoplay=1`;
                previewContainer.innerHTML = `
                    <div class="candidate-preview-box">
                        <div class="preview-header">
                            <span class="preview-badge">● Candidate Preview (Unconfirmed)</span>
                            <span class="text-xs text-muted">ID: <code>${escapeHtml(r.video_id)}</code></span>
                        </div>
                        <div class="player-wrapper">
                            <iframe 
                                class="yt-embed-frame yt-preview-frame" 
                                id="yt-preview-${songId}" 
                                src="${previewSrc}" 
                                referrerpolicy="strict-origin-when-cross-origin"
                                title="Candidate Preview" 
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                allowfullscreen
                            ></iframe>
                        </div>
                        <div class="preview-meta">
                            <div><strong>Title:</strong> ${escapeHtml(r.title || 'YouTube Recording')}</div>
                            ${r.author_name ? `<div><strong>Channel / Artist:</strong> ${escapeHtml(r.author_name)}</div>` : ''}
                            <div style="color: #fbbf24; font-size: 0.75rem; margin-top: 0.35rem;">
                                ℹ️ Listen to verify this is the intended recording. Click <strong>"Confirm & Save Recording"</strong> to store it permanently.
                            </div>
                        </div>
                    </div>
                `;

                if (saveBtn) {
                    saveBtn.classList.remove('btn-secondary');
                    saveBtn.classList.add('btn-primary');
                }

                showToast('Preview loaded! Listen and confirm your recording.', 'info');

            } catch (err) {
                previewBtn.disabled = false;
                previewBtn.innerHTML = origText;
                console.error('Resolve Recording Error:', err);
                previewContainer.innerHTML = `
                    <div class="candidate-preview-box" style="border-color: rgba(239, 68, 68, 0.5);">
                        <p style="font-size: 0.8rem; color: #fca5a5; margin: 0;">Network error resolving recording preview.</p>
                    </div>
                `;
                showToast('Network error while resolving video candidate.', 'danger');
            }
            return;
        }

        // 5. Save Confirmed Video Match
        const saveMatchBtn = e.target.closest('.btn-save-match');
        if (saveMatchBtn) {
            e.preventDefault();
            const box = e.target.closest('.player-unconfirmed-box, .media-matcher-box');
            if (!box) return;

            const input = box.querySelector('.input-video-url');
            const versionSelect = box.querySelector('.select-version-type') ? box.querySelector('.select-version-type').value : 'original';
            const notesInput = box.querySelector('.input-version-notes') ? box.querySelector('.input-version-notes').value.trim() : '';

            const rawInput = input ? input.value.trim() : '';
            const resolvedId = (input && input.dataset.resolvedVideoId) ? input.dataset.resolvedVideoId : rawInput;

            if (!rawInput && !resolvedId) {
                showToast('Please enter a YouTube video ID or link.', 'danger');
                if (input) input.focus();
                return;
            }

            saveMatchBtn.disabled = true;
            saveMatchBtn.textContent = 'Saving...';

            try {
                const res = await fetch('api.php?action=save_media', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({
                        song_id: songId,
                        video_id_or_url: resolvedId,
                        user_url: rawInput,
                        version_type: versionSelect,
                        version_notes: notesInput,
                        embed_status: 'allowed'
                    })
                });

                const data = await res.json();
                saveMatchBtn.disabled = false;
                saveMatchBtn.textContent = 'Confirm & Save Recording';

                if (!data.success) {
                    showToast(data.error || 'Failed to save recording reference.', 'danger');
                    return;
                }

                applyConfirmedMediaToPanel(panel, data.media);
                showToast('Confirmed recording reference saved!', 'success');

            } catch (err) {
                saveMatchBtn.disabled = false;
                saveMatchBtn.textContent = 'Confirm & Save Recording';
                console.error('Save Media Error:', err);
                showToast('Network error while saving video match.', 'danger');
            }
            return;
        }

        // 6. Delete Confirmed Video Match
        const deleteMatchBtn = e.target.closest('.btn-delete-match');
        if (deleteMatchBtn) {
            e.preventDefault();
            if (!confirm('Are you sure you want to remove the confirmed recording reference for this song?')) {
                return;
            }

            deleteMatchBtn.disabled = true;

            try {
                const res = await fetch('api.php?action=remove_media', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId })
                });

                const data = await res.json();
                deleteMatchBtn.disabled = false;

                if (!data.success) {
                    showToast(data.error || 'Failed to remove media match.', 'danger');
                    return;
                }

                // Clean up player instance
                if (ytPlayerMap.has(songId)) {
                    try {
                        const old = ytPlayerMap.get(songId);
                        if (old && typeof old.destroy === 'function') old.destroy();
                    } catch (e) {}
                    ytPlayerMap.delete(songId);
                }
                stopSyncedLyricsTracker(songId);
                setPlaybackStatus(songId, 'status-ready', 'Ready to Play');

                // Reset panel data
                delete panel.dataset.videoId;
                delete panel.dataset.userUrl;
                panel.dataset.versionType = 'original';
                panel.dataset.versionNotes = '';
                panel.dataset.embedStatus = 'allowed';

                // Reset Toolbar
                const indicator = panel.querySelector('.audio-match-indicator');
                indicator.innerHTML = `
                    <span class="media-badge media-badge-unmatched">○ No recording selected</span>
                    <button type="button" class="btn-xs btn-primary-subtle btn-match-media" title="Select and confirm recording">
                        <span class="btn-icon">🎧</span> Select Recording
                    </button>
                `;

                // Render unconfirmed selection box in playerContainer
                playerContainer.innerHTML = `
                    <div class="player-unconfirmed-box">
                        <div class="unconfirmed-header">
                            <div class="unconfirmed-icon">🎧</div>
                            <div class="unconfirmed-content">
                                <h4 class="unconfirmed-title">Select Intended Recording</h4>
                                <p class="unconfirmed-desc">Paste a YouTube or YouTube Music link below to preview and listen directly inside AFM#2.</p>
                            </div>
                        </div>
                        <div class="matcher-grid">
                            <input 
                                type="text" 
                                class="matcher-input input-video-url" 
                                placeholder="Paste YouTube or YouTube Music link (e.g. youtube.com/watch?v=... or youtu.be/...)"
                                value=""
                                aria-label="YouTube recording link or video ID"
                            >
                            <select class="matcher-select select-version-type" aria-label="Recording version type">
                                <option value="original" selected>💿 Original Studio</option>
                                <option value="live">🎤 Live Performance</option>
                                <option value="acoustic">🎸 Acoustic Version</option>
                                <option value="cover">👥 Cover Recording</option>
                                <option value="remaster">✨ Remastered</option>
                                <option value="other">🏷️ Other</option>
                            </select>
                        </div>
                        <input 
                            type="text" 
                            class="matcher-input input-version-notes" 
                            placeholder="Optional version notes (e.g. 1975 Wembley Live, Album Cut)"
                            value=""
                            style="margin-bottom: 0.6rem;"
                            aria-label="Optional version notes"
                        >
                        <div class="matcher-actions">
                            <button type="button" class="btn-xs btn-secondary btn-preview-candidate" title="Test and listen to this recording before saving">
                                <span class="btn-icon">▶</span> Preview Candidate
                            </button>
                            <button type="button" class="btn-xs btn-primary-subtle btn-save-match" title="Save this recording to song library">
                                <span class="btn-icon">✓</span> Confirm & Save Recording
                            </button>
                        </div>
                        <div class="candidate-preview-container" style="display: none; margin-top: 0.75rem;"></div>
                    </div>
                `;

                if (matcherBox) matcherBox.style.display = 'none';

                showToast('Confirmed recording removed.', 'info');

            } catch (err) {
                deleteMatchBtn.disabled = false;
                console.error('Delete Media Error:', err);
                showToast('Network error while removing media match.', 'danger');
            }
            return;
        }

        // 7. Report / Toggle Embed Blocked
        const markBlockedBtn = e.target.closest('.btn-mark-embed-blocked');
        if (markBlockedBtn) {
            e.preventDefault();
            setPlaybackStatus(songId, 'status-restricted', 'Restricted');
            handleEmbedErrorFallback(panel, songId, 150);
            showToast('Marked as restricted playback.', 'info');
            return;
        }

        // 8. Retest / Restore Embed
        const retestEmbedBtn = e.target.closest('.btn-retest-embed');
        if (retestEmbedBtn) {
            e.preventDefault();
            try {
                await fetch('api.php?action=update_embed_status', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId, embed_status: 'allowed' })
                });

                panel.dataset.embedStatus = 'allowed';
                const vId = panel.dataset.videoId;
                const appOrigin = window.location.origin || (window.location.protocol + '//' + window.location.host);
                const embedSrc = `https://www.youtube.com/embed/${encodeURIComponent(vId)}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(appOrigin)}`;

                playerContainer.innerHTML = `
                    <div class="player-wrapper">
                        <iframe 
                            class="yt-embed-frame" 
                            id="yt-player-${songId}" 
                            data-video-id="${escapeHtml(vId)}"
                            data-src="${embedSrc}" 
                            src="${embedSrc}" 
                            referrerpolicy="strict-origin-when-cross-origin"
                            loading="lazy" 
                            title="AFM#2 Audio Player: ${escapeHtml(songTitle)}" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" 
                            allowfullscreen
                        ></iframe>
                        <div class="player-footer">
                            <div class="player-footer-left">
                                <a href="https://www.youtube.com/watch?v=${encodeURIComponent(vId)}" target="_blank" rel="noopener noreferrer" class="link-external">
                                    YouTube ↗
                                </a>
                                <a href="https://music.youtube.com/watch?v=${encodeURIComponent(vId)}" target="_blank" rel="noopener noreferrer" class="link-external">
                                    YT Music ↗
                                </a>
                            </div>
                            <div class="player-footer-right">
                                <button type="button" class="btn-xs btn-secondary btn-edit-media" title="Change recording version or select different link">
                                    <span class="btn-icon">🔁</span> Change Recording
                                </button>
                                <button type="button" class="btn-xs btn-danger-subtle btn-mark-embed-blocked" title="Mark if YouTube player displays an embedding error">
                                    Embedding Blocked?
                                </button>
                            </div>
                        </div>
                    </div>
                `;

                attachYouTubePlayerToPanel(panel, songId, true);
                showToast('Embed player restored.', 'success');
            } catch (err) {
                console.error(err);
            }
            return;
        }

        // 8. Toggle Lyrics Drawer & On-Demand Fetch
        const toggleLyricsBtn = e.target.closest('.btn-toggle-lyrics');
        if (toggleLyricsBtn) {
            e.preventDefault();
            const isOpen = drawer.style.display !== 'none' && drawer.classList.contains('lyrics-active');

            if (isOpen) {
                drawer.classList.remove('lyrics-active');
                if (!drawer.classList.contains('audio-active')) {
                    drawer.style.display = 'none';
                }
                toggleLyricsBtn.classList.remove('active');
            } else {
                drawer.style.display = 'grid';
                drawer.classList.add('lyrics-active');
                toggleLyricsBtn.classList.add('active');

                // Load lyrics if not loaded yet
                loadLyricsForCard(panel, songId, songTitle, songArtist, false);
            }
            return;
        }

        // 9. Lyrics View Tabs (Plain vs Synced vs Manual)
        const tabBtn = e.target.closest('.lyrics-tab[data-view]');
        if (tabBtn) {
            e.preventDefault();
            const view = tabBtn.dataset.view;
            const box = panel.querySelector('.lyrics-box');
            const body = box.querySelector('.lyrics-body');
            const manualPanel = box.querySelector('.manual-lyrics-panel');
            const overridePanel = box.querySelector('.lyrics-override-panel');
            if (overridePanel) overridePanel.style.display = 'none';

            const data = cardLyricsCache.get(songId);

            if (view === 'synced' && (!data || !data.synced_lyrics)) {
                return;
            }

            box.querySelectorAll('.lyrics-tab[data-view]').forEach(t => t.classList.remove('active'));
            tabBtn.classList.add('active');

            if (view === 'manual') {
                if (body) body.style.display = 'none';
                if (manualPanel) {
                    manualPanel.style.display = 'flex';
                    const textarea = manualPanel.querySelector('.manual-lyrics-textarea');
                    if (textarea && !textarea.value.trim()) {
                        if (data && (data.manual_lyrics || (data.is_manual && data.plain_lyrics))) {
                            textarea.value = data.manual_lyrics || data.plain_lyrics || '';
                        } else {
                            fetch(`api.php?action=get_manual_lyrics&song_id=${songId}`)
                                .then(r => r.json())
                                .then(mData => {
                                    if (mData.success && mData.has_manual_lyrics) {
                                        textarea.value = mData.lyrics_text || '';
                                    }
                                })
                                .catch(err => console.warn('Error fetching manual lyrics:', err));
                        }
                    }
                }
            } else {
                if (manualPanel) manualPanel.style.display = 'none';
                if (body) {
                    body.style.display = 'block';
                    if (data) {
                        renderLyricsContent(body, data, view);
                        if (view === 'synced') {
                            const player = ytPlayerMap.get(songId);
                            const currentTime = (player && typeof player.getCurrentTime === 'function')
                                ? (() => { try { return player.getCurrentTime(); } catch (e) { return null; } })()
                                : (typeof panel._lastKnownPlaybackTime === 'number' ? panel._lastKnownPlaybackTime : null);
                            if (typeof currentTime === 'number' && !isNaN(currentTime)) {
                                setTimeout(() => {
                                    try {
                                        updateActiveSyncedLyricLine(panel, currentTime, true);
                                    } catch (e) {}
                                }, 60);
                            }
                        }
                    }
                }
            }
            return;
        }

        // 10. Toggle Lyrics Search Override Form
        const toggleOverrideBtn = e.target.closest('.btn-lyrics-toggle-override');
        if (toggleOverrideBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const overridePanel = box.querySelector('.lyrics-override-panel');
            if (overridePanel) {
                const isHidden = overridePanel.style.display === 'none';
                overridePanel.style.display = isHidden ? 'block' : 'none';
                toggleOverrideBtn.classList.toggle('active', isHidden);
            }
            return;
        }

        // 11. Cancel Lyrics Search Override
        const cancelOverrideBtn = e.target.closest('.btn-cancel-override');
        if (cancelOverrideBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const overridePanel = box.querySelector('.lyrics-override-panel');
            if (overridePanel) overridePanel.style.display = 'none';
            const toggleBtn = box.querySelector('.btn-lyrics-toggle-override');
            if (toggleBtn) toggleBtn.classList.remove('active');
            return;
        }

        // 12. Apply Lyrics Search Override
        const applySearchBtn = e.target.closest('.btn-apply-lyrics-search');
        if (applySearchBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const customTitleInput = box.querySelector('.lyrics-custom-title');
            const customArtistInput = box.querySelector('.lyrics-custom-artist');
            const customTitle = customTitleInput ? customTitleInput.value.trim() : '';
            const customArtist = customArtistInput ? customArtistInput.value.trim() : '';
            const overridePanel = box.querySelector('.lyrics-override-panel');
            if (overridePanel) overridePanel.style.display = 'none';
            const toggleBtn = box.querySelector('.btn-lyrics-toggle-override');
            if (toggleBtn) toggleBtn.classList.remove('active');

            const providerSelect = box.querySelector('.lyrics-provider-select');
            const provider = providerSelect ? providerSelect.value : 'auto';

            // Switch to plain view
            const body = box.querySelector('.lyrics-body');
            const manualPanel = box.querySelector('.manual-lyrics-panel');
            if (manualPanel) manualPanel.style.display = 'none';
            if (body) body.style.display = 'block';
            box.querySelectorAll('.lyrics-tab[data-view]').forEach(t => t.classList.toggle('active', t.dataset.view === 'plain'));

            loadLyricsForCard(panel, songId, songTitle, songArtist, true, provider, customTitle, customArtist);
            return;
        }

        // 13. Save Personal Manual Lyrics
        const saveManualBtn = e.target.closest('.btn-save-manual-lyrics');
        if (saveManualBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const textarea = box.querySelector('.manual-lyrics-textarea');
            const statusSpan = box.querySelector('.manual-lyrics-status');
            const text = textarea ? textarea.value.trim() : '';
            if (!text) {
                showToast('Please type or paste lyrics before saving.', 'warning');
                return;
            }

            saveManualBtn.disabled = true;
            saveManualBtn.innerHTML = '<span class="lyrics-spinner" style="width:12px;height:12px;display:inline-block;vertical-align:middle;"></span> Saving...';

            try {
                const res = await fetch('api.php?action=save_manual_lyrics', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId, lyrics: text })
                });
                const resData = await res.json();
                if (!resData.success) {
                    showToast(resData.error || 'Failed to save manual lyrics.', 'danger');
                    return;
                }

                // Update cache
                let cached = cardLyricsCache.get(songId) || {};
                cached.plain_lyrics = text;
                cached.manual_lyrics = text;
                cached.is_manual = true;
                cached.provider = 'manual';
                cached.success = true;
                cardLyricsCache.set(songId, cached);

                if (statusSpan) {
                    statusSpan.textContent = 'Saved!';
                    setTimeout(() => { if (statusSpan) statusSpan.textContent = ''; }, 3000);
                }

                renderLyricsHeader(box, cached);
                showToast('Personal manual lyrics saved safely.', 'success');
            } catch (err) {
                console.error('Error saving manual lyrics:', err);
                showToast('Network error saving manual lyrics.', 'danger');
            } finally {
                saveManualBtn.disabled = false;
                saveManualBtn.textContent = 'Save My Lyrics';
            }
            return;
        }

        // 14. Clear Personal Manual Lyrics
        const clearManualBtn = e.target.closest('.btn-clear-manual-lyrics');
        if (clearManualBtn) {
            e.preventDefault();
            if (!confirm('Are you sure you want to clear your personal manual lyrics for this song?')) {
                return;
            }

            const box = panel.querySelector('.lyrics-box');
            const textarea = box.querySelector('.manual-lyrics-textarea');
            clearManualBtn.disabled = true;

            try {
                const res = await fetch('api.php?action=clear_manual_lyrics', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId })
                });
                const resData = await res.json();
                if (!resData.success) {
                    showToast(resData.error || 'Failed to clear manual lyrics.', 'danger');
                    return;
                }

                if (textarea) textarea.value = '';
                cardLyricsCache.delete(songId);
                showToast('Personal manual lyrics cleared.', 'info');

                // Reload automated lyrics and switch to plain tab
                const body = box.querySelector('.lyrics-body');
                const manualPanel = box.querySelector('.manual-lyrics-panel');
                if (manualPanel) manualPanel.style.display = 'none';
                if (body) body.style.display = 'block';
                box.querySelectorAll('.lyrics-tab[data-view]').forEach(t => t.classList.toggle('active', t.dataset.view === 'plain'));

                loadLyricsForCard(panel, songId, songTitle, songArtist, true);
            } catch (err) {
                console.error('Error clearing manual lyrics:', err);
                showToast('Network error clearing manual lyrics.', 'danger');
            } finally {
                clearManualBtn.disabled = false;
            }
            return;
        }

        // 15. Quick Action: Switch to Manual Lyrics Tab
        const openManualBtn = e.target.closest('.btn-open-manual-lyrics');
        if (openManualBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const manualTab = box ? box.querySelector('.lyrics-tab[data-view="manual"]') : null;
            if (manualTab) manualTab.click();
            return;
        }

        // 16. Quick Action: Retry with Lyrics.ovh
        const retryOvhBtn = e.target.closest('.btn-retry-lyrics-ovh');
        if (retryOvhBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const providerSelect = box ? box.querySelector('.lyrics-provider-select') : null;
            if (providerSelect) providerSelect.value = 'lyrics_ovh';
            loadLyricsForCard(panel, songId, songTitle, songArtist, true, 'lyrics_ovh');
            return;
        }

        // 17. Find Alternative Lyrics Candidates
        const altBtn = e.target.closest('.btn-lyrics-find-alt');
        if (altBtn) {
            e.preventDefault();
            const box = panel.querySelector('.lyrics-box');
            const body = box.querySelector('.lyrics-body');

            body.innerHTML = `
                <div class="lyrics-state-msg">
                    <span class="lyrics-spinner"></span>
                    <span>Searching LRCLIB candidates...</span>
                </div>
            `;

            try {
                const res = await fetch(`api.php?action=search_lyrics_candidates&title=${encodeURIComponent(songTitle)}&artist=${encodeURIComponent(songArtist)}`);
                const data = await res.json();

                if (!data.success || !data.candidates || data.candidates.length === 0) {
                    body.innerHTML = `
                        <div class="lyrics-state-msg">
                            <span>No alternative candidates found on LRCLIB.</span>
                            <button type="button" class="btn btn-xs btn-secondary btn-retry-lyrics" style="margin-top:0.4rem;">
                                Back to matched lyrics
                            </button>
                        </div>
                    `;
                    return;
                }

                renderCandidatesList(body, songId, data.candidates);

            } catch (err) {
                console.error(err);
                body.innerHTML = `<div class="lyrics-state-msg">Network error searching candidates.</div>`;
            }
            return;
        }

        // 18. Select Specific Candidate
        const candItem = e.target.closest('.candidate-item');
        if (candItem) {
            e.preventDefault();
            const lrclibId = parseInt(candItem.dataset.lrclibId, 10);
            const box = panel.querySelector('.lyrics-box');
            const body = box.querySelector('.lyrics-body');

            body.innerHTML = `
                <div class="lyrics-state-msg">
                    <span class="lyrics-spinner"></span>
                    <span>Loading selected recording lyrics...</span>
                </div>
            `;

            try {
                const res = await fetch('api.php?action=select_lyrics_candidate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId, lrclib_id: lrclibId })
                });

                const data = await res.json();
                if (!data.success) {
                    showToast(data.error || 'Failed to retrieve candidate.', 'danger');
                    return;
                }

                cardLyricsCache.set(songId, data);
                renderLyricsHeader(box, data);
                renderLyricsContent(body, data, 'plain');
                showToast('Lyrics candidate selected & saved!', 'success');

            } catch (err) {
                console.error(err);
                body.innerHTML = `<div class="lyrics-state-msg">Error loading candidate lyrics.</div>`;
            }
            return;
        }

        // 19. Retry Lyrics
        const retryBtn = e.target.closest('.btn-retry-lyrics');
        if (retryBtn) {
            e.preventDefault();
            loadLyricsForCard(panel, songId, songTitle, songArtist, true);
            return;
        }

        // 20. Jump Player to Timestamped Lyric Line (Bi-directional seeking)
        const syncedLine = e.target.closest('.lyrics-synced-line');
        if (syncedLine) {
            const sec = parseFloat(syncedLine.dataset.seconds);
            if (!isNaN(sec)) {
                seekYouTubePlayer(panel, songId, sec);
                const list = syncedLine.closest('.lyrics-synced-list');
                if (list) {
                    list.querySelectorAll('.lyrics-synced-line').forEach(l => l.classList.remove('active'));
                    syncedLine.classList.add('active');
                }
                const box = panel.querySelector('.lyrics-box');
                const body = box ? box.querySelector('.lyrics-body') : null;
                if (body) {
                    body._lastUserScrollTime = 0; // reset manual scroll pause
                    const containerHeight = body.clientHeight;
                    if (containerHeight > 0) {
                        const lineTop = getElementOffsetTopRelativeTo(syncedLine, body);
                        const lineHeight = syncedLine.offsetHeight || 24;
                        const targetScrollTop = Math.max(0, lineTop - (containerHeight / 2) + (lineHeight / 2));
                        if (typeof body.scrollTo === 'function') {
                            try {
                                body.scrollTo({ top: targetScrollTop, behavior: 'smooth' });
                            } catch (err) {
                                body.scrollTop = targetScrollTop;
                            }
                        } else {
                            body.scrollTop = targetScrollTop;
                        }
                    }
                }
            }
            return;
        }

        // 21. Auto-Scroll Toggle Button
        const autoScrollBtn = e.target.closest('.btn-autoscroll-toggle');
        if (autoScrollBtn) {
            e.preventDefault();
            autoScrollBtn.classList.toggle('active');
            const isActive = autoScrollBtn.classList.contains('active');
            autoScrollBtn.innerHTML = `<span class="dot">●</span> Auto-scroll: ${isActive ? 'ON' : 'OFF'}`;
            if (isActive) {
                const box = panel.querySelector('.lyrics-box');
                const body = box ? box.querySelector('.lyrics-body') : null;
                if (body) {
                    body._lastUserScrollTime = 0; // reset manual scroll pause
                }
                const player = ytPlayerMap.get(songId);
                const currentTime = (player && typeof player.getCurrentTime === 'function')
                    ? (() => { try { return player.getCurrentTime(); } catch (err) { return null; } })()
                    : (typeof panel._lastKnownPlaybackTime === 'number' ? panel._lastKnownPlaybackTime : null);
                if (typeof currentTime === 'number' && !isNaN(currentTime)) {
                    try {
                        updateActiveSyncedLyricLine(panel, currentTime, true);
                    } catch (err) {}
                }
            }
            return;
        }
    });
}

/**
 * Load lyrics on-demand via Multi-Source API (LRCLIB, Lyrics.ovh, Manual)
 */
async function loadLyricsForCard(panel, songId, title, artist, forceRefresh = false, provider = 'auto', customTitle = null, customArtist = null) {
    const box = panel.querySelector('.lyrics-box');
    const body = box.querySelector('.lyrics-body');
    const manualPanel = box.querySelector('.manual-lyrics-panel');
    const searchTitle = (customTitle !== null && customTitle !== undefined && customTitle !== '') ? customTitle : title;
    const searchArtist = (customArtist !== null && customArtist !== undefined && customArtist !== '') ? customArtist : artist;

    // Check in-memory cache
    if (!forceRefresh && cardLyricsCache.has(songId) && provider === 'auto' && !customTitle && !customArtist) {
        const cached = cardLyricsCache.get(songId);
        renderLyricsHeader(box, cached);
        const isManualView = box.querySelector('.lyrics-tab[data-view="manual"]')?.classList.contains('active');
        if (!isManualView) {
            if (manualPanel) manualPanel.style.display = 'none';
            if (body) body.style.display = 'block';
            renderLyricsContent(body, cached, 'plain');
        }
        return;
    }

    body.innerHTML = `
        <div class="lyrics-state-msg">
            <span class="lyrics-spinner"></span>
            <span>Searching lyrics providers...</span>
        </div>
    `;

    try {
        const refreshParam = forceRefresh ? '&refresh=1' : '';
        const providerParam = provider ? `&provider=${encodeURIComponent(provider)}` : '';
        const titleParam = customTitle ? `&custom_title=${encodeURIComponent(customTitle)}` : '';
        const artistParam = customArtist ? `&custom_artist=${encodeURIComponent(customArtist)}` : '';

        const url = `api.php?action=get_lyrics&song_id=${songId}&title=${encodeURIComponent(searchTitle)}&artist=${encodeURIComponent(searchArtist)}${refreshParam}${providerParam}${titleParam}${artistParam}`;
        const res = await fetch(url);
        const data = await res.json();

        // 1. Success Exact or Cached Match (or Manual Lyrics)
        if (data.success && (data.plain_lyrics || data.synced_lyrics || data.instrumental)) {
            cardLyricsCache.set(songId, data);
            renderLyricsHeader(box, data);
            const isManualView = box.querySelector('.lyrics-tab[data-view="manual"]')?.classList.contains('active');
            if (!isManualView) {
                if (manualPanel) manualPanel.style.display = 'none';
                if (body) body.style.display = 'block';
                renderLyricsContent(body, data, 'plain');
            }
            return;
        }

        // 2. Ambiguous Candidates Found (from LRCLIB search)
        if (data.match_type === 'candidates' && Array.isArray(data.candidates)) {
            renderCandidatesList(body, songId, data.candidates);
            return;
        }

        // 3. Error / Timeout / Rate Limit / Not Found Handling
        const googleUrl = 'https://www.google.com/search?q=' + encodeURIComponent(`${searchTitle} ${searchArtist} lyrics`);
        const statusType = data.status || data.error_type || 'not_found';

        let statusTitle = '🔍 No lyrics match found.';
        let statusSub = 'Automated search across providers returned no match.';
        let icon = '🔍';

        if (statusType === 'timeout') {
            icon = '⏱️';
            statusTitle = 'Provider request timed out.';
            statusSub = 'LRCLIB or fallback took too long to respond. You can retry or write personal notes.';
        } else if (statusType === 'rate_limited' || statusType === 'overloaded') {
            icon = '⏳';
            statusTitle = 'Provider rate limit reached.';
            statusSub = escapeHtml(data.message || 'Service is busy. Retry or use manual entry.');
        } else if (statusType === 'unavailable') {
            icon = '🔌';
            statusTitle = 'Lyrics service unavailable.';
            statusSub = 'Remote lyrics providers could not be reached.';
        }

        body.innerHTML = `
            <div class="lyrics-state-msg">
                <span>${icon} <strong>${statusTitle}</strong></span>
                <span class="text-xs text-muted">${statusSub}</span>
                <div style="display:flex; flex-wrap:wrap; gap:0.4rem; justify-content:center; margin-top:0.6rem;">
                    <button type="button" class="btn btn-xs btn-primary-subtle btn-open-manual-lyrics">✏️ Enter Manual Lyrics</button>
                    <button type="button" class="btn btn-xs btn-secondary btn-lyrics-toggle-override">🔍 Edit Search</button>
                    ${provider !== 'lyrics_ovh' ? '<button type="button" class="btn btn-xs btn-secondary btn-retry-lyrics-ovh">Try Lyrics.ovh</button>' : ''}
                    <button type="button" class="btn btn-xs btn-secondary btn-retry-lyrics">Retry</button>
                    <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-xs btn-secondary">Google ↗</a>
                </div>
            </div>
        `;

    } catch (err) {
        console.error('Fetch Lyrics Error:', err);
        const googleUrl = 'https://www.google.com/search?q=' + encodeURIComponent(`${searchTitle} ${searchArtist} lyrics`);
        body.innerHTML = `
            <div class="lyrics-state-msg">
                <span>⚠️ Network error connecting to lyrics backend.</span>
                <div style="display:flex; gap:0.4rem; margin-top:0.5rem;">
                    <button type="button" class="btn btn-xs btn-primary-subtle btn-open-manual-lyrics">✏️ Enter Manual Lyrics</button>
                    <button type="button" class="btn btn-xs btn-retry-lyrics">Retry</button>
                    <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" class="link-external">Google ↗</a>
                </div>
            </div>
        `;
    }
}

/**
 * Render Header with Attribution and Tabs
 */
function renderLyricsHeader(box, data) {
    const attr = box.querySelector('.lyrics-attribution');
    if (!attr) return;

    let providerBadge = '';
    let providerName = '';
    if (data.is_manual || data.provider === 'manual') {
        providerBadge = `<span class="lyrics-provider-badge badge-manual">Manual</span>`;
        providerName = `Personal Notes`;
    } else if (data.provider === 'lyrics_ovh') {
        providerBadge = `<span class="lyrics-provider-badge badge-lyrics_ovh">Lyrics.ovh</span>`;
        providerName = `<a href="https://lyrics.ovh" target="_blank" rel="noopener noreferrer">Lyrics.ovh</a>`;
    } else {
        providerBadge = `<span class="lyrics-provider-badge badge-lrclib">LRCLIB</span>`;
        providerName = `<a href="https://lrclib.net" target="_blank" rel="noopener noreferrer">LRCLIB</a>`;
    }

    let text = `${providerBadge}<span class="attr-text">Lyrics via ${providerName}</span>`;
    if (data.album_name) {
        text += ` • <em>${escapeHtml(data.album_name)}</em>`;
    }
    if (data.duration) {
        const mins = Math.floor(data.duration / 60);
        const secs = Math.floor(data.duration % 60);
        text += ` • ${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    if (data.synced_lyrics) {
        text += ` • <button type="button" class="btn-autoscroll-toggle active" title="Toggle automatic lyrics scrolling as music plays"><span class="dot">●</span> Auto-scroll: ON</button>`;
    }

    attr.innerHTML = text;

    // Enable/disable synced tab
    const syncedTab = box.querySelector('.lyrics-tab[data-view="synced"]');
    if (syncedTab) {
        const hasSynced = Boolean(data.synced_lyrics && data.synced_lyrics.trim().length > 0);
        syncedTab.disabled = !hasSynced;
        syncedTab.classList.toggle('disabled', !hasSynced);
        syncedTab.style.opacity = hasSynced ? '1' : '0.4';
        syncedTab.style.cursor = hasSynced ? 'pointer' : 'not-allowed';
        syncedTab.title = hasSynced ? 'View timestamped lyrics' : 'Timed lyrics not available for this recording';
    }

    // Populate manual textarea if manual lyrics exist
    const manualTextarea = box.querySelector('.manual-lyrics-textarea');
    if (manualTextarea && data.manual_lyrics && !manualTextarea.value.trim()) {
        manualTextarea.value = data.manual_lyrics;
    }
}

/**
 * Render Lyrics Content (Plain vs Synced vs Instrumental)
 */
function renderLyricsContent(body, data, view = 'plain') {
    if (data.instrumental) {
        body.className = 'lyrics-body';
        body.innerHTML = `
            <div class="lyrics-state-msg">
                <span style="font-size: 1.5rem;">🎼</span>
                <strong style="color: var(--text-primary);">Instrumental Recording</strong>
                <span class="text-xs text-muted">This piece has been identified as an instrumental performance with no lyrical vocals.</span>
            </div>
        `;
        return;
    }

    if (view === 'synced' && data.synced_lyrics) {
        const lines = parseSyncedLyrics(data.synced_lyrics);
        body.className = 'lyrics-body';
        let html = '<div class="lyrics-synced-list">';
        lines.forEach(l => {
            html += `
                <div class="lyrics-synced-line" data-seconds="${l.seconds}" title="Click timestamp to jump player">
                    <span class="lyrics-synced-time">[${escapeHtml(l.timeStr)}]</span>
                    <span class="lyrics-synced-text">${escapeHtml(l.text)}</span>
                </div>
            `;
        });
        html += '</div>';
        body.innerHTML = html;
        return;
    }

    // Default: Plain lyrics
    body.className = 'lyrics-body plain';
    let plainText = data.plain_lyrics;
    if (!plainText && data.synced_lyrics) {
        // Cleanly strip timestamp brackets [mm:ss.xx] so plain text view is readable
        plainText = data.synced_lyrics.replace(/^\[\d{2}:\d{2}(?:\.\d+)?\]\s*/gm, '');
    }
    body.textContent = plainText || 'No plain lyrics text available.';
}

/**
 * Render Ambiguous Candidate List with Echo Music Ranking Heuristics
 */
function renderCandidatesList(body, songId, candidates) {
    let html = `
        <div style="font-size:0.775rem; color:#818cf8; font-weight:700; margin-bottom:0.5rem; display:flex; justify-content:space-between; align-items:center;">
            <span>Multiple recordings found. Ranked by match accuracy:</span>
        </div>
        <div class="lyrics-candidates-list">
    `;

    candidates.forEach((c, idx) => {
        let durStr = '';
        if (c.duration) {
            const m = Math.floor(c.duration / 60);
            const s = Math.floor(c.duration % 60);
            durStr = ` (${m}:${s < 10 ? '0' : ''}${s})`;
        }
        if (c.duration_delta !== null && c.duration_delta !== undefined) {
            durStr += ` [Δ ${c.duration_delta}s]`;
        }

        const isTop = idx === 0;
        const syncedBadge = c.has_synced ? '⏱ Synced' : '📄 Plain';
        const topBadge = isTop ? '<span class="badge" style="background:rgba(99,102,241,0.25); color:#a5b4fc; font-size:0.65rem; margin-right:4px;">★ Best Match</span>' : '';

        html += `
            <div class="candidate-item" data-lrclib-id="${c.id}" title="Use this lyrics version" style="${isTop ? 'border-color:rgba(129,140,248,0.5);' : ''}">
                <div class="candidate-meta">
                    <div class="candidate-title">${topBadge}${escapeHtml(c.track_name)}</div>
                    <div class="candidate-sub">
                        ${escapeHtml(c.artist_name)} • ${escapeHtml(c.album_name || 'Single')}${durStr}
                    </div>
                </div>
                <div style="font-size:0.7rem; color:var(--text-muted); text-align:right;">
                    <span class="badge" style="font-size:0.68rem; padding:0.15rem 0.4rem;">${syncedBadge}</span>
                    <div style="color:var(--primary); font-weight:700; margin-top:2px;">Select &rarr;</div>
                </div>
            </div>
        `;
    });

    html += '</div>';
    body.className = 'lyrics-body';
    body.innerHTML = html;
}

/**
 * Parse LRCLIB Synced Lyrics Format [mm:ss.xx] Lyrics
 */
function parseSyncedLyrics(lrcText) {
    if (!lrcText) return [];
    const lines = lrcText.split('\n');
    const result = [];
    const regex = /^\[(\d{2}):(\d{2}(?:\.\d+)?)\](.*)$/;

    lines.forEach(line => {
        const match = regex.exec(line.trim());
        if (match) {
            const minutes = parseInt(match[1], 10);
            const seconds = parseFloat(match[2]);
            const totalSeconds = minutes * 60 + seconds;
            const text = match[3].trim();
            if (text) {
                result.push({
                    timeStr: `${match[1]}:${match[2].substring(0, 2)}`,
                    seconds: totalSeconds,
                    text: text
                });
            }
        }
    });

    return result;
}

/**
 * Global Quick Lyrics Modal (Accessible across Library, Discovery & All Pages)
 */
function initGlobalQuickLyricsModal() {
    const modal = document.getElementById('globalLyricsModal');
    if (!modal) return;

    const titleEl = document.getElementById('globalLyricsTitle');
    const artistEl = document.getElementById('globalLyricsArtist');
    const bodyEl = document.getElementById('globalLyricsBody');
    const ytLink = document.getElementById('globalLyricsYtLink');
    const ytmLink = document.getElementById('globalLyricsYtmLink');
    const plainTab = document.getElementById('globalLyricsPlainTab');
    const syncedTab = document.getElementById('globalLyricsSyncedTab');
    const closeBtn = document.getElementById('closeGlobalLyricsModal');
    const dismissBtn = document.getElementById('btnDismissGlobalLyrics');

    let currentLyricsData = null;
    let currentSongId = 0;

    function closeModal() {
        modal.classList.remove('active');
        modal.style.display = 'none';
        currentLyricsData = null;
        currentSongId = 0;
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    if (plainTab) {
        plainTab.addEventListener('click', () => {
            plainTab.classList.add('active');
            if (syncedTab) syncedTab.classList.remove('active');
            if (currentLyricsData) {
                renderLyricsContent(bodyEl, currentLyricsData, 'plain');
            }
        });
    }

    if (syncedTab) {
        syncedTab.addEventListener('click', () => {
            if (syncedTab.disabled || !currentLyricsData || !currentLyricsData.synced_lyrics) {
                return;
            }
            syncedTab.classList.add('active');
            if (plainTab) plainTab.classList.remove('active');
            renderLyricsContent(bodyEl, currentLyricsData, 'synced');
        });
    }

    // Candidate selection inside quick lyrics modal
    bodyEl.addEventListener('click', async (e) => {
        const candItem = e.target.closest('.candidate-item');
        if (!candItem) return;

        e.preventDefault();
        const lrclibId = parseInt(candItem.dataset.lrclibId, 10);
        if (!lrclibId || !currentSongId) return;

        bodyEl.innerHTML = `
            <div class="lyrics-state-msg">
                <span class="lyrics-spinner"></span>
                <span>Loading selected recording lyrics...</span>
            </div>
        `;

        try {
            const res = await fetch('api.php?action=select_lyrics_candidate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': getCsrfToken()
                },
                body: JSON.stringify({ song_id: currentSongId, lrclib_id: lrclibId })
            });

            const data = await res.json();
            if (!data.success) {
                showToast(data.error || 'Failed to retrieve candidate.', 'danger');
                return;
            }

            currentLyricsData = data;
            cardLyricsCache.set(currentSongId, data);

            renderLyricsContent(bodyEl, data, 'plain');
            if (plainTab) plainTab.classList.add('active');
            if (syncedTab) {
                syncedTab.classList.remove('active');
                const hasSynced = Boolean(data.synced_lyrics && data.synced_lyrics.trim().length > 0);
                syncedTab.disabled = !hasSynced;
                syncedTab.classList.toggle('disabled', !hasSynced);
                syncedTab.style.opacity = hasSynced ? '1' : '0.4';
                syncedTab.style.cursor = hasSynced ? 'pointer' : 'not-allowed';
                syncedTab.title = hasSynced ? 'View timestamped lyrics' : 'No timestamped lyrics available';
            }
            showToast('Lyrics candidate selected & saved!', 'success');
        } catch (err) {
            console.error('Candidate selection error:', err);
            bodyEl.innerHTML = `<div class="lyrics-state-msg">Error loading candidate lyrics.</div>`;
        }
    });

    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.btn-lyrics-quick-view, .btn-quick-lyrics, .btn-shelf-lyrics');
        if (!btn) return;

        e.preventDefault();
        const row = btn.closest('tr');
        const songId = parseInt(btn.dataset.songId || row?.dataset?.songId, 10);
        const title = btn.dataset.songTitle || row?.dataset?.songTitle || 'Song';
        const artist = btn.dataset.songArtist || row?.dataset?.songArtist || '';
        currentSongId = songId;

        titleEl.textContent = title;
        artistEl.textContent = artist;

        const cleanArtist = (artist !== 'Unknown Artist') ? artist : '';
        const q = encodeURIComponent(`${title} ${cleanArtist}`);
        if (ytLink) ytLink.href = `https://www.youtube.com/results?search_query=${q}+official+audio`;
        if (ytmLink) ytmLink.href = `https://music.youtube.com/search?q=${q}`;

        if (plainTab) plainTab.classList.add('active');
        if (syncedTab) {
            syncedTab.classList.remove('active');
            syncedTab.disabled = true;
            syncedTab.classList.add('disabled');
            syncedTab.style.opacity = '0.4';
            syncedTab.style.cursor = 'not-allowed';
            syncedTab.title = 'Checking timestamped lyrics...';
        }

        bodyEl.className = 'lyrics-body plain';
        bodyEl.innerHTML = `
            <div class="lyrics-state-msg">
                <span class="lyrics-spinner"></span>
                <span>Fetching lyrics from LRCLIB...</span>
            </div>
        `;

        modal.style.display = 'flex';
        modal.classList.add('active');

        try {
            const res = await fetch(`api.php?action=get_lyrics&song_id=${songId}&title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`);
            const data = await res.json();
            currentLyricsData = data;

            if (data.success && (data.plain_lyrics || data.synced_lyrics || data.instrumental)) {
                cardLyricsCache.set(songId, data);
                renderLyricsContent(bodyEl, data, 'plain');
                if (syncedTab) {
                    const hasSynced = Boolean(data.synced_lyrics && data.synced_lyrics.trim().length > 0);
                    syncedTab.disabled = !hasSynced;
                    syncedTab.classList.toggle('disabled', !hasSynced);
                    syncedTab.style.opacity = hasSynced ? '1' : '0.4';
                    syncedTab.style.cursor = hasSynced ? 'pointer' : 'not-allowed';
                    syncedTab.title = hasSynced ? 'View timestamped lyrics' : 'No timestamped lyrics available';
                }
            } else if (data.match_type === 'candidates' && Array.isArray(data.candidates) && data.candidates.length > 0) {
                renderCandidatesList(bodyEl, songId, data.candidates);
                if (syncedTab) {
                    syncedTab.disabled = true;
                    syncedTab.classList.add('disabled');
                    syncedTab.style.opacity = '0.4';
                    syncedTab.style.cursor = 'not-allowed';
                    syncedTab.title = 'Select a lyrics recording below';
                }
            } else if (data.status === 'overloaded' || data.status === 'rate_limited') {
                bodyEl.innerHTML = `
                    <div class="lyrics-state-msg">
                        <span>⏳ ${escapeHtml(data.message || 'Lyrics service is busy. Please try again in a moment.')}</span>
                    </div>
                `;
            } else {
                const googleSearch = `https://www.google.com/search?q=${encodeURIComponent(title + ' ' + artist + ' lyrics')}`;
                bodyEl.innerHTML = `
                    <div class="lyrics-state-msg">
                        <span>🔍 No lyrics match found on LRCLIB.</span>
                        <div style="margin-top:0.5rem;">
                            <a href="${googleSearch}" target="_blank" rel="noopener noreferrer" class="btn btn-xs btn-primary-subtle">
                                Search Google Lyrics ↗
                            </a>
                        </div>
                    </div>
                `;
            }
        } catch (err) {
            console.error('Quick lyrics error:', err);
            bodyEl.innerHTML = `<div class="lyrics-state-msg">Error connecting to lyrics service.</div>`;
        }
    });
}

/**
 * ==========================================================================
 * AFM#2 — Appearance & Theme Customization Modal
 * Controls Midnight Ember, Vintage Paper, Oceanic, Quiet Minimal themes,
 * atmospheric photography, artwork blur, gradients, opacity, and layouts.
 * ==========================================================================
 */
function initAppearanceModal() {
    const modal = document.getElementById('appearanceModal');
    const openBtn = document.getElementById('btnOpenAppearance');
    const closeBtn = document.getElementById('closeAppearanceModal');
    const cancelBtn = document.getElementById('btnCancelAppearance');
    const saveBtn = document.getElementById('btnSaveAppearance');
    const resetBtn = document.getElementById('btnResetAppearance');
    const compactToggle = document.getElementById('compactLayoutToggle');

    if (!modal || !openBtn) return;

    let initialPrefs = {
        theme: 'midnight_ember',
        bg_style: 'atmospheric',
        player_layout: 'expanded',
        bg_overlay_opacity: 70
    };

    function readDomPrefs() {
        const theme = document.documentElement.getAttribute('data-theme') || 'midnight_ember';
        const bgStyle = document.documentElement.getAttribute('data-bg-style') || 'atmospheric';
        const layout = document.documentElement.getAttribute('data-player-layout') || 'expanded';
        const rawOpacity = document.documentElement.style.getPropertyValue('--bg-overlay-opacity');
        const opacity = rawOpacity ? Math.round(parseFloat(rawOpacity) * 100) : 70;
        return { theme, bg_style: bgStyle, player_layout: layout, bg_overlay_opacity: opacity };
    }

    function syncModalUI(prefs) {
        document.querySelectorAll('.curated-theme-card').forEach(card => {
            card.classList.toggle('active', card.getAttribute('data-theme-val') === prefs.theme);
        });

        if (compactToggle) {
            compactToggle.checked = (prefs.player_layout === 'compact');
        }
    }

    function applyDomPrefs(prefs) {
        document.documentElement.setAttribute('data-theme', prefs.theme);
        document.documentElement.setAttribute('data-bg-style', prefs.bg_style);
        document.documentElement.setAttribute('data-player-layout', prefs.player_layout);
        const dec = (prefs.bg_overlay_opacity / 100).toFixed(2);
        document.documentElement.style.setProperty('--bg-overlay-opacity', dec);
    }

    // Open modal
    openBtn.addEventListener('click', (e) => {
        e.preventDefault();
        initialPrefs = readDomPrefs();
        syncModalUI(initialPrefs);
        modal.classList.add('active');
    });

    // Close / Cancel modal
    function closeModal(revert = false) {
        if (revert) {
            applyDomPrefs(initialPrefs);
        }
        modal.classList.remove('active');
    }

    if (closeBtn) closeBtn.addEventListener('click', () => closeModal(true));
    if (cancelBtn) cancelBtn.addEventListener('click', () => closeModal(true));

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(true);
    });

    // Live theme card selection with instant live preview of colors, background, and opacity
    document.querySelectorAll('.curated-theme-card').forEach(card => {
        card.addEventListener('click', () => {
            const theme = card.getAttribute('data-theme-val');
            const bgStyle = card.getAttribute('data-bg-val') || 'atmospheric';
            const opacity = parseInt(card.getAttribute('data-opacity-val') || '70', 10);

            document.querySelectorAll('.curated-theme-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            const currentLayout = compactToggle && compactToggle.checked ? 'compact' : 'expanded';
            applyDomPrefs({
                theme: theme,
                bg_style: bgStyle,
                player_layout: currentLayout,
                bg_overlay_opacity: opacity
            });
        });
    });

    // Compact layout toggle
    if (compactToggle) {
        compactToggle.addEventListener('change', () => {
            const layout = compactToggle.checked ? 'compact' : 'expanded';
            document.documentElement.setAttribute('data-player-layout', layout);
        });
    }

    // Save preferences
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const current = readDomPrefs();
            saveBtn.disabled = true;
            saveBtn.textContent = 'Saving...';

            try {
                const res = await fetch('api.php?action=save_preferences', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify(current)
                });
                const data = await res.json();
                saveBtn.disabled = false;
                saveBtn.textContent = 'Save Theme';

                if (data.success) {
                    initialPrefs = current;
                    showToast('Theme updated successfully!', 'success');
                    closeModal(false);
                } else {
                    showToast(data.error || 'Failed to save theme.', 'danger');
                }
            } catch (err) {
                saveBtn.disabled = false;
                saveBtn.textContent = 'Save Theme';
                console.error('Save appearance error:', err);
                showToast('Network error while saving theme.', 'danger');
            }
        });
    }

    // Reset preferences to default
    if (resetBtn) {
        resetBtn.addEventListener('click', async () => {
            if (!confirm('Reset to default Midnight Ember theme?')) return;

            resetBtn.disabled = true;
            try {
                const res = await fetch('api.php?action=reset_preferences', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    }
                });
                const data = await res.json();
                resetBtn.disabled = false;

                if (data.success) {
                    const defs = data.preferences || {
                        theme: 'midnight_ember',
                        bg_style: 'atmospheric',
                        player_layout: 'expanded',
                        bg_overlay_opacity: 70
                    };
                    applyDomPrefs(defs);
                    initialPrefs = defs;
                    syncModalUI(defs);
                    showToast('Restored default Midnight Ember theme.', 'success');
                    closeModal(false);
                } else {
                    showToast(data.error || 'Failed to reset theme.', 'danger');
                }
            } catch (err) {
                resetBtn.disabled = false;
                console.error('Reset appearance error:', err);
                showToast('Network error while resetting theme.', 'danger');
            }
        });
    }
}

/**
 * ==========================================================================
 * AFM#2 — Album Artwork Discovery & Fallback Picker Modal
 * Discovers Cover Art Archive (MusicBrainz), Openverse CC images, and presets.
 * Remembers confirmed user selection.
 * ==========================================================================
 */
function initArtworkPickerModal() {
    const modal = document.getElementById('artworkModal');
    const closeBtn = document.getElementById('closeArtworkModal');
    const dismissBtn = document.getElementById('btnCloseArtworkModal');
    const statusEl = document.getElementById('artworkSearchStatus');
    const gridEl = document.getElementById('artworkCandidatesGrid');
    const customInput = document.getElementById('customArtworkUrlInput');
    const applyCustomBtn = document.getElementById('btnApplyCustomArtwork');
    const removeBtn = document.getElementById('btnRemoveArtwork');

    if (!modal) return;

    let activeSongId = 0;
    let activeCardEl = null;

    // Trigger buttons on scorecards or cards
    document.addEventListener('click', async (e) => {
        const trigger = e.target.closest('.btn-trigger-artwork-picker');
        if (!trigger) return;

        e.preventDefault();
        const songId = parseInt(trigger.getAttribute('data-song-id'), 10);
        const title = trigger.getAttribute('data-song-title') || '';
        const artist = trigger.getAttribute('data-song-artist') || '';

        activeSongId = songId;
        activeCardEl = trigger.closest('.scorecard-card') || trigger.closest('.scorecard-wrapper');

        const titleEl = document.getElementById('artworkModalTitle');
        const descEl = document.getElementById('artworkModalSongDesc');
        if (titleEl) titleEl.textContent = `Artwork for "${title}"`;
        if (descEl) descEl.textContent = artist ? `By ${artist}` : 'AFM#2 Contender';

        if (statusEl) {
            statusEl.style.display = 'flex';
            statusEl.innerHTML = `
                <span class="lyrics-spinner"></span>
                <span>Searching Cover Art Archive &amp; Openverse...</span>
            `;
        }
        if (gridEl) {
            gridEl.style.display = 'none';
            gridEl.innerHTML = '';
        }
        if (customInput) customInput.value = '';
        if (removeBtn) removeBtn.style.display = 'inline-block';

        modal.classList.add('active');

        try {
            const res = await fetch(`api.php?action=search_artwork_candidates&title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`);
            const data = await res.json();

            if (statusEl) statusEl.style.display = 'none';

            if (data.success && data.candidates && data.candidates.length > 0) {
                renderArtworkCandidates(data.candidates, title, artist);
            } else {
                if (statusEl) {
                    statusEl.style.display = 'flex';
                    statusEl.innerHTML = `<span>No candidate covers found from external archives. You can enter a custom image URL below.</span>`;
                }
            }
        } catch (err) {
            console.error('Artwork search error:', err);
            if (statusEl) {
                statusEl.style.display = 'flex';
                statusEl.innerHTML = `<span>Error retrieving candidates. You can enter a custom image URL below.</span>`;
            }
        }
    });

    function renderArtworkCandidates(candidates, title, artist) {
        if (!gridEl) return;
        gridEl.innerHTML = '';
        gridEl.style.display = 'grid';

        candidates.forEach(cand => {
            const card = document.createElement('div');
            card.className = 'candidate-artwork-card';

            const sourceLabel = cand.source === 'musicbrainz' 
                ? 'Cover Art Archive' 
                : (cand.source === 'openverse' ? 'Openverse CC' : 'Atmospheric Preset');

            const licenseLabel = cand.license || 'License Attached';
            const thumbUrl = cand.thumbnail_url || cand.image_url;

            card.innerHTML = `
                <img src="${escapeHtml(thumbUrl)}" 
                     alt="${escapeHtml(cand.title || title)}" 
                     class="candidate-thumb" 
                     loading="lazy"
                     onerror="this.onerror=null; this.src='assets/img/artwork-fallback.svg';">
                <div class="candidate-card-body">
                    <div class="candidate-card-source">
                        <span>${escapeHtml(sourceLabel)}</span>
                        <span>${escapeHtml(licenseLabel)}</span>
                    </div>
                    <div class="candidate-card-title" title="${escapeHtml(cand.title || title)}">
                        ${escapeHtml(cand.title || title)}
                    </div>
                    <div class="candidate-card-creator">
                        ${escapeHtml(cand.creator || artist || 'Music Archive')}
                    </div>
                    <button type="button" class="btn-select-artwork">
                        Confirm This Artwork
                    </button>
                </div>
            `;

            const selectBtn = card.querySelector('.btn-select-artwork');
            selectBtn.addEventListener('click', () => confirmArtworkSelection(cand));

            gridEl.appendChild(card);
        });
    }

    async function confirmArtworkSelection(artworkData) {
        if (!activeSongId) return;

        try {
            const res = await fetch('api.php?action=confirm_artwork', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': getCsrfToken()
                },
                body: JSON.stringify({
                    song_id: activeSongId,
                    artwork: artworkData
                })
            });
            const data = await res.json();

            if (data.success) {
                showToast('Album artwork confirmed and saved!', 'success');
                // Update live card on page
                if (activeCardEl) {
                    const img = activeCardEl.querySelector('.tactile-artwork-img');
                    if (img) img.src = artworkData.image_url || artworkData.thumbnail_url;
                }
                modal.classList.remove('active');
            } else {
                showToast(data.error || 'Failed to confirm artwork.', 'danger');
            }
        } catch (err) {
            console.error('Confirm artwork error:', err);
            showToast('Network error while saving confirmed artwork.', 'danger');
        }
    }

    // Custom URL confirmation
    if (applyCustomBtn && customInput) {
        applyCustomBtn.addEventListener('click', () => {
            const url = customInput.value.trim();
            if (!url) {
                showToast('Please enter a valid image URL.', 'danger');
                return;
            }
            confirmArtworkSelection({
                source: 'custom',
                image_url: url,
                thumbnail_url: url,
                title: 'Custom Artwork',
                creator: 'User Specified',
                license: 'Personal Use'
            });
        });
    }

    // Remove artwork
    if (removeBtn) {
        removeBtn.addEventListener('click', async () => {
            if (!activeSongId) return;
            try {
                const res = await fetch('api.php?action=remove_artwork', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: activeSongId })
                });
                const data = await res.json();
                if (data.success) {
                    showToast('Artwork reset to theme fallback.', 'info');
                    if (activeCardEl) {
                        const img = activeCardEl.querySelector('.tactile-artwork-img');
                        if (img) img.src = 'assets/img/artwork-fallback.svg';
                    }
                    modal.classList.remove('active');
                } else {
                    showToast(data.error || 'Failed to remove artwork.', 'danger');
                }
            } catch (err) {
                console.error('Remove artwork error:', err);
            }
        });
    }

    // Modal closing
    if (closeBtn) closeBtn.addEventListener('click', () => modal.classList.remove('active'));
    if (dismissBtn) dismissBtn.addEventListener('click', () => modal.classList.remove('active'));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });
}

/**
 * Library View Mode (One Unified Compact Song List)
 */
function initLibraryViewToggle() {
    const tableView = document.getElementById('libraryTableView');
    if (tableView) {
        tableView.style.display = '';
    }
}

/**
 * Library Song Management: Add (Manual or YouTube), Edit, and Delete
 */
function initSongManagement() {
    // 1. ADD SONG MODAL
    const addModal = document.getElementById('addSongModal');
    const openAddBtn = document.getElementById('btnOpenAddSongModal');
    const closeAddBtn = document.getElementById('btnCloseAddSongModal');
    const cancelAddBtn = document.getElementById('btnCancelAddSong');
    const submitAddBtn = document.getElementById('btnSubmitAddSong');

    const tabBtnYt = document.getElementById('tabBtnYt');
    const tabBtnManual = document.getElementById('tabBtnManual');
    const paneYt = document.getElementById('paneYt');
    const paneManual = document.getElementById('paneManual');

    const ytExtractUrl = document.getElementById('ytExtractUrl');
    const btnExtractYt = document.getElementById('btnExtractYt');
    const ytExtractLoading = document.getElementById('ytExtractLoading');
    const ytExtractPreview = document.getElementById('ytExtractPreview');
    const ytPreviewThumb = document.getElementById('ytPreviewThumb');
    const ytExtractedTitle = document.getElementById('ytExtractedTitle');
    const ytExtractedArtist = document.getElementById('ytExtractedArtist');
    const ytPreviewChannel = document.getElementById('ytPreviewChannel');
    const ytPreviewVid = document.getElementById('ytPreviewVid');
    const ytDiscoveryStatus = document.getElementById('ytDiscoveryStatus');

    const manualTitle = document.getElementById('manualTitle');
    const manualArtist = document.getElementById('manualArtist');
    const manualYtUrl = document.getElementById('manualYtUrl');
    const manualDiscoveryStatus = document.getElementById('manualDiscoveryStatus');
    const addSongError = document.getElementById('addSongError');

    let activeAddTab = 'yt';

    const ytExistingSongNotice = document.getElementById('ytExistingSongNotice');
    const ytExistingSongTitle = document.getElementById('ytExistingSongTitle');
    const ytExistingSongDesc = document.getElementById('ytExistingSongDesc');

    const manualExistingSongNotice = document.getElementById('manualExistingSongNotice');
    const manualExistingSongTitle = document.getElementById('manualExistingSongTitle');
    const manualExistingSongDesc = document.getElementById('manualExistingSongDesc');

    let currentMatchedSongId = null;

    function resetAddModal() {
        if (ytExtractUrl) ytExtractUrl.value = '';
        if (ytExtractPreview) ytExtractPreview.style.display = 'none';
        if (ytExtractLoading) ytExtractLoading.style.display = 'none';
        if (ytExtractedTitle) ytExtractedTitle.value = '';
        if (ytExtractedArtist) ytExtractedArtist.value = '';
        if (manualTitle) manualTitle.value = '';
        if (manualArtist) manualArtist.value = '';
        if (manualYtUrl) manualYtUrl.value = '';
        if (addSongError) {
            addSongError.style.display = 'none';
            addSongError.textContent = '';
        }
        hideExistingNotice();
        switchAddTab('yt');
    }

    function hideExistingNotice() {
        currentMatchedSongId = null;
        if (ytExistingSongNotice) ytExistingSongNotice.style.display = 'none';
        if (manualExistingSongNotice) manualExistingSongNotice.style.display = 'none';
        if (submitAddBtn) submitAddBtn.textContent = 'Save to Catalogue';
    }

    function showExistingNotice(match, mode = 'yt') {
        currentMatchedSongId = match.song_id;
        const targetNotice = mode === 'yt' ? ytExistingSongNotice : manualExistingSongNotice;
        const targetTitle = mode === 'yt' ? ytExistingSongTitle : manualExistingSongTitle;
        const targetDesc = mode === 'yt' ? ytExistingSongDesc : manualExistingSongDesc;

        if (targetTitle) {
            targetTitle.textContent = `Matches Existing Catalogue Track #${match.song_id}:`;
        }
        if (targetDesc) {
            const artistPart = match.artist && match.artist !== 'Unknown Artist' ? ` by ${escapeHtml(match.artist)}` : '';
            targetDesc.innerHTML = `<strong>"${escapeHtml(match.title || '')}"</strong>${artistPart}. Saving will update this record with your link and review status instead of creating a duplicate.`;
        }
        if (targetNotice) {
            targetNotice.style.display = 'flex';
        }
        if (submitAddBtn) {
            submitAddBtn.textContent = `Save & Update Track #${match.song_id}`;
        }
    }

    let matchCheckTimeout = null;
    function checkExistingTrackMatch(title, artist, mode = 'yt') {
        clearTimeout(matchCheckTimeout);
        const cleanTitle = (title || '').trim();
        if (!cleanTitle) {
            hideExistingNotice();
            return;
        }

        matchCheckTimeout = setTimeout(async () => {
            try {
                const res = await fetch(`api.php?action=find_existing_song&title=${encodeURIComponent(cleanTitle)}&artist=${encodeURIComponent((artist || '').trim())}`);
                const data = await res.json();
                if (data.success && data.match) {
                    showExistingNotice(data.match, mode);
                } else {
                    hideExistingNotice();
                }
            } catch (e) {
                // Ignore background check failure
            }
        }, 250);
    }

    function switchAddTab(tab) {
        activeAddTab = tab;
        if (tabBtnYt && tabBtnManual && paneYt && paneManual) {
            tabBtnYt.classList.toggle('active', tab === 'yt');
            tabBtnManual.classList.toggle('active', tab === 'manual');
            paneYt.style.display = tab === 'yt' ? 'block' : 'none';
            paneManual.style.display = tab === 'manual' ? 'block' : 'none';
        }
        // Re-check duplicate notice for active tab
        if (tab === 'yt') {
            const title = ytExtractedTitle ? ytExtractedTitle.value : '';
            const artist = ytExtractedArtist ? ytExtractedArtist.value : '';
            if (title) checkExistingTrackMatch(title, artist, 'yt');
            else hideExistingNotice();
        } else {
            const title = manualTitle ? manualTitle.value : '';
            const artist = manualArtist ? manualArtist.value : '';
            if (title) checkExistingTrackMatch(title, artist, 'manual');
            else hideExistingNotice();
        }
    }

    if (tabBtnYt) tabBtnYt.addEventListener('click', () => switchAddTab('yt'));
    if (tabBtnManual) tabBtnManual.addEventListener('click', () => switchAddTab('manual'));

    if (openAddBtn && addModal) {
        openAddBtn.addEventListener('click', () => {
            resetAddModal();
            addModal.classList.add('active');
            setTimeout(() => {
                if (ytExtractUrl) ytExtractUrl.focus();
            }, 100);
        });
    }

    if (closeAddBtn && addModal) closeAddBtn.addEventListener('click', () => addModal.classList.remove('active'));
    if (cancelAddBtn && addModal) cancelAddBtn.addEventListener('click', () => addModal.classList.remove('active'));

    // Real-time duplicate checking listeners for user edits
    if (ytExtractedTitle) {
        ytExtractedTitle.addEventListener('input', () => {
            checkExistingTrackMatch(ytExtractedTitle.value, ytExtractedArtist ? ytExtractedArtist.value : '', 'yt');
        });
    }
    if (ytExtractedArtist) {
        ytExtractedArtist.addEventListener('input', () => {
            checkExistingTrackMatch(ytExtractedTitle ? ytExtractedTitle.value : '', ytExtractedArtist.value, 'yt');
        });
    }
    if (manualTitle) {
        manualTitle.addEventListener('input', () => {
            checkExistingTrackMatch(manualTitle.value, manualArtist ? manualArtist.value : '', 'manual');
        });
    }
    if (manualArtist) {
        manualArtist.addEventListener('input', () => {
            checkExistingTrackMatch(manualTitle ? manualTitle.value : '', manualArtist.value, 'manual');
        });
    }

    // Extract details from YouTube link
    async function performYoutubeExtraction(urlOrId) {
        const query = (urlOrId || '').trim();
        if (!query) {
            if (addSongError) {
                addSongError.textContent = 'Please enter a valid YouTube URL or Video ID.';
                addSongError.style.display = 'block';
            }
            return;
        }

        if (addSongError) addSongError.style.display = 'none';
        if (ytExtractLoading) ytExtractLoading.style.display = 'flex';
        if (ytExtractPreview) ytExtractPreview.style.display = 'none';
        hideExistingNotice();
        if (btnExtractYt) btnExtractYt.disabled = true;

        try {
            const res = await fetch(`api.php?action=extract_youtube_info&url=${encodeURIComponent(query)}`);
            const data = await res.json();

            if (ytExtractLoading) ytExtractLoading.style.display = 'none';
            if (btnExtractYt) btnExtractYt.disabled = false;

            if (!data.success) {
                if (addSongError) {
                    addSongError.textContent = data.error || 'Failed to extract YouTube details.';
                    addSongError.style.display = 'block';
                }
                return;
            }

            if (ytExtractedTitle) ytExtractedTitle.value = data.title || '';
            if (ytExtractedArtist) ytExtractedArtist.value = data.artist || '';
            if (ytPreviewChannel) ytPreviewChannel.textContent = `Channel: ${data.channel_title || 'N/A'}`;
            if (ytPreviewVid) ytPreviewVid.textContent = `ID: ${data.video_id}`;
            if (ytPreviewThumb) ytPreviewThumb.src = data.thumbnail_url;

            if (ytExtractPreview) ytExtractPreview.style.display = 'flex';

            // Check if extracted track matches an existing song
            if (data.existing_song) {
                showExistingNotice(data.existing_song, 'yt');
            } else {
                checkExistingTrackMatch(data.title, data.artist, 'yt');
            }

        } catch (err) {
            if (ytExtractLoading) ytExtractLoading.style.display = 'none';
            if (btnExtractYt) btnExtractYt.disabled = false;
            console.error('YouTube extraction error:', err);
            if (addSongError) {
                addSongError.textContent = 'Network error while contacting YouTube.';
                addSongError.style.display = 'block';
            }
        }
    }

    if (btnExtractYt && ytExtractUrl) {
        btnExtractYt.addEventListener('click', () => performYoutubeExtraction(ytExtractUrl.value));
        ytExtractUrl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                performYoutubeExtraction(ytExtractUrl.value);
            }
        });
        ytExtractUrl.addEventListener('paste', () => {
            setTimeout(() => {
                if (ytExtractUrl.value.trim().length > 10) {
                    performYoutubeExtraction(ytExtractUrl.value);
                }
            }, 60);
        });
    }

    // Submit Add Song
    if (submitAddBtn && addModal) {
        submitAddBtn.addEventListener('click', async () => {
            let title = '';
            let artist = '';
            let ytUrl = '';
            let discovery = 'unreviewed';

            if (activeAddTab === 'yt') {
                title = ytExtractedTitle ? ytExtractedTitle.value.trim() : '';
                artist = ytExtractedArtist ? ytExtractedArtist.value.trim() : '';
                ytUrl = ytExtractUrl ? ytExtractUrl.value.trim() : '';
                discovery = ytDiscoveryStatus ? ytDiscoveryStatus.value : 'unreviewed';
            } else {
                title = manualTitle ? manualTitle.value.trim() : '';
                artist = manualArtist ? manualArtist.value.trim() : '';
                ytUrl = manualYtUrl ? manualYtUrl.value.trim() : '';
                discovery = manualDiscoveryStatus ? manualDiscoveryStatus.value : 'unreviewed';
            }

            if (!title) {
                if (addSongError) {
                    addSongError.textContent = 'Song title is required.';
                    addSongError.style.display = 'block';
                }
                return;
            }

            const isUpdate = Boolean(currentMatchedSongId);
            submitAddBtn.disabled = true;
            submitAddBtn.textContent = isUpdate ? 'Updating...' : 'Saving...';

            try {
                const res = await fetch('api.php?action=create_song', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({
                        title: title,
                        artist: artist,
                        youtube_url: ytUrl,
                        discovery_status: discovery
                    })
                });

                const data = await res.json();
                submitAddBtn.disabled = false;
                submitAddBtn.textContent = 'Save to Catalogue';

                if (!data.success) {
                    if (addSongError) {
                        addSongError.textContent = data.error || 'Failed to create song.';
                        addSongError.style.display = 'block';
                    }
                    return;
                }

                showToast(data.message || `Song "${title}" added successfully!`, 'success');
                addModal.classList.remove('active');
                setTimeout(() => {
                    window.location.reload();
                }, 500);

            } catch (err) {
                submitAddBtn.disabled = false;
                submitAddBtn.textContent = 'Save to Catalogue';
                console.error('Add song error:', err);
                if (addSongError) {
                    addSongError.textContent = 'Network error saving song.';
                    addSongError.style.display = 'block';
                }
            }
        });
    }

    // 2. EDIT SONG MODAL
    const editModal = document.getElementById('editSongModal');
    const closeEditBtn = document.getElementById('btnCloseEditSongModal');
    const cancelEditBtn = document.getElementById('btnCancelEditSong');
    const submitEditBtn = document.getElementById('btnSubmitEditSong');
    const editSongId = document.getElementById('editSongId');
    const editSongTitle = document.getElementById('editSongTitle');
    const editSongArtist = document.getElementById('editSongArtist');
    const editSongVideo = document.getElementById('editSongVideo');
    const btnEditFetchYt = document.getElementById('btnEditFetchYt');
    const editSongError = document.getElementById('editSongError');

    // Ensure edit modal is a direct child of document.body so no container styles or transforms trap it
    if (editModal && editModal.parentElement !== document.body) {
        document.body.appendChild(editModal);
    }

    const openEditModal = () => {
        if (!editModal) return;
        if (editModal.parentElement !== document.body) {
            document.body.appendChild(editModal);
        }
        editModal.classList.add('active');
        editModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        setTimeout(() => {
            if (editSongTitle) {
                try {
                    editSongTitle.focus({ preventScroll: true });
                } catch (e) {
                    editSongTitle.focus();
                }
            }
        }, 80);
    };

    const closeEditModal = () => {
        if (!editModal) return;
        editModal.classList.remove('active');
        editModal.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.modal-overlay.active')) {
            document.body.classList.remove('modal-open');
        }
    };

    document.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.btn-manage-edit');
        if (!editBtn || !editModal) return;

        e.preventDefault();
        const row = editBtn.closest('tr');
        const songId = editBtn.getAttribute('data-song-id') || row?.getAttribute('data-song-id');
        const songTitle = editBtn.getAttribute('data-song-title') || row?.getAttribute('data-song-title') || '';
        const songArtist = editBtn.getAttribute('data-song-artist') || row?.getAttribute('data-song-artist') || '';
        const songVideo = editBtn.getAttribute('data-song-video') || row?.getAttribute('data-song-video') || '';

        if (editSongId) editSongId.value = songId;
        if (editSongTitle) editSongTitle.value = songTitle;
        if (editSongArtist) editSongArtist.value = songArtist;
        if (editSongVideo) editSongVideo.value = songVideo;
        if (editSongError) {
            editSongError.style.display = 'none';
            editSongError.textContent = '';
        }

        openEditModal();
    });

    if (closeEditBtn && editModal) closeEditBtn.addEventListener('click', closeEditModal);
    if (cancelEditBtn && editModal) cancelEditBtn.addEventListener('click', closeEditModal);

    // Auto-fill in edit modal from YouTube link
    if (btnEditFetchYt && editSongVideo) {
        btnEditFetchYt.addEventListener('click', async () => {
            const vid = editSongVideo.value.trim();
            if (!vid) {
                if (editSongError) {
                    editSongError.textContent = 'Please enter a YouTube video URL or ID to auto-fill.';
                    editSongError.style.display = 'block';
                }
                return;
            }

            btnEditFetchYt.disabled = true;
            btnEditFetchYt.textContent = 'Fetching...';

            try {
                const res = await fetch(`api.php?action=extract_youtube_info&url=${encodeURIComponent(vid)}`);
                const data = await res.json();
                btnEditFetchYt.disabled = false;
                btnEditFetchYt.textContent = 'Auto-Fill';

                if (data.success) {
                    if (data.title && editSongTitle) editSongTitle.value = data.title;
                    if (data.artist && editSongArtist) editSongArtist.value = data.artist;
                    showToast('Title and artist auto-filled from YouTube video.', 'info');
                } else if (editSongError) {
                    editSongError.textContent = data.error || 'Failed to fetch details from YouTube.';
                    editSongError.style.display = 'block';
                }
            } catch (err) {
                btnEditFetchYt.disabled = false;
                btnEditFetchYt.textContent = 'Auto-Fill';
                console.error('Edit Auto-Fill error:', err);
            }
        });
    }

    // Submit Edit Song
    if (submitEditBtn && editModal) {
        submitEditBtn.addEventListener('click', async () => {
            const songId = editSongId ? parseInt(editSongId.value, 10) : 0;
            const title = editSongTitle ? editSongTitle.value.trim() : '';
            const artist = editSongArtist ? editSongArtist.value.trim() : '';
            const video = editSongVideo ? editSongVideo.value.trim() : '';

            if (songId <= 0 || !title) {
                if (editSongError) {
                    editSongError.textContent = 'Song title cannot be empty.';
                    editSongError.style.display = 'block';
                }
                return;
            }

            submitEditBtn.disabled = true;
            submitEditBtn.textContent = 'Saving...';

            try {
                const res = await fetch('api.php?action=update_song', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({
                        song_id: songId,
                        title: title,
                        artist: artist,
                        youtube_url: video
                    })
                });

                const data = await res.json();
                submitEditBtn.disabled = false;
                submitEditBtn.textContent = 'Save Changes';

                if (!data.success) {
                    if (editSongError) {
                        editSongError.textContent = data.error || 'Failed to update song.';
                        editSongError.style.display = 'block';
                    }
                    return;
                }

                showToast(data.message || `Song #${songId} updated successfully!`, 'success');
                closeEditModal();

                // Invalidate lyrics cache for this updated song
                cardLyricsCache.delete(songId);

                // Update row in DOM
                const row = document.querySelector(`tr[data-song-id="${songId}"]`);
                if (row) {
                    row.setAttribute('data-song-title', title);
                    row.setAttribute('data-song-artist', artist);
                    if (video) row.setAttribute('data-song-video', video);

                    const titleEl = row.querySelector('.song-title-text');
                    if (titleEl) {
                        titleEl.textContent = title;
                        titleEl.title = title;
                    }

                    const artistEl = row.querySelector('.song-artist-cell');
                    if (artistEl) {
                        artistEl.innerHTML = artist ? escapeHtml(artist) : '<span class="artist-empty">&mdash; Unknown Artist &mdash;</span>';
                    }

                    const editBtn = row.querySelector('.btn-manage-edit');
                    if (editBtn) {
                        editBtn.setAttribute('data-song-title', title);
                        editBtn.setAttribute('data-song-artist', artist);
                        if (video) editBtn.setAttribute('data-song-video', video);
                    }

                    // Update all lyrics trigger buttons in the row with fresh metadata
                    row.querySelectorAll('.btn-lyrics-quick-view, .btn-quick-lyrics, .btn-shelf-lyrics').forEach(btn => {
                        btn.setAttribute('data-song-title', title);
                        btn.setAttribute('data-song-artist', artist || '');
                        btn.dataset.songTitle = title;
                        btn.dataset.songArtist = artist || '';
                    });
                } else {
                    window.location.reload();
                }

            } catch (err) {
                submitEditBtn.disabled = false;
                submitEditBtn.textContent = 'Save Changes';
                console.error('Update song error:', err);
                if (editSongError) {
                    editSongError.textContent = 'Network error updating song.';
                    editSongError.style.display = 'block';
                }
            }
        });
    }

    // 3. DELETE SONG MODAL
    const deleteModal = document.getElementById('deleteSongModal');
    const closeDeleteBtn = document.getElementById('btnCloseDeleteSongModal');
    const cancelDeleteBtn = document.getElementById('btnCancelDeleteSong');
    const confirmDeleteBtn = document.getElementById('btnConfirmDeleteSong');
    const deleteSongId = document.getElementById('deleteSongId');
    const deleteDisplayId = document.getElementById('deleteDisplayId');
    const deleteDisplayTitle = document.getElementById('deleteDisplayTitle');
    const deleteDisplayArtist = document.getElementById('deleteDisplayArtist');
    const deleteSongError = document.getElementById('deleteSongError');

    // Ensure delete modal is a direct child of document.body so no container styles or transforms trap it
    if (deleteModal && deleteModal.parentElement !== document.body) {
        document.body.appendChild(deleteModal);
    }

    const openDeleteModal = () => {
        if (!deleteModal) return;
        if (deleteModal.parentElement !== document.body) {
            document.body.appendChild(deleteModal);
        }
        deleteModal.classList.add('active');
        deleteModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        setTimeout(() => {
            if (cancelDeleteBtn) {
                try {
                    cancelDeleteBtn.focus({ preventScroll: true });
                } catch (e) {
                    cancelDeleteBtn.focus();
                }
            }
        }, 80);
    };

    const closeDeleteModal = () => {
        if (!deleteModal) return;
        deleteModal.classList.remove('active');
        deleteModal.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.modal-overlay.active')) {
            document.body.classList.remove('modal-open');
        }
    };

    document.addEventListener('click', (e) => {
        const delBtn = e.target.closest('.btn-manage-delete');
        if (!delBtn || !deleteModal) return;

        e.preventDefault();
        const row = delBtn.closest('tr');
        const songId = delBtn.getAttribute('data-song-id') || row?.getAttribute('data-song-id');
        const songTitle = delBtn.getAttribute('data-song-title') || row?.getAttribute('data-song-title') || 'Song';
        const songArtist = delBtn.getAttribute('data-song-artist') || row?.getAttribute('data-song-artist') || 'Unknown Artist';

        if (deleteSongId) deleteSongId.value = songId;
        if (deleteDisplayId) deleteDisplayId.textContent = `#${songId}`;
        if (deleteDisplayTitle) deleteDisplayTitle.textContent = songTitle;
        if (deleteDisplayArtist) deleteDisplayArtist.textContent = songArtist || 'Unknown Artist';
        if (deleteSongError) {
            deleteSongError.style.display = 'none';
            deleteSongError.textContent = '';
        }

        openDeleteModal();
    });

    if (closeDeleteBtn && deleteModal) closeDeleteBtn.addEventListener('click', closeDeleteModal);
    if (cancelDeleteBtn && deleteModal) cancelDeleteBtn.addEventListener('click', closeDeleteModal);

    // Confirm Delete
    if (confirmDeleteBtn && deleteModal) {
        confirmDeleteBtn.addEventListener('click', async () => {
            const songId = deleteSongId ? parseInt(deleteSongId.value, 10) : 0;
            if (songId <= 0) return;

            confirmDeleteBtn.disabled = true;
            confirmDeleteBtn.textContent = 'Deleting...';

            try {
                const res = await fetch('api.php?action=delete_song', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-Token': getCsrfToken()
                    },
                    body: JSON.stringify({ song_id: songId })
                });

                let data = null;
                const contentType = res.headers.get('content-type') || '';
                if (contentType.includes('application/json')) {
                    try {
                        data = await res.json();
                    } catch (parseErr) {
                        data = null;
                    }
                } else {
                    const rawText = await res.text();
                    try {
                        data = JSON.parse(rawText);
                    } catch (e) {
                        data = null;
                    }
                }

                confirmDeleteBtn.disabled = false;
                confirmDeleteBtn.textContent = 'Permanently Delete';

                if (!data) {
                    let errMsg = 'Failed to delete song.';
                    if (res.status === 403) {
                        errMsg = 'Permission denied: You do not have authorization to delete this song.';
                    } else if (res.status === 404) {
                        errMsg = 'Song not found in catalogue.';
                    } else if (res.status === 409) {
                        errMsg = 'Deletion blocked by competition safeguards.';
                    } else if (res.status >= 500) {
                        errMsg = 'A database or server error occurred while deleting the song. The technical incident has been logged.';
                    } else {
                        errMsg = `Server returned error (${res.status}). Please try again.`;
                    }
                    if (deleteSongError) {
                        deleteSongError.textContent = errMsg;
                        deleteSongError.style.display = 'block';
                    }
                    return;
                }

                if (!data.success) {
                    let errMsg = data.error || 'Failed to delete song.';
                    // Never expose raw SQL errors, stack traces or internal table identifiers to users
                    if (/SQLSTATE|Illegal mix of collations|General error|PDOException|Table.*doesn't exist/i.test(errMsg)) {
                        errMsg = 'A database error occurred while processing song deletion. The technical incident has been logged. Please contact support.';
                    }
                    if (deleteSongError) {
                        deleteSongError.textContent = errMsg;
                        deleteSongError.style.display = 'block';
                    }
                    return;
                }

                showToast(data.message || `Song #${songId} was permanently deleted.`, 'success');
                closeDeleteModal();

                // Animate row removal from table
                const row = document.querySelector(`tr[data-song-id="${songId}"]`);
                if (row) {
                    row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
                    row.style.opacity = '0';
                    row.style.transform = 'scaleY(0.5)';
                    setTimeout(() => {
                        row.remove();
                    }, 300);
                }

            } catch (err) {
                confirmDeleteBtn.disabled = false;
                confirmDeleteBtn.textContent = 'Permanently Delete';
                console.error('Delete song connection error:', err);
                if (deleteSongError) {
                    deleteSongError.textContent = 'Network error: Unable to connect to the server. Please check your internet connection.';
                    deleteSongError.style.display = 'block';
                }
            }
        });
    }

    // 4. MULTI-SELECT & BULK DELETION IN LIBRARY
    const selectAllSongs = document.getElementById('selectAllSongs');
    const mobileSelectAllSongs = document.getElementById('mobileSelectAllSongs');
    const mobileSelectSummary = document.getElementById('mobileSelectSummary');
    const bulkActionsBar = document.getElementById('bulkActionsBar');
    const bulkSelectedCount = document.getElementById('bulkSelectedCount');
    const btnBulkShortlist = document.getElementById('btnBulkShortlist');
    const btnBulkPass = document.getElementById('btnBulkPass');
    const btnBulkDelete = document.getElementById('btnBulkDelete');
    const btnBulkClear = document.getElementById('btnBulkClear');
    const bulkDeleteModal = document.getElementById('bulkDeleteModal');
    const closeBulkDeleteBtn = document.getElementById('btnCloseBulkDeleteModal');
    const cancelBulkDeleteBtn = document.getElementById('btnCancelBulkDelete');
    const confirmBulkDeleteBtn = document.getElementById('btnConfirmBulkDelete');
    const bulkDeleteTotalCount = document.getElementById('bulkDeleteTotalCount');
    const bulkDeleteListPreview = document.getElementById('bulkDeleteListPreview');
    const bulkDeleteError = document.getElementById('bulkDeleteError');

    // Ensure bulk actions bar is attached directly to document.body so position:fixed is strictly anchored to the viewport
    if (bulkActionsBar && bulkActionsBar.parentElement !== document.body) {
        document.body.appendChild(bulkActionsBar);
    }

    function updateBulkSelectionState() {
        const checkboxes = document.querySelectorAll('.song-select-checkbox');
        const checked = document.querySelectorAll('.song-select-checkbox:checked');
        const count = checked.length;

        // Update rows selected visual style
        checkboxes.forEach(cb => {
            const tr = cb.closest('tr');
            if (tr) {
                tr.classList.toggle('row-selected', cb.checked);
            }
        });

        if (bulkSelectedCount) {
            bulkSelectedCount.textContent = count;
        }

        if (mobileSelectSummary) {
            mobileSelectSummary.textContent = `${count} selected`;
        }

        if (bulkActionsBar) {
            bulkActionsBar.style.display = count > 0 ? 'block' : 'none';
        }

        if (selectAllSongs) {
            selectAllSongs.checked = count > 0 && count === checkboxes.length;
            selectAllSongs.indeterminate = count > 0 && count < checkboxes.length;
        }

        if (mobileSelectAllSongs) {
            mobileSelectAllSongs.checked = count > 0 && count === checkboxes.length;
            mobileSelectAllSongs.indeterminate = count > 0 && count < checkboxes.length;
        }
    }

    if (selectAllSongs) {
        selectAllSongs.addEventListener('change', () => {
            const isChecked = selectAllSongs.checked;
            document.querySelectorAll('.song-select-checkbox').forEach(cb => {
                cb.checked = isChecked;
            });
            updateBulkSelectionState();
        });
    }

    if (mobileSelectAllSongs) {
        mobileSelectAllSongs.addEventListener('change', () => {
            const isChecked = mobileSelectAllSongs.checked;
            document.querySelectorAll('.song-select-checkbox').forEach(cb => {
                cb.checked = isChecked;
            });
            updateBulkSelectionState();
        });
    }

    document.addEventListener('change', (e) => {
        if (e.target && e.target.classList.contains('song-select-checkbox')) {
            updateBulkSelectionState();
        }
    });

    if (btnBulkClear) {
        btnBulkClear.addEventListener('click', () => {
            document.querySelectorAll('.song-select-checkbox').forEach(cb => {
                cb.checked = false;
            });
            updateBulkSelectionState();
        });
    }

    // =========================================================================
    // Unified Bulk Actions Workflow: Pre-Action Eligibility & Confirmation
    // (Shortlist, Pass, Delete)
    // Strictly Authoritative DOM Mutation - ZERO Speculative UI State
    // =========================================================================

    const bulkActionConfirmModal = document.getElementById('bulkActionConfirmModal');
    const bulkActionModalIcon    = document.getElementById('bulkActionModalIcon');
    const bulkActionModalHeading = document.getElementById('bulkActionModalHeading');
    const bulkActionLoading      = document.getElementById('bulkActionLoading');
    const bulkActionDetails      = document.getElementById('bulkActionDetails');
    const bulkStatSelected       = document.getElementById('bulkStatSelected');
    const bulkStatEligible       = document.getElementById('bulkStatEligible');
    const bulkStatIneligible     = document.getElementById('bulkStatIneligible');
    const bulkExplanationBanner  = document.getElementById('bulkExplanationBanner');
    const bulkExplanationText    = document.getElementById('bulkExplanationText');
    const bulkIneligibleSection  = document.getElementById('bulkIneligibleSection');
    const bulkIneligibleCountText= document.getElementById('bulkIneligibleCountText');
    const bulkIneligibleList     = document.getElementById('bulkIneligibleList');
    const bulkEligibleSection    = document.getElementById('bulkEligibleSection');
    const bulkEligibleCountText  = document.getElementById('bulkEligibleCountText');
    const bulkEligibleList       = document.getElementById('bulkEligibleList');
    const bulkActionError        = document.getElementById('bulkActionError');
    const btnCancelBulkAction    = document.getElementById('btnCancelBulkAction');
    const btnConfirmBulkAction   = document.getElementById('btnConfirmBulkAction');
    const btnCloseBulkActionModal= document.getElementById('btnCloseBulkActionModal');

    // Ensure modal is directly attached to document.body so position:fixed is strictly immune to ancestor transforms
    if (bulkActionConfirmModal && bulkActionConfirmModal.parentElement !== document.body) {
        document.body.appendChild(bulkActionConfirmModal);
    }

    let currentBulkOperation = null;
    let currentEligibilityData = null;

    async function openBulkActionConfirmation(operation) {
        const checkedBoxes = Array.from(document.querySelectorAll('.song-select-checkbox:checked'));
        if (checkedBoxes.length === 0) return;

        const songIds = checkedBoxes.map(cb => {
            const row = cb.closest('tr');
            return parseInt(cb.getAttribute('data-song-id') || row?.getAttribute('data-song-id') || cb.value, 10);
        }).filter(id => id > 0);

        if (songIds.length === 0) return;

        currentBulkOperation = operation;
        currentEligibilityData = null;

        // Configure modal titles and styling
        if (bulkActionModalIcon && bulkActionModalHeading) {
            if (operation === 'shortlist') {
                bulkActionModalIcon.textContent = '⭐';
                bulkActionModalHeading.textContent = 'Shortlist Selected Tracks';
            } else if (operation === 'pass') {
                bulkActionModalIcon.textContent = '✕';
                bulkActionModalHeading.textContent = 'Pass Selected Tracks';
            } else if (operation === 'delete') {
                bulkActionModalIcon.textContent = '🗑️';
                bulkActionModalHeading.textContent = 'Delete Selected Tracks';
            }
        }

        // Configure confirm button styling
        if (btnConfirmBulkAction) {
            btnConfirmBulkAction.className = 'btn btn-sm ' + (
                operation === 'delete' ? 'btn-danger' : (operation === 'shortlist' ? 'btn-primary' : 'btn-secondary')
            );
            btnConfirmBulkAction.disabled = true;
            btnConfirmBulkAction.textContent = 'Checking Eligibility...';
            btnConfirmBulkAction.style.display = 'inline-flex';
        }

        if (btnCancelBulkAction) {
            btnCancelBulkAction.textContent = 'Cancel';
        }

        // Show loading state
        if (bulkActionLoading) bulkActionLoading.style.display = 'flex';
        if (bulkActionDetails) bulkActionDetails.style.display = 'none';
        if (bulkActionError) {
            bulkActionError.style.display = 'none';
            bulkActionError.textContent = '';
        }

        // Open modal immediately
        if (bulkActionConfirmModal) {
            bulkActionConfirmModal.classList.add('active');
        }

        try {
            const res = await fetch('api.php?action=check_bulk_eligibility', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': getCsrfToken()
                },
                body: JSON.stringify({
                    operation: operation,
                    song_ids: songIds
                })
            });

            const data = await res.json();

            if (bulkActionLoading) bulkActionLoading.style.display = 'none';
            if (bulkActionDetails) bulkActionDetails.style.display = 'block';

            if (!data.success) {
                if (bulkActionError) {
                    bulkActionError.textContent = data.error || 'Failed to check track eligibility.';
                    bulkActionError.style.display = 'block';
                }
                if (btnConfirmBulkAction) {
                    btnConfirmBulkAction.disabled = true;
                    btnConfirmBulkAction.style.display = 'none';
                }
                if (btnCancelBulkAction) {
                    btnCancelBulkAction.textContent = 'Close';
                }
                return;
            }

            currentEligibilityData = data;

            // Populate counts
            if (bulkStatSelected) bulkStatSelected.textContent = data.total_selected;
            if (bulkStatEligible) bulkStatEligible.textContent = data.eligible_count;
            if (bulkStatIneligible) bulkStatIneligible.textContent = data.ineligible_count;

            const opPast = operation === 'shortlist' ? 'shortlisted' : (operation === 'pass' ? 'passed' : 'deleted');
            const opNoun = operation === 'shortlist' ? 'Shortlisting' : (operation === 'pass' ? 'Passing' : 'Deletion');

            // Explanation Banner
            if (bulkExplanationBanner && bulkExplanationText) {
                bulkExplanationBanner.className = 'bulk-explanation-banner';
                if (data.eligible_count === 0) {
                    bulkExplanationBanner.classList.add('banner-blocked');
                    bulkExplanationText.innerHTML = `<strong>None of the ${data.total_selected} selected track(s) are eligible</strong> for ${operation}. Review the protection reasons below.`;
                } else if (data.ineligible_count > 0) {
                    bulkExplanationBanner.classList.add('banner-warning');
                    bulkExplanationText.innerHTML = `Only the <strong>${data.eligible_count}</strong> eligible track${data.eligible_count === 1 ? '' : 's'} will be ${opPast}. <strong>${data.ineligible_count}</strong> ineligible track${data.ineligible_count === 1 ? '' : 's'} will be skipped.`;
                } else {
                    bulkExplanationBanner.classList.add('banner-success');
                    bulkExplanationText.innerHTML = `All <strong>${data.eligible_count}</strong> selected track${data.eligible_count === 1 ? '' : 's'} are eligible for ${opNoun.toLowerCase()}.`;
                }
            }

            // Ineligible section
            if (bulkIneligibleSection && bulkIneligibleList) {
                if (data.ineligible_count > 0) {
                    bulkIneligibleSection.style.display = 'block';
                    if (bulkIneligibleCountText) bulkIneligibleCountText.textContent = data.ineligible_count;
                    bulkIneligibleList.innerHTML = (data.ineligible_songs || []).map(s => `
                        <div class="bulk-list-item bulk-ineligible-item">
                            <div class="bulk-item-meta">
                                <span class="bulk-item-id">#${escapeHtml(String(s.song_id))}</span>
                                <span class="bulk-item-title">${escapeHtml(s.title || 'Song')}</span>
                                <span class="bulk-item-artist">${escapeHtml(s.artist || 'Unknown Artist')}</span>
                            </div>
                            <div class="bulk-item-reason"><span class="badge badge-reason">${escapeHtml(s.reason || 'Restricted')}</span></div>
                        </div>
                    `).join('');
                } else {
                    bulkIneligibleSection.style.display = 'none';
                    bulkIneligibleList.innerHTML = '';
                }
            }

            // Eligible section
            if (bulkEligibleSection && bulkEligibleList) {
                if (data.eligible_count > 0) {
                    bulkEligibleSection.style.display = 'block';
                    if (bulkEligibleCountText) bulkEligibleCountText.textContent = data.eligible_count;
                    const previewList = (data.eligible_songs || []).slice(0, 25);
                    const remaining = data.eligible_count - previewList.length;
                    bulkEligibleList.innerHTML = previewList.map(s => `
                        <div class="bulk-list-item bulk-eligible-item">
                            <div class="bulk-item-meta">
                                <span class="bulk-item-id">#${escapeHtml(String(s.song_id))}</span>
                                <span class="bulk-item-title">${escapeHtml(s.title || 'Song')}</span>
                                <span class="bulk-item-artist">${escapeHtml(s.artist || 'Unknown Artist')}</span>
                            </div>
                            <div class="bulk-item-status"><span class="badge badge-eligible">Eligible</span></div>
                        </div>
                    `).join('') + (remaining > 0 ? `<div class="bulk-more-text">+ ${remaining} more eligible track${remaining === 1 ? '' : 's'}</div>` : '');
                } else {
                    bulkEligibleSection.style.display = 'none';
                    bulkEligibleList.innerHTML = '';
                }
            }

            // Configure confirm button based on eligibility
            if (btnConfirmBulkAction) {
                if (data.eligible_count === 0) {
                    btnConfirmBulkAction.disabled = true;
                    btnConfirmBulkAction.style.display = 'none';
                    if (btnCancelBulkAction) btnCancelBulkAction.textContent = 'Review Selection';
                } else {
                    btnConfirmBulkAction.disabled = false;
                    btnConfirmBulkAction.style.display = 'inline-flex';
                    if (operation === 'shortlist') {
                        btnConfirmBulkAction.textContent = `Confirm Shortlisting (${data.eligible_count})`;
                    } else if (operation === 'pass') {
                        btnConfirmBulkAction.textContent = `Confirm Passing (${data.eligible_count})`;
                    } else if (operation === 'delete') {
                        btnConfirmBulkAction.textContent = `Delete ${data.eligible_count} Eligible Track${data.eligible_count === 1 ? '' : 's'}`;
                    }
                    if (btnCancelBulkAction) btnCancelBulkAction.textContent = 'Cancel';
                }
            }

        } catch (err) {
            console.error('AFM2 bulk eligibility check error:', err);
            if (bulkActionLoading) bulkActionLoading.style.display = 'none';
            if (bulkActionDetails) bulkActionDetails.style.display = 'block';
            if (bulkActionError) {
                bulkActionError.textContent = 'Network error: Unable to check track eligibility. Please try again.';
                bulkActionError.style.display = 'block';
            }
            if (btnConfirmBulkAction) {
                btnConfirmBulkAction.disabled = true;
                btnConfirmBulkAction.style.display = 'none';
            }
            if (btnCancelBulkAction) btnCancelBulkAction.textContent = 'Close';
        }
    }

    // Modal Close Handlers
    function closeBulkActionModal() {
        if (bulkActionConfirmModal) bulkActionConfirmModal.classList.remove('active');
        currentBulkOperation = null;
        currentEligibilityData = null;
    }

    if (btnCancelBulkAction) btnCancelBulkAction.addEventListener('click', closeBulkActionModal);
    if (btnCloseBulkActionModal) btnCloseBulkActionModal.addEventListener('click', closeBulkActionModal);

    // Confirm Execution
    if (btnConfirmBulkAction) {
        btnConfirmBulkAction.addEventListener('click', async () => {
            if (!currentBulkOperation || !currentEligibilityData) return;
            const eligibleIds = currentEligibilityData.eligible_ids || [];
            if (eligibleIds.length === 0) return;

            btnConfirmBulkAction.disabled = true;
            btnConfirmBulkAction.textContent = 'Processing...';

            if (currentBulkOperation === 'delete') {
                // Bulk Delete Execution
                try {
                    const res = await fetch('api.php?action=delete_multiple_songs', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-Token': getCsrfToken()
                        },
                        body: JSON.stringify({ song_ids: eligibleIds })
                    });

                    let data = null;
                    try {
                        data = await res.json();
                    } catch (e) {
                        data = null;
                    }

                    closeBulkActionModal();

                    if (!data || !data.success) {
                        const errMsg = data?.error || 'A server error occurred during bulk deletion.';
                        showToast(errMsg, 'danger');
                        return;
                    }

                    showToast(data.message || `${data.deleted_count} tracks deleted successfully.`, 'success');

                    // Mutate DOM strictly for server-confirmed deleted IDs
                    const deletedIds = data.deleted_ids || [];
                    deletedIds.forEach(id => {
                        const row = document.querySelector(`tr[data-song-id="${id}"]`);
                        if (row) {
                            row.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
                            row.style.opacity = '0';
                            row.style.transform = 'scaleY(0.5)';
                            setTimeout(() => row.remove(), 250);
                        }
                    });

                    setTimeout(() => {
                        updateBulkSelectionState();
                        const remainingRows = document.querySelectorAll('#songsTable tbody tr');
                        if (remainingRows.length === 0) {
                            window.location.reload();
                        }
                    }, 300);

                } catch (err) {
                    console.error('Bulk delete execution error:', err);
                    closeBulkActionModal();
                    showToast('Network error during bulk deletion. No tracks were deleted.', 'danger');
                }

            } else {
                // Bulk Shortlist / Pass Execution
                const targetStatus = currentBulkOperation === 'shortlist' ? 'shortlisted' : 'passed';
                try {
                    const res = await fetch('api.php?action=bulk_discovery_update', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-Token': getCsrfToken()
                        },
                        body: JSON.stringify({
                            operation: targetStatus,
                            song_ids: eligibleIds
                        })
                    });

                    let data = null;
                    try {
                        data = await res.json();
                    } catch (e) {
                        data = null;
                    }

                    closeBulkActionModal();

                    if (!data || !data.success) {
                        const errMsg = data?.error || data?.message || 'Failed to update discovery status.';
                        showToast(errMsg, 'danger');
                        return;
                    }

                    // STRICT AUTHORITATIVE DOM MUTATION:
                    // Mutate DOM ONLY for tracks returned in data.updated_ids!
                    // Ineligible or skipped tracks are NEVER touched.
                    const updatedIds = data.updated_ids || [];
                    updatedIds.forEach(id => {
                        const row = document.querySelector(`tr[data-song-id="${id}"]`);
                        if (row) {
                            updateRowDiscoveryState(row, targetStatus);
                        }
                    });

                    if (data.shortlisted_count !== undefined) {
                        updateDiscoveryCounters(data);
                    }

                    showToast(data.message, 'success');

                    // Uncheck selected boxes and update bar
                    document.querySelectorAll('.song-select-checkbox:checked').forEach(cb => {
                        cb.checked = false;
                    });
                    updateBulkSelectionState();

                } catch (err) {
                    console.error('Bulk discovery update error:', err);
                    closeBulkActionModal();
                    showToast('Network error during bulk update. No speculative changes applied.', 'danger');
                }
            }
        });
    }

    // Attach bulk action triggers
    if (btnBulkShortlist) {
        btnBulkShortlist.addEventListener('click', () => openBulkActionConfirmation('shortlist'));
    }
    if (btnBulkPass) {
        btnBulkPass.addEventListener('click', () => openBulkActionConfirmation('pass'));
    }
    if (btnBulkDelete) {
        btnBulkDelete.addEventListener('click', () => openBulkActionConfirmation('delete'));
    }

    // Legacy bulkDeleteModal triggers (kept for safety)
    if (closeBulkDeleteBtn && bulkDeleteModal) closeBulkDeleteBtn.addEventListener('click', () => bulkDeleteModal.classList.remove('active'));
    if (cancelBulkDeleteBtn && bulkDeleteModal) cancelBulkDeleteBtn.addEventListener('click', () => bulkDeleteModal.classList.remove('active'));

    // Modal background click handling
    [addModal, editModal, deleteModal, bulkDeleteModal, bulkActionConfirmModal].forEach(modal => {
        if (!modal) return;
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('active');
            }
        });
    });
}

/**
 * Accessible Pagination Interactivity & Keyboard Shortcuts
 */
function initAccessiblePagination() {
    // 1. Keyboard navigation within pagination toolbars (ArrowLeft, ArrowRight, Home, End)
    document.querySelectorAll('.pagination-links').forEach(linksGroup => {
        linksGroup.addEventListener('keydown', (e) => {
            const focusables = Array.from(linksGroup.querySelectorAll('a.page-btn:not(.disabled)'));
            if (focusables.length === 0) return;

            const currentIndex = focusables.indexOf(document.activeElement);

            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                e.preventDefault();
                const nextIndex = (currentIndex + 1) % focusables.length;
                focusables[nextIndex].focus();
            } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                const prevIndex = (currentIndex - 1 + focusables.length) % focusables.length;
                focusables[prevIndex].focus();
            } else if (e.key === 'Home') {
                e.preventDefault();
                focusables[0].focus();
            } else if (e.key === 'End') {
                e.preventDefault();
                focusables[focusables.length - 1].focus();
            }
        });
    });

    // 2. Global Alt + Left / Right shortcuts for fast page navigation when not typing in inputs
    document.addEventListener('keydown', (e) => {
        const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
        const isEditing = activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select' || (document.activeElement && document.activeElement.isContentEditable);
        if (isEditing) return;

        // Alt + ArrowLeft or Alt + PageUp => Previous page
        if ((e.altKey && e.key === 'ArrowLeft') || (e.altKey && e.key === 'PageUp')) {
            const prevBtn = document.querySelector('.page-btn-prev:not(.disabled)');
            if (prevBtn && prevBtn.href) {
                e.preventDefault();
                window.location.href = prevBtn.href;
            }
        }
        // Alt + ArrowRight or Alt + PageDown => Next page
        else if ((e.altKey && e.key === 'ArrowRight') || (e.altKey && e.key === 'PageDown')) {
            const nextBtn = document.querySelector('.page-btn-next:not(.disabled)');
            if (nextBtn && nextBtn.href) {
                e.preventDefault();
                window.location.href = nextBtn.href;
            }
        }
        // Alt + Home => First page
        else if (e.altKey && e.key === 'Home') {
            const firstBtn = document.querySelector('.page-btn-first:not(.disabled)');
            if (firstBtn && firstBtn.href) {
                e.preventDefault();
                window.location.href = firstBtn.href;
            }
        }
        // Alt + End => Last page
        else if (e.altKey && e.key === 'End') {
            const lastBtn = document.querySelector('.page-btn-last:not(.disabled)');
            if (lastBtn && lastBtn.href) {
                e.preventDefault();
                window.location.href = lastBtn.href;
            }
        }
    });

    // 3. Jump to page input bounds validation
    document.querySelectorAll('.pagination-jump-form').forEach(form => {
        form.addEventListener('submit', (e) => {
            const input = form.querySelector('.pagination-jump-input');
            if (!input) return;
            const val = parseInt(input.value, 10);
            const min = parseInt(input.min || '1', 10);
            const max = parseInt(input.max || '1', 10);

            if (isNaN(val) || val < min || val > max) {
                e.preventDefault();
                input.focus();
                input.setCustomValidity(`Please enter a page number between ${min} and ${max}.`);
                input.reportValidity();
            } else {
                input.setCustomValidity('');
            }
        });
    });
}

/**
 * Tournament Archive: Prominent Stage-by-Stage Sticky Navigation, Direct Jumps & Filtering
 */
function initArchiveStageNavigation() {
    const navWrap = document.querySelector('.archive-nav-sticky-wrap');
    if (!navWrap) return;

    const navItems = navWrap.querySelectorAll('.archive-nav-item:not(.disabled)');
    const filterInput = document.getElementById('archiveFilterInput');
    const btnExpandAll = document.getElementById('btnExpandAllStages');
    const btnCollapseAll = document.getElementById('btnCollapseAllStages');
    const stageCards = document.querySelectorAll('.archive-stage-card');
    const stageSections = document.querySelectorAll('.archive-stage-section');

    // 1. Direct Anchor Navigation with Smooth Scrolling & Auto-Expansion
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const href = item.getAttribute('href');
            if (!href || !href.startsWith('#')) return;

            const target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();

            // If target is inside a collapsed stage card, expand it
            const parentCard = target.classList.contains('archive-stage-card') 
                ? target 
                : target.querySelector('.archive-stage-card') || target.closest('.archive-stage-card');

            if (parentCard && parentCard.classList.contains('is-collapsed')) {
                expandStageCard(parentCard);
            }

            // Smooth scroll to target
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Visual highlight pulse
            const cardToPulse = parentCard || target.querySelector('.card') || target;
            if (cardToPulse) {
                cardToPulse.classList.remove('highlight-pulse');
                void cardToPulse.offsetWidth; // trigger reflow
                cardToPulse.classList.add('highlight-pulse');
            }

            // Update active state in nav
            navItems.forEach(ni => ni.classList.remove('active'));
            item.classList.add('active');

            // Update URL hash without jumping
            if (history.replaceState) {
                history.replaceState(null, '', href);
            }
        });
    });

    // 2. Individual Collapse/Expand Toggles
    document.querySelectorAll('.stage-collapse-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const card = btn.closest('.archive-stage-card');
            if (!card) return;

            const isCollapsed = card.classList.contains('is-collapsed');
            if (isCollapsed) {
                expandStageCard(card);
            } else {
                collapseStageCard(card);
            }
        });
    });

    function expandStageCard(card) {
        card.classList.remove('is-collapsed');
        const btn = card.querySelector('.stage-collapse-btn');
        if (btn) {
            btn.setAttribute('aria-expanded', 'true');
            const icon = btn.querySelector('.stage-collapse-icon');
            const text = btn.querySelector('.stage-collapse-text');
            if (icon) icon.textContent = '▼';
            if (text) text.textContent = 'Collapse';
        }
    }

    function collapseStageCard(card) {
        card.classList.add('is-collapsed');
        const btn = card.querySelector('.stage-collapse-btn');
        if (btn) {
            btn.setAttribute('aria-expanded', 'false');
            const icon = btn.querySelector('.stage-collapse-icon');
            const text = btn.querySelector('.stage-collapse-text');
            if (icon) icon.textContent = '▶';
            if (text) text.textContent = 'Expand';
        }
    }

    // 3. Expand All / Collapse All Global Controls
    if (btnExpandAll) {
        btnExpandAll.addEventListener('click', () => {
            stageCards.forEach(card => expandStageCard(card));
        });
    }

    if (btnCollapseAll) {
        btnCollapseAll.addEventListener('click', () => {
            stageCards.forEach(card => collapseStageCard(card));
        });
    }

    // 4. Live Archive Song Search & Filtering
    if (filterInput) {
        let filterTimeout = null;
        filterInput.addEventListener('input', () => {
            clearTimeout(filterTimeout);
            filterTimeout = setTimeout(() => {
                const query = filterInput.value.trim().toLowerCase();
                
                stageCards.forEach(card => {
                    const rows = card.querySelectorAll('tbody tr.archive-row');
                    let matchCount = 0;

                    rows.forEach(row => {
                        if (!query) {
                            row.style.display = '';
                            matchCount++;
                        } else {
                            const titleEl = row.querySelector('.candidate-title, .song-title');
                            const artistEl = row.querySelector('.candidate-artist, .song-artist');
                            const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
                            const artistText = artistEl ? artistEl.textContent.toLowerCase() : '';

                            if (titleText.includes(query) || artistText.includes(query)) {
                                row.style.display = '';
                                matchCount++;
                            } else {
                                row.style.display = 'none';
                            }
                        }
                    });

                    // If filtered and has matches, auto-expand card
                    if (query && matchCount > 0 && card.classList.contains('is-collapsed')) {
                        expandStageCard(card);
                    }

                    // Update footer indicator
                    const footerStatus = card.querySelector('.stage-table-footer-actions span');
                    if (footerStatus) {
                        if (!query) {
                            footerStatus.textContent = `Showing ${rows.length} historical records`;
                        } else {
                            footerStatus.textContent = `Showing ${matchCount} of ${rows.length} matching records`;
                        }
                    }
                });
            }, 120);
        });
    }

    // 5. Scrollspy: Highlight Active Nav Item on Scroll
    if ('IntersectionObserver' in window && stageSections.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    if (!id) return;

                    navItems.forEach(item => {
                        const href = item.getAttribute('href');
                        if (href === `#${id}`) {
                            item.classList.add('active');
                            // Ensure visible in horizontal scroll container on mobile without interrupting window touch gestures
                            const navContainer = navWrap.querySelector('.archive-stage-nav');
                            if (navContainer && typeof navContainer.scrollTo === 'function') {
                                const itemLeft = item.offsetLeft - navContainer.offsetLeft;
                                navContainer.scrollTo({ left: Math.max(0, itemLeft - 24), behavior: 'smooth' });
                            }
                        } else {
                            item.classList.remove('active');
                        }
                    });
                }
            });
        }, {
            root: null,
            rootMargin: '-100px 0px -60% 0px',
            threshold: 0
        });

        stageSections.forEach(section => observer.observe(section));
    }

    // 6. Handle URL Hash on Page Load (Direct Jump e.g. results.php#stage-round-6)
    if (window.location.hash) {
        setTimeout(() => {
            const hash = window.location.hash;
            const target = document.querySelector(hash);
            if (target) {
                const parentCard = target.classList.contains('archive-stage-card') 
                    ? target 
                    : target.querySelector('.archive-stage-card') || target.closest('.archive-stage-card');
                if (parentCard && parentCard.classList.contains('is-collapsed')) {
                    expandStageCard(parentCard);
                }
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });

                const cardToPulse = parentCard || target.querySelector('.card') || target;
                if (cardToPulse) {
                    cardToPulse.classList.add('highlight-pulse');
                }

                navItems.forEach(item => {
                    item.classList.toggle('active', item.getAttribute('href') === hash);
                });
            }
        }, 150);
    }
}



