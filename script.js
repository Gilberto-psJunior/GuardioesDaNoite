let currentChapter = 0;

/* =========================
   INICIALIZAÇÃO
========================= */

document.addEventListener("DOMContentLoaded", function() {
    const startBtn = document.getElementById("startReading");
    const music = document.getElementById("bgMusic");

    document.body.addEventListener("click", function startMusic() {
        music.volume = 0.4;
        music.play().catch(e => console.log("Áudio aguardando interação"));
        document.body.removeEventListener("click", startMusic);
    }, { once: true });

    startBtn.addEventListener("click", function () {
        const cover = document.getElementById("bookCover");
        const sound = document.getElementById("pageSound");
        const intro = document.querySelector(".intro-screen");
        const layout = document.getElementById("layout");
        const header = document.getElementById("mainHeader");

        sound.play();
        cover.classList.add("open");

        let fade = setInterval(() => {
            if (music.volume > 0.05) {
                music.volume -= 0.05;
            } else {
                clearInterval(fade);
                music.pause();
            }
        }, 100);

        setTimeout(() => {
            intro.style.opacity = "0";

            setTimeout(() => {
                intro.style.display = "none";
                layout.style.display = "flex";
                header.style.display = "block";
                document.body.classList.remove("intro-mode");
                document.body.classList.add("reading-mode");
                renderChapters();
            }, 1000);
        }, 1500);
    });
});

/* =========================
   ABRIR CAPÍTULO
========================= */

function openChapter(index) {
    if (index < 0 || index >= chapters.length) return;
    currentChapter = index;

    let rawContent = chapters[index].content;

    let formattedContent = rawContent
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map((line, paragraphIndex) => {
            if (line.startsWith('<img')) return line;

            if (line.startsWith('—')) {
                return `<p data-id="${paragraphIndex}" class="paragraph"><strong>${line}</strong></p>`;
            }

            return `<p data-id="${paragraphIndex}" class="paragraph">${line}</p>`;
        })
        .join('');

    document.getElementById("chapterContent").innerHTML = `
        <h2>${chapters[index].title}</h2>
        <div class="story-text">${formattedContent}</div>
    `;

    enableParagraphClick();
    renderPins();
    renderProgressBar();
    window.scrollTo(0, 0);
   
    renderBookmarkList();

}

function renderChapters() {
    const list = document.getElementById("chapterList");
    list.innerHTML = "";

    chapters.forEach((chapter, index) => {
        const link = document.createElement("div");
        link.className = "chapter-link";
        link.innerText = chapter.title;
        link.onclick = () => openChapter(index);
        list.appendChild(link);
    });

  openChapter(0);
renderBookmarkList();
enableParagraphClick();
renderPins();
renderBookmarkList();


}

function nextChapter() {
    if (currentChapter < chapters.length - 1) openChapter(currentChapter + 1);
}

function prevChapter() {
    if (currentChapter > 0) openChapter(currentChapter - 1);
}

/* =========================
   SISTEMA DE MARCADORES
========================= */

function enableParagraphClick() {
    const paragraphs = document.querySelectorAll('.paragraph');

    paragraphs.forEach(p => {
        p.addEventListener('click', function (e) {

            if (e.target.classList.contains('pin')) return;

            const id = this.getAttribute('data-id');
            const note = prompt("Nome do marcador:");

            if (!note) return;

            saveParagraphBookmark(currentChapter, id, note);
            renderPins();
            renderBookmarkList();
        });
    });
}

function saveParagraphBookmark(chapter, paragraphId, note) {

    let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];

    bookmarks.push({
        id: Date.now(),
        chapter: chapter,
        paragraph: paragraphId,
        note: note
    });

    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
}

function removeParagraphBookmark(bookmarkId) {

    let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];

    bookmarks = bookmarks.filter(b => b.id !== bookmarkId);

    localStorage.setItem('bookmarks', JSON.stringify(bookmarks));
}

function renderPins() {

    document.querySelectorAll('.pin').forEach(pin => pin.remove());

    let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];

    bookmarks.forEach(b => {

        if (b.chapter == currentChapter) {

            const p = document.querySelector(`[data-id="${b.paragraph}"]`);

            if (p) {

                const pin = document.createElement('span');
                pin.innerText = " 📌";
                pin.classList.add('pin');
                pin.title = b.note;
                pin.style.cursor = "pointer";

                pin.onclick = function (e) {

                    e.stopPropagation();

                    if (confirm("Remover marcador?")) {

                        removeParagraphBookmark(b.id);
                        renderPins();
                        renderBookmarkList();
                    }
                };

                p.appendChild(pin);
            }
        }

    });
}


/* =========================
   LISTA DE MARCADORES
========================= */
function renderBookmarkList() {

    let container = document.getElementById('bookmarkList');

    if (!container) {
        container = document.createElement('div');
        container.id = 'bookmarkList';
        container.style.marginTop = '20px';
        document.querySelector('.sidebar').appendChild(container);
    }

    container.innerHTML = '<h3>📌 Marcadores</h3>';

    let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || [];

    bookmarks.forEach(b => {

        const item = document.createElement('div');

        item.style.cursor = 'pointer';
        item.style.marginBottom = '8px';
        item.innerText = `Cap ${b.chapter + 1} — ${b.note}`;

        item.onclick = () => {

            openChapter(b.chapter);

            // espera o capítulo carregar
            setTimeout(() => {

                const target = document.querySelector(`[data-id="${b.paragraph}"]`);

                if (target) {

                    target.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });

                }

            }, 700); // tempo maior para garantir renderização
        };

        container.appendChild(item);

    });
}


/* =========================
   BARRA DE PROGRESSO
========================= */

function renderProgressBar() {
    let bar = document.getElementById('progressBar');

    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'progressBar';
        bar.style.position = 'fixed';
        bar.style.top = '0';
        bar.style.left = '0';
        bar.style.height = '4px';
        bar.style.background = '#ff6122';
        bar.style.width = '0%';
        bar.style.zIndex = '9999';
        document.body.appendChild(bar);
    }

    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.body.scrollHeight - window.innerHeight;
        const progress = (scrollTop / docHeight) * 100;
        bar.style.width = progress + '%';
    });
}

/* =========================
   COMENTÁRIOS
========================= */

function addComment() {
    const input = document.getElementById('commentInput');
    if (!input.value.trim()) return;

    let comments = JSON.parse(localStorage.getItem('comments_' + currentChapter)) || [];
    comments.push(input.value);
    localStorage.setItem('comments_' + currentChapter, JSON.stringify(comments));
    input.value = '';
    loadComments();
}

function loadComments() {
    const list = document.getElementById('commentList');
    list.innerHTML = '';
    let comments = JSON.parse(localStorage.getItem('comments_' + currentChapter)) || [];

    comments.forEach(c => {
        const div = document.createElement('div');
        div.className = 'comment';
        div.innerText = c;
        list.appendChild(div);
    });
}

/* =========================
   SISTEMA DE MARCADORES
========================= */

function enableParagraphClick() {

    const paragraphs = document.querySelectorAll(".paragraph");

    paragraphs.forEach(p => {

        p.addEventListener("click", function(e){

            if(e.target.classList.contains("pin")) return;

            const paragraphId = this.getAttribute("data-id");

            const note = prompt("Nome do marcador:");

            if(!note) return;

            let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

            bookmarks.push({
                id: Date.now(),
                chapter: currentChapter,
                paragraph: paragraphId,
                note: note
            });

            localStorage.setItem("bookmarks", JSON.stringify(bookmarks));

            renderPins();
            renderBookmarkList();

        });

    });

}


function renderPins(){

    document.querySelectorAll(".pin").forEach(p=>p.remove());

    let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

    bookmarks.forEach(b=>{

        if(b.chapter != currentChapter) return;

        const paragraph = document.querySelector(`[data-id="${b.paragraph}"]`);

        if(!paragraph) return;

        const pin = document.createElement("span");

        pin.innerText = " 📌";
        pin.className = "pin";
        pin.style.cursor = "pointer";
        pin.title = b.note;

        pin.onclick = function(e){

            e.stopPropagation();

            if(confirm("Remover marcador?")){

                let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

                bookmarks = bookmarks.filter(x => x.id != b.id);

                localStorage.setItem("bookmarks", JSON.stringify(bookmarks));

                renderPins();
                renderBookmarkList();

            }

        };

        paragraph.appendChild(pin);

    });

}


function renderBookmarkList(){

    let container = document.getElementById("bookmarkList");

    if(!container){

        container = document.createElement("div");

        container.id = "bookmarkList";

        container.innerHTML = "<h3>📌 Marcadores</h3>";

        document.querySelector(".sidebar").appendChild(container);

    }

    container.innerHTML = "<h3>📌 Marcadores</h3>";

    let bookmarks = JSON.parse(localStorage.getItem("bookmarks")) || [];

    bookmarks.forEach(b=>{

        const item = document.createElement("div");

        item.className = "bookmark-item";

        item.innerText = `Cap ${b.chapter + 1} — ${b.note}`;

        item.style.cursor = "pointer";

        item.onclick = function(){

            openChapter(b.chapter);

            setTimeout(()=>{

                const target = document.querySelector(`[data-id="${b.paragraph}"]`);

                if(target){

                    target.scrollIntoView({
                        behavior:"smooth",
                        block:"center"
                    });

                }

            },600);

        };

        container.appendChild(item);

    });

}

/* =========================
   TAMANHO DA FONTE
========================= */

let currentFontSize = 18;

function changeFontSize(action) {
    const content = document.getElementById('chapterContent');

    if (action === 'increase' && currentFontSize < 30) {
        currentFontSize += 2;
    } else if (action === 'decrease' && currentFontSize > 12) {
        currentFontSize -= 2;
    }

    content.style.fontSize = currentFontSize + 'px';
}

/* =========================
   MODO NOTURNO
========================= */

function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    localStorage.setItem("darkMode", isDark);
    
    // Opcional: Trocar o ícone do botão se quiser
    const btn = document.getElementById("darkModeToggle");
    if (btn) btn.innerHTML = isDark ? "☀️" : "🌙";
}

function loadDarkMode() {
    const saved = localStorage.getItem("darkMode");
    const btn = document.getElementById("darkModeToggle");

    if (saved === "true") {
        document.body.classList.add("dark-mode");
        if (btn) btn.innerHTML = "☀️";
    }
}

// Isso garante que o botão funcione quando a página carregar
document.addEventListener("DOMContentLoaded", () => {
    loadDarkMode();

    const btn = document.getElementById("darkModeToggle");
    if (btn) {
        btn.addEventListener("click", toggleDarkMode);
    }
});
/* =========================
   NEVASCA NA INTRO
========================= */

function startSnow() {
    const canvas = document.getElementById("snowCanvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let particles = [];
    const numberOfParticles = 120;

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    function createParticles() {
        particles = [];
        for (let i = 0; i < numberOfParticles; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                radius: Math.random() * 3 + 1,
                speed: Math.random() * 1 + 0.5,
                wind: Math.random() * 0.5 - 0.25
            });
        }
    }

    function drawSnow() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "white";

        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
        });

        updateSnow();
        requestAnimationFrame(drawSnow);
    }

    function updateSnow() {
        particles.forEach(p => {
            p.y += p.speed;
            p.x += p.wind;

            if (p.y > canvas.height) {
                p.y = 0;
                p.x = Math.random() * canvas.width;
            }

            if (p.x > canvas.width) p.x = 0;
            if (p.x < 0) p.x = canvas.width;
        });
    }

    createParticles();
    drawSnow();
}

document.addEventListener("DOMContentLoaded", startSnow);

document.addEventListener("DOMContentLoaded", function(){

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");

if(menuToggle){
menuToggle.addEventListener("click", function(){
    sidebar.classList.toggle("open");
});
}

});
