const token = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MmQ2OWQxM2Q1MGU5MzE4N2Q4ZmMwOTg0YjhlNzNiYiIsIm5iZiI6MTc4MDQ4NTgxMC44NTMsInN1YiI6IjZhMjAwZWIyOWQzNjMzMDA1OGI3NTU5NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.1H7fKX1agApMzvvtlR5DTzs7pZb2cT2FB17ljB1E_ng";

let currentHeroMovie = null;

async function getHighestRatedTrend() {
  try {
    const response = await fetch("https://api.themoviedb.org/3/trending/all/week", {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    });
    const data = await response.json();
    return data.results.sort((a, b) => b.vote_average - a.vote_average);
  } catch (err) { console.error("Trend datası gəlmədi:", err); return []; }
}

async function getTVDetails(tvId) {
  try {
    const response = await fetch(`https://api.themoviedb.org/3/tv/${tvId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return await response.json();
  } catch (err) { return {}; }
}

async function getTrendMovies() {
  try {
    const response = await fetch("https://api.themoviedb.org/3/trending/movie/week", {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    });
    const data = await response.json();
    return data.results.slice(0, 10);
  } catch (err) { return []; }
}

async function getMoviesByGenre(genreId) {
  try {
    const response = await fetch(`https://api.themoviedb.org/3/discover/movie?with_genres=${genreId}`, {
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    });
    const data = await response.json();
    return data.results || [];
  } catch (err) { return []; }
}

async function getMovieTrailer(movieId) {
  try {
    const response = await fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    const trailer = data.results.find(video => video.site === "YouTube" && video.type === "Trailer");
    return trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : null;
  } catch (err) { return null; }
}


function setupSmoothScroll() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      

      if (!targetId || targetId === '#' || this.id === 'library-nav-btn') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault(); 
        targetElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'start' 
        });
      }
    });
  });
}

async function renderHeroBanner(movie) {
  if (!movie) return;
  currentHeroMovie = movie;

  let finalTitle = movie.title || movie.name;
  let rating = movie.vote_average ? movie.vote_average.toFixed(1) : "0.0";
  let fullDate = movie.release_date || movie.first_air_date;
  let releaseYear = fullDate ? fullDate.slice(0, 4) : "N/A";
  let shortOverview = movie.overview ? (movie.overview.length > 140 ? movie.overview.slice(0, 140) + "..." : movie.overview) : "No description available.";

  let typeBadgeText = "MOVIE";
  let seasonSpanHTML = "";

  if (movie.media_type === "tv" || !movie.release_date) {
    let tvDetails = await getTVDetails(movie.id);
    let seasons = tvDetails.number_of_seasons || 1;
    let episodes = tvDetails.number_of_episodes || 0;
    typeBadgeText = `SEASON ${seasons} • ${episodes} EPISODES`;
    seasonSpanHTML = `${seasons} Seasons`;
  }

  const fullImgUrl = "https://image.tmdb.org/t/p/original" + (movie.backdrop_path || movie.poster_path);
  let head = document.getElementById("head");
  if (!head) return;


  head.innerHTML = `
    <div id="nav">
      <img src="./netflixIcon-removebg-preview.png" alt="Logo" id="logo" width="130px" height="50px" />
      <ul id="title">
        <li><a href="index.html" class="nav-link">Home</a></li>
        <li><a href="#TendingNow" class="nav-link">Trends</a></li>
        <li><a href="#wrapper-action" class="nav-link">Action</a></li>
        <li><a href="#wrapper-comedy" class="nav-link">Comedies</a></li>
        <li><a href="#wrapper-drama" class="nav-link">Dramas</a></li>
        <li><a href="#wrapper-anime" class="nav-link">Animes</a></li>
        <li><a href="#wrapper-scifi" class="nav-link">Fantasy</a></li>
        <li><a href="#" class="nav-link" id="library-nav-btn">Library</a></li>
        <li>
          <svg width="24px" height="24px" viewBox="0 0 24 24" class="heart-icon" id="heart-icon" style="cursor:pointer;">
            <path fill="red" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </li>
      </ul>
    </div>
    <div id="shadow"></div>
    <div id="bg"><img src="${fullImgUrl}" alt="${finalTitle}" id="pic"></div>
    <section id="topbar"></section>
    <div id="movie-details">
      <span id="typedBadget">${typeBadgeText}</span>
      <div id="meta-data">
        <span id="rating">⭐ ${rating}</span> <span id="release-year">${releaseYear}</span> <span id="number_of_seasons">${seasonSpanHTML}</span>
      </div>
      <h1 id="movie-title">${finalTitle}</h1>
      <p id="movie-desc">${shortOverview}</p>
      <div class="buttons-container">
        <div class="btn" id="hero-watch-btn"><img src="./playicon.svg" width="30px" height="30px" alt="play">Watch</div>
        <div class="btn" id="hero-add-btn"><img src="./uiw--plus.svg" width="24px" height="24px" alt="plus">Add List</div>
      </div>
    </div>
  `;

  setupHeroButtons();
  setupSmoothScroll(); 
}

async function ShowTop() {
  let sortedList = await getHighestRatedTrend();
  if (sortedList && sortedList.length > 0) {
    await renderHeroBanner(sortedList[0]);
  }
}

function setupHeroButtons() {
  const watchBtn = document.getElementById("hero-watch-btn");
  const addBtn = document.getElementById("hero-add-btn");

  if (watchBtn) {
    watchBtn.addEventListener("click", async () => {
      if (!currentHeroMovie) return;
      const trailerUrl = await getMovieTrailer(currentHeroMovie.id);
      if (trailerUrl) {
        window.open(trailerUrl, "_blank");
      } else {
        alert("not found");
      }
    });
  }

  if (addBtn) {
    addBtn.addEventListener("click", () => {
      if (!currentHeroMovie) return;
      let library = JSON.parse(localStorage.getItem("myNetflixLibrary")) || [];
      const exists = library.some(item => String(item.id) === String(currentHeroMovie.id));

      if (!exists) {
        library.push({
          id: currentHeroMovie.id,
          title: currentHeroMovie.title || currentHeroMovie.name,
          poster_path: currentHeroMovie.poster_path,
          backdrop_path: currentHeroMovie.backdrop_path,
          vote_average: currentHeroMovie.vote_average,
          overview: currentHeroMovie.overview,
          release_date: currentHeroMovie.release_date,
          first_air_date: currentHeroMovie.first_air_date
        });
        localStorage.setItem("myNetflixLibrary", JSON.stringify(library));
        alert(`"${currentHeroMovie.title || currentHeroMovie.name}" Library-ə əlavə olundu!`);
      } else {
        alert("This film is already exits.");
      }
    });
  }
}

async function ShowTop10() {
  const trend = document.getElementById("TendingNow");
  if (!trend) return;

  let top10 = await getTrendMovies();
  let content = `<h2>Trending Now</h2><div class="slider-wrapper"><section id="anyContainer">`; 
  
  let number = 1;
  top10.forEach((movie) => {
    content += `
      <div class="movie-card trend-movie-card" data-id="${movie.id}" data-movie='${JSON.stringify(movie).replace(/'/g, "&apos;")}'>
        <img class="Nicon" src="./N_icon-removebg-preview.png" alt="N" width="41px" height="41px">
        <span class="number">${number}</span>
        <img class="movie topMovies" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="movie" width="180px" height="252px">
      </div>`;
    number++;
  });

  content += `</section></div><div id="direction"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg></div>`;
  trend.innerHTML = content;

  setupSliderNavigation(document.getElementById("direction"), trend.querySelector(".slider-wrapper"));
}

async function createGenreSlider(title, genreId, uniqueSliderId) {
  const mainContainer = document.getElementById("genres-container");
  if (!mainContainer) return;

  const movies = await getMoviesByGenre(genreId);
  if (!movies || movies.length === 0) return;
  
  const genreSection = document.createElement("section");
  genreSection.classList.add("genre-row");
  genreSection.id = `wrapper-${uniqueSliderId}`; 
  let content = `<h2 class="genre-title">${title}</h2>`;
  content += `<div class="genre-slider-wrapper">
                <section class="genre-track">`;

  let favorites = JSON.parse(localStorage.getItem("myNetflixFavs")) || [];

  movies.forEach((movie) => {
    if (!movie.poster_path) return;
    
    const isFav = favorites.some(item => String(item.id) === String(movie.id));
    const heartFill = isFav ? "red" : "rgba(0,0,0,0.5)";
    const heartStroke = isFav ? "red" : "white";
    const movieString = JSON.stringify(movie).replace(/'/g, "&apos;");

    content += `
      <div class="normal-movie-card" data-id="${movie.id}" data-movie='${movieString}'>
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title}" class="genre-movie-img">
        <div class="card-heart-btn">
          <svg class="item-heart-icon" width="22px" height="22px" viewBox="0 0 24 24">
            <path fill="${heartFill}" stroke="${heartStroke}" stroke-width="2" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
        </div>
      </div>`;
  });

  content += `</section></div>`;
  content += `
    <div class="genre-direction" id="dir-${uniqueSliderId}">
      <svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
    </div>`;

  genreSection.innerHTML = content;
  mainContainer.appendChild(genreSection);

  setupSliderNavigation(genreSection.querySelector(`#dir-${uniqueSliderId}`), genreSection.querySelector(".genre-slider-wrapper"));
}

function setupSliderNavigation(btn, wrapper) {
  if (!btn || !wrapper) return;
  let currentDirection = "right";

  btn.addEventListener("click", () => {
    if (currentDirection === "right") {
      wrapper.scrollBy({ left: 1070, behavior: "smooth" });
      btn.style.right = "auto";
      btn.style.left = "30px";
      btn.querySelector("svg").style.transform = "rotate(180deg)";
      currentDirection = "left";
    } else {
      wrapper.scrollBy({ left: -1070, behavior: "smooth" });
      btn.style.left = "auto";
      btn.style.right = "50px";
      btn.querySelector("svg").style.transform = "rotate(0deg)";
      currentDirection = "right";
    }
  });
}

function openFavModal() {
  const favModal = document.getElementById("fav-modal");
  const track = document.getElementById("fav-track");
  if (!favModal || !track) return;

  let favorites = JSON.parse(localStorage.getItem("myNetflixFavs")) || [];

  if (favorites.length === 0) {
    track.innerHTML = `<div style="color: #808080; font-family: 'Netflix Sans', sans-serif; padding: 30px; width: 100%; text-align: center;">Siyahınız hazırda boşdur.</div>`;
  } else { 
    let trackContent = "";
    favorites.forEach((movie) => {
      const movieString = JSON.stringify(movie).replace(/'/g, "&apos;");
      trackContent += `
        <div class="fav-card modal-fav-card" data-id="${movie.id}" data-movie='${movieString}'>
          <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title || movie.name}">
          <div class="modal-action-btn remove-fav-btn">
            <svg width="18px" height="18px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </div>
        </div>`;
    });
    track.innerHTML = trackContent;
  }
  favModal.style.display = "flex";
}

function openLibraryModal() {
  const libModal = document.getElementById("library-modal");
  const track = document.getElementById("library-track");
  if (!libModal || !track) return;

  let library = JSON.parse(localStorage.getItem("myNetflixLibrary")) || [];

  if (library.length === 0) {
    track.innerHTML = `<div style="color: #808080; font-family: 'Netflix Sans', sans-serif; padding: 30px; width: 100%; text-align: center;">Library siyahınız hazırda boşdur.</div>`;
  } else {
    let trackContent = "";
    library.forEach((movie) => {
      const movieString = JSON.stringify(movie).replace(/'/g, "&apos;");
      trackContent += `
        <div class="fav-card modal-library-card" data-id="${movie.id}" data-movie='${movieString}'>
          <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="${movie.title || movie.name}">
          <div class="modal-action-btn remove-lib-btn">
            <svg width="18px" height="18px" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </div>
        </div>`;
    });
    track.innerHTML = trackContent;
  }
  libModal.style.display = "flex";
}

function setupModalSlidersLogic() {
  const setupSlider = (trackId, prevId, nextId) => {
    const track = document.getElementById(trackId);
    const prev = document.getElementById(prevId);
    const next = document.getElementById(nextId);
    let pos = 0; const step = 145;
    
    if(next && track) {
      next.addEventListener("click", () => {
        if (track.scrollWidth + pos > track.parentElement.clientWidth) {
          pos -= step; track.style.transform = `translateX(${pos}px)`;
        }
      });
    }
    if(prev && track) {
      prev.addEventListener("click", () => {
        if (pos < 0) { pos += step; track.style.transform = `translateX(${pos}px)`; }
      });
    }
  };
  setupSlider("fav-track", "slide-prev", "slide-next");
  setupSlider("library-track", "lib-slide-prev", "lib-slide-next");
}

function initFavoriteLogic() {
  const favModal = document.getElementById("fav-modal");
  const libModal = document.getElementById("library-modal");

  document.addEventListener("click", (e) => {
    if (e.target.closest("#heart-icon")) {
      e.preventDefault(); 
      openFavModal();
    }
    if (e.target.closest("#library-nav-btn")) {
      e.preventDefault(); 
      openLibraryModal();
    }
    if (e.target.closest("#fav-close")) {
      if (favModal) favModal.style.display = "none";
    }
    if (e.target.closest("#library-close")) {
      if (libModal) libModal.style.display = "none";
    }
  });
  
  window.addEventListener("click", (e) => {
    if (e.target === favModal) favModal.style.display = "none";
    if (e.target === libModal) libModal.style.display = "none";
  });

  document.addEventListener("click", (e) => {
    const heartBtn = e.target.closest(".card-heart-btn");
    if (!heartBtn) return;

    e.stopPropagation();
    const card = heartBtn.closest(".normal-movie-card");
    const path = heartBtn.querySelector("path");
    const movieData = JSON.parse(card.dataset.movie);

    let favorites = JSON.parse(localStorage.getItem("myNetflixFavs")) || [];
    const index = favorites.findIndex(item => String(item.id) === String(movieData.id));

    if (index === -1) {
      favorites.push(movieData);
      path.setAttribute("fill", "red");
      path.setAttribute("stroke", "red");
    } else {
      favorites.splice(index, 1);
      path.setAttribute("fill", "rgba(0,0,0,0.5)");
      path.setAttribute("stroke", "white");
    }
    localStorage.setItem("myNetflixFavs", JSON.stringify(favorites));
  });

  document.addEventListener("click", (e) => {
    const removeFavBtn = e.target.closest(".remove-fav-btn");
    if (removeFavBtn) {
      e.stopPropagation();
      const card = removeFavBtn.closest(".modal-fav-card");
      const movieId = card.dataset.id;
      let favorites = JSON.parse(localStorage.getItem("myNetflixFavs")) || [];
      favorites = favorites.filter(item => String(item.id) !== String(movieId));
      localStorage.setItem("myNetflixFavs", JSON.stringify(favorites));
      card.remove();
      updateHeartIconsOnPage(movieId, false);
      if(favorites.length === 0) openFavModal(); 
    }

    const removeLibBtn = e.target.closest(".remove-lib-btn");
    if (removeLibBtn) {
      e.stopPropagation();
      const card = removeLibBtn.closest(".modal-library-card");
      const movieId = card.dataset.id;
      let library = JSON.parse(localStorage.getItem("myNetflixLibrary")) || [];
      library = library.filter(item => String(item.id) !== String(movieId));
      localStorage.setItem("myNetflixLibrary", JSON.stringify(library));
      card.remove();
      if(library.length === 0) openLibraryModal(); 
    }
  });

  setupModalSlidersLogic();
}

function updateHeartIconsOnPage(movieId, isAdded) {
  const cards = document.querySelectorAll(`.normal-movie-card[data-id="${movieId}"]`);
  cards.forEach(card => {
    const path = card.querySelector(".card-heart-btn path");
    if (path) {
      path.setAttribute("fill", isAdded ? "red" : "rgba(0,0,0,0.5)");
      path.setAttribute("stroke", isAdded ? "red" : "white");
    }
  });
}

function initCardClickLogic() {
  document.addEventListener("click", (e) => {
    const card = e.target.closest(".normal-movie-card, .trend-movie-card, .modal-fav-card, .modal-library-card");
    if (!card || e.target.closest(".card-heart-btn") || e.target.closest(".modal-action-btn")) return;

    e.preventDefault();
    const movieData = JSON.parse(card.dataset.movie);

    if (document.getElementById("fav-modal")) document.getElementById("fav-modal").style.display = "none";
    if (document.getElementById("library-modal")) document.getElementById("library-modal").style.display = "none";

    window.scrollTo({ top: 0, behavior: "smooth" });

    const headSection = document.getElementById("head");
    if (headSection) {
      headSection.style.opacity = "0.5";
      setTimeout(async () => {
        await renderHeroBanner(movieData);
        headSection.style.opacity = "1";
      }, 300);
    }
  });
}

async function initApp() {
  await ShowTop();   
  await ShowTop10(); 

  Promise.all([
    createGenreSlider("Action & Adventure", 28, "action"),
    createGenreSlider("Comedies", 35, "comedy"),
    createGenreSlider("Scary Movies & Horror", 27, "horror"),
    createGenreSlider("Dramas", 18, "drama"),
    createGenreSlider("Sci-Fi & Fantasy", 878, "scifi"),
    createGenreSlider("Animes & Animations", 16, "anime")
  ]).then(() => {
    initFavoriteLogic();
    initCardClickLogic();
    setupSmoothScroll(); 
  });
}

document.addEventListener("DOMContentLoaded", initApp);