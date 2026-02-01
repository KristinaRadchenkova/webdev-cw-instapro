import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { POSTS_PAGE } from "../routes.js";
import { likePost, dislikePost, deletePost } from "../api.js";

export function renderUserPostsPageComponent({ appEl }) {
  if (!posts || posts.length === 0) {
    const appHtml = `
      <div class="page-container">
        <div class="header-container"></div>
        <div class="page-content">
          <p>У пользователя пока нет постов</p>
          <button class="button" id="back-button">Назад</button>
        </div>
      </div>`;

    appEl.innerHTML = appHtml;

    renderHeaderComponent({
      element: document.querySelector(".header-container"),
    });

    document.getElementById("back-button").addEventListener("click", () => {
      goToPage(POSTS_PAGE);
    });

    return;
  }

  const userData = posts[0].user;
  const userId = user ? user._id || user.id : null;
  const userDataId = userData._id || userData.id;
  const isCurrentUserPage = userId && userId === userDataId;

  const formatDate = (dateString) => {
    try {
      const now = new Date();
      const postDate = new Date(dateString);
      const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));

      if (diffInMinutes < 1) return "только что";
      if (diffInMinutes < 60) return `${diffInMinutes} минут назад`;
      if (diffInMinutes < 1440)
        return `${Math.floor(diffInMinutes / 60)} часов назад`;
      return `${Math.floor(diffInMinutes / 1440)} дней назад`;
    } catch (error) {
      return dateString;
    }
  };

  const handleLikeClick = async (postId, isCurrentlyLiked, postElement) => {
    if (!user) {
      alert("Войдите, чтобы ставить лайки");
      return;
    }

    try {
      const token = `Bearer ${user.token}`;

      if (isCurrentlyLiked) {
        await dislikePost({ token, postId });
      } else {
        await likePost({ token, postId });
      }

      const likeButton = postElement.querySelector(".like-button");
      const likeImage = likeButton.querySelector("img");
      const likesText = postElement.querySelector(".post-likes-text strong");
      const post = posts.find((p) => p.id === postId);

      if (post) {
        post.isLiked = !isCurrentlyLiked;

        if (isCurrentlyLiked) {
          post.likes = post.likes.filter((like) => like.id !== userId);
        } else {
          post.likes.push({ id: userId });
        }

        likeImage.src = post.isLiked
          ? "./assets/images/like-active.svg"
          : "./assets/images/like-not-active.svg";

        likesText.textContent = post.likes.length;
      }
    } catch (error) {
      console.error(error);
      alert("Не удалось изменить лайк");
    }
  };

  const handleDeleteClick = async (postId, postElement) => {
    if (!user) {
      return;
    }

    if (!confirm("Вы уверены, что хотите удалить этот пост?")) {
      return;
    }

    try {
      const token = `Bearer ${user.token}`;
      await deletePost({ token, postId });
      
      const postIndex = posts.findIndex(p => p.id === postId);
      if (postIndex !== -1) {
        posts.splice(postIndex, 1);
      }
      
      if (posts.length === 0) {
        goToPage(POSTS_PAGE);
      } else {
        postElement.remove();
      }
      
    } catch (error) {
      console.error(error);
      alert(error.message || "Не удалось удалить пост");
    }
  };

  const postsHtml = posts
    .map((post) => {
      const postAuthorId = post.user._id || post.user.id;
      const isCurrentUserPost = userId && postAuthorId && userId === postAuthorId;
      
      return `
      <li class="post" data-post-id="${post.id}">
        <div class="post-header" style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center;"></div>
          ${isCurrentUserPost && isCurrentUserPage ? 
            `<button class="delete-post-button" data-post-id="${post.id}" title="Удалить пост" style="
              background: none;
              border: none;
              font-size: 24px;
              color: #999;
              cursor: pointer;
              padding: 5px;
              width: 30px;
              height: 30px;
              display: flex;
              align-items: center;
              justify-content: center;
              border-radius: 50%;
              line-height: 1;
              margin-left: auto;
            ">×</button>` 
            : ""}
        </div>
        <div class="post-image-container">
          <img class="post-image" src="${post.imageUrl}" alt="Изображение поста">
        </div>
        <div class="post-likes">
          <button data-post-id="${post.id}" class="like-button">
            <img src="${post.isLiked ? "./assets/images/like-active.svg" : "./assets/images/like-not-active.svg"}" alt="Лайк">
          </button>
          <p class="post-likes-text">
            Нравится: <strong>${post.likes.length}</strong>
          </p>
        </div>
        <p class="post-text">
          <span class="user-name">${post.user.name}</span>
          ${post.description}
        </p>
        <p class="post-date">
          ${formatDate(post.createdAt)}
        </p>
      </li>
    `;
    })
    .join("");

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <div class="page-content">
        <div class="posts-user-header">
          <img src="${userData.imageUrl}" class="posts-user-header__user-image" alt="${userData.name}">
          <p class="posts-user-header__user-name">${userData.name}</p>
        </div>
        <ul class="posts">
          ${postsHtml}
        </ul>
        <button class="button" id="back-button">Назад к ленте</button>
      </div>
    </div>`;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  document.getElementById("back-button").addEventListener("click", () => {
    goToPage(POSTS_PAGE);
  });

  const likeButtons = document.querySelectorAll(".like-button");
  likeButtons.forEach((button) => {
    const postId = button.dataset.postId;
    const postElement = button.closest(".post");
    const post = posts.find((p) => p.id === postId);

    if (post) {
      button.addEventListener("click", (event) => {
        event.preventDefault();
        handleLikeClick(postId, post.isLiked, postElement);
      });
    }
  });

  const deleteButtons = document.querySelectorAll(".delete-post-button");
  deleteButtons.forEach((button) => {
    const postId = button.dataset.postId;
    const postElement = button.closest(".post");

    button.addEventListener("click", (event) => {
      event.preventDefault();
      handleDeleteClick(postId, postElement);
    });
    
    button.addEventListener("mouseenter", () => {
      button.style.backgroundColor = "#f0f0f0";
      button.style.color = "#ff4444";
    });
    
    button.addEventListener("mouseleave", () => {
      button.style.backgroundColor = "transparent";
      button.style.color = "#999";
    });
  });
}