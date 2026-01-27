import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { likePost, dislikePost } from "../api.js";

export function renderPostsPageComponent({ appEl }) {
  const formatDate = (dateString) => {
    try {
      const now = new Date();
      const postDate = new Date(dateString);
      const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));
      
      if (diffInMinutes < 1) return "только что";
      if (diffInMinutes < 60) return `${diffInMinutes} минут назад`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} часов назад`;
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
        // Удаляем лайк
        await dislikePost({ token, postId });
      } else {
        // Добавляем лайк
        await likePost({ token, postId });
      }
      
      // Обновляем UI без перезагрузки страницы
      const likeButton = postElement.querySelector('.like-button');
      const likeImage = likeButton.querySelector('img');
      const likesText = postElement.querySelector('.post-likes-text strong');
      const post = posts.find(p => p.id === postId);
      
      if (post) {
        // Меняем состояние лайка
        post.isLiked = !isCurrentlyLiked;
        
        // Обновляем количество лайков
        if (isCurrentlyLiked) {
          post.likes = post.likes.filter(like => like.id !== user.id);
        } else {
          post.likes.push({ id: user.id });
        }
        
        // Обновляем изображение
        likeImage.src = post.isLiked 
          ? './assets/images/like-active.svg' 
          : './assets/images/like-not-active.svg';
        
        // Обновляем счетчик
        likesText.textContent = post.likes.length;
      }
      
    } catch (error) {
      console.error("Ошибка при обработке лайка:", error);
      alert("Не удалось изменить лайк");
    }
  };

  const postsHtml = posts.map((post) => {
    return `
      <li class="post" data-post-id="${post.id}">
        <div class="post-header" data-user-id="${post.user.id}">
          <img src="${post.user.imageUrl}" class="post-header__user-image" alt="${post.user.name}">
          <p class="post-header__user-name">${post.user.name}</p>
        </div>
        <div class="post-image-container">
          <img class="post-image" src="${post.imageUrl}" alt="Изображение поста">
        </div>
        <div class="post-likes">
          <button data-post-id="${post.id}" class="like-button">
            <img src="${post.isLiked ? './assets/images/like-active.svg' : './assets/images/like-not-active.svg'}" alt="Лайк">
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
  }).join('');

  const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <ul class="posts">
        ${postsHtml}
      </ul>
    </div>`;

  appEl.innerHTML = appHtml;

  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  // Обработчики для перехода на страницу пользователя
  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  // Обработчики для лайков
  for (let likeButton of document.querySelectorAll(".like-button")) {
    const postId = likeButton.dataset.postId;
    const postElement = likeButton.closest('.post');
    const post = posts.find(p => p.id === postId);
    
    if (post) {
      likeButton.addEventListener("click", (event) => {
        event.stopPropagation(); // Предотвращаем переход на страницу пользователя
        handleLikeClick(postId, post.isLiked, postElement);
      });
    }
  }
}
