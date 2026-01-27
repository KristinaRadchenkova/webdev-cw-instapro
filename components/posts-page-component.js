import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage } from "../index.js";

export function renderPostsPageComponent({ appEl }) {
  /**
   * Функция для форматирования даты
   * @param {string} dateString - Дата в формате строки
   * @returns {string} Отформатированная дата
   */
  const formatDate = (dateString) => {
    try {
      // Можно использовать библиотеку date-fns, если она подключена
      // return formatDistanceToNow(new Date(dateString), { addSuffix: true, locale: ru });
      
      // Простая реализация для примера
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

  // Генерируем HTML для каждого поста
  const postsHtml = posts.map((post) => {
    return `
      <li class="post">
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

  // Добавляем обработчики кликов на заголовки постов для перехода на страницу пользователя
  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }
}