import { USER_POSTS_PAGE } from "../routes.js";
import { renderHeaderComponent } from "./header-component.js";
import { posts, goToPage, user } from "../index.js";
import { likePost, dislikePost, deletePost } from "../api.js";

export function renderPostsPageComponent({ appEl }) {
  const userId = user ? user._id || user.id : null;
  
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
        await dislikePost({ token, postId });
      } else {
        await likePost({ token, postId });
      }
      
      const likeButton = postElement.querySelector('.like-button');
      const likeImage = likeButton.querySelector('img');
      const likesText = postElement.querySelector('.post-likes-text strong');
      const post = posts.find(p => p.id === postId);
      
      if (post) {
        post.isLiked = !isCurrentlyLiked;
        
        if (isCurrentlyLiked) {
          post.likes = post.likes.filter(like => like.id !== userId);
        } else {
          post.likes.push({ id: userId });
        }
        
        likeImage.src = post.isLiked 
          ? './assets/images/like-active.svg' 
          : './assets/images/like-not-active.svg';
        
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
      
      postElement.remove();
      
    } catch (error) {
      console.error(error);
      alert(error.message || "Не удалось удалить пост");
    }
  };

  const postsHtml = posts.map((post) => {
    const postAuthorId = post.user._id || post.user.id;
    const isCurrentUserPost = userId && postAuthorId && userId === postAuthorId;
    
    return `
      <li class="post" data-post-id="${post.id}">
        <div class="post-header" data-user-id="${postAuthorId}" style="display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center;">
            <img src="${post.user.imageUrl}" class="post-header__user-image" alt="${post.user.name}">
            <p class="post-header__user-name">${post.user.name}</p>
          </div>
          ${isCurrentUserPost ? 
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
              margin-left: 10px;
            ">×</button>` 
            : ""}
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

  for (let userEl of document.querySelectorAll(".post-header")) {
    userEl.addEventListener("click", () => {
      goToPage(USER_POSTS_PAGE, {
        userId: userEl.dataset.userId,
      });
    });
  }

  for (let likeButton of document.querySelectorAll(".like-button")) {
    const postId = likeButton.dataset.postId;
    const postElement = likeButton.closest('.post');
    const post = posts.find(p => p.id === postId);
    
    if (post) {
      likeButton.addEventListener("click", (event) => {
        event.stopPropagation();
        handleLikeClick(postId, post.isLiked, postElement);
      });
    }
  }

  for (let deleteButton of document.querySelectorAll(".delete-post-button")) {
    const postId = deleteButton.dataset.postId;
    const postElement = deleteButton.closest('.post');
    
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();
      handleDeleteClick(postId, postElement);
    });
    
    deleteButton.addEventListener("mouseenter", () => {
      deleteButton.style.backgroundColor = "#f0f0f0";
      deleteButton.style.color = "#ff4444";
    });
    
    deleteButton.addEventListener("mouseleave", () => {
      deleteButton.style.backgroundColor = "transparent";
      deleteButton.style.color = "#999";
    });
  }
}