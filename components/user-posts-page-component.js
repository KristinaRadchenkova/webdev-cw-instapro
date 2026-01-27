import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { POSTS_PAGE } from "../routes.js";
import { likePost, dislikePost } from "../api.js";

export function renderUserPostsPageComponent({ appEl }) {
  // Если нет постов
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

  // Получаем данные пользователя из первого поста
  const userData = posts[0].user;

  // Функция для форматирования даты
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

  // Функция для обработки лайков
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
      const likeButton = postElement.querySelector(".like-button");
      const likeImage = likeButton.querySelector("img");
      const likesText = postElement.querySelector(".post-likes-text strong");
      const post = posts.find((p) => p.id === postId);

      if (post) {
        // Меняем состояние лайка
        post.isLiked = !isCurrentlyLiked;

        // Обновляем количество лайков
        if (isCurrentlyLiked) {
          post.likes = post.likes.filter((like) => like.id !== user.id);
        } else {
          post.likes.push({ id: user.id });
        }

        // Обновляем изображение
        likeImage.src = post.isLiked
          ? "./assets/images/like-active.svg"
          : "./assets/images/like-not-active.svg";

        // Обновляем счетчик
        likesText.textContent = post.likes.length;
      }
    } catch (error) {
      console.error("Ошибка при обработке лайка:", error);
      alert("Не удалось изменить лайк");
    }
  };

  // Генерируем HTML для каждого поста пользователя
  const postsHtml = posts
    .map((post) => {
      return `
      <li class="post" data-post-id="${post.id}">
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

  // Основной HTML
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

  // Рендерим заголовок
  renderHeaderComponent({
    element: document.querySelector(".header-container"),
  });

  // Обработчик для кнопки "Назад"
  document.getElementById("back-button").addEventListener("click", () => {
    goToPage(POSTS_PAGE);
  });

  // Обработчики для лайков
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
}
