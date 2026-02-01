export function saveUserToLocalStorage(user) {
  window.localStorage.setItem("user", JSON.stringify(user));
}

export function getUserFromLocalStorage() {
  try {
    const user = JSON.parse(window.localStorage.getItem("user"));
    if (user) {
      if (user._id && !user.id) {
        user.id = user._id;
      }
      return user;
    }
    return null;
  } catch (error) {
    return null;
  }
}

export function removeUserFromLocalStorage() {
  window.localStorage.removeItem("user");
}