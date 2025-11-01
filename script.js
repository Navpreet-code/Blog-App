// ======== Elements ========
const addPostBtn = document.getElementById("addPostBtn");
const postModal = document.getElementById("postModal");
const closeModal = document.getElementById("closeModal");
const postForm = document.getElementById("postForm");
const blogList = document.getElementById("blogList");
const searchInput = document.getElementById("searchInput");

const modalTitle = document.getElementById("modalTitle");
const postIdInput = document.getElementById("postId");
const titleInput = document.getElementById("title");
const imageInput = document.getElementById("image");
const contentInput = document.getElementById("content");
const tagsInput = document.getElementById("tags");

const readMoreContainer = document.getElementById("readMoreContainer");
const readMoreTitle = document.getElementById("readMoreTitle");
const readMoreImage = document.getElementById("readMoreImage");
const readMoreContent = document.getElementById("readMoreContent");
const readMoreDate = document.getElementById("readMoreDate");
const readMoreTags = document.getElementById("readMoreTags");

const commentForm = document.getElementById("commentForm");
const commentName = document.getElementById("commentName");
const commentMessage = document.getElementById("commentMessage");
const commentsList = document.getElementById("commentsList");

const prevBtn = document.getElementById("prevPost");
const nextBtn = document.getElementById("nextPost");

let posts = JSON.parse(localStorage.getItem("posts")) || [];
let currentPostIndex = 0;

// ======== Functions ========

// Open modal for new post
addPostBtn.addEventListener("click", () => {
  modalTitle.textContent = "Add New Post";
  postForm.style.display = "flex";
  readMoreContainer.style.display = "none";
  postForm.reset();
  postIdInput.value = "";
  postModal.style.display = "flex";
});

// Close modal
closeModal.addEventListener("click", () => {
  postModal.style.display = "none";
});

// Close modal when clicking outside
window.addEventListener("click", (e) => {
  if (e.target === postModal) postModal.style.display = "none";
});

// Save or Update Post
postForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = postIdInput.value;
  const title = titleInput.value.trim();
  const image = imageInput.value.trim() || "https://via.placeholder.com/400x250?text=Blog+Image";
  const content = contentInput.value.trim();
  const tags = tagsInput.value.trim();
  const date = new Date().toLocaleDateString();

  if (id) {
    const index = posts.findIndex((p) => p.id === id);
    posts[index] = { id, title, image, content, tags, date, comments: posts[index].comments || [] };
  } else {
    posts.unshift({ id: Date.now().toString(), title, image, content, tags, date, comments: [] });
  }

  localStorage.setItem("posts", JSON.stringify(posts));
  renderPosts();
  postModal.style.display = "none";
});

// Render posts
function renderPosts(filter = "") {
  blogList.innerHTML = "";

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(filter.toLowerCase())
  );

  if (filteredPosts.length === 0) {
    blogList.innerHTML = `<p class="no-posts">No posts found...</p>`;
    return;
  }

  filteredPosts.forEach((post, index) => {
    const card = document.createElement("div");
    card.className = "blog-card";
    card.innerHTML = `
      <img src="${post.image}" alt="${post.title}">
      <div class="blog-card-content">
        <h3>${post.title}</h3>
        <p>${post.content.substring(0, 120)}...</p>
        <small>📅 ${post.date}</small>
      </div>
      <div class="card-buttons">
        <button class="edit-btn"><i class="fa-solid fa-pen"></i> Edit</button>
        <button class="delete-btn"><i class="fa-solid fa-trash"></i> Delete</button>
        <button class="view-btn"><i class="fa-solid fa-eye"></i> Read More</button>
      </div>
    `;

    // Edit
    card.querySelector(".edit-btn").addEventListener("click", () => {
      modalTitle.textContent = "Edit Post";
      postForm.style.display = "flex";
      readMoreContainer.style.display = "none";
      postIdInput.value = post.id;
      titleInput.value = post.title;
      imageInput.value = post.image;
      contentInput.value = post.content;
      tagsInput.value = post.tags;
      postModal.style.display = "flex";
    });

    // Delete
    card.querySelector(".delete-btn").addEventListener("click", () => {
      if (confirm("Are you sure you want to delete this post?")) {
        posts = posts.filter(p => p.id !== post.id);
        localStorage.setItem("posts", JSON.stringify(posts));
        renderPosts();
      }
    });

    // Read More
    card.querySelector(".view-btn").addEventListener("click", () => {
      currentPostIndex = index;
      showReadMore(currentPostIndex);
    });

    blogList.appendChild(card);
  });
}

// Search
searchInput.addEventListener("input", (e) => renderPosts(e.target.value));

// ===== Comments =====
function renderComments(post) {
  commentsList.innerHTML = "";
  post.comments.forEach(c => {
    const div = document.createElement("div");
    div.className = "comment";
    div.innerHTML = `<strong>${c.name}:</strong> ${c.message}`;
    commentsList.appendChild(div);
  });

  commentForm.onsubmit = (e) => {
    e.preventDefault();
    const name = commentName.value.trim();
    const message = commentMessage.value.trim();
    if (!name || !message) return;
    post.comments.push({ name, message });
    localStorage.setItem("posts", JSON.stringify(posts));
    renderComments(post);
    commentForm.reset();
  };
}

// ===== Social Share =====
function setupSocialLinks(post) {
  const url = encodeURIComponent(window.location.href);
  const title = encodeURIComponent(post.title);
  document.querySelector(".facebook").href = `https://www.facebook.com/sharer.php?u=${url}&t=${title}`;
  document.querySelector(".twitter").href = `https://twitter.com/intent/tweet?text=${title}&url=${url}`;
  document.querySelector(".linkedin").href = `https://www.linkedin.com/shareArticle?mini=true&url=${url}&title=${title}`;
}

// ===== Read More Navigation =====
function showReadMore(index) {
  const post = posts[index];
  if (!post) return;

  postForm.style.display = "none";
  readMoreContainer.style.display = "block";
  readMoreTitle.textContent = post.title;
  readMoreImage.src = post.image;
  readMoreContent.textContent = post.content;
  readMoreDate.textContent = `📅 ${post.date}`;
  readMoreTags.textContent = post.tags ? `Categories: ${post.tags}` : "";
  renderComments(post);
  setupSocialLinks(post);
  modalTitle.textContent = "";
  postModal.style.display = "flex";
  readMoreContainer.scrollTo({ top: 0, behavior: "smooth" });

  prevBtn.disabled = index === 0;
  nextBtn.disabled = index === posts.length - 1;
}

prevBtn.addEventListener("click", () => {
  if (currentPostIndex > 0) {
    currentPostIndex--;
    showReadMore(currentPostIndex);
  }
});

nextBtn.addEventListener("click", () => {
  if (currentPostIndex < posts.length - 1) {
    currentPostIndex++;
    showReadMore(currentPostIndex);
  }
});

// ===== Initial Render =====
renderPosts();
