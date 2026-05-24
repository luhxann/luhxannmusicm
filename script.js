let player;
let isLooping = false;
let currentPlaylistIndex = -1;
let activeConfig = playlistConfig;

function notify(message) {
    const container = document.getElementById('notification-container');
    const toast = document.createElement('div');
    toast.className = 'notification';
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => toast.remove(), 300);
    }, 3000);

    toast.onclick = () => toast.remove();
}

function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
        height: '360',
        width: '640',
        videoId: '',
        events: { 'onStateChange': onPlayerStateChange }
    });
    renderList('playlist-display', playlistConfig);
}

function showSection(id) {
    if (id !== 'private-section') {
        const passwordGate = document.getElementById('password-gate');
        const privateDisplay = document.getElementById('private-display');
        const passInput = document.getElementById('privatePassInput');
        
        if (passwordGate && privateDisplay) {
            passwordGate.style.display = 'block';
            privateDisplay.style.display = 'none';
            if (passInput) passInput.value = '';
        }
    }
    document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
}

function unlockPrivate() {
    const input = document.getElementById('privatePassInput').value;
    if (input === PRIVATE_PASSWORD) {
        document.getElementById('password-gate').style.display = 'none';
        document.getElementById('private-display').style.display = 'block';
        renderList('private-display', privatePlaylistConfig);
        notify("Access Granted");
    } else {
        notify("Access Denied: Incorrect Password");
    }
}

function renderList(containerId, config) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    config.forEach((item, index) => {
        const videoId = extractVideoId(item.url);
        const thumbUrl = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
        const itemDiv = document.createElement('div');
        itemDiv.className = 'playlist-item';
        itemDiv.onclick = () => playSelection(index, config);
        itemDiv.innerHTML = `
            <img src="${thumbUrl}" class="playlist-thumb">
            <div class="playlist-info">
                <h4>${item.title}</h4>
            </div>
        `;
        container.appendChild(itemDiv);
    });
}

function playSelection(index, config) {
    activeConfig = config;
    currentPlaylistIndex = index;
    const videoId = extractVideoId(config[index].url);
    player.loadVideoById(videoId);
    showSection('player-section');
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        if (isLooping) {
            player.playVideo();
        } else if (currentPlaylistIndex !== -1) {
            playNext();
        }
    }
}

function playNext() {
    if (currentPlaylistIndex < activeConfig.length - 1) {
        playSelection(currentPlaylistIndex + 1, activeConfig);
    }
}

function extractVideoId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function loadVideo() {
    const url = document.getElementById('videoUrl').value;
    const videoId = extractVideoId(url);
    if (videoId) {
        player.loadVideoById(videoId);
        currentPlaylistIndex = -1;
    } else {
        notify("Invalid YouTube URL");
    }
}

function toggleLoop() {
    isLooping = !isLooping;
    document.getElementById('loopBtn').innerText = `Loop: ${isLooping ? 'ON' : 'OFF'}`;
    notify(`Looping ${isLooping ? 'Enabled' : 'Disabled'}`); // Added notify for better UX
}

function copyLink() {
    const data = player.getVideoData();
    if (data && data.video_id) {
        const url = `https://www.youtube.com/watch?v=${data.video_id}`;
        navigator.clipboard.writeText(url);
        notify("Link copied to clipboard!");
    }
}
