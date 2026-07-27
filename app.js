// 1. DATA GENERATOR (10,000 ta rasm va mualliflar bazasi)
const TOTAL_IMAGES = 10000;
const authors = ['Jasur Rahimov', 'Elena Smirnova', 'John Doe', 'Madina Alimova', 'Alex Rivera', 'Sardor Qodirov'];

const imagesData = [];

for (let i = 1; i <= TOTAL_IMAGES; i++) {
  const authorName = authors[i % authors.length];
  imagesData.push({
    id: i,
    url: `https://picsum.photos/id/${(i % 1000) + 1}/600/400`,
    title: `Rasm #${i}`,
    author: authorName,
    authorAvatar: `https://i.pravatar.cc/100?img=${(i % 70) + 1}`,
    likes: Math.floor(Math.random() * 150) + 5,
    isLiked: false
  });
}

// Holat o'zgaruvchilari (State)
let filteredData = [...imagesData];
let currentIndex = 0;
const ITEMS_PER_PAGE = 10;

// 2. RASMNI TO'G'RIDAN-TO'G'RI FAYLGA YUKLAB OLISH (Blob orqali)
async function downloadImage(imageUrl, fileName) {
  try {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const blobUrl = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    
    document.body.removeChild(link);
    window.URL.revokeObjectURL(blobUrl);
  } catch (error) {
    console.error("Yuklab olishda xatolik:", error);
    window.open(imageUrl, '_blank');
  }
}

// 3. COMPONENT: Header
function Header(titleText) {
  const header = document.createElement('header');
  header.className = 'main-header';
  header.innerHTML = `<h1>${titleText}</h1>`;
  return header;
}

// 4. COMPONENT: SearchInput
function SearchInput(onSearchHandler) {
  const searchWrapper = document.createElement('div');
  searchWrapper.className = 'search-wrapper';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'search-input';
  input.placeholder = '🔍 Rasm nomi yoki muallifni qidiring...';

  input.addEventListener('input', (e) => {
    onSearchHandler(e.target.value.trim());
  });

  searchWrapper.appendChild(input);
  return searchWrapper;
}

// 5. COMPONENT: GalleryCard
function GalleryCard(image) {
  const card = document.createElement('div');
  card.className = 'gallery-card';

  card.innerHTML = `
    <div class="card-image-wrapper">
      <img src="${image.url}" alt="${image.title}" loading="lazy">
      <div class="card-actions">
        <button class="like-btn ${image.isLiked ? 'liked' : ''}">
          <span class="heart-icon">❤️</span>
          <span class="like-count">${image.likes}</span>
        </button>
        <button class="download-btn" title="Faylga yuklab olish">📥</button>
      </div>
    </div>

    <div class="card-footer">
      <div class="author-info">
        <img src="${image.authorAvatar}" alt="${image.author}" class="author-avatar">
        <div class="author-details">
          <span class="author-name">${image.author}</span>
          <span class="image-title">${image.title}</span>
        </div>
      </div>
    </div>
  `;

  // Layk bosish logikasi
  const likeBtn = card.querySelector('.like-btn');
  const likeCountSpan = card.querySelector('.like-count');

  likeBtn.addEventListener('click', () => {
    image.isLiked = !image.isLiked;
    if (image.isLiked) {
      image.likes += 1;
      likeBtn.classList.add('liked');
    } else {
      image.likes -= 1;
      likeBtn.classList.remove('liked');
    }
    likeCountSpan.textContent = image.likes;
  });

  // Faylga yuklab olish logikasi
  const downloadBtn = card.querySelector('.download-btn');
  downloadBtn.addEventListener('click', () => {
    downloadImage(image.url, `foto-${image.id}.jpg`);
  });

  return card;
}

// 6. COMPONENT: GalleryContainer
function GalleryContainer() {
  const container = document.createElement('div');
  container.className = 'gallery-container';
  container.id = 'galleryContainer';
  return container;
}

// 7. COMPONENT: ReadMoreButton
function ReadMoreButton(onClickHandler) {
  const buttonContainer = document.createElement('div');
  buttonContainer.className = 'btn-wrapper';

  const button = document.createElement('button');
  button.className = 'read-more-btn';
  button.id = 'readMoreBtn';
  button.innerText = 'Read More';
  button.addEventListener('click', onClickHandler);

  buttonContainer.appendChild(button);
  return buttonContainer;
}

// 8. FUNCTION: Keyingi 10 ta rasmni yuklash
function loadNextTenImages() {
  const container = document.getElementById('galleryContainer');
  const btn = document.getElementById('readMoreBtn');
  if (!container) return;

  const nextChunk = filteredData.slice(currentIndex, currentIndex + ITEMS_PER_PAGE);

  nextChunk.forEach(image => {
    const cardElement = GalleryCard(image);
    container.appendChild(cardElement);
  });

  currentIndex += ITEMS_PER_PAGE;

  if (btn) {
    btn.style.display = currentIndex >= filteredData.length ? 'none' : 'block';
  }

  if (filteredData.length === 0) {
    container.innerHTML = `<p class="no-results">Afsuski, hech narsa topilmadi 🔍</p>`;
  }
}

// 9. FUNCTION: Qidiruv filtratsiyasi
function handleSearch(query) {
  const container = document.getElementById('galleryContainer');
  if (!container) return;

  container.innerHTML = '';
  currentIndex = 0;

  if (!query) {
    filteredData = [...imagesData];
  } else {
    const searchTerm = query.toLowerCase();
    filteredData = imagesData.filter(img => 
      img.title.toLowerCase().includes(searchTerm) || 
      img.author.toLowerCase().includes(searchTerm)
    );
  }

  loadNextTenImages();
}

// 10. MAIN APP
function App() {
  const root = document.getElementById('root');
  if (!root) return;

  root.innerHTML = '';

  const headerComponent = Header('📸 Foto Kolleksiya');
  const searchComponent = SearchInput(handleSearch);
  const galleryContainerComponent = GalleryContainer();
  const readMoreBtnComponent = ReadMoreButton(loadNextTenImages);

  root.appendChild(headerComponent);
  root.appendChild(searchComponent);
  root.appendChild(galleryContainerComponent);
  root.appendChild(readMoreBtnComponent);

  loadNextTenImages();
}

// DOM to'liq tayyor bo'lganda ishga tushirish
document.addEventListener('DOMContentLoaded', App);