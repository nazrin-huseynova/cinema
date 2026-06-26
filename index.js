const trend = document.getElementById("TendingNow");
let container = document.createElement("p");
container.id = "demo";
if (trend) trend.appendChild(container);

const token = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI1MmQ2OWQxM2Q1MGU5MzE4N2Q4ZmMwOTg0YjhlNzNiYiIsIm5iZiI6MTc4MDQ4NTgxMC44NTMsInN1YiI6IjZhMjAwZWIyOWQzNjMzMDA1OGI3NTU5NyIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.1H7fKX1agApMzvvtlR5DTzs7pZb2cT2FB17ljB1E_ng";

async function getTrendMovies() {
  const response = await fetch("https://api.themoviedb.org/3/trending/movie/week", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
  const data = await response.json();
  return data.results.slice(0, 10);
}

async function ShowTop10() {
  let top10 = await getTrendMovies();
  
  let content = `<h2>Trending Now</h2>`;
  

  content += `<div class="slider-wrapper">
                <section id="anyContainer">`; 
  
  let number = 1;
  top10.forEach((movie) => {
    content += `
      <div class="movie-card">
        <img class="Nicon" src="./N_icon-removebg-preview.png" alt="N icon" width="41px" height="41px">
        <span class="number">${number}</span>
        <img class="movie" src="https://image.tmdb.org/t/p/w500${movie.poster_path}" alt="movie" width="180px" height="252px" class="topMovies">
      </div>`;
    number++;
  });

  content += `   </section>
              </div>`; 
  
  content += `
  <div id="direction">
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  </div>`;
  
  trend.innerHTML = content;
let direction = document.getElementById("direction");
  
 
  let currentDirection = "right"; 

  if (direction) {
    direction.addEventListener("click", function() {
      const wrapper = document.querySelector(".slider-wrapper");
      
      if (wrapper) {
        if (currentDirection === "right") {

          wrapper.scrollBy({ left: 1070, behavior: "smooth" });
          
          direction.style.right = "auto";
          direction.style.left = "30px";   
          
          direction.querySelector("svg").style.transform = "rotate(180deg)";
          
        
          currentDirection = "left";
          
        } else {

          wrapper.scrollBy({ left: -1070, behavior: "smooth" });
          
          direction.style.left = "auto";  
          direction.style.right = "50px"; 

          direction.querySelector("svg").style.transform = "rotate(0deg)";
          
          currentDirection = "right";
        }
      }
    });
  }
}
ShowTop10();

function clickPlus(icon, p) {
    let currentFaq = icon.closest('.faq');
    let existingBody = currentFaq.querySelector('.bodies');

    
    if (icon.style.transform === "rotate(-45deg)") {
        icon.style.transform = "rotate(0deg)";
        if (existingBody) {
            existingBody.remove();
        }
    } 

    else {
        let allBodies = document.querySelectorAll('.bodies');
        let allIcons = document.querySelectorAll('.plus');

        allBodies.forEach(function(body) {
            body.remove();
        });

        allIcons.forEach(function(img) {
            img.style.transform = "rotate(0deg)";
        });


        icon.style.transform = "rotate(-45deg)";

        let divbody = document.createElement("div");
        divbody.className = "bodies";
        divbody.innerHTML = `<p style="margin: 0; font-family: 'Netflix Sans', sans-serif;">${p}</p>`;


        divbody.style.backgroundColor = "#6c6c6c"; 
        divbody.style.padding = "24px"; 
        divbody.style.color = "#ffffff"; 
        divbody.style.width = "1334px"; 
        divbody.style.marginLeft = "110px"; 
        divbody.style.boxSizing = "border-box"; 
        divbody.style.borderTop = "1px solid #8f8f8f"; 
        

        currentFaq.appendChild(divbody);
    }
}



const emailInput = document.getElementById('userEmail'); 
const getStartedBtn = document.getElementById('button'); 

const passwordModal = document.getElementById('passwordModal');
const modalForm = document.getElementById('modalForm');
const modalPassword = document.getElementById('modalPassword');
const modalTitle = document.getElementById('modalTitle');
const modalStatus = document.getElementById('modalStatus');
const modalSubmitBtn = document.getElementById('modalSubmitBtn');

let savedEmail = '';
let currentStep = ''; 

getStartedBtn.addEventListener('click', function(e) {
    e.preventDefault();
    
    savedEmail = emailInput.value.trim();


    if (!savedEmail) {
        alert("Please enter a valid email address.");
        return;
    }


    fetch('http://localhost:3000/users')
        .then(res => res.json())
        .then(users => {
            let userExists = users.find(user => user.email === savedEmail);

            passwordModal.classList.remove('hidden');

            if (userExists) {
                currentStep = 'login';
                modalTitle.innerText = 'Welcome Back!';
                modalStatus.innerText = 'Enter your password to sign in.';
                modalSubmitBtn.innerText = 'Sign In';
            } else {
                currentStep = 'register';
                modalTitle.innerText = 'Enter a Password';
                modalStatus.innerText = 'Looks like you are new! Choose a password to register.';
                modalSubmitBtn.innerText = 'Register & Start';
            }
        })
        .catch(err => alert("Database connection error. Make sure json-server is running!"));
});


modalForm.addEventListener('submit', function(e) {
    e.preventDefault();
    let passValue = modalPassword.value;

    if (currentStep === 'login') {
        // Login Yoxlanışı
        fetch('http://localhost:3000/users')
            .then(res => res.json())
            .then(users => {
                let validUser = users.find(user => user.email === savedEmail && user.password === passValue);

                if (validUser) {
                    alert('Giriş uğurludur!');
                    localStorage.setItem('isLoggedIn', 'true');
                    window.location.href = 'movies.html';
                } else {
                    alert('Xəta: Şifrə yanlışdır!');
                }
            });
    } else if (currentStep === 'register') {
        let newUserData = { email: savedEmail, password: passValue };

        fetch('http://localhost:3000/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newUserData)
        })
        .then(res => res.json())
        .then(data => {
            alert('Qeydiyyat tamamlandı!');
            localStorage.setItem('isLoggedIn', 'true');
            window.location.href = 'movies.html';
        });
    }
});

function closeModal() {
    passwordModal.classList.add('hidden');
    modalPassword.value = ''; 
}