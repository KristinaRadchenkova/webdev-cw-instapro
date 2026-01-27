import { renderHeaderComponent } from "./header-component.js";
import { renderUploadImageComponent } from "./upload-image-component.js";
import { goToPage } from "../index.js";
import { POSTS_PAGE } from "../routes.js";

export function renderAddPostPageComponent({ appEl, onAddPostClick }) {
  let imageUrl = "";
  let description = "";

  const render = () => {
    const appHtml = `
    <div class="page-container">
      <div class="header-container"></div>
      <div class="form">
        <h3 class="form-title">Добавление поста</h3>
        <div class="form-inputs">
          <div class="upload-image-container"></div>
          <textarea 
            id="description-textarea" 
            class="input textarea" 
            placeholder="Введите описание поста..."
          ></textarea>
          <div class="form-error"></div>
          <button class="button" id="add-button" ${!imageUrl ? 'disabled="true"' : ""}>Опубликовать</button>
          <button class="secondary-button" id="cancel-button">Отмена</button>
        </div>
      </div>
    </div>
  `;

    appEl.innerHTML = appHtml;

    renderHeaderComponent({
      element: document.querySelector(".header-container"),
    });

    // Рендерим компонент загрузки изображения
    const uploadImageContainer = appEl.querySelector(".upload-image-container");
    if (uploadImageContainer) {
      renderUploadImageComponent({
        element: uploadImageContainer,
        onImageUrlChange(newImageUrl) {
          imageUrl = newImageUrl;
          const addButton = document.getElementById("add-button");
          addButton.disabled = !newImageUrl;
        },
      });
    }

    // Обработчик поля ввода описания
    const descriptionTextarea = document.getElementById("description-textarea");
    descriptionTextarea.addEventListener("input", () => {
      description = descriptionTextarea.value;
    });

    // Обработчик кнопки "Опубликовать"
    document.getElementById("add-button").addEventListener("click", () => {
      if (!imageUrl) {
        alert("Не выбрано изображение");
        return;
      }

      if (!description.trim()) {
        alert("Введите описание поста");
        return;
      }

      onAddPostClick({
        description: description.trim(),
        imageUrl: imageUrl,
      });
    });

    // Обработчик кнопки "Отмена"
    document.getElementById("cancel-button").addEventListener("click", () => {
      goToPage(POSTS_PAGE);
    });
  };

  render();
}
