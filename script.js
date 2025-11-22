document.addEventListener("DOMContentLoaded", () => {

    // ====== ELEMENTS ======
    const audio = document.getElementById("audio");
    const songUL = document.querySelector(".songList ul");
    const playlistPodcasts = document.querySelector(".playlist-podcast");
    const footer = document.querySelector(".footer");
    const playlistContainer = document.querySelector(".playlist-cards");
    const artistContainer = document.querySelector(".artist-cards");
    const albumContainer = document.querySelector(".album-cards");
    const radioContainer = document.querySelector(".radio-cards");
    const songTitle = document.getElementById("song-title");
    const artistTitle = document.getElementById("artist-title");
    const songCover = document.getElementById("song-cover");
    const playPauseBtn = document.getElementById("playPause");

    const seekbar = document.getElementById("seekbar");
    const currentTimeEl = document.getElementById("current-time");
    const durationEl = document.getElementById("duration");

    const volumeSlider = document.getElementById("volumeSlider");

    const volumeBtn = document.getElementById("volumeBtn");
    const nextBtn = document.getElementById("nextBtn");
    const prevBtn = document.getElementById("prevBtn");
    const shuffleBtn = document.getElementById("shuffleBtn");
    const repeatBtn = document.getElementById("repeatBtn");



    let songs = [];
    let currentSongList = []; // ✅ stores currently displayed list (library, playlist, artist)
    let currentSongIndex = 0;
    let lastVolume = 1;

    // ====== FETCH JSON ======
    async function loadData() {
        const res = await fetch("songs.json");
        const data = await res.json();

        songs = data.music;
        currentSongList = songs; // default library songs

        // displaySongs(currentSongList);  //call displaySongs function and pass the currentSongList
        createPlaylistCards(data.playlists);
        createArtistCards(data.artists);
        createAlbumCards(data.albums);
        createRadioCards(data.radios);

        // ✅ Load last played song after data is ready
        loadLastPlayed();
    }

    // ====== AUTO LOAD LAST PLAYED SONG ======
    function loadLastPlayed() {
        const lastSong = JSON.parse(localStorage.getItem("lastPlayedSong"));
        if (lastSong) {
            audio.src = "songs/" + lastSong.file;
            songTitle.textContent = lastSong.title;
            artistTitle.textContent = lastSong.artist;
            songCover.src = lastSong.cover;
            currentSongIndex = lastSong.index || 0;
        }
    }

    // ====== SAVE LAST PLAYED SONG ======
    function saveLastPlayed(index) {
        const song = currentSongList[index];
        localStorage.setItem("lastPlayedSong", JSON.stringify({
            index,
            title: song.title,
            artist: song.artist,
            file: song.file,
            cover: song.cover
        }));
    }

    // ====== DISPLAY SONGS ======
    function displaySongs(songArray) {  // songArray take the value of calling function argument like In case of displaySongs(currentSongList) songArray takes the value of currentSongList.. In case of displaySongs(filteredSongs) songArray take the value of filteredSongs


        songUL.innerHTML = "";
        currentSongList = songArray; // update current song list accordingly
        songArray.forEach((song, index) => {
            const li = document.createElement("li");
            li.innerHTML = `
                <img class="" src="${song.cover}" width="34" alt="">
                <div class="info">
                    <div class="song-title-library">${song.title}</div>
                    <div class="artist-title-library">${song.artist}</div>
                </div>
                <div class="playnow"><span>Play Now</span></div>`;
            li.addEventListener("click", () => playSong(index));
            songUL.appendChild(li); // Append each song to the list
        });
    }

    // ====== PLAY SONG ======
    function playSong(index) {
        currentSongIndex = index;
        const song = currentSongList[currentSongIndex]; // ✅ play from current list

        audio.src = "songs/" + song.file;
        audio.play();

        songTitle.textContent = `${song.title}`;
        artistTitle.textContent = `${song.artist}`;
        songCover.src = song.cover;
        playPauseBtn.classList.replace("fa-play-circle", "fa-pause");

        saveLastPlayed(index); // ✅ Save when playing
    }

    // ====== PLAY/PAUSE BUTTON ======
    playPauseBtn.addEventListener("click", () => {
        if (audio.paused) {
            audio.play();
            playPauseBtn.classList.replace("fa-play-circle", "fa-pause");
        } else {
            audio.pause();
            playPauseBtn.classList.replace("fa-pause", "fa-play-circle");
        }
    });

    // ====== SEEKBAR ======
    audio.addEventListener("timeupdate", () => {
        if (audio.duration) {
            seekbar.value = (audio.currentTime / audio.duration) * 100;
            currentTimeEl.textContent = formatTime(audio.currentTime);
            durationEl.textContent = formatTime(audio.duration);
        }
    });

    seekbar.addEventListener("input", () => {
        audio.currentTime = (seekbar.value / 100) * audio.duration;
    });

    function formatTime(sec) {
        if (isNaN(sec)) return "0:00";
        const minutes = Math.floor(sec / 60);
        const seconds = Math.floor(sec % 60);
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // ====== VOLUME ======
    volumeSlider.addEventListener("input", () => {
        audio.volume = volumeSlider.value;
        if (audio.volume === 0) {
            volumeBtn.classList.replace("fa-volume-high", "fa-volume-xmark");
        } else {
            volumeBtn.classList.replace("fa-volume-xmark", "fa-volume-high");
        }
    });
    // ===== MUTE/UNMUTE ======
    volumeBtn.addEventListener("click", () => {
        if (audio.volume > 0) {
            lastVolume = audio.volume;
            audio.volume = 0;
            volumeSlider.value = 0;
            volumeBtn.classList.replace("fa-volume-high", "fa-volume-xmark");
        } else {
            audio.volume = lastVolume;
            volumeSlider.value = lastVolume;
            volumeBtn.classList.replace("fa-volume-xmark", "fa-volume-high");
        }
    });

    // ====== NEXT & PREV ======
    nextBtn.addEventListener("click", () => {
        playSong((currentSongIndex + 1) % currentSongList.length); // ✅ use current list
    });

    prevBtn.addEventListener("click", () => {
        playSong((currentSongIndex - 1 + currentSongList.length) % currentSongList.length); // ✅ use current list
    });

    // ====== SHUFFLE/REPEAT ======
    let Shuffle = false;
    let Repeat = false;

    shuffleBtn.addEventListener("click", () => {
        Shuffle = !Shuffle;  // Toggle Shuffle state ie. if it is true make it false and vice versa
        if (Shuffle == true) {
            Repeat = false;
            shuffleBtn.classList.add("active");  // active is css class in utility.css file
            repeatBtn.classList.remove("active");
        } else {

            shuffleBtn.classList.remove("active");
        }
    });

    repeatBtn.addEventListener("click", () => {
        Repeat = !Repeat;
        if (Repeat == true) {
            Shuffle = false;
            repeatBtn.classList.add("active");
            shuffleBtn.classList.remove("active");
        } else {
            repeatBtn.classList.remove("active");
        }

    });

    audio.addEventListener("ended", () => {
        if (Repeat == true) {
            playSong(currentSongIndex); // replay the same song
        }
        else if (Shuffle == true) {
            let randomIndex = Math.floor(Math.random() * currentSongList.length); //math.random() gives random value between 0 and 1... multiply by length of currentSongList and then use Math.floor to get integer value.
            playSong(randomIndex); // play a random song
        }
        else {
            playSong((currentSongIndex + 1) % currentSongList.length); // play next song
        }
    });


    // ====== CREATE PLAYLIST CARDS ======
    function createPlaylistCards(playlists) {
        playlists.forEach(pl => {
            const div = document.createElement("div");
            div.className = "playlist-card flex";
            div.innerHTML = `
                <div class="image"><img src="${pl.cover}" alt=""></div>
                <h3>${pl.title}</h3>
                <p>${pl.description}</p>`;
            div.addEventListener("click", () => {
                playlistPodcasts.style.display = 'none'; // Hide this section
                footer.style.display = 'none'; // Hide footer section
                const filteredSongs = songs.filter(s => pl.songs.includes(s.title));
                displaySongs(filteredSongs);
            });
            playlistContainer.appendChild(div);   // Append each playlist card to the container
        });
    }

    // ====== CREATE ARTIST CARDS ======
    function createArtistCards(artists) {
        artists.forEach(ar => {
            const div = document.createElement("div");
            div.className = "artist-card flex";
            div.innerHTML = `
                <div class="image"><img src="${ar.cover}" alt=""></div>
                <h3>${ar.name}</h3>
                <p>Artist</p>`;
            div.addEventListener("click", () => {
                playlistPodcasts.style.display = 'none'; // Hide this section
                footer.style.display = 'none'; // Hide footer section
                const filteredSongs = songs.filter(s => ar.songs.includes(s.title));
                displaySongs(filteredSongs);
            });
            artistContainer.appendChild(div);   // Append each artist card to the container
        });
    }


    // ====== CREATE ARTIST CARDS ======
    function createAlbumCards(albums) {
        // Similar to createPlaylistCards and createArtistCards
        albums.forEach(al => {
            const div = document.createElement("div");
            div.className = "album-card flex";
            div.innerHTML = `
                <div class="image">
                   <img src="${al.cover}" alt="" />
                </div>
                <h3>${al.album_title}</h3>
                <p>${al.description}</p>`;

            div.addEventListener("click", () => {
                playlistPodcasts.style.display = 'none'; // Hide this section
                footer.style.display = 'none'; // Hide footer section
                const filteredSongs = songs.filter(s => al.songs.includes(s.title));
                displaySongs(filteredSongs);
            });
            albumContainer.appendChild(div);   // Append each album card to the container
        });
    }

    function createRadioCards(radios) {
        // Similar to createPlaylistCards and createArtistCards
        radios.forEach(radio => {
            const div = document.createElement("div");
            div.className = "radio-card flex";
            div.innerHTML = `
                <div class="image"><img src="${radio.cover}" alt=""></div>
                <h3>${radio.title}</h3>
                <p>${radio.description}</p>`;
            div.addEventListener("click", () => {
                playlistPodcasts.style.display = 'none'; // Hide this section
                footer.style.display = 'none'; // Hide footer section
                const filteredSongs = songs.filter(s => radio.songs.includes(s.title));
                displaySongs(filteredSongs);
            });
            radioContainer.appendChild(div);   // Append each radio card to the container
        });
    }


    // =======================

    //  HORIZONTAL SCROLL BUTTONS

    function setupScroll(leftBtnId, rightBtnId, containerClass) //passing arguments
    {
        const leftBtn = document.getElementById(leftBtnId);
        const rightBtn = document.getElementById(rightBtnId);
        const container = document.querySelector(containerClass);

        rightBtn.addEventListener("click", () => {
            container.scrollBy({ left: 300, behavior: "smooth" });
        });

        leftBtn.addEventListener("click", () => {
            container.scrollBy({ left: -300, behavior: "smooth" });
        });
    }

    //  applying scroll to each section
    setupScroll("artistLeft", "artistRight", ".artist-cards");  // calling the function and giving the respective ids and class as arguments
    setupScroll("albumLeft", "albumRight", ".album-cards");
    setupScroll("radioLeft", "radioRight", ".radio-cards");
    setupScroll("playlistLeft", "playlistRight", ".playlist-cards");

    // =======================



    // ====== INIT ======
    loadData().then(loadLastPlayed);

});
