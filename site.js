function daysSince(year, month, day) {
    const then = new Date(year, month, day);
    const now = new Date();
    return Math.floor((now - then) / (1000 * 60 * 60 * 24));
}
function fillDayCounters() {
    const since2019 = daysSince(2019, 0, 1);
    document.querySelectorAll('#days-since-2019, .days-2019-val').forEach(el => el.textContent = since2019);
}
fillDayCounters();
async function fetchSpotifyLanyard() {
    const discordId = '1152050115964567563';
    const ticker = document.getElementById('spotify-ticker');
    if (!ticker) return;
    try {
        const res = await fetch(`https://api.lanyard.rest/v1/users/${discordId}`);
        const data = await res.json();
        if (data.success && data.data.listening_to_spotify) {
            const s = data.data.spotify;
            ticker.textContent = `im listening to ${s.song.toLowerCase()} by ${s.artist.toLowerCase()} from ${s.album.toLowerCase()}!`;
        } else {
            ticker.textContent = "im not listening to anything right now (check later!)";
        }
    } catch (err) {
        ticker.textContent = "im not awake or online or whatever";
    }
}
fetchSpotifyLanyard();
setInterval(fetchSpotifyLanyard, 10000);
function updateTime() {
    const el = document.getElementById('currentTime');
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
updateTime();
setInterval(updateTime, 1000);
function switchTab(tabId) {
    ['about', 'shrine', 'log', 'nodes', 'musicstats'].forEach(t => {
        const view = document.getElementById(`view-${t}`);
        const btn = document.getElementById(`btn-${t}`);
        if (view) view.classList.toggle('active', t === tabId);
        if (btn) btn.classList.toggle('active', t === tabId);
    });
}
function filterRepos(lang, btnEl) {
    const cards = document.querySelectorAll('.repo-grid .repo');
    const counter = document.getElementById('repo-count');
    document.querySelectorAll('.repo-filters button').forEach(b => b.classList.remove('active'));
    if (btnEl) btnEl.classList.add('active');
    let visibleCount = 0;
    cards.forEach(card => {
        const match = lang === 'all' || card.dataset.lang === lang;
        card.style.display = match ? 'flex' : 'none';
        if (match) visibleCount++;
    });
    if (counter) {
        counter.textContent = visibleCount === 1 ? '1 project' : `${visibleCount} projects`;
    }
}
const konamiCode = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiIndex = 0;
document.addEventListener('keydown', (e) => {
    if (e.key === konamiCode[konamiIndex]) konamiIndex++;
    else konamiIndex = (e.key === konamiCode[0]) ? 1 : 0;
    if (konamiIndex === konamiCode.length) {
        konamiIndex = 0;
        console.log("/secret.html");
    }
}); 
/*
a little note from me: optional fields for the stats include
field | where | purpose
stats | featured | additional rows
note  | featured/history | smaller explanatory text
extra | history | additional text beneath the artist list
*/
async function loadMusicStats() {
    const res = await fetch('./musicStats.json');
    if (!res.ok) throw new Error('aw, failed to load music stats');
    const stats = await res.json();
    const featured = stats.featured;
    document.getElementById('music-date').textContent = featured.date;
    document.getElementById('music-minutes').textContent = featured.minutes;
    const statlines = document.getElementById('music-statlines');
    statlines.replaceChildren();
    (featured.stats || []).forEach(stat => {
        const line = document.createElement('div');
        line.className = 'music-statline';
        const label = document.createElement('span');
        label.textContent = stat.label;
        const value = document.createElement('strong');
        value.textContent = stat.value;
        line.append(label, value);
        statlines.appendChild(line);
    });
    const subnote = document.getElementById('music-subnote');
    subnote.replaceChildren();
    if (featured.note) {
        const note = document.createElement('div');
        note.className = 'music-subnote';
        note.textContent = featured.note;
        subnote.appendChild(note);
    }
    const artists = document.getElementById('music-artists');
    artists.replaceChildren();
    featured.artists.forEach((artist, i) => {
        const li = document.createElement('li');
        const rank = document.createElement('span');
        rank.className = 'artist-rank';
        rank.textContent = String(i + 1).padStart(2, '0');
        const name = document.createElement('span');
        name.textContent = artist;
        li.append(rank, name);
        artists.appendChild(li);
    });
    const history = document.getElementById('music-history');
    history.replaceChildren();
    (stats.history || []).forEach(week => {
        const card = document.createElement('article');
        card.className = 'music-week history-week';
        const head = document.createElement('div');
        head.className = 'music-week-head';
        const date = document.createElement('span');
        date.className = 'music-date';
        date.textContent = week.date;
        head.appendChild(date);
        card.appendChild(head);
        const total = document.createElement('strong');
        total.className = 'history-total';
        total.textContent = `${week.minutes} minutes`;
        card.appendChild(total);
        if (week.note) {
            const note = document.createElement('p');
            note.className = 'history-note';
            note.textContent = week.note;
            card.appendChild(note);
        }
        const artistList = document.createElement('ol');
        artistList.className = 'history-artists';
        (week.artists || []).forEach(artist => {
            const li = document.createElement('li');
            li.textContent = artist;
            artistList.appendChild(li);
        });
        card.appendChild(artistList);
        if (week.extra) {
            const extra = document.createElement('div');
            extra.className = 'history-extra';
            extra.textContent = week.extra;
            card.appendChild(extra);
        }
        history.appendChild(card);
    });
}
loadMusicStats().catch(console.error);
async function loadAbout() {
    const res = await fetch('./about.md');
    if (!res.ok) throw new Error('aw, failed to load about.md');
    let markdown = await res.text();
    markdown = markdown.replace(
        'daysSince2019',
        daysSince(2019, 0, 1)
    );
    const html = marked.parse(markdown);
    document.getElementById('about-content').innerHTML = html;
    document.querySelectorAll('#about-content a[href="#socials"]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            switchTab('nodes');
        });
    });
    document.querySelectorAll('#about-content a[href="#music"]').forEach(link => {
        link.addEventListener('click', event => {
            event.preventDefault();
            switchTab('musicstats');
        });
    });
}
loadAbout().catch(console.error);