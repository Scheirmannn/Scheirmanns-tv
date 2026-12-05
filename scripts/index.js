let currentId = localStorage.getItem("currentId") || "1100";
let currentEpIndex = 1;
let currentName = localStorage.getItem("currentName") || "How I Met Your Mother";

const player = document.getElementById('player');
const episodeLabel = document.getElementById('Episode-label');
const savedShows = document.getElementById("savedShows");
const searchToggle = document.getElementById("search-toggle");
const searchInput = document.getElementById("search-input");
//prayers
function tvServers() {
    return [
        `https://player.yenime.net/anime/mal/${currentId}/${currentEpIndex}?dub=1`
    ];
}

let currentServer = 2;

const serverButtons = document.querySelector(".server-buttons");

tvServers().forEach((_, index) => {
    const button = document.createElement("button");
    button.className = "server-btn";
    button.dataset.server = index;
    button.textContent = `Server ${index + 1}`;

    serverButtons.appendChild(button);
});


function updateSavedShows() {
    const progress = JSON.parse(localStorage.getItem("progress")) || {};

    savedShows.innerHTML = "";

    for (const id in progress) {
        const div = document.createElement("div");
        div.className = "saved-show";

        const show = progress[id];

        div.textContent =
            `${show.name || id} - S${show.season}E${show.episode}`;

        div.addEventListener("click", function () {
            currentId = id;
            currentName = show.name
            loadProgress(id);
            updatePlayer();
        });

        div.addEventListener("dblclick", function () {
            let progress = JSON.parse(localStorage.getItem("progress")) || {};

            delete progress[id];

            if (id === currentId) {
                currentId = "";
                currentName = "";
                currentEpIndex = 1;


                player.src = "";
                episodeLabel.textContent = "Episode: 1";

                localStorage.removeItem("currentId");
                localStorage.removeItem("currentName");
            }

            localStorage.setItem("progress", JSON.stringify(progress));
            updateSavedShows();
        });

        savedShows.appendChild(div);
    }

}

function saveProgress() {
    let progress = JSON.parse(localStorage.getItem("progress")) || {};

    progress[currentId] = {
        name: currentName,
        episode: currentEpIndex
    };

    localStorage.setItem("progress", JSON.stringify(progress));
    localStorage.setItem("currentId", currentId);
    localStorage.setItem("currentName", currentName);
    updateSavedShows();
}

function loadProgress(id) {
    let progress = JSON.parse(localStorage.getItem("progress")) || {};

    if (progress[id]) {
        currentEpIndex = progress[id].episode;
    } else {
        currentEpIndex = 1;
    }
}

function updatePlayer() {
    player.src = tvServers()[currentServer];
    episodeLabel.textContent = `Episode: ${currentEpIndex}`;
    saveProgress();
}

loadProgress(currentId);
updatePlayer();


document.getElementById('nextEp-btn').addEventListener('click', function () {
    currentEpIndex++;
    updatePlayer();
});

document.getElementById('prevEp-btn').addEventListener('click', function () {
    if (currentEpIndex > 1) {
        currentEpIndex--;
        updatePlayer();
    }
});

document.querySelectorAll(".server-btn").forEach(button => {
    button.addEventListener("click", function () {
        currentServer = Number(this.dataset.server);
        updatePlayer();
    });
});

searchToggle.addEventListener("click", () => {
    const isOpen = searchInput.classList.toggle("open");
    if (isOpen) searchInput.focus();
    else searchInput.value = "";
});

searchInput.addEventListener("keydown", async function (event) {
    const id = this.value.trim();

    if (id !== "") {
        currentId = id;
        loadProgress(currentId);
        updatePlayer();
    }

});

// close when clicking elsewhere (only if empty)
document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrap")) {
        searchInput.classList.remove("open");
    }
});